import { useState, useMemo } from 'react';
import { Head } from '@inertiajs/react';
import { CalendarDays } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import Authenticated from '@/Layouts/AuthenticatedLayout';

import { Breadcrumb, Schedule, Category } from '@/types';
import { parseLocalDate, toLocalDateStr } from '@/Helper/calendar';
import { BookedSlot } from './DateTimePicker';
import CalendarTable from './CalendarTable';
import CalendarForm from './CalendarForm';

interface Props {
    schedules: Schedule[];
    categories: Category[];
}

const breadcrumbs: Breadcrumb[] = [
    { title: 'Calendar', href: route('admin.calendar') }
];

const WORK_START = 8 * 60;
const WORK_END = 17 * 60;
const LUNCH_START = 12 * 60;
const LUNCH_END = 13 * 60;

const PALETTE = [
    '#3b82f6',
    '#22c55e',
    '#ef4444',
    '#f59e0b',
    '#8b5cf6',
    '#ec4899',
    '#14b8a6',
    '#f97316',
];

export default function CalendarIndex({ schedules, categories }: Props) {
    const [showForm, setShowForm] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);

    const bookedSlots = useMemo((): BookedSlot[] => {
        const slots: BookedSlot[] = [];

        schedules.forEach(s => {
            const start = parseLocalDate(s.start);
            const end = parseLocalDate(s.end);

            const cursor = new Date(start);
            cursor.setHours(0, 0, 0, 0);
            const endDay = new Date(end);
            endDay.setHours(0, 0, 0, 0);

            while (cursor <= endDay) {
                const dateStr = toLocalDateStr(cursor);
                const isFirstDay = toLocalDateStr(cursor) === toLocalDateStr(start);
                const isLastDay = toLocalDateStr(cursor) === toLocalDateStr(end);

                const dayStart = isFirstDay
                    ? Math.max(start.getHours() * 60 + start.getMinutes(), WORK_START)
                    : WORK_START;

                const dayEnd = isLastDay
                    ? Math.min(end.getHours() * 60 + end.getMinutes(), WORK_END)
                    : WORK_END;

                if (dayStart < dayEnd) {
                    if (dayStart < LUNCH_START && dayEnd > LUNCH_END) {
                        slots.push({ date: dateStr, startMinutes: dayStart, endMinutes: LUNCH_START });
                        slots.push({ date: dateStr, startMinutes: LUNCH_END, endMinutes: dayEnd });
                    } else if (dayEnd <= LUNCH_START || dayStart >= LUNCH_END) {
                        slots.push({ date: dateStr, startMinutes: dayStart, endMinutes: dayEnd });
                    }
                }

                cursor.setDate(cursor.getDate() + 1);
            }
        });

        return slots;
    }, [schedules]);

    const openCreate = (_date?: Date) => { setEditingSchedule(null); setShowForm(true); };
    const openEdit = (s: Schedule) => { setEditingSchedule(s); setShowForm(true); };
    const closeForm = () => { setShowForm(false); setEditingSchedule(null); };

    const handleSuccess = (isEdit: boolean) => {
        closeForm();
        toast.success(isEdit ? 'Schedule updated!' : 'Schedule created!', {
            description: isEdit ? 'Your changes have been saved.' : 'New schedule has been added to the calendar.',
            duration: 3000,
        });
    };

    return (
        <Authenticated breadcrumbs={breadcrumbs}>
            <Head title="Church Calendar" />

            <Toaster
                position="top-right"
                richColors
                toastOptions={{ style: { borderRadius: '12px', fontSize: '13px' } }}
            />

            {/* Header */}
            <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600
                    flex items-center justify-center shadow-lg shadow-sky-300/30 dark:shadow-sky-900/40 flex-shrink-0">
                    <CalendarDays size={18} className="text-white sm:hidden" />
                    <CalendarDays size={20} className="text-white hidden sm:block" />
                </div>
                <div>
                    <h1 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100">Church Schedule</h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Manage all church activities and events</p>
                </div>
            </div>

            {/* Stats — 2 cols on mobile, 4 on sm+ */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-4">
                {[
                    { label: 'Total Schedules', value: schedules.length },
                    { label: 'Categories', value: categories.length },
                    {
                        label: 'This Month',
                        value: schedules.filter(s => {
                            const d = parseLocalDate(s.start); const now = new Date();
                            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
                        }).length,
                    },
                    { label: 'Upcoming', value: schedules.filter(s => parseLocalDate(s.start) > new Date()).length },
                ].map(stat => (
                    <div key={stat.label}
                        className="bg-white/70 dark:bg-[#1a2535]/70 backdrop-blur-sm
                            border border-sky-100 dark:border-slate-700/50 rounded-xl px-3 sm:px-4 py-3 shadow-sm">
                        <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 leading-tight">{stat.label}</p>
                        <p className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100 mt-0.5">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Categories row — shown below stats */}
            {categories.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-4
                    bg-white/70 dark:bg-[#1a2535]/70 backdrop-blur-sm
                    border border-sky-100 dark:border-slate-700/50
                    rounded-xl px-4 py-2.5 shadow-sm">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 flex-shrink-0">
                        Categories
                    </span>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                        {categories.map((cat, i) => (
                            <div key={cat.id} className="flex items-center gap-1.5">
                                <span
                                    className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                                    style={{ backgroundColor: PALETTE[i % PALETTE.length] }}
                                />
                                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                                    {cat.name}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <CalendarTable
                schedules={schedules}
                categories={categories}
                onEdit={openEdit}
                onNew={openCreate}
            />

            {showForm && (
                <CalendarForm
                    schedule={editingSchedule}
                    categories={categories}
                    bookedSlots={bookedSlots}
                    onClose={closeForm}
                    onSuccess={() => handleSuccess(!!editingSchedule)}
                />
            )}
        </Authenticated>
    );
}
