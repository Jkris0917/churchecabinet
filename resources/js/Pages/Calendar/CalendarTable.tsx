import { useState, useRef } from 'react';
import {
    ChevronLeft, ChevronRight, CalendarDays, Clock,
    Tag, FileText, Edit2, Trash2, Plus, X, Grid3X3,
    Calendar, List, LayoutGrid, Menu, PanelLeftClose, PanelLeft
} from 'lucide-react';
import { Schedule, Category } from '@/types';
import useCalendar, { toLocalDateStr, ViewMode, CalendarDay } from '@/Helper/calendar';

interface CalendarTableProps {
    schedules: Schedule[];
    categories: Category[];
    onEdit: (schedule: Schedule) => void;
    onNew?: (date?: Date) => void;
}

const PALETTE = [
    { bg: '#3b82f6', light: 'rgba(59,130,246,0.12)' },
    { bg: '#22c55e', light: 'rgba(34,197,94,0.12)' },
    { bg: '#ef4444', light: 'rgba(239,68,68,0.12)' },
    { bg: '#f59e0b', light: 'rgba(245,158,11,0.12)' },
    { bg: '#8b5cf6', light: 'rgba(139,92,246,0.12)' },
    { bg: '#ec4899', light: 'rgba(236,72,153,0.12)' },
    { bg: '#14b8a6', light: 'rgba(20,184,166,0.12)' },
    { bg: '#f97316', light: 'rgba(249,115,22,0.12)' },
];

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

function getColor(categories: Category[], categoryId: number, idx: 'bg' | 'light' = 'bg') {
    const i = categories.findIndex(c => c.id === categoryId);
    return PALETTE[i < 0 ? 0 : i % PALETTE.length][idx];
}

