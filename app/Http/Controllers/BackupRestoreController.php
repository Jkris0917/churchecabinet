<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

class BackupRestoreController extends Controller
{
    /**
     * Render the Backup & Restore page with current backup list.
     */
    public function index()
    {
        return Inertia::render('BackupAndRestore', [
            'backups'  => $this->getBackupList(),
            'schedule' => $this->getScheduleConfig(),
        ]);
    }

    /**
     * Trigger a manual backup by calling mysqldump directly via PHP.
     * This avoids the Windows web-process PATH/socket issue that breaks
     * Artisan::call('backup:run') when invoked from a browser request.
     */
    public function create(Request $request)
    {
        try {
            $this->runManualDbBackup();
            return back()->with('success', 'Backup created successfully!');
        } catch (\Throwable $e) {
            \Log::error('Backup creation failed: ' . $e->getMessage());
            return back()->withErrors(['message' => 'Backup failed: ' . $e->getMessage()])->setStatusCode(422);
        }
    }

    /**
     * Runs mysqldump directly using the same binary path configured in
     * config/database.php, then zips the result into the backups disk.
     */
    private function runManualDbBackup(): void
    {
        $connection = config('database.default');
        $db         = config("database.connections.{$connection}");
        $dumpBin    = rtrim(config("database.connections.{$connection}.dump.dump_binary_path", ''), '/\\');
        $mysqldump  = $dumpBin
            ? $dumpBin . DIRECTORY_SEPARATOR . 'mysqldump.exe'
            : 'mysqldump';

        // ── 1. Dump to a temp SQL file ───────────────────────────────────────
        $tmpDir = storage_path('app/backup-temp');
        if (!is_dir($tmpDir)) {
            mkdir($tmpDir, 0755, true);
        }

        $timestamp = date('Y-m-d-H-i-s');
        $sqlFile   = $tmpDir . DIRECTORY_SEPARATOR . "manual-{$timestamp}.sql";

        $cmd = sprintf(
            '"%s" --host=%s --port=%s --user=%s --password=%s %s > "%s" 2>&1',
            $mysqldump,
            $db['host'] ?? '127.0.0.1',
            $db['port'] ?? '3306',
            $db['username'] ?? 'root',
            $db['password'] ?? '',
            $db['database'],
            $sqlFile
        );

        exec($cmd, $output, $exitCode);

        if ($exitCode !== 0 || !file_exists($sqlFile) || filesize($sqlFile) === 0) {
            $err = implode("\n", $output);
            throw new \RuntimeException("mysqldump failed (exit {$exitCode}): {$err}");
        }

        // ── 2. Zip the SQL file ──────────────────────────────────────────────
        $appName   = config('backup.backup.name');
        $backupDir = storage_path('app/backups/' . $appName);
        if (!is_dir($backupDir)) {
            mkdir($backupDir, 0755, true);
        }

        $zipFile = $backupDir . DIRECTORY_SEPARATOR . "manual-{$timestamp}.zip";
        $zip     = new \ZipArchive();

        if ($zip->open($zipFile, \ZipArchive::CREATE) !== true) {
            throw new \RuntimeException("Cannot create zip file at {$zipFile}");
        }

        $zip->addFile($sqlFile, basename($sqlFile));
        $zip->close();

        // ── 3. Clean up temp SQL ─────────────────────────────────────────────
        @unlink($sqlFile);

        if (!file_exists($zipFile) || filesize($zipFile) === 0) {
            throw new \RuntimeException('Zip file was not created or is empty.');
        }
    }

    /**
     * Download a backup file.
     */
    public function download(Request $request, string $filename)
    {
        $disk    = config('backup.backup.destination.disks')[0] ?? 'local';
        $appName = config('backup.backup.name');
        $path    = "{$appName}/{$filename}";

        if (!Storage::disk($disk)->exists($path)) {
            abort(404, 'Backup file not found.');
        }

        return Storage::disk($disk)->download($path, $filename);
    }

    /**
     * Delete a backup file.
     */
    public function destroy(Request $request, string $filename)
    {
        $disk    = config('backup.backup.destination.disks')[0] ?? 'local';
        $appName = config('backup.backup.name');
        $path    = "{$appName}/{$filename}";

        if (!Storage::disk($disk)->exists($path)) {
            abort(404, 'Backup file not found.');
        }

        Storage::disk($disk)->delete($path);

        return back()->with('success', 'Backup deleted.');
    }

    /**
     * Restore from an uploaded file.
     */
    public function restore(Request $request)
    {
        $request->validate([
            'backup_file' => ['required', 'file', 'mimes:zip,gz,sql', 'max:512000'],
        ]);

        $file    = $request->file('backup_file');
        $tmpPath = $file->storeAs('restore_tmp', $file->getClientOriginalName(), 'local');
        $fullPath = storage_path("app/{$tmpPath}");

        try {
            $this->runRestoreFromFile($fullPath, $file->getClientOriginalExtension());
            Storage::disk('local')->delete($tmpPath);
            return back()->with('success', 'Database restored successfully!');
        } catch (\Throwable $e) {
            Storage::disk('local')->delete($tmpPath);
            return back()->with('error', 'Restore failed: ' . $e->getMessage());
        }
    }

