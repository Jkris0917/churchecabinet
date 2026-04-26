import { FormEvent } from 'react';
import { useForm } from '@inertiajs/react';
import { X, Save, Loader2, Tag, AlignLeft } from 'lucide-react';
import { Schedule, Category } from '@/types';
import { parseLocalDate, toLocalDateStr } from '@/Helper/calendar';
import DateTimePicker, { BookedSlot } from './DateTimePicker';
import Modal from '@/Components/Modal';

interface CalendarFormProps {
    schedule?: Schedule | null;
    categories: Category[];
    bookedSlots: BookedSlot[];
    onClose: () => void;
    onSuccess: () => void;
}

export default function CalendarForm({
    schedule, categories, bookedSlots, onClose, onSuccess
}: CalendarFormProps) {
    const isEdit = !!schedule;

    const { data, setData, post, put, processing, errors, reset } = useForm({
        category_id: schedule?.category_id?.toString() ?? '',
        name: schedule?.name ?? '',
        start: schedule?.start ?? '',
        end: schedule?.end ?? '',
        description: schedule?.description ?? '',
    });

    const filteredSlots: BookedSlot[] = (() => {
        if (!schedule) return bookedSlots;

        const schedStart = parseLocalDate(schedule.start);
        const schedEnd = parseLocalDate(schedule.end);
        const schedStartMins = schedStart.getHours() * 60 + schedStart.getMinutes();
        const schedEndMins = schedEnd.getHours() * 60 + schedEnd.getMinutes();

        return bookedSlots.filter(slot => {
            const cursor = new Date(schedStart);
            cursor.setHours(0, 0, 0, 0);
            const endDay = new Date(schedEnd);
            endDay.setHours(0, 0, 0, 0);

            while (cursor <= endDay) {
                if (toLocalDateStr(cursor) === slot.date) {
                    const isFirstDay = toLocalDateStr(cursor) === toLocalDateStr(schedStart);
                    const isLastDay = toLocalDateStr(cursor) === toLocalDateStr(schedEnd);

                    let dayStartMins = 0;
                    let dayEndMins = 24 * 60;

                    if (isFirstDay) dayStartMins = schedStartMins;
                    if (isLastDay) dayEndMins = schedEndMins;

                    if (slot.startMinutes < dayEndMins && slot.endMinutes > dayStartMins) {
                        return false;
                    }
                }
                cursor.setDate(cursor.getDate() + 1);
            }
            return true;
        });
    })();

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (isEdit && schedule) {
            put(route('admin.schedules.update', schedule.id), {
                onSuccess: () => { reset(); onSuccess(); }
            });
        } else {
            post(route('admin.schedules.store'), {
                onSuccess: () => { reset(); onSuccess(); }
            });
        }
    };

    const inputClass = `
        w-full px-4 py-3 rounded-xl text-sm
        bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm
        border border-sky-200 dark:border-slate-600
        text-slate-700 dark:text-slate-200
        placeholder-slate-400 dark:placeholder-slate-500
        focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:border-sky-400
        transition-all duration-200
    `;

    const labelClass = "flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1.5";

    return (
        <Modal show={true} onClose={onClose} maxWidth="2xl">
            <div className="flex flex-col max-h-[90vh]">

                {/* Sticky Header */}
                <div className="flex-shrink-0 flex items-center justify-between px-5 py-4
                    border-b border-sky-100 dark:border-slate-700/50
                    bg-gradient-to-r from-sky-50 to-blue-50 dark:from-slate-800/60 dark:to-slate-800/40
                    rounded-t-xl">
                    <div>
                        <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                            {isEdit ? 'Edit Schedule' : 'New Schedule'}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {isEdit ? 'Update schedule details' : 'Add a new church schedule'}
                        </p>
                    </div>
                </div>

                {/* Scrollable Form Body */}
                <div className="overflow-y-auto flex-1">
                    <form onSubmit={submit} className="p-5 space-y-4">

                        <p className="text-[11px] text-slate-400 dark:text-slate-500">
                            Fields marked with <span className="text-red-500 font-bold">*</span> are required.
                        </p>

                        {/* Name + Category — side by side */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass}>
                                    Schedule Name <span className="text-red-500 text-sm leading-none">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={e => setData('name', e.target.value)}
                                    placeholder="e.g. Sunday Mass, Youth Prayer Meeting"
                                    required
                                    className={inputClass}
                                />
                                {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Category <span className="text-red-500 text-sm leading-none">*</span>
                                </label>
                                <div className="relative">
                                    <Tag size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sky-400 pointer-events-none" />
                                    <select
                                        value={data.category_id}
                                        onChange={e => setData('category_id', e.target.value)}
                                        required
                                        className={`${inputClass} pl-10 pr-10 appearance-none cursor-pointer`}
                                    >
                                        <option value="">Select a category</option>
                                        {categories.map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                    <div className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2">
                                        <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </div>
                                {errors.category_id && <p className="mt-1 text-xs text-red-500">{errors.category_id}</p>}
                            </div>
                        </div>

                        {/* Start + End — side by side */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <DateTimePicker
                                    label="Start Date & Time *"
                                    value={data.start}
                                    onChange={v => {
                                        setData('start', v);
                                        if (data.end && v && v >= data.end) {
                                            setData('end', '');
                                        }
                                    }}
                                    bookedSlots={filteredSlots}
                                    error={errors.start}
                                />
                                <input
                                    type="text"
                                    value={data.start}
                                    onChange={() => { }}
                                    required
                                    tabIndex={-1}
                                    aria-hidden="true"
                                    className="sr-only"
                                />
                            </div>

                            <div>
                                <DateTimePicker
                                    label="End Date & Time *"
                                    value={data.end}
                                    onChange={v => setData('end', v)}
                                    bookedSlots={filteredSlots}
                                    startValue={data.start || undefined}
                                    error={errors.end}
                                />
                                <input
                                    type="text"
                                    value={data.end}
                                    onChange={() => { }}
                                    required
                                    tabIndex={-1}
                                    aria-hidden="true"
                                    className="sr-only"
                                />
                            </div>
                        </div>

                        {/* Description — full width */}
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1.5">
                                Description
                            </label>
                            <div className="relative">
                                <AlignLeft size={15} className="absolute left-3.5 top-3.5 text-sky-400 pointer-events-none" />
                                <textarea
                                    value={data.description}
                                    onChange={e => setData('description', e.target.value)}
                                    placeholder="Brief description of the schedule..."
                                    rows={3}
                                    className={`${inputClass} pl-10 resize-none`}
                                />
                            </div>
                            {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description}</p>}
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-1 pb-1">
                            <button type="button" onClick={onClose}
                                className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-slate-600
                                text-slate-600 dark:text-slate-300 text-sm font-semibold
                                hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all">
                                Cancel
                            </button>
                            <button type="submit" disabled={processing}
                                className="flex-1 py-3 rounded-xl
                                bg-gradient-to-r from-sky-500 to-blue-600
                                hover:from-sky-600 hover:to-blue-700
                                text-white text-sm font-semibold
                                shadow-lg shadow-sky-300/30 dark:shadow-sky-900/40
                                disabled:opacity-60 disabled:cursor-not-allowed
                                transition-all duration-200 flex items-center justify-center gap-2">
                                {processing ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                                {isEdit ? 'Update' : 'Create'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </Modal>
    );
}
