<?php

namespace App\Http\Controllers;

use App\Models\Member;
use App\Models\Schedule;
use App\Models\File;
use App\Models\Category;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index()
    {
        $now = Carbon::now();
        $startOfMonth = $now->copy()->startOfMonth();

        // ── Stat counts ────────────────────────────────────────────────────────
        $totalMembers     = Member::count();
        $totalSchedules   = Schedule::count();
        $totalFiles       = File::count();
        $totalCategories  = Category::count();

        $newMembersThisMonth  = Member::where('joined', '>=', $startOfMonth)->count();
        $schedulesThisMonth   = Schedule::where('created_at', '>=', $startOfMonth)->count();

        // ── Recent Members (last 6) ────────────────────────────────────────────
        $recentMembers = Member::with('status')
            ->orderBy('created_at', 'desc')
            ->limit(6)
            ->get()
            ->map(fn($m) => [
                'id'     => $m->id,
                'fname'  => $m->fname,
                'lname'  => $m->lname,
                'gender' => $m->gender,
                'age'    => $m->age,
                'joined' => $m->joined,
                'status' => $m->status ? ['name' => $m->status->name] : null,
            ]);

        // ── Upcoming Schedules (next 5) ────────────────────────────────────────
        $upcomingSchedules = Schedule::with('category')
            ->where('start', '>=', $now)
            ->orderBy('start', 'asc')
            ->limit(5)
            ->get()
            ->map(fn($s) => [
                'id'          => $s->id,
                'name'        => $s->name,
                'start'       => $s->start,
                'end'         => $s->end,
                'description' => $s->description,
                'category'    => $s->category ? ['name' => $s->category->name] : null,
            ]);

        // ── Members by Status ──────────────────────────────────────────────────
        $membersByStatus = Member::with('status')
            ->get()
            ->groupBy('status_id')
            ->map(fn($group) => [
                'name'  => optional($group->first()->status)->name ?? 'Unknown',
                'count' => $group->count(),
            ])
            ->values();

        // ── Members by Gender ──────────────────────────────────────────────────
        $membersByGender = Member::selectRaw('gender, COUNT(*) as count')
            ->groupBy('gender')
            ->get()
            ->map(fn($row) => [
                'gender' => $row->gender,
                'count'  => (int) $row->count,
            ]);

        return Inertia::render('Dashboard', [
            'stats' => [
                'totalMembers'        => $totalMembers,
                'totalSchedules'      => $totalSchedules,
                'totalFiles'          => $totalFiles,
                'totalCategories'     => $totalCategories,
                'newMembersThisMonth' => $newMembersThisMonth,
                'schedulesThisMonth'  => $schedulesThisMonth,
            ],
            'recentMembers'     => $recentMembers,
            'upcomingSchedules' => $upcomingSchedules,
            'membersByStatus'   => $membersByStatus,
            'membersByGender'   => $membersByGender,
        ]);
    }
}
