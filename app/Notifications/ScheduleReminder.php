<?php

namespace App\Notifications;

use App\Models\Schedule;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class ScheduleReminder extends Notification
{
    use Queueable;

    public function __construct(
        public Schedule $schedule,
        public string $type // 'upcoming' | 'today'
    ) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $daysLeft = now()->startOfDay()->diffInDays(\Carbon\Carbon::parse($this->schedule->start)->startOfDay());

        return [
            'schedule_id'   => $this->schedule->id,
            'schedule_name' => $this->schedule->name,
            'start'         => $this->schedule->start,
            'category'      => $this->schedule->category?->name,
            'type'          => $this->type,
            'message'       => $this->type === 'today'
                ? "📅 \"{$this->schedule->name}\" is happening today!"
                : "⏰ \"{$this->schedule->name}\" starts in {$daysLeft} day(s).",
        ];
    }
}