function fmtTime(iso: string) {
    const normalized = iso.replace('T', ' ');
    const timePart = normalized.slice(11, 16);
    const [hStr, mStr] = timePart.split(':');
    const h = parseInt(hStr, 10);
    const m = parseInt(mStr, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour = h % 12 || 12;
    return `${hour.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} ${ampm}`;
}

function fmtDateShort(iso: string) {
    const normalized = iso.replace('T', ' ');
    const [year, month, day] = normalized.slice(0, 10).split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('default', { month: 'short', day: 'numeric' });
}

// ── Mini Month Calendar (left sidebar) ─────────────────────────────────────
function MiniCalendar({
    calendarDays, currentDate, selectedDate, setSelectedDate,
    goToPrev, goToNext, monthName, categories
}: {
    calendarDays: CalendarDay[];
    currentDate: Date;
    selectedDate: Date | null;
    setSelectedDate: (d: Date) => void;
    goToPrev: () => void;
    goToNext: () => void;
    monthName: string;
    categories: Category[];
}) {
    return (
        <div className="w-full select-none">
            <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                    {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                </span>
                <div className="flex gap-0.5">
                    <button onClick={goToPrev}
                        className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400">
                        <ChevronLeft size={14} />
                    </button>
                    <button onClick={goToNext}
                        className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400">
                        <ChevronRight size={14} />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-7 mb-1">
                {DAY_SHORT.map((d, i) => (
                    <div key={i} className={`text-center text-[10px] font-bold py-0.5
                        ${i === 0 ? 'text-red-400' : 'text-gray-400 dark:text-gray-500'}`}>
                        {d}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-y-0.5">
                {calendarDays.map((day, i) => {
                    const isSelected = selectedDate?.toDateString() === day.date.toDateString();
                    const isToday = day.isToday;
                    const isSun = day.date.getDay() === 0;
                    const hasEvents = day.schedules.length > 0;

                    return (
                        <button key={i}
                            onClick={() => setSelectedDate(day.date)}
                            className={`
                                relative aspect-square w-7 h-7 mx-auto flex items-center justify-center
                                text-[11px] font-medium rounded-full transition-all duration-100
                                ${!day.isCurrentMonth ? 'opacity-30' : ''}
                                ${isSelected
                                    ? 'bg-blue-600 text-white'
                                    : isToday
                                        ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 font-bold'
                                        : isSun
                                            ? 'text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20'
                                            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                }
                            `}
                        >
                            {day.date.getDate()}
                            {hasEvents && !isSelected && (
                                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-blue-500" />
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

// ── Schedule Card ──────────────────────────────────────────────────────────
function ScheduleCard({
    sched, categories, onEdit, onDelete, compact = false
}: {
    sched: Schedule;
    categories: Category[];
    onEdit: () => void;
    onDelete: () => void;
    compact?: boolean;
}) {
    const color = getColor(categories, sched.category_id);
    const lightColor = getColor(categories, sched.category_id, 'light');

    return (
        <div className="group flex items-stretch gap-0 rounded-xl overflow-hidden
            border border-gray-100 dark:border-gray-700/60
            hover:shadow-md transition-all duration-200"
            style={{ borderLeftColor: color, borderLeftWidth: 3 }}
        >
            <div className="flex-1 px-3 py-2.5" style={{ backgroundColor: lightColor }}>
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">{sched.name}</p>
                        {!compact && (
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5">
                                <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                    <Clock size={10} />{fmtTime(sched.start)} – {fmtTime(sched.end)}
                                </span>
                                {sched.category && (
                                    <span className="text-xs font-medium px-1.5 py-0.5 rounded-full text-white"
                                        style={{ backgroundColor: color }}>
                                        {sched.category.name}
                                    </span>
                                )}
                            </div>
                        )}
                        {compact && (
                            <span className="text-[10px] text-gray-400">{fmtTime(sched.start)}</span>
                        )}
                    </div>
                    <div className="flex gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <button onClick={onEdit}
                            className="p-1.5 rounded-lg hover:bg-white/80 dark:hover:bg-gray-700 text-gray-400 hover:text-blue-500 transition-colors">
                            <Edit2 size={12} />
                        </button>
                        <button onClick={onDelete}
                            className="p-1.5 rounded-lg hover:bg-white/80 dark:hover:bg-gray-700 text-gray-400 hover:text-red-500 transition-colors">
                            <Trash2 size={12} />
                        </button>
                    </div>
                </div>
                {!compact && sched.description && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 line-clamp-2">{sched.description}</p>
                )}
            </div>
        </div>
    );
}

// ── Day View ───────────────────────────────────────────────────────────────
function DayView({ day, categories, onEdit, onDelete, onNew }: {
    day: CalendarDay;
    categories: Category[];
    onEdit: (s: Schedule) => void;
    onDelete: (id: number, name: string) => void;
    onNew?: (date: Date) => void;
}) {
    return (
        <div className="flex flex-col gap-3 p-3 sm:p-4 overflow-y-auto h-full">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                        {day.date.toLocaleDateString('default', { weekday: 'long' })}
                    </p>
                    <p className={`text-2xl sm:text-3xl font-bold ${day.isToday ? 'text-blue-600' : 'text-gray-800 dark:text-gray-100'}`}>
                        {day.date.getDate()}
                    </p>
                </div>
                {onNew && (
                    <button onClick={() => onNew(day.date)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">
                        <Plus size={12} /> Add
                    </button>
                )}
            </div>

            <div className="flex-1 overflow-y-auto">
                {HOURS.map(h => {
                    const hourSchedules = day.schedules.filter(s => {
                        const normalized = s.start.replace('T', ' ');
                        const sh = parseInt(normalized.slice(11, 13), 10);
                        return sh === h;
                    });
                    return (
                        <div key={h} className="flex gap-2 sm:gap-3 min-h-[48px] border-t border-gray-100 dark:border-gray-700/50">
                            <span className="text-[10px] text-gray-400 w-8 sm:w-10 pt-1 text-right flex-shrink-0">
                                {h === 0 ? '' : `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`}
                            </span>
                            <div className="flex-1 py-0.5 flex flex-col gap-0.5">
                                {hourSchedules.map(s => (
                                    <ScheduleCard key={s.id} sched={s} categories={categories}
                                        onEdit={() => onEdit(s)} onDelete={() => onDelete(s.id, s.name)} compact />
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ── Week View ──────────────────────────────────────────────────────────────
function WeekView({ weekDays, categories, onEdit, onDelete, onNew, selectedDate, setSelectedDate }: {
    weekDays: CalendarDay[];
    categories: Category[];
    onEdit: (s: Schedule) => void;
    onDelete: (id: number, name: string) => void;
    onNew?: (date: Date) => void;
    selectedDate: Date | null;
    setSelectedDate: (d: Date) => void;
}) {
    return (
        <div className="flex flex-col h-full overflow-hidden">
            <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                {weekDays.map((day, i) => {
                    const isSelected = selectedDate?.toDateString() === day.date.toDateString();
                    return (
                        <div key={i} className="flex flex-col items-center py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50"
                            onClick={() => setSelectedDate(day.date)}>
                            <span className={`text-[9px] sm:text-[10px] font-bold uppercase ${i === 0 ? 'text-red-400' : 'text-gray-400'}`}>
                                <span className="hidden sm:inline">{DAY_LABELS[i].slice(0, 3)}</span>
                                <span className="sm:hidden">{DAY_SHORT[i]}</span>
                            </span>
                            <span className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-full text-xs sm:text-sm font-bold transition-colors
                                ${day.isToday ? 'bg-blue-600 text-white' : isSelected ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600' : 'text-gray-700 dark:text-gray-200'}`}>
                                {day.date.getDate()}
                            </span>
                            {day.schedules.length > 0 && (
                                <div className="flex gap-0.5 mt-0.5">
                                    {day.schedules.slice(0, 3).map((s, j) => (
                                        <span key={j} className="w-1 h-1 rounded-full"
                                            style={{ backgroundColor: getColor(categories, s.category_id) }} />
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-7 flex-1 overflow-y-auto divide-x divide-gray-100 dark:divide-gray-700/50">
                {weekDays.map((day, i) => (
                    <div key={i} className={`p-0.5 sm:p-1 flex flex-col gap-0.5 sm:gap-1 min-h-[300px] ${day.isToday ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''}`}>
                        {day.schedules.length === 0 && onNew && (
                            <button onClick={() => onNew(day.date)}
                                className="w-full h-full min-h-[60px] flex items-center justify-center opacity-0 hover:opacity-100
                                    text-gray-300 dark:text-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all">
                                <Plus size={14} />
                            </button>
                        )}
                        {day.schedules.map(s => (
                            <button key={s.id}
                                onClick={() => onEdit(s)}
                                className="w-full text-left rounded-md px-1 sm:px-1.5 py-0.5 sm:py-1 text-[9px] sm:text-[10px] font-semibold text-white truncate hover:opacity-80 transition-opacity"
                                style={{ backgroundColor: getColor(categories, s.category_id) }}>
                                <span className="hidden sm:inline"><Clock size={8} className="inline mr-0.5 opacity-80" /></span>
                                {s.name}
                            </button>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

// ── Month View ─────────────────────────────────────────────────────────────
function MonthView({ calendarDays, categories, onEdit, onDelete, onNew, selectedDate, setSelectedDate }: {
    calendarDays: CalendarDay[];
    categories: Category[];
    onEdit: (s: Schedule) => void;
    onDelete: (id: number, name: string) => void;
    onNew?: (date: Date) => void;
    selectedDate: Date | null;
    setSelectedDate: (d: Date) => void;
}) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return (
        <div className="flex flex-col h-full">
            <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                {DAY_LABELS.map((d, i) => (
                    <div key={d} className={`py-2 text-center text-[9px] sm:text-[11px] font-bold uppercase tracking-wider
                        ${i === 0 ? 'text-red-400' : 'text-gray-400 dark:text-gray-500'}`}>
                        <span className="sm:hidden">{d.slice(0, 1)}</span>
                        <span className="hidden sm:inline">{d}</span>
                    </div>
                ))}
            </div>

            <div className="flex-1 grid" style={{ gridTemplateRows: `repeat(${Math.ceil(calendarDays.length / 7)}, minmax(80px, 1fr))` }}>
                {Array.from({ length: Math.ceil(calendarDays.length / 7) }, (_, weekIdx) => (
                    <div key={weekIdx} className="grid grid-cols-7 border-b border-gray-100 dark:border-gray-700/40 last:border-b-0">
                        {calendarDays.slice(weekIdx * 7, weekIdx * 7 + 7).map((day, dayIdx) => {
                            const isPast = day.date < today && !day.isToday;
                            const isSelected = selectedDate?.toDateString() === day.date.toDateString();
                            const isSun = day.date.getDay() === 0;

                            return (
                                <div key={dayIdx}
                                    onClick={() => setSelectedDate(day.date)}
                                    className={`
                                        border-r border-gray-100 dark:border-gray-700/40 last:border-r-0
                                        p-0.5 sm:p-1 cursor-pointer group transition-colors
                                        ${!day.isCurrentMonth ? 'bg-gray-50/50 dark:bg-gray-800/20' : ''}
                                        ${isPast && day.isCurrentMonth ? 'opacity-60' : ''}
                                        hover:bg-blue-50/40 dark:hover:bg-blue-900/10
                                    `}
                                >
                                    <div className="flex items-center justify-between mb-0.5">
                                        <span className={`
                                            w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center rounded-full text-[10px] sm:text-xs font-semibold
                                            ${day.isToday ? 'bg-blue-600 text-white' :
                                                isSelected ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300' :
                                                    isSun ? 'text-red-400' : 'text-gray-600 dark:text-gray-300'}
                                            ${!day.isCurrentMonth ? 'text-gray-400 dark:text-gray-600' : ''}
                                        `}>
                                            {day.date.getDate()}
                                        </span>
                                        {onNew && day.isCurrentMonth && !isPast && (
                                            <button onClick={e => { e.stopPropagation(); onNew(day.date); }}
                                                className="opacity-0 group-hover:opacity-100 p-0.5 rounded-full
                                                    hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-500 transition-all hidden sm:flex">
                                                <Plus size={10} />
                                            </button>
                                        )}
                                    </div>
                                    <div className="flex flex-col gap-0.5">
                                        {day.schedules.slice(0, 1).map((s, j) => (
                                            <button key={j}
                                                onClick={e => { e.stopPropagation(); onEdit(s); }}
                                                className="w-full text-left rounded text-[9px] sm:text-[10px] font-semibold px-1 sm:px-1.5 py-0.5 text-white truncate hover:opacity-80 sm:hidden"
                                                style={{ backgroundColor: getColor(categories, s.category_id) }}>
                                                {s.name}
                                            </button>
                                        ))}
                                        {day.schedules.slice(0, 2).map((s, j) => (
                                            <button key={j}
                                                onClick={e => { e.stopPropagation(); onEdit(s); }}
                                                className="w-full text-left rounded text-[10px] font-semibold px-1.5 py-0.5 text-white truncate hover:opacity-80 hidden sm:block"
                                                style={{ backgroundColor: getColor(categories, s.category_id) }}>
                                                {s.name}
                                            </button>
                                        ))}
                                        {day.schedules.length > 1 && (
                                            <span className="text-[8px] text-gray-400 dark:text-gray-500 px-0.5 sm:hidden">
                                                +{day.schedules.length - 1}
                                            </span>
                                        )}
                                        {day.schedules.length > 2 && (
                                            <span className="text-[9px] text-gray-400 dark:text-gray-500 px-1 hidden sm:block">
                                                +{day.schedules.length - 2} more
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
}

// ── Year View ──────────────────────────────────────────────────────────────
function YearView({ yearMonths, categories, selectedDate, setSelectedDate }: {
    yearMonths: Array<{ month: number; year: number; days: CalendarDay[] }>;
    categories: Category[];
    selectedDate: Date | null;
    setSelectedDate: (d: Date) => void;
}) {
    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 p-3 sm:p-4 overflow-y-auto h-full">
            {yearMonths.map(({ month, year, days }) => (
                <div key={month} className="bg-white dark:bg-gray-800/60 rounded-xl p-2 sm:p-3 border border-gray-100 dark:border-gray-700/50 shadow-sm">
                    <p className="text-[11px] sm:text-xs font-bold text-gray-600 dark:text-gray-300 mb-2">{MONTH_NAMES[month]}</p>
                    <div className="grid grid-cols-7 gap-0">
                        {DAY_SHORT.map((d, i) => (
                            <div key={i} className="text-center text-[7px] sm:text-[8px] text-gray-300 dark:text-gray-600 py-0.5">{d}</div>
                        ))}
                        {days.map((day, i) => {
                            const isSelected = selectedDate?.toDateString() === day.date.toDateString();
                            const hasEvents = day.schedules.length > 0;
                            return (
                                <button key={i}
                                    onClick={() => setSelectedDate(day.date)}
                                    className={`
                                        aspect-square w-full flex items-center justify-center text-[8px] sm:text-[9px] font-medium rounded-full
                                        transition-colors
                                        ${!day.isCurrentMonth ? 'opacity-20' : ''}
                                        ${day.isToday ? 'bg-blue-600 text-white' :
                                            isSelected ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-600' :
                                                hasEvents ? 'font-bold text-gray-700 dark:text-gray-200' :
                                                    'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'}
                                    `}
                                >
                                    {day.date.getDate()}
                                    {hasEvents && !day.isToday && !isSelected && (
                                        <span className="absolute w-0.5 h-0.5 rounded-full bg-blue-500" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
}

// ── Right Panel: Schedule List ─────────────────────────────────────────────
function SchedulePanel({ selectedDate, schedules, categories, onEdit, onDelete, onNew }: {
    selectedDate: Date | null;
    schedules: Schedule[];
    categories: Category[];
    onEdit: (s: Schedule) => void;
    onDelete: (id: number, name: string) => void;
    onNew?: (date: Date) => void;
}) {
    const dateSchedules = selectedDate
        ? schedules.filter(s => {
            const dateStr = toLocalDateStr(selectedDate);
            const start = s.start.slice(0, 10);
            const end = s.end.slice(0, 10);
            return dateStr >= start && dateStr <= end;
        })
        : [];

    return (
        <div className="flex flex-col h-full overflow-hidden">
            <div className="px-3 sm:px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex-shrink-0
                bg-gradient-to-r from-gray-50 to-white dark:from-gray-800/60 dark:to-gray-800/40">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-blue-500">
                            Schedule
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-200 mt-0.5">
                            {selectedDate
                                ? selectedDate.toLocaleDateString('default', { weekday: 'short', month: 'long', day: 'numeric' })
                                : 'Select a date'}
                        </p>
                    </div>
                    {onNew && selectedDate && (
                        <button onClick={() => onNew(selectedDate)}
                            className="w-7 h-7 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center transition-colors shadow-md shadow-blue-300/40">
                            <Plus size={14} />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 sm:p-3">
                {!selectedDate ? (
                    <div className="flex flex-col items-center justify-center h-full text-center py-8">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3">
                            <CalendarDays size={18} className="text-gray-300 dark:text-gray-600" />
                        </div>
                        <p className="text-xs font-semibold text-gray-400">No date selected</p>
                        <p className="text-[10px] text-gray-300 dark:text-gray-600 mt-0.5">Click a day to view events</p>
                    </div>
                ) : dateSchedules.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center py-8">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3">
                            <CalendarDays size={18} className="text-gray-200 dark:text-gray-700" />
                        </div>
                        <p className="text-xs font-semibold text-gray-400">No events</p>
                        <p className="text-[10px] text-gray-300 dark:text-gray-600 mt-0.5">Nothing scheduled for this day</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-2">
                        {dateSchedules.map(s => (
                            <ScheduleCard key={s.id} sched={s} categories={categories}
                                onEdit={() => onEdit(s)} onDelete={() => onDelete(s.id, s.name)} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

// ── Mobile Bottom Sheet for selected day schedules ─────────────────────────
function MobileScheduleSheet({
    open, onClose, selectedDate, schedules, categories, onEdit, onDelete, onNew,
}: {
    open: boolean;
    onClose: () => void;
    selectedDate: Date | null;
    schedules: Schedule[];
    categories: Category[];
    onEdit: (s: Schedule) => void;
    onDelete: (id: number, name: string) => void;
    onNew?: (date: Date) => void;
}) {
    if (!open || !selectedDate) return null;

    const dateSchedules = schedules.filter(s => {
        const dateStr = toLocalDateStr(selectedDate);
        return dateStr >= s.start.slice(0, 10) && dateStr <= s.end.slice(0, 10);
    });

    return (
        <>
            <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={onClose} />
            <div className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-900
                rounded-t-2xl shadow-2xl border-t border-gray-200 dark:border-gray-700
                max-h-[70vh] flex flex-col">
                <div className="flex justify-center pt-2 pb-1">
                    <div className="w-10 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                </div>
                <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100 dark:border-gray-700">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-blue-500">Schedule</p>
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                            {selectedDate.toLocaleDateString('default', { weekday: 'short', month: 'long', day: 'numeric' })}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        {onNew && (
                            <button onClick={() => { onNew(selectedDate); onClose(); }}
                                className="w-7 h-7 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-md shadow-blue-300/40">
                                <Plus size={14} />
                            </button>
                        )}
                        <button onClick={onClose} className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800">
                            <X size={16} />
                        </button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
                    {dateSchedules.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-10 text-center">
                            <div className="w-10 h-10 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-2">
                                <CalendarDays size={18} className="text-gray-300 dark:text-gray-600" />
                            </div>
                            <p className="text-xs font-semibold text-gray-400">No events</p>
                            <p className="text-[10px] text-gray-300 dark:text-gray-600 mt-0.5">Nothing scheduled for this day</p>
                        </div>
                    ) : dateSchedules.map(s => (
                        <ScheduleCard key={s.id} sched={s} categories={categories}
                            onEdit={() => { onEdit(s); onClose(); }}
                            onDelete={() => { onDelete(s.id, s.name); onClose(); }} />
                    ))}
                </div>
            </div>
        </>
    );
}

// ── Main Component ─────────────────────────────────────────────────────────
export default function CalendarTable({ schedules, categories, onEdit, onNew }: CalendarTableProps) {
    const {
        currentDate,
        calendarDays,
        weekDays,
        yearMonths,
        selectedDate,
        setSelectedDate,
        goToPrev,
        goToNext,
        goToToday,
        viewLabel,
        viewMode,
        setViewMode,
        selectedDaySchedules,
        deleteSchedule,
    } = useCalendar(schedules);

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sheetOpen, setSheetOpen] = useState(false);

    const VIEW_TABS: { mode: ViewMode; label: string; icon: React.ReactNode }[] = [
        { mode: 'day', label: 'Day', icon: <List size={12} /> },
        { mode: 'week', label: 'Week', icon: <LayoutGrid size={12} /> },
        { mode: 'month', label: 'Month', icon: <Calendar size={12} /> },
        { mode: 'year', label: 'Year', icon: <Grid3X3 size={12} /> },
    ];

    return (
        <>
            {/* ── MOBILE SIDEBAR OVERLAY ── */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-40 flex lg:hidden">
                    <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
                    <div className="relative z-50 w-64 max-w-[80vw] h-full bg-white dark:bg-gray-900
                        border-r border-gray-200 dark:border-gray-700 flex flex-col shadow-2xl overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                            <span className="text-sm font-bold text-gray-700 dark:text-gray-200">Calendar</span>
                            <button onClick={() => setSidebarOpen(false)} className="p-1 rounded-full text-gray-400 hover:text-gray-600">
                                <X size={16} />
                            </button>
                        </div>
                        {onNew && (
                            <div className="px-3 pt-3 pb-2">
                                <button onClick={() => { onNew(selectedDate ?? undefined); setSidebarOpen(false); }}
                                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-2xl
                                        bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-600
                                        shadow-sm text-sm font-semibold text-gray-700 dark:text-gray-200
                                        hover:border-blue-300 transition-all">
                                    <Plus size={16} className="text-blue-500" />
                                    New schedule
                                </button>
                            </div>
                        )}
                        <div className="px-3 pb-4 pt-2">
                            <MiniCalendar
                                calendarDays={calendarDays}
                                currentDate={currentDate}
                                selectedDate={selectedDate}
                                setSelectedDate={d => { setSelectedDate(d); setSidebarOpen(false); }}
                                goToPrev={goToPrev}
                                goToNext={goToNext}
                                monthName={viewLabel}
                                categories={categories}
                            />
                        </div>
                        <div className="flex-1 overflow-hidden border-t border-gray-200 dark:border-gray-700">
                            <SchedulePanel
                                selectedDate={selectedDate}
                                schedules={schedules}
                                categories={categories}
                                onEdit={s => { onEdit(s); setSidebarOpen(false); }}
                                onDelete={deleteSchedule}
                                onNew={d => { onNew?.(d); setSidebarOpen(false); }}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* ── MOBILE BOTTOM SHEET ── */}
            <MobileScheduleSheet
                open={sheetOpen}
                onClose={() => setSheetOpen(false)}
                selectedDate={selectedDate}
                schedules={schedules}
                categories={categories}
                onEdit={onEdit}
                onDelete={deleteSchedule}
                onNew={onNew}
            />

            {/* ── MAIN CALENDAR SHELL ── */}
            <div className="flex h-[calc(100vh-160px)] min-h-[560px] sm:min-h-[640px] rounded-2xl overflow-hidden
                border border-gray-200 dark:border-gray-700
                shadow-xl shadow-sky-900/5 dark:shadow-black/30
                bg-white dark:bg-[#1f2937] font-sans">

                {/* ── LEFT SIDEBAR ── */}
                <div className="hidden lg:flex w-64 xl:w-72 flex-shrink-0 border-r border-gray-200 dark:border-gray-700
                    bg-gray-50/80 dark:bg-gray-800/50 flex-col">

                    {onNew && (
                        <div className="px-3 pt-4 pb-3">
                            <button onClick={() => onNew(selectedDate ?? undefined)}
                                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-2xl
                                    bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600
                                    shadow-sm hover:shadow-md text-sm font-semibold text-gray-700 dark:text-gray-200
                                    hover:border-blue-300 dark:hover:border-blue-600 transition-all">
                                <Plus size={16} className="text-blue-500" />
                                New schedule
                            </button>
                        </div>
                    )}

                    {/* Mini Calendar */}
                    <div className="px-3 pb-4">
                        <MiniCalendar
                            calendarDays={calendarDays}
                            currentDate={currentDate}
                            selectedDate={selectedDate}
                            setSelectedDate={setSelectedDate}
                            goToPrev={goToPrev}
                            goToNext={goToNext}
                            monthName={viewLabel}
                            categories={categories}
                        />
                    </div>

                    {/* Schedule panel */}
                    <div className="flex-1 overflow-hidden border-t border-gray-200 dark:border-gray-700">
                        <SchedulePanel
                            selectedDate={selectedDate}
                            schedules={schedules}
                            categories={categories}
                            onEdit={onEdit}
                            onDelete={deleteSchedule}
                            onNew={onNew}
                        />
                    </div>
                </div>

                {/* ── RIGHT MAIN AREA ── */}
                <div className="flex-1 flex flex-col overflow-hidden min-w-0">
                    <div className="flex items-center justify-between px-2 sm:px-4 py-2 sm:py-2.5
                        border-b border-gray-200 dark:border-gray-700 flex-shrink-0
                        bg-white dark:bg-gray-800/40 gap-2">

                        <div className="flex items-center gap-1 sm:gap-2 min-w-0">
                            <button onClick={() => setSidebarOpen(true)}
                                className="lg:hidden p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 flex-shrink-0">
                                <Menu size={16} />
                            </button>

                            <button onClick={goToToday}
                                className="px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-semibold rounded-full border border-gray-300 dark:border-gray-600
                                    text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors whitespace-nowrap">
                                Today
                            </button>
                            <div className="flex items-center flex-shrink-0">
                                <button onClick={goToPrev}
                                    className="p-1 sm:p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors">
                                    <ChevronLeft size={14} />
                                </button>
                                <button onClick={goToNext}
                                    className="p-1 sm:p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors">
                                    <ChevronRight size={14} />
                                </button>
                            </div>
                            <h2 className="text-xs sm:text-base font-semibold text-gray-800 dark:text-gray-100 truncate">{viewLabel}</h2>
                        </div>

                        <div className="flex items-center bg-gray-100 dark:bg-gray-700/60 rounded-xl p-0.5 flex-shrink-0">
                            {VIEW_TABS.map(tab => (
                                <button key={tab.mode}
                                    onClick={() => setViewMode(tab.mode)}
                                    className={`
                                        flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all
                                        ${viewMode === tab.mode
                                            ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm'
                                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                                        }
                                    `}>
                                    {tab.icon}
                                    <span className="hidden sm:inline">{tab.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex-1 overflow-hidden">
                        {viewMode === 'day' && (
                            <DayView
                                day={calendarDays.find(d => d.date.toDateString() === (selectedDate ?? new Date()).toDateString())
                                    ?? { date: selectedDate ?? new Date(), isCurrentMonth: true, isToday: false, schedules: [] }}
                                categories={categories}
                                onEdit={onEdit}
                                onDelete={deleteSchedule}
                                onNew={onNew}
                            />
                        )}
                        {viewMode === 'week' && (
                            <WeekView
                                weekDays={weekDays}
                                categories={categories}
                                onEdit={onEdit}
                                onDelete={deleteSchedule}
                                onNew={onNew}
                                selectedDate={selectedDate}
                                setSelectedDate={setSelectedDate}
                            />
                        )}
                        {viewMode === 'month' && (
                            <MonthView
                                calendarDays={calendarDays}
                                categories={categories}
                                onEdit={onEdit}
                                onDelete={deleteSchedule}
                                onNew={onNew}
                                selectedDate={selectedDate}
                                setSelectedDate={d => {
                                    setSelectedDate(d);
                                    if (window.innerWidth < 1024) setSheetOpen(true);
                                }}
                            />
                        )}
                        {viewMode === 'year' && (
                            <YearView
                                yearMonths={yearMonths}
                                categories={categories}
                                selectedDate={selectedDate}
                                setSelectedDate={d => { setSelectedDate(d); setViewMode('month'); }}
                            />
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
