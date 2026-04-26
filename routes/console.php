<?php

use Illuminate\Support\Facades\Schedule;

$config = cache()->get('backup_schedule', ['enabled' => false]);

if ($config['enabled'] ?? false) {
    $job = match ($config['frequency'] ?? 'daily') {
        'weekly'  => Schedule::command('backup:run --only-db')
            ->weeklyOn(
                dayToNumber($config['day'] ?? 'monday'),
                $config['time'] ?? '09:00'
            ),
        'monthly' => Schedule::command('backup:run --only-db')
            ->monthlyOn(
                (int) ($config['date'] ?? 1),
                $config['time'] ?? '09:00'
            ),
        default   => Schedule::command('backup:run --only-db')
            ->dailyAt($config['time'] ?? '09:00'),
    };

    // Auto-clean old backups
    Schedule::command('backup:clean')->dailyAt('01:00');
}

function dayToNumber(string $day): int
{
    return match (strtolower($day)) {
        'monday'    => 1,
        'tuesday'   => 2,
        'wednesday' => 3,
        'thursday'  => 4,
        'friday'    => 5,
        'saturday'  => 6,
        default     => 0,
    };
}

Schedule::command('schedules:notify')->everyMinute();
