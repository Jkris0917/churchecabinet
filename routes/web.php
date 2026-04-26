<?php

use App\Http\Controllers\BackupRestoreController;
use App\Http\Controllers\CertificateController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FileController;
use App\Http\Controllers\MemberController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\ScheduleController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome');
});


Route::middleware(['auth', 'role:admin'])->prefix('admin')->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('admin.dashboard');
    Route::get('church-statuses', fn() => Inertia::render('Status/StatusIndex'))->name('admin.statuses');
    Route::get('calendar-categories', fn() => Inertia::render('Category/CategoryIndex'))->name('admin.categories');
    Route::get('members', fn() => Inertia::render('Member/MemberIndex'))->name('admin.members');
    Route::get('backup-restore', [BackupRestoreController::class, 'index'])->name('admin.backup-restore');
    Route::prefix('backup')->name('backup.')->group(function () {
        Route::post('/create',               [BackupRestoreController::class, 'create'])->name('create');
        Route::get('/download/{filename}',   [BackupRestoreController::class, 'download'])->name('download');
        Route::delete('/{filename}',         [BackupRestoreController::class, 'destroy'])->name('destroy');
        Route::post('/restore',              [BackupRestoreController::class, 'restore'])->name('restore');
        Route::post('/restore/{filename}',   [BackupRestoreController::class, 'restoreFromHistory'])->name('restore.history');
        Route::post('/schedule',             [BackupRestoreController::class, 'saveSchedule'])->name('schedule.save');
    });
});

Route::middleware(['auth', 'role:user'])->prefix('user')->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('User/Dashboard');
    })->name('user.dashboard');
});
Route::middleware(['auth', 'verified'])->prefix('reports')->name('reports.')->group(function () {
    Route::get('/analysis',        [ReportController::class, 'analysis'])->name('analysis');
    Route::get('/print/{type}',    [ReportController::class, 'print'])->name('print')
        ->where('type', 'dedication|baptismal|files|schedules');
    Route::prefix('data')->name('data.')->group(function () {
        Route::get('/dedication', [ReportController::class, 'memberDedication'])->name('dedication');
        Route::get('/baptismal',  [ReportController::class, 'memberBaptismal'])->name('baptismal');
        Route::get('/files',      [ReportController::class, 'files'])->name('files');
        Route::get('/schedules',  [ReportController::class, 'schedules'])->name('schedules');
    });
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    Route::get('/admin/files', [FileController::class, 'index'])->name('files.index');
    Route::get('/files/folder/{file}', [FileController::class, 'folder'])->name('files.folder');
    Route::post('/files', [FileController::class, 'store'])->name('files.store');
    Route::put('/files/{file}', [FileController::class, 'update'])->name('files.update');
    Route::delete('/files/{file}', [FileController::class, 'destroy'])->name('files.destroy');
    Route::get('/admin/calendar', [ScheduleController::class, 'index'])->name('admin.calendar');
    Route::post('/schedules', [ScheduleController::class, 'store'])->name('admin.schedules.store');
    Route::put('/schedules/{schedule}', [ScheduleController::class, 'update'])->name('admin.schedules.update');
    Route::delete('/schedules/{schedule}', [ScheduleController::class, 'destroy'])->name('admin.schedules.destroy');
    Route::get('/members/{member}/print/dedication', [MemberController::class, 'printDedication'])->name('members.print.dedication');
    Route::get('/members/{member}/print/baptismal', [MemberController::class, 'printBaptismal'])->name('members.print.baptismal');
    Route::post('/admin/certificates', [CertificateController::class, 'store'])
        ->name('certificates.store');
});
Route::middleware('auth')->group(function () {
    Route::post('/notifications/{id}/read', function (string $id) {
        auth()->user()->notifications()->findOrFail($id)->markAsRead();
        return back();
    })->name('notifications.read');

    Route::post('/notifications/read-all', function () {
        auth()->user()->unreadNotifications->markAsRead();
        return back();
    })->name('notifications.readAll');
    Route::get('/notifications/poll', [NotificationController::class, 'poll'])
        ->middleware('auth')->name('notifications.poll');
});


require __DIR__ . '/auth.php';
