<?php

namespace App\Http\Controllers;

use App\Models\File;
use App\Models\Member;
use App\Models\Schedule;
use App\Models\Status;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    // ─── Inertia pages ────────────────────────────────────────────────────────

    public function analysis(Request $request): Response
    {
        $period = $request->query('period', 'daily');
        $age    = $request->query('age');
        $gender = $request->query('gender');
        $joined = $request->query('joined');

        return Inertia::render('Report/ReportAnalysis', [
            'initialPeriod'  => $period,
            'filterAge'      => $age,
            'filterGender'   => $gender,
            'filterJoined'   => $joined,
            'dedicationData' => $this->getMemberData('dedication', $period, $age, $gender, $joined),
            'baptismalData'  => $this->getMemberData('baptismal',  $period, $age, $gender, $joined),
            'filesData'      => $this->getFilesData($period),
            'schedulesData'  => $this->getSchedulesData($period),
        ]);
    }

    /**
     * Print preview page — passes full record arrays to ReportPrint.
     * Route: GET /reports/print/{type}?period=daily&age=...&gender=...&joined=...
     */
    public function print(Request $request, string $type): Response
    {
        $period = $request->query('period', 'daily');
        $age    = $request->query('age');
        $gender = $request->query('gender');
        $joined = $request->query('joined');

        $data = match ($type) {
            'dedication' => $this->getMemberRecords('dedication', $period, $age, $gender, $joined),
            'baptismal'  => $this->getMemberRecords('baptismal',  $period, $age, $gender, $joined),
            'files'      => $this->getFileRecords($period),
            'schedules'  => $this->getScheduleRecords($period),
            default      => [],
        };

        return Inertia::render('Report/ReportPrint', [
            'type'         => $type,
            'period'       => $period,
            'filterAge'    => $age,
            'filterGender' => $gender,
            'filterJoined' => $joined,
            'generatedAt'  => now()->toDateTimeString(),
            // Spread only the key that exists (members / files / schedules)
            // The others will be absent from props → React defaults them to []
            ...$data,
        ]);
    }

    // ─── JSON endpoints ───────────────────────────────────────────────────────

    public function memberDedication(Request $request)
    {
        $period = $request->query('period', 'daily');
        $age    = $request->query('age');
        $gender = $request->query('gender');
        $joined = $request->query('joined');

        return response()->json([
            'summary' => $this->getMemberData('dedication', $period, $age, $gender, $joined),
            'records' => $this->getMemberRecords('dedication', $period, $age, $gender, $joined)['members'],
        ]);
    }

    public function memberBaptismal(Request $request)
    {
        $period = $request->query('period', 'daily');
        $age    = $request->query('age');
        $gender = $request->query('gender');
        $joined = $request->query('joined');

        return response()->json([
            'summary' => $this->getMemberData('baptismal', $period, $age, $gender, $joined),
            'records' => $this->getMemberRecords('baptismal', $period, $age, $gender, $joined)['members'],
        ]);
    }

    public function files(Request $request)
    {
        $period = $request->query('period', 'daily');

        return response()->json([
            'summary' => $this->getFilesData($period),
            'records' => $this->getFileRecords($period)['files'],
        ]);
    }

    public function schedules(Request $request)
    {
        $period = $request->query('period', 'daily');

        return response()->json([
            'summary' => $this->getSchedulesData($period),
            'records' => $this->getScheduleRecords($period)['schedules'],
        ]);
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    /**
     * Date range for the given period.
     * Used for: members.created_at, files.created_at, schedules.start
     */
    private function dateRange(string $period): array
    {
        return match ($period) {
            'weekly' => [Carbon::now()->startOfWeek(), Carbon::now()->endOfWeek()],
            'yearly' => [Carbon::now()->startOfYear(), Carbon::now()->endOfYear()],
            default  => [Carbon::today()->startOfDay(), Carbon::today()->endOfDay()],
        };
    }

    /**
     * Resolve status_id for a report type by looking up the statuses table.
     * Falls back to a LIKE search so capitalisation differences don't matter.
     */
    private function statusIdFor(string $type): ?int
    {
        // Match the actual names in your `statuses` table
        $name = match ($type) {
            'dedication' => 'Dedication',
            'baptismal'  => 'Baptismal',
            default      => null,
        };

        if (!$name) return null;

        $status = Status::whereRaw('LOWER(name) = ?', [strtolower($name)])->first();
        return $status?->id;
    }

    /**
     * Age filter — supports "18-25", "18–25" (en-dash), "60+", "All Ages".
     */
    private function applyAgeFilter($query, ?string $age)
    {
        if (!$age || $age === 'All Ages') return $query;

        if (str_ends_with($age, '+')) {
            return $query->where('age', '>=', (int) rtrim($age, '+'));
        }

        $parts = preg_split('/[–\-]/', $age);
        if (count($parts) === 2) {
            return $query->whereBetween('age', [(int) trim($parts[0]), (int) trim($parts[1])]);
        }

        return $query;
    }

    /**
     * "Joined" dropdown filter — applies to the members.joined date column.
     */
    private function applyJoinedFilter($query, ?string $joined)
    {
        return match ($joined) {
            'This Month'    => $query->whereMonth('joined', Carbon::now()->month)
                ->whereYear('joined',  Carbon::now()->year),
            'Last 3 Months' => $query->where('joined', '>=', Carbon::now()->subMonths(3)),
            'This Year'     => $query->whereYear('joined', Carbon::now()->year),
            default         => $query,   // "All Time" or null → no filter
        };
    }

    /**
     * Base member query.
     *
     * Period scopes by created_at (when the record was entered into the system).
     * The "Joined" dropdown separately filters by the members.joined date column.
     */
    private function memberQuery(string $type, string $period, ?string $age, ?string $gender, ?string $joined)
    {
        [$from, $to] = $this->dateRange($period);
        $statusId    = $this->statusIdFor($type);

        $query = Member::with('status')
            ->whereBetween('created_at', [$from, $to]);  // ← scope by ENTRY date, not joined date

        // Filter by status
        if ($statusId) {
            $query->where('status_id', $statusId);
        }

        // Gender filter
        if ($gender && $gender !== 'All Genders') {
            $query->where('gender', $gender);
        }

        // Age filter
        $query = $this->applyAgeFilter($query, $age);

        // Joined date filter (the dropdown — separate from the period)
        $query = $this->applyJoinedFilter($query, $joined);

        return $query;
    }

    private function getMemberData(string $type, string $period, ?string $age, ?string $gender, ?string $joined): array
    {
        $all    = $this->memberQuery($type, $period, $age, $gender, $joined)->get(['id', 'fname', 'lname', 'age', 'gender', 'joined']);
        $male   = $all->where('gender', 'Male')->count();
        $female = $all->where('gender', 'Female')->count();
        $avgAge = $all->isNotEmpty() ? (int) round($all->avg('age')) : 0;

        $recent = $this->memberQuery($type, $period, $age, $gender, $joined)
            ->latest('joined')
            ->take(5)
            ->get(['fname', 'lname'])
            ->map(fn($m) => "{$m->fname} {$m->lname}")
            ->toArray();

        return [
            'total'  => $all->count(),
            'male'   => $male,
            'female' => $female,
            'avgAge' => $avgAge,
            'recent' => $recent,
        ];
    }

    private function getMemberRecords(string $type, string $period, ?string $age, ?string $gender, ?string $joined): array
    {
        $records = $this->memberQuery($type, $period, $age, $gender, $joined)
            ->orderBy('lname')
            ->get()
            ->map(fn($m) => [
                'id'       => $m->id,
                'fname'    => $m->fname,
                'mname'    => $m->mname,
                'lname'    => $m->lname,
                'suffix'   => $m->suffix,
                'bday'     => $m->bday,
                'age'      => $m->age,
                'gender'   => $m->gender,
                'location' => $m->location,
                'mother'   => $m->mother,
                'father'   => $m->father,
                'joined'   => $m->joined,
                'status'   => $m->status ? ['id' => $m->status->id, 'name' => $m->status->name] : null,
            ])
            ->toArray();

        return ['members' => $records];
    }

    // ─── Files ────────────────────────────────────────────────────────────────

    private function filesQuery(string $period)
    {
        [$from, $to] = $this->dateRange($period);
        return File::whereBetween('created_at', [$from, $to]);
    }

    private function getFilesData(string $period): array
    {
        $all   = $this->filesQuery($period)->get(['id', 'size', 'type', 'mime_type']);
        $onlyF = $all->where('type', 'file');
        $onlyD = $all->where('type', 'folder');

        $types = $onlyF->groupBy(function ($f) {
            if (!$f->mime_type)                          return 'Other';
            if (str_contains($f->mime_type, 'pdf'))      return 'PDF';
            if (str_contains($f->mime_type, 'image'))    return 'Image';
            if (
                str_contains($f->mime_type, 'word') ||
                str_contains($f->mime_type, 'document')
            ) return 'Document';
            return 'Other';
        })->map->count()->toArray();

        return [
            'uploaded'  => $onlyF->count(),
            'folders'   => $onlyD->count(),
            'totalSize' => $onlyF->sum('size'),
            'types'     => $types,
        ];
    }

    private function getFileRecords(string $period): array
    {
        $records = $this->filesQuery($period)
            ->orderByDesc('created_at')
            ->get()
            ->map(fn($f) => [
                'id'         => $f->id,
                'name'       => $f->name,
                'file_name'  => $f->file_name,
                'file_path'  => $f->file_path,
                'mime_type'  => $f->mime_type,
                'size'       => $f->size,
                'type'       => $f->type,
                'parent_id'  => $f->parent_id,
                'created_at' => $f->created_at,
            ])
            ->toArray();

        return ['files' => $records];
    }

    // ─── Schedules ────────────────────────────────────────────────────────────

    private function schedulesQuery(string $period)
    {
        [$from, $to] = $this->dateRange($period);
        return Schedule::with('category')->whereBetween('start', [$from, $to]);
    }

    private function getSchedulesData(string $period): array
    {
        $all = $this->schedulesQuery($period)->get();

        return [
            'total'      => $all->count(),
            'byCategory' => $all
                ->groupBy(fn($s) => $s->category?->name ?? 'Uncategorized')
                ->map->count()
                ->toArray(),
        ];
    }

    private function getScheduleRecords(string $period): array
    {
        $records = $this->schedulesQuery($period)
            ->orderBy('start')
            ->get()
            ->map(fn($s) => [
                'id'          => $s->id,
                'name'        => $s->name,
                'start'       => $s->start,
                'end'         => $s->end,
                'description' => $s->description,
                'category'    => $s->category
                    ? ['id' => $s->category->id, 'name' => $s->category->name]
                    : null,
            ])
            ->toArray();

        return ['schedules' => $records];
    }
}