    /**
     * Restore from a previously stored backup by filename.
     */
    public function restoreFromHistory(Request $request, string $filename)
    {
        $disk    = config('backup.backup.destination.disks')[0] ?? 'local';
        $appName = config('backup.backup.name');
        $path    = "{$appName}/{$filename}";

        if (!Storage::disk($disk)->exists($path)) {
            abort(404, 'Backup file not found.');
        }

        $tmpPath = storage_path("app/restore_tmp/{$filename}");
        @mkdir(dirname($tmpPath), 0755, true);
        file_put_contents($tmpPath, Storage::disk($disk)->get($path));

        try {
            $this->runRestoreFromFile($tmpPath, pathinfo($filename, PATHINFO_EXTENSION));
            @unlink($tmpPath);
            return back()->with('success', "Restored from {$filename} successfully!");
        } catch (\Throwable $e) {
            @unlink($tmpPath);
            return back()->with('error', 'Restore failed: ' . $e->getMessage());
        }
    }

    /**
     * Save schedule settings.
     */
    public function saveSchedule(Request $request)
    {
        $validated = $request->validate([
            'enabled'       => ['required', 'boolean'],
            'frequency'     => ['required', 'in:daily,weekly,monthly'],
            'time'          => ['required', 'date_format:H:i'],
            'day'           => ['nullable', 'string'],
            'date'          => ['nullable', 'integer', 'min:1', 'max:28'],
            'retentionDays' => ['required', 'integer', 'min:1', 'max:365'],
        ]);

        cache()->forever('backup_schedule', $validated);

        return back()->with('success', 'Schedule saved successfully!');
    }

    // ──────────────────────────────────────────────────────────────────────────
    // Private helpers
    // ──────────────────────────────────────────────────────────────────────────

    private function getBackupList(): array
    {
        $disk    = config('backup.backup.destination.disks')[0] ?? 'local';
        $appName = config('backup.backup.name');

        if (!Storage::disk($disk)->exists($appName)) {
            return [];
        }

        $files = Storage::disk($disk)->files($appName);
        $list  = [];

        foreach ($files as $file) {
            $filename = basename($file);
            $size     = Storage::disk($disk)->size($file);
            $lastMod  = Storage::disk($disk)->lastModified($file);
            $isManual = Str::contains($filename, 'manual');

            $list[] = [
                'id'        => md5($filename),
                'name'      => $filename,
                'size'      => $this->formatBytes($size),
                'createdAt' => date('Y-m-d H:i', $lastMod),
                'type'      => $isManual ? 'manual' : 'scheduled',
                'status'    => 'success',
            ];
        }

        usort($list, fn($a, $b) => strcmp($b['createdAt'], $a['createdAt']));

        return $list;
    }

    private function getScheduleConfig(): array
    {
        return cache()->get('backup_schedule', [
            'enabled'       => true,
            'frequency'     => 'daily',
            'time'          => '09:00',
            'day'           => 'monday',
            'date'          => '1',
            'retentionDays' => 30,
        ]);
    }

    private function runRestoreFromFile(string $filePath, string $ext): void
    {
        $connection = config('database.default');
        $dbConfig   = config("database.connections.{$connection}");

        $sqlFile = $filePath;

        if ($ext === 'zip') {
            $zip    = new \ZipArchive();
            $tmpDir = sys_get_temp_dir() . '/restore_' . uniqid();
            mkdir($tmpDir, 0755, true);

            if ($zip->open($filePath) !== true) {
                throw new \RuntimeException('Cannot open zip file.');
            }
            $zip->extractTo($tmpDir);
            $zip->close();

            $sqlFile = collect(glob("{$tmpDir}/**/*.sql", GLOB_BRACE))
                ->merge(glob("{$tmpDir}/*.sql"))
                ->first();

            if (!$sqlFile) {
                throw new \RuntimeException('No SQL dump found inside the zip.');
            }
        }

        if (Str::endsWith($sqlFile, '.gz')) {
            $decompressed = Str::replaceLast('.gz', '', $sqlFile);
            file_put_contents($decompressed, gzdecode(file_get_contents($sqlFile)));
            $sqlFile = $decompressed;
        }

        if ($dbConfig['driver'] !== 'mysql') {
            throw new \RuntimeException('Only MySQL restore is supported at this time.');
        }

        $dumpBin = rtrim(config("database.connections.{$connection}.dump.dump_binary_path", ''), '/\\');
        $mysql   = $dumpBin ? $dumpBin . DIRECTORY_SEPARATOR . 'mysql.exe' : 'mysql';

        $cmd = sprintf(
            '"%s" --host=%s --port=%s --user=%s --password=%s %s < "%s" 2>&1',
            $mysql,
            $dbConfig['host'],
            $dbConfig['port'] ?? '3306',
            $dbConfig['username'],
            $dbConfig['password'],
            $dbConfig['database'],
            $sqlFile
        );

        exec($cmd, $output, $returnCode);

        if ($returnCode !== 0) {
            throw new \RuntimeException('mysql restore command failed: ' . implode("\n", $output));
        }
    }

    private function formatBytes(int $bytes): string
    {
        if ($bytes >= 1073741824) return round($bytes / 1073741824, 2) . ' GB';
        if ($bytes >= 1048576)    return round($bytes / 1048576, 2) . ' MB';
        if ($bytes >= 1024)       return round($bytes / 1024, 2) . ' KB';
        return $bytes . ' B';
    }
}
