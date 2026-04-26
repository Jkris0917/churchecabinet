<?php

namespace App\Console\Commands;

use App\Models\Schedule;
use App\Models\User;
use App\Notifications\ScheduleReminder;
use Carbon\Carbon;
use Illuminate\Console\Command;

class CheckScheduleNotifications extends Command
{
    protected $signature   = 'schedules:notify';
    protected $description = 'Send notifications for upcoming and today\'s schedules';

    public function handle(): void
    {
        $today   = Carbon::today();
        $in5Days = Carbon::today()->addDays(5);
        $users   = User::all();

        // Schedules starting from today up to and including the 5th day ahead
        $schedules = Schedule::with('category')
            ->whereDate('start', '>=', $today)
            ->whereDate('start', '<=', $in5Days)
            ->get();

        foreach ($users as $user) {
            foreach ($schedules as $schedule) {
                $scheduleDate = Carbon::parse($schedule->start)->startOfDay();
                $type         = $scheduleDate->isSameDay($today) ? 'today' : 'upcoming';

                // Avoid duplicate notifications (same schedule + type on same day)
                $alreadyNotified = $user->notifications()
                    ->where('type', \App\Notifications\ScheduleReminder::class)
                    ->whereDate('created_at', $today)
                    ->whereJsonContains('data->schedule_id', $schedule->id)
                    ->whereJsonContains('data->type', $type)
                    ->exists();

                if (!$alreadyNotified) {
                    $user->notify(new ScheduleReminder($schedule, $type));
                }
            }
        }

        $todayCount    = $schedules->filter(fn($s) => Carbon::parse($s->start)->isToday())->count();
        $upcomingCount = $schedules->count() - $todayCount;

        $this->info("Notifications sent: {$todayCount} today, {$upcomingCount} upcoming (days 1–5).");
    }
}
