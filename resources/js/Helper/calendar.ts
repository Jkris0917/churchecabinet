import { useState, useMemo } from 'react';
import { router } from '@inertiajs/react';
import { toast } from 'sonner';
import Swal from 'sweetalert2';
import { Schedule } from '@/types';

export type ViewMode = 'day' | 'week' | 'month' | 'year';

export interface CalendarDay {
    date: Date;
    isCurrentMonth: boolean;
    isToday: boolean;
    schedules: Schedule[];
}

/** Format a Date as YYYY-MM-DD using LOCAL time */
export const toLocalDateStr = (d: Date): string => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
};

/**
 * Parse a datetime string as LOCAL time.
 * MySQL returns "2026-02-23 08:00:00". Strip T/Z so JS parses as local.
 */
export const parseLocalDate = (str: string): Date => {
    const normalized = str.replace('T', ' ').replace('Z', '').split('.')[0];
    return new Date(normalized);
};

export default function useCalendar(schedules: Schedule[] = []) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
    const [viewMode, setViewMode] = useState<ViewMode>('month');

    const today = new Date();

    const parsedSchedules = useMemo(() =>
        schedules.map(s => ({
            ...s,
            startDate: parseLocalDate(s.start),
            endDate: parseLocalDate(s.end),
        })), [schedules]);

    // ── Booked dates set ──
    const bookedDates = useMemo(() => {
        const dates = new Set<string>();
        parsedSchedules.forEach(s => {
            const cursor = new Date(s.startDate);
            cursor.setHours(0, 0, 0, 0);
            const end = new Date(s.endDate);
            end.setHours(0, 0, 0, 0);
            while (cursor <= end) {
                dates.add(toLocalDateStr(cursor));
                cursor.setDate(cursor.getDate() + 1);
            }
        });
        return dates;
    }, [parsedSchedules]);

    const isDateBooked = (date: Date) => bookedDates.has(toLocalDateStr(date));

    // ── Monthly calendar grid ──
    const calendarDays = useMemo((): CalendarDay[] => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);

        const start = new Date(firstDay);
        start.setDate(start.getDate() - start.getDay());

        const end = new Date(lastDay);
        end.setDate(end.getDate() + (6 - end.getDay()));

        const days: CalendarDay[] = [];
        const cursor = new Date(start);

        while (cursor <= end) {
            const dateStr = toLocalDateStr(cursor);
            const daySchedules = parsedSchedules.filter(s =>
                dateStr >= toLocalDateStr(s.startDate) && dateStr <= toLocalDateStr(s.endDate)
            );
            days.push({
                date: new Date(cursor),
                isCurrentMonth: cursor.getMonth() === month,
                isToday: cursor.toDateString() === today.toDateString(),
                schedules: daySchedules,
            });
            cursor.setDate(cursor.getDate() + 1);
        }
        return days;
    }, [currentDate, parsedSchedules]);

    // ── Week days (7 days starting from Sunday of current week) ──
    const weekDays = useMemo((): CalendarDay[] => {
        const base = selectedDate ?? currentDate;
        const sunday = new Date(base);
        sunday.setDate(sunday.getDate() - sunday.getDay());
        sunday.setHours(0, 0, 0, 0);

        return Array.from({ length: 7 }, (_, i) => {
            const d = new Date(sunday);
            d.setDate(d.getDate() + i);
            const dateStr = toLocalDateStr(d);
            return {
                date: d,
                isCurrentMonth: d.getMonth() === currentDate.getMonth(),
                isToday: d.toDateString() === today.toDateString(),
                schedules: parsedSchedules.filter(s =>
                    dateStr >= toLocalDateStr(s.startDate) && dateStr <= toLocalDateStr(s.endDate)
                ),
            };
        });
    }, [currentDate, selectedDate, parsedSchedules]);

    // ── Year months ──
    const yearMonths = useMemo(() => {
        const year = currentDate.getFullYear();
        return Array.from({ length: 12 }, (_, monthIdx) => {
            const firstDay = new Date(year, monthIdx, 1);
            const lastDay = new Date(year, monthIdx + 1, 0);
            const start = new Date(firstDay);
            start.setDate(start.getDate() - start.getDay());
            const end = new Date(lastDay);
            end.setDate(end.getDate() + (6 - end.getDay()));

            const days: CalendarDay[] = [];
            const cursor = new Date(start);
            while (cursor <= end) {
                const dateStr = toLocalDateStr(cursor);
                days.push({
                    date: new Date(cursor),
                    isCurrentMonth: cursor.getMonth() === monthIdx,
                    isToday: cursor.toDateString() === today.toDateString(),
                    schedules: parsedSchedules.filter(s =>
                        dateStr >= toLocalDateStr(s.startDate) && dateStr <= toLocalDateStr(s.endDate)
                    ),
                });
                cursor.setDate(cursor.getDate() + 1);
            }
            return { month: monthIdx, year, days };
        });
    }, [currentDate, parsedSchedules]);

    // ── Selected day schedules ──
    const selectedDaySchedules = useMemo(() => {
        if (!selectedDate) return [];
        const dateStr = toLocalDateStr(selectedDate);
        return parsedSchedules.filter(s =>
            dateStr >= toLocalDateStr(s.startDate) && dateStr <= toLocalDateStr(s.endDate)
        );
    }, [selectedDate, parsedSchedules]);

    // ── Navigation ──
    const navigate = (direction: 1 | -1) => {
        setCurrentDate(d => {
            const next = new Date(d);
            if (viewMode === 'day') next.setDate(next.getDate() + direction);
            else if (viewMode === 'week') next.setDate(next.getDate() + direction * 7);
            else if (viewMode === 'month') next.setMonth(next.getMonth() + direction);
            else if (viewMode === 'year') next.setFullYear(next.getFullYear() + direction);
            return next;
        });
    };

    const goToPrev = () => navigate(-1);
    const goToNext = () => navigate(1);

    const goToToday = () => {
        setCurrentDate(new Date());
        setSelectedDate(new Date());
    };

    // Legacy aliases
    const goToPrevMonth = goToPrev;
    const goToNextMonth = goToNext;

    const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

    const viewLabel = useMemo(() => {
        if (viewMode === 'day') {
            return (selectedDate ?? currentDate).toLocaleDateString('default', {
                weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
            });
        }
        if (viewMode === 'week') {
            const sunday = new Date(currentDate);
            sunday.setDate(sunday.getDate() - sunday.getDay());
            const saturday = new Date(sunday);
            saturday.setDate(saturday.getDate() + 6);
            const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
            return `${sunday.toLocaleDateString('default', opts)} – ${saturday.toLocaleDateString('default', { ...opts, year: 'numeric' })}`;
        }
        if (viewMode === 'year') return String(currentDate.getFullYear());
        return monthName;
    }, [viewMode, currentDate, selectedDate]);

    // ── Delete with SweetAlert2 + toast ──
    const deleteSchedule = async (id: number, name: string) => {
        const result = await Swal.fire({
            title: 'Delete Schedule?',
            html: `<span style="color:#64748b">Are you sure you want to delete <strong style="color:#0f172a">"${name}"</strong>? This action cannot be undone.</span>`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, delete it',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#94a3b8',
            customClass: {
                popup: 'rounded-2xl shadow-2xl',
                confirmButton: 'rounded-xl font-semibold',
                cancelButton: 'rounded-xl font-semibold',
            },
        });

        if (result.isConfirmed) {
            router.delete(route('admin.schedules.destroy', id), {
                onSuccess: () => {
                    toast.success('Schedule deleted', {
                        description: `"${name}" has been removed.`,
                        duration: 3000,
                    });
                },
                onError: () => {
                    toast.error('Failed to delete', {
                        description: 'Something went wrong. Please try again.',
                    });
                },
            });
        }
    };

    return {
        currentDate,
        selectedDate,
        setSelectedDate,
        calendarDays,
        weekDays,
        yearMonths,
        selectedDaySchedules,
        goToPrev,
        goToNext,
        goToPrevMonth,
        goToNextMonth,
        goToToday,
        monthName,
        viewLabel,
        isDateBooked,
        bookedDates,
        viewMode,
        setViewMode,
        deleteSchedule,
    };
}
