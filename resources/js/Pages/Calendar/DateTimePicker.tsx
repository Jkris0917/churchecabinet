import { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Clock, Calendar, X, ChevronLeft, ChevronRight } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface BookedSlot {
    /** "YYYY-MM-DD" */
    date: string;
    /** Minutes from midnight — e.g. 9:00 AM = 540 */
    startMinutes: number;
    endMinutes: number;
}

interface DateTimePickerProps {
    label: string;
    /** "YYYY-MM-DD HH:mm:ss" or empty */
    value: string;
    onChange: (value: string) => void;
    bookedSlots?: BookedSlot[];
    startValue?: string;
    error?: string;
    disabled?: boolean;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
const DAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const WORK_START = 8 * 60;
const WORK_END = 17 * 60;
const LUNCH_START = 12 * 60;
const LUNCH_END = 13 * 60;
const MORNING_START = WORK_START;
const MORNING_END = LUNCH_START;
const AFTERNOON_START = LUNCH_END;
const AFTERNOON_END = WORK_END;
const SLOT = 15;

// ─── Pure helpers ─────────────────────────────────────────────────────────────

const parseLocal = (str: string): Date => {
    const n = str.replace('T', ' ').replace('Z', '').split('.')[0];
    return new Date(n);
};

const toMysql = (d: Date): string => {
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:00`;
};

const toDateStr = (d: Date): string => {
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const minsFromDate = (d: Date) => d.getHours() * 60 + d.getMinutes();

const todayMidnight = (): Date => {
    const d = new Date(); d.setHours(0, 0, 0, 0); return d;
};

const fmt12 = (totalMins: number): string => {
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return m === 0 ? `${h12}:00 ${suffix}` : `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
};

// ─── Availability logic ───────────────────────────────────────────────────────

/**
 * A start slot is conflicted if:
 * - it overlaps an existing booking, OR
 * - it starts exactly when an existing booking ends (no back-to-back scheduling)
 */
function isStartSlotConflicted(dateStr: string, slotStart: number, bookedSlots: BookedSlot[]): boolean {
    const slotEnd = slotStart + SLOT;
    return bookedSlots.some(s => {
        if (s.date !== dateStr) return false;
        // Overlaps with booking
        if (slotStart < s.endMinutes && slotEnd > s.startMinutes) return true;
        // Back-to-back: new slot starts exactly when a booking ends
        if (slotStart === s.endMinutes) return true;
        return false;
    });
}

function earliestBookingInBlock(
    dateStr: string,
    blockStart: number,
    blockEnd: number,
    bookedSlots: BookedSlot[]
): number | null {
    const starts = bookedSlots
        .filter(s => s.date === dateStr && s.startMinutes < blockEnd && s.endMinutes > blockStart)
        .map(s => s.startMinutes);
    return starts.length ? Math.min(...starts) : null;
}

function isSlotBeforeFirstBooking(dateStr: string, slotStart: number, bookedSlots: BookedSlot[]): boolean {
    const inMorning = slotStart >= MORNING_START && slotStart < MORNING_END;
    const inAfternoon = slotStart >= AFTERNOON_START && slotStart < AFTERNOON_END;

    if (inMorning) {
        const earliest = earliestBookingInBlock(dateStr, MORNING_START, MORNING_END, bookedSlots);
        return earliest !== null && slotStart < earliest;
    }
    if (inAfternoon) {
        const earliest = earliestBookingInBlock(dateStr, AFTERNOON_START, AFTERNOON_END, bookedSlots);
        return earliest !== null && slotStart < earliest;
    }
    return false;
}

function isSlotFreeToStart(dateStr: string, slotStart: number, bookedSlots: BookedSlot[]): boolean {
    // Block lunch slots (12:00 PM – 1:00 PM only)
    if (slotStart >= LUNCH_START && slotStart < LUNCH_END) return false;
    if (isStartSlotConflicted(dateStr, slotStart, bookedSlots)) return false;
    if (isSlotBeforeFirstBooking(dateStr, slotStart, bookedSlots)) return false;
    return true;
}

function isEndRangeConflicted(
    dateStr: string,
    startMins: number,
    endMins: number,
    bookedSlots: BookedSlot[]
): boolean {
    if (endMins <= startMins) return true;
    if (endMins > WORK_END) return true;
    if (startMins < LUNCH_END && endMins > LUNCH_START) return true;
    for (let m = startMins; m < endMins; m += SLOT) {
        if (isStartSlotConflicted(dateStr, m, bookedSlots)) return true;
    }
    return false;
}

function remainingMinsOnDate(dateStr: string, bookedSlots: BookedSlot[]): number {
    let free = 0;
    for (let m = WORK_START; m < WORK_END; m += SLOT) {
        if (isSlotFreeToStart(dateStr, m, bookedSlots)) free += SLOT;
    }
    return free;
}

function bookedMinsOnDate(dateStr: string, bookedSlots: BookedSlot[]): number {
    let count = 0;
    for (let m = WORK_START; m < WORK_END; m += SLOT) {
        if (m >= LUNCH_START && m < LUNCH_END) continue;
        if (isStartSlotConflicted(dateStr, m, bookedSlots)) count += SLOT;
    }
    return count;
}

function isDayFull(dateStr: string, bookedSlots: BookedSlot[]): boolean {
    return remainingMinsOnDate(dateStr, bookedSlots) === 0;
}

function isDayPartial(dateStr: string, bookedSlots: BookedSlot[]): boolean {
    const rem = remainingMinsOnDate(dateStr, bookedSlots);
    const total = (MORNING_END - MORNING_START) + (AFTERNOON_END - AFTERNOON_START);
    return rem > 0 && rem < total;
}

function hasFreeSlotInBlock(
    dateStr: string,
    blockStart: number,
    blockEnd: number,
    bookedSlots: BookedSlot[]
): boolean {
    for (let m = blockStart; m < blockEnd; m += SLOT) {
        if (isSlotFreeToStart(dateStr, m, bookedSlots)) return true;
    }
    return false;
}

const morningHasFreeSlot = (d: string, b: BookedSlot[]) => hasFreeSlotInBlock(d, MORNING_START, MORNING_END, b);
const afternoonHasFreeSlot = (d: string, b: BookedSlot[]) => hasFreeSlotInBlock(d, AFTERNOON_START, AFTERNOON_END, b);

// ─── TimeGrid ────────────────────────────────────────────────────────────────

type SlotStatus = 'free' | 'booked' | 'gap' | 'lunch' | 'selected' | 'disabled' | 'end-conflict';

function TimeGrid({
    dateStr, selectedMins, bookedSlots, onSelect, isEndPicker = false, startMins,
}: {
    dateStr: string;
    selectedMins: number | null;
    bookedSlots: BookedSlot[];
    onSelect: (mins: number) => void;
    isEndPicker?: boolean;
    startMins?: number;
}) {
    const slots = useMemo(() => {
        const list: { mins: number; label: string; status: SlotStatus }[] = [];

        const rangeStart = isEndPicker ? WORK_START + SLOT : WORK_START;
        const rangeEnd = isEndPicker ? WORK_END : WORK_END - SLOT;

        for (let m = rangeStart; m <= rangeEnd; m += SLOT) {
            const isLunch = m >= LUNCH_START && m < LUNCH_END;
            const isSelected = m === selectedMins;

            let status: SlotStatus = 'free';

            if (isSelected) {
                status = 'selected';
            } else if (isLunch) {
                status = 'lunch';
            } else if (isEndPicker && startMins !== undefined) {
                if (m <= startMins) {
                    status = 'disabled';
                } else if (isEndRangeConflicted(dateStr, startMins, m, bookedSlots)) {
                    status = 'end-conflict';
                }
            } else {
                if (isStartSlotConflicted(dateStr, m, bookedSlots)) {
                    status = 'booked';
                } else if (!isSlotFreeToStart(dateStr, m, bookedSlots)) {
                    // catches 11:45 (pre-lunch block) and gap slots
                    status = 'gap';
                } else if (isSlotBeforeFirstBooking(dateStr, m, bookedSlots)) {
                    status = 'gap';
                }
            }

            list.push({ mins: m, label: fmt12(m), status });
        }

        return list;
    }, [dateStr, selectedMins, bookedSlots, isEndPicker, startMins]);

    const clickable = (s: SlotStatus) => s === 'free' || s === 'selected';

    return (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-1">
            {slots.map(({ mins, label, status }) => (
                <button
                    key={mins}
                    type="button"
                    disabled={!clickable(status)}
                    onClick={() => clickable(status) && onSelect(mins)}
                    title={
                        status === 'lunch' ? 'Lunch break (12 PM – 1 PM)' :
                            status === 'booked' ? 'Already booked' :
                                status === 'gap' ? 'Not available' :
                                    status === 'end-conflict' ? 'Would cross a booking or lunch' :
                                        status === 'disabled' ? 'Before start time' : undefined
                    }
                    className={`
                        py-1.5 rounded-lg text-[10px] font-semibold transition-colors text-center
                        ${status === 'selected'
                            ? 'bg-sky-500 text-white shadow-sm'
                            : status === 'booked'
                                ? 'bg-red-100 dark:bg-red-900/30 text-red-400 cursor-not-allowed line-through opacity-70'
                                : status === 'gap'
                                    ? 'bg-slate-100 dark:bg-slate-800/60 text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-60'
                                    : status === 'end-conflict'
                                        ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-400 cursor-not-allowed opacity-70'
                                        : status === 'lunch'
                                            ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-400 dark:text-amber-500 cursor-not-allowed italic'
                                            : status === 'disabled'
                                                ? 'bg-slate-50 dark:bg-slate-800/50 text-slate-300 dark:text-slate-600 cursor-not-allowed'
                                                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-900/20 hover:text-sky-600'
                        }
                    `}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}

// ─── Dropdown portal ──────────────────────────────────────────────────────────

interface DropdownRect {
    top: number;
    left: number;
    width: number;
    openUp: boolean;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function DateTimePicker({
    label, value, onChange, bookedSlots = [], startValue, error, disabled
}: DateTimePickerProps) {
    const [open, setOpen] = useState(false);
    const [view, setView] = useState<'date' | 'time'>('date');
    const [pickerDate, setPickerDate] = useState(() => {
        if (value) return parseLocal(value);
        if (startValue) return parseLocal(startValue);
        return new Date();
    });

    const [dropdownRect, setDropdownRect] = useState<DropdownRect | null>(null);

    const triggerRef = useRef<HTMLDivElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const isEndPicker = !!startValue;
    const parsed = value ? parseLocal(value) : null;
    const parsedStart = startValue ? parseLocal(startValue) : null;

    useEffect(() => {
        if (!open) return;
        const h = (e: MouseEvent) => {
            const target = e.target as Node;
            if (
                triggerRef.current && !triggerRef.current.contains(target) &&
                dropdownRef.current && !dropdownRef.current.contains(target)
            ) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', h);
        return () => document.removeEventListener('mousedown', h);
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const update = () => recalcRect();
        window.addEventListener('scroll', update, true);
        window.addEventListener('resize', update);
        return () => {
            window.removeEventListener('scroll', update, true);
            window.removeEventListener('resize', update);
        };
    }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        if (value) setPickerDate(parseLocal(value));
        else if (startValue) setPickerDate(parseLocal(startValue));
    }, [value, startValue]);

    const recalcRect = () => {
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        const POPUP_HEIGHT = 420;
        const spaceBelow = window.innerHeight - rect.bottom;
        const openUp = spaceBelow < POPUP_HEIGHT && rect.top > POPUP_HEIGHT;
        setDropdownRect({
            top: openUp ? rect.top : rect.bottom,
            left: rect.left,
            width: rect.width,
            openUp,
        });
    };

    const handleToggle = () => {
        if (open) { setOpen(false); return; }
        recalcRect();
        if (parsed) setPickerDate(new Date(parsed));
        else if (parsedStart) setPickerDate(new Date(parsedStart));
        setOpen(true);
        if (parsed) setView('time');
        else if (isEndPicker && parsedStart) setView('time');
        else setView('date');
    };

    const year = pickerDate.getFullYear();
    const month = pickerDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (number | null)[] = [
        ...Array(firstDay).fill(null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];
    while (cells.length % 7 !== 0) cells.push(null);

    const getDayStatus = (day: number) => {
        const d = new Date(year, month, day);
        d.setHours(0, 0, 0, 0);
        if (d < todayMidnight()) return 'past' as const;
        const str = toDateStr(new Date(year, month, day));
        if (isDayFull(str, bookedSlots)) return 'full' as const;
        if (isDayPartial(str, bookedSlots)) return 'partial' as const;
        return 'available' as const;
    };

    const selectDay = (day: number) => {
        const newDate = new Date(year, month, day);
        setPickerDate(newDate);
        if (parsed) {
            const prevDate = toDateStr(parsed);
            const nextDate = toDateStr(newDate);
            if (prevDate !== nextDate) onChange('');
        }
        setView('time');
    };

    const selectSlot = (totalMins: number) => {
        const base = isEndPicker && parsedStart
            ? new Date(parsedStart)
            : new Date(pickerDate);
        base.setHours(Math.floor(totalMins / 60), totalMins % 60, 0, 0);
        onChange(toMysql(base));
    };

    const currentDateStr = parsed
        ? toDateStr(parsed)
        : isEndPicker && parsedStart
            ? toDateStr(parsedStart)
            : toDateStr(pickerDate);

    const currentMins = parsed ? minsFromDate(parsed) : null;
    const startMinsValue = parsedStart ? minsFromDate(parsedStart) : undefined;

    const formatDisplay = (d: Date) =>
        d.toLocaleString('default', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

    const selectedDay = parsed?.getDate();
    const selectedMonth = parsed?.getMonth();
    const selectedYear = parsed?.getFullYear();

    const bookedOnDate = currentDateStr ? bookedMinsOnDate(currentDateStr, bookedSlots) : 0;
    const remainOnDate = currentDateStr ? remainingMinsOnDate(currentDateStr, bookedSlots) : 0;
    const morningFree = currentDateStr ? morningHasFreeSlot(currentDateStr, bookedSlots) : true;
    const afternoonFree = currentDateStr ? afternoonHasFreeSlot(currentDateStr, bookedSlots) : true;

    const popupContent = (
        <div
            ref={dropdownRef}
            style={dropdownRect ? {
                position: 'fixed',
                ...(dropdownRect.openUp
                    ? { bottom: window.innerHeight - dropdownRect.top + 4 }
                    : { top: dropdownRect.top + 4 }
                ),
                left: Math.min(dropdownRect.left, window.innerWidth - 420 - 8),
                width: Math.max(dropdownRect.width, 420),
                maxWidth: 'min(420px, calc(100vw - 16px))',
                zIndex: 9999,
            } : { display: 'none' }}
            className="
                bg-white dark:bg-[#1a2535]
                border border-sky-100 dark:border-slate-700
                rounded-2xl shadow-2xl shadow-sky-900/10 dark:shadow-black/40
                overflow-hidden flex flex-col
            "
        >
            {/* Tabs — fixed */}
            <div className="flex border-b border-sky-100 dark:border-slate-700 flex-shrink-0">
                {!isEndPicker && (
                    <button type="button" onClick={() => setView('date')}
                        className={`flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors
                            ${view === 'date'
                                ? 'text-sky-600 dark:text-sky-400 border-b-2 border-sky-500'
                                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                            }`}>
                        <Calendar size={13} /> Date
                    </button>
                )}
                <button type="button" onClick={() => setView('time')}
                    className={`flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors
                        ${view === 'time'
                            ? 'text-sky-600 dark:text-sky-400 border-b-2 border-sky-500'
                            : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                        }`}>
                    <Clock size={13} />
                    {isEndPicker ? 'End Time' : 'Time'}
                </button>
            </div>

            {/* Scrollable body */}
            <div className="overflow-y-auto flex-1 max-h-[380px]">

                {/* ── DATE VIEW ── */}
                {view === 'date' && !isEndPicker && (
                    <div className="p-4">
                        <div className="flex items-center justify-between mb-3">
                            <button type="button"
                                onClick={() => setPickerDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
                                className="p-1.5 rounded-lg hover:bg-sky-50 dark:hover:bg-slate-700 text-slate-400 transition-colors">
                                <ChevronLeft size={16} />
                            </button>
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                                {MONTHS[month]} {year}
                            </span>
                            <button type="button"
                                onClick={() => setPickerDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
                                className="p-1.5 rounded-lg hover:bg-sky-50 dark:hover:bg-slate-700 text-slate-400 transition-colors">
                                <ChevronRight size={16} />
                            </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-3 text-[10px] text-slate-400">
                            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-300" /><span>Fully booked</span></div>
                            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" /><span>Partially booked</span></div>
                            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600" /><span>Past</span></div>
                        </div>

                        <div className="grid grid-cols-7 mb-1">
                            {DAY_LABELS.map(d => (
                                <div key={d} className="text-center text-[10px] font-bold text-slate-400 dark:text-slate-500 py-1">{d}</div>
                            ))}
                        </div>

                        <div className="grid grid-cols-7 gap-0.5">
                            {cells.map((day, i) => {
                                if (!day) return <div key={i} />;

                                const status = getDayStatus(day);
                                const isBlocked = status === 'past' || status === 'full';
                                const isSelected = day === selectedDay && month === selectedMonth && year === selectedYear;
                                const isToday = new Date(year, month, day).toDateString() === new Date().toDateString();
                                const isPartial = status === 'partial';

                                const dStr = toDateStr(new Date(year, month, day));
                                const rMins = remainingMinsOnDate(dStr, bookedSlots);
                                const rHrs = Math.floor(rMins / 60);
                                const rMin = rMins % 60;
                                const remainLabel = rMins > 0
                                    ? `${rHrs > 0 ? rHrs + 'h ' : ''}${rMin > 0 ? rMin + 'm ' : ''}free`
                                    : 'Fully booked';

                                return (
                                    <div key={i} className="relative group/day aspect-square">
                                        <button type="button" disabled={isBlocked}
                                            onClick={() => !isBlocked && selectDay(day)}
                                            className={`
                                                w-full h-full rounded-lg text-[12px] font-medium transition-all duration-150
                                                flex flex-col items-center justify-center gap-0.5
                                                ${isSelected
                                                    ? 'bg-sky-500 text-white shadow-md shadow-sky-300/40'
                                                    : isToday
                                                        ? 'bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 ring-1 ring-sky-300 dark:ring-sky-700'
                                                        : status === 'full'
                                                            ? 'bg-red-50 dark:bg-red-900/20 text-red-300 dark:text-red-700 cursor-not-allowed'
                                                            : status === 'past'
                                                                ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-50'
                                                                : isPartial
                                                                    ? 'text-slate-700 dark:text-slate-200 hover:bg-amber-50 dark:hover:bg-amber-900/20'
                                                                    : 'text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-slate-700'
                                                }
                                            `}
                                        >
                                            <span className={status === 'full' ? 'line-through' : ''}>{day}</span>
                                            {isPartial && !isSelected && <span className="w-1 h-1 rounded-full bg-amber-400" />}
                                        </button>

                                        {(isPartial || status === 'full') && (
                                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-20
                                                hidden group-hover/day:flex flex-col items-center pointer-events-none">
                                                <div className={`text-white text-[10px] font-medium px-2 py-1 rounded-lg shadow-lg whitespace-nowrap
                                                    ${status === 'full' ? 'bg-red-600' : 'bg-slate-800 dark:bg-slate-900'}`}>
                                                    {status === 'full' ? 'Fully booked' : remainLabel}
                                                </div>
                                                <div className={`border-4 border-transparent
                                                    ${status === 'full' ? 'border-t-red-600' : 'border-t-slate-800 dark:border-t-slate-900'}`} />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* ── TIME VIEW ── */}
                {view === 'time' && (
                    <div className="p-3 sm:p-4">
                        <div className="mb-3 rounded-xl overflow-hidden border border-sky-100 dark:border-slate-700 text-[10px]">
                            <div className="flex items-center gap-1.5 px-3 py-2
                                bg-sky-50 dark:bg-sky-900/20 text-sky-600 dark:text-sky-400 font-semibold flex-wrap">
                                <Clock size={10} />
                                <span>Working hours: 8 AM – 5 PM</span>
                                <span className="ml-auto text-slate-400">12 PM–1 PM = Lunch</span>
                            </div>

                            {isEndPicker && parsedStart && (
                                <div className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/10 text-blue-600 dark:text-blue-400 font-medium">
                                    Start: {formatDisplay(parsedStart)} — pick an end time
                                </div>
                            )}

                            <div className="divide-y divide-sky-100 dark:divide-slate-700/50">
                                <div className={`flex items-center gap-2 px-3 py-1.5
                                    ${morningFree ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${morningFree ? 'bg-green-400' : 'bg-red-400'}`} />
                                    <span className="font-medium">Morning 8–12 PM</span>
                                    <span className="ml-auto">{morningFree ? 'Has free slots' : 'Fully taken'}</span>
                                </div>
                                <div className={`flex items-center gap-2 px-3 py-1.5
                                    ${afternoonFree ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${afternoonFree ? 'bg-green-400' : 'bg-red-400'}`} />
                                    <span className="font-medium">Afternoon 1–5 PM</span>
                                    <span className="ml-auto">{afternoonFree ? 'Has free slots' : 'Fully taken'}</span>
                                </div>
                            </div>

                            {currentDateStr && (
                                <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
                                    <span>{bookedOnDate}m booked</span>
                                    <span className="text-slate-300 dark:text-slate-600">·</span>
                                    <span className="text-green-600 dark:text-green-400">{remainOnDate}m available</span>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-wrap gap-x-2 sm:gap-x-3 gap-y-1 mb-3 text-[9px] text-slate-400">
                            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-sky-500" /><span>Selected</span></div>
                            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-red-100 dark:bg-red-900/30" /><span>Booked</span></div>
                            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-slate-100 dark:bg-slate-800/60" /><span>Gap</span></div>
                            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-orange-100 dark:bg-orange-900/30" /><span>Conflict</span></div>
                            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-amber-50 dark:bg-amber-900/20" /><span>Lunch</span></div>
                        </div>

                        <TimeGrid
                            dateStr={currentDateStr}
                            selectedMins={currentMins}
                            bookedSlots={bookedSlots}
                            onSelect={selectSlot}
                            isEndPicker={isEndPicker}
                            startMins={startMinsValue}
                        />

                        <button type="button" onClick={() => setOpen(false)}
                            className="mt-3 sm:mt-4 w-full py-2 bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold rounded-xl transition-colors">
                            Confirm
                        </button>
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="relative" ref={triggerRef}>
            <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1.5">
                {label}
            </label>

            <button
                type="button"
                disabled={disabled || (isEndPicker && !startValue)}
                onClick={handleToggle}
                className={`
                    w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-3 rounded-xl text-left
                    bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border transition-all duration-200
                    ${error
                        ? 'border-red-400 dark:border-red-500'
                        : 'border-sky-200 dark:border-slate-600 hover:border-sky-400 dark:hover:border-sky-500'
                    }
                    ${(disabled || (isEndPicker && !startValue)) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                    focus:outline-none focus:ring-2 focus:ring-sky-400/50
                `}
            >
                <Calendar size={15} className="text-sky-500 flex-shrink-0" />
                <span className={`flex-1 text-xs sm:text-sm truncate ${parsed ? 'text-slate-700 dark:text-slate-200' : 'text-slate-400 dark:text-slate-500'}`}>
                    {parsed
                        ? formatDisplay(parsed)
                        : isEndPicker && !parsedStart
                            ? 'Set start time first'
                            : 'Select time'}
                </span>
                {parsed && (
                    <span
                        onClick={e => { e.stopPropagation(); onChange(''); }}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer flex-shrink-0"
                    >
                        <X size={13} />
                    </span>
                )}
            </button>

            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}

            {open && createPortal(popupContent, document.body)}
        </div>
    );
}
