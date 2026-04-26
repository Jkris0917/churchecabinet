import Modal from "@/Components/Modal";
import { Member } from "@/types";
import { Loader2, UserPlus, AlertCircle, CheckCircle2 } from "lucide-react";
import { useEffect, useState, useRef, useCallback } from "react";
import axios from "axios";

type Status = { id: number; name: string };
type Errors = Partial<Record<string, string[]>>;

type Props = {
    member?: Member;
    open: boolean;
    processing?: boolean;
    statuses?: Status[];
    errors?: Errors;
    onOpenChange: (open: boolean) => void;
    onSubmit: (data: any) => void;
};

const GENDERS = ['Male', 'Female'];
const SUFFIXES = ['', 'Jr.', 'Sr.', 'II', 'III', 'IV'];

const BARANGAYS = [
    'Alim', 'Asia', 'Bacuyangan', 'Barangay I (Pob.)', 'Barangay II (Pob.)',
    'Bulwangan', 'Culipapa', 'Damutan', 'Daug', 'Po-ok',
    'San Rafael', 'Sangke', 'Talacagay',
];

const MUNICIPALITY = 'Municipality of Hinoba-an, Negros Occidental';

function buildLocation(barangay: string, purok: string): string {
    const parts = [barangay, purok].filter(Boolean);
    return parts.length ? `${parts.join(', ')}, ${MUNICIPALITY}` : '';
}

function parseLocation(location: string): { barangay: string; purok: string } {
    if (!location) return { barangay: '', purok: '' };
    const withoutMunicipality = location.replace(`, ${MUNICIPALITY}`, '').trim();
    const matched = BARANGAYS.find(b => withoutMunicipality.startsWith(b));
    if (matched) {
        const remainder = withoutMunicipality.slice(matched.length).replace(/^,\s*/, '').trim();
        return { barangay: matched, purok: remainder };
    }
    return { barangay: withoutMunicipality, purok: '' };
}

function calcAge(bday: string): number {
    if (!bday) return 0;
    const diff = Date.now() - new Date(bday).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
}

const emptyBase = {
    fname: '', mname: '', lname: '', suffix: '',
    bday: '', gender: '',
    mother: '', father: '', status_id: '', joined: '',
};

type DuplicateStatus = 'idle' | 'checking' | 'duplicate' | 'available';
type DuplicateReason = 'available' | 'dedication' | 'baptism' | 'both' | null;

export default function MemberForm({
    member, open, processing, statuses = [], errors = {}, onOpenChange, onSubmit,
}: Props) {
    const [form, setForm] = useState({ ...emptyBase });
    const [barangay, setBarangay] = useState('');
    const [purok, setPurok] = useState('');
    const [dupStatus, setDupStatus] = useState<DuplicateStatus>('idle');
    const [dupReason, setDupReason] = useState<DuplicateReason>(null);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isEditing = !!member;

    const errorCount = Object.values(errors).filter(v => v && v.length > 0).length;

    // ── Reset form on open/close ──────────────────────────────────────────
    useEffect(() => {
        if (open) {
            if (member) {
                setForm({
                    fname: member.fname ?? '',
                    mname: member.mname ?? '',
                    lname: member.lname ?? '',
                    suffix: member.suffix ?? '',
                    bday: member.bday ?? '',
                    gender: member.gender ?? '',
                    mother: member.mother ?? '',
                    father: member.father ?? '',
                    status_id: member.status_id ? String(member.status_id) : '',
                    joined: member.joined ?? '',
                });
                const parsed = parseLocation(member.location ?? '');
                setBarangay(parsed.barangay);
                setPurok(parsed.purok);
            } else {
                setForm({ ...emptyBase });
                setBarangay('');
                setPurok('');
            }
            setDupStatus('idle');
            setDupReason(null);
        }
    }, [member, open]);

    // ── Live duplicate check (debounced 600 ms) ───────────────────────────
    const checkDuplicate = useCallback((
        fname: string,
        mname: string,
        lname: string,
        statusId: string,
    ) => {
        if (!fname.trim() || !lname.trim()) {
            setDupStatus('idle');
            setDupReason(null);
            return;
        }

        setDupStatus('checking');

        if (debounceRef.current) clearTimeout(debounceRef.current);

        debounceRef.current = setTimeout(async () => {
            try {
                const selectedStatus = statuses.find(s => String(s.id) === statusId);
                const params: Record<string, string> = {
                    fname,
                    lname,
                    ...(mname.trim() ? { mname } : {}),
                    ...(isEditing && member?.id ? { exclude_id: String(member.id) } : {}),
                    ...(selectedStatus ? { status_name: selectedStatus.name } : {}),
                };

                const { data } = await axios.get('/api/members/check-duplicate', { params });
                setDupStatus(data.duplicate ? 'duplicate' : 'available');
                setDupReason(data.reason ?? null);
            } catch {
                setDupStatus('idle');
                setDupReason(null);
            }
        }, 600);
    }, [isEditing, member?.id, statuses]);

    // Re-run check when name fields OR status changes
    useEffect(() => {
        checkDuplicate(form.fname, form.mname, form.lname, form.status_id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [form.fname, form.mname, form.lname, form.status_id]);

    const set = (field: string) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
            setForm(f => ({ ...f, [field]: e.target.value }));

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (dupStatus === 'duplicate') return;
        onSubmit({ ...form, location: buildLocation(barangay, purok), id: member?.id ?? 0 });
    };

    const err = (field: string) => errors[field]?.[0];
    const locationPreview = buildLocation(barangay, purok);
    const locationError = err('location');

    const fullName = [form.fname, form.mname, form.lname].filter(Boolean).join(' ');

    const dupMessage = {
        dedication: {
            title: 'Already has a Dedication record',
            body: `${fullName} already exists as a Dedication member.`,
        },
        baptism: {
            title: 'Already has a Baptismal record',
            body: `${fullName} already exists as a Baptismal member.`,
        },
        both: {
            title: 'Record exists in both Dedication & Baptismal',
            body: `${fullName} is already registered in both statuses.`,
        },
    };

    return (
        <Modal show={open} onClose={onOpenChange} maxWidth="2xl">
            <div className="flex flex-col max-h-[92dvh] sm:max-h-[88vh]">

                {/* ── Sticky header ── */}
                <div className="shrink-0 flex items-center gap-3 px-4 sm:px-6 pt-4 sm:pt-5 pb-3 sm:pb-4 border-b border-gray-100 dark:border-white/10">
                    <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-500/10">
                        <UserPlus className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-sm sm:text-base font-semibold text-gray-900 dark:text-white truncate">
                            {isEditing ? 'Edit Member' : 'Add New Member'}
                        </h2>
                        <p className="hidden xs:block text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {isEditing ? 'Update member details below.' : 'Fill in the details for the new member.'}
                        </p>
                    </div>
                </div>

                {/* ── Scrollable body ── */}
                <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6">
                    <form id="member-form" onSubmit={handleSubmit} className="py-4 sm:py-5 space-y-4 sm:space-y-5">

                        {/* ── Error summary banner ── */}
                        {errorCount > 0 && (
                            <div className="flex items-start gap-3 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-3.5 py-3">
                                <AlertCircle className="h-4 w-4 text-rose-500 dark:text-rose-400 mt-0.5 shrink-0" />
                                <p className="text-xs font-medium text-rose-700 dark:text-rose-300">
                                    Please fix{' '}
                                    <span className="font-bold">{errorCount}</span>{' '}
                                    {errorCount === 1 ? 'error' : 'errors'} before continuing.
                                </p>
                            </div>
                        )}

                        {/* ── Church info ── */}
                        <Section title="Church Info">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <Field label="Status" error={err('status_id')}>
                                    <Select
                                        value={form.status_id}
                                        onChange={set('status_id')}
                                        disabled={processing}
                                        hasError={!!err('status_id')}
                                    >
                                        <option value="">Select status…</option>
                                        {statuses.map(s => (
                                            <option key={s.id} value={String(s.id)}>{s.name}</option>
                                        ))}
                                    </Select>
                                </Field>
                                <Field label="Date Joined" error={err('joined')}>
                                    <Input
                                        type="date"
                                        value={form.joined}
                                        onChange={set('joined')}
                                        disabled={processing}
                                        hasError={!!err('joined')}
                                    />
                                </Field>
                            </div>
                        </Section>

                        <Divider />

                        {/* ── Full Name ── */}
                        <Section title="Full Name">

                            {/* ── Duplicate status banner ── */}
                            {dupStatus !== 'idle' && (
                                <div className={`mb-3 flex items-center gap-3 rounded-xl border px-3.5 py-3 transition-all duration-200
                                    ${dupStatus === 'duplicate'
                                        ? 'border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10'
                                        : dupStatus === 'available' && dupReason === 'available'
                                            ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10'
                                            : 'border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5'
                                    }`}
                                >
                                    {/* Checking */}
                                    {dupStatus === 'checking' && (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin shrink-0 text-gray-400" />
                                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                                Checking for duplicate name…
                                            </p>
                                        </>
                                    )}

                                    {/* Duplicate */}
                                    {dupStatus === 'duplicate' && dupReason && dupReason in dupMessage && (
                                        <>
                                            <AlertCircle className="h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400" />
                                            <div>
                                                <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                                                    {dupMessage[dupReason as keyof typeof dupMessage].title}
                                                </p>
                                                <p className="text-xs text-rose-600 dark:text-rose-400 mt-0.5">
                                                    {dupMessage[dupReason as keyof typeof dupMessage].body}
                                                </p>
                                            </div>
                                        </>
                                    )}

                                    {/* Available */}
                                    {dupStatus === 'available' && dupReason === 'available' && (
                                        <>
                                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
                                            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                                Name is available
                                            </p>
                                        </>
                                    )}
                                </div>
                            )}

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div className="col-span-2 sm:col-span-1">
                                    <Field label="First Name" required error={err('fname')}>
                                        <Input
                                            value={form.fname}
                                            onChange={set('fname')}
                                            placeholder="Juan"
                                            required
                                            disabled={processing}
                                            hasError={!!err('fname') || dupStatus === 'duplicate'}
                                        />
                                    </Field>
                                </div>

                                <div className="col-span-1">
                                    <Field label="Middle Name" error={err('mname')}>
                                        <Input
                                            value={form.mname}
                                            onChange={set('mname')}
                                            placeholder="Santos"
                                            disabled={processing}
                                            hasError={!!err('mname') || dupStatus === 'duplicate'}
                                        />
                                    </Field>
                                </div>

                                <div className="col-span-1">
                                    <Field label="Last Name" required error={err('lname')}>
                                        <Input
                                            value={form.lname}
                                            onChange={set('lname')}
                                            placeholder="dela Cruz"
                                            required
                                            disabled={processing}
                                            hasError={!!err('lname') || dupStatus === 'duplicate'}
                                        />
                                    </Field>
                                </div>

                                <div className="col-span-2 sm:col-span-1">
                                    <Field label="Suffix" error={err('suffix')}>
                                        <Select
                                            value={form.suffix}
                                            onChange={set('suffix')}
                                            disabled={processing}
                                            hasError={!!err('suffix')}
                                        >
                                            {SUFFIXES.map(s => <option key={s} value={s}>{s || '—'}</option>)}
                                        </Select>
                                    </Field>
                                </div>
                            </div>
                        </Section>

                        <Divider />

                        {/* ── Personal Info ── */}
                        <Section title="Personal Info">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <Field label="Birthday" error={err('bday')}>
                                    <Input
                                        type="date"
                                        value={form.bday}
                                        onChange={set('bday')}
                                        disabled={processing}
                                        hasError={!!err('bday')}
                                    />
                                    {form.bday && !err('bday') && (
                                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400">
                                            <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-[10px] font-bold shrink-0">
                                                ✓
                                            </span>
                                            Age will be saved as{' '}
                                            <span className="font-semibold">{calcAge(form.bday)}</span>
                                        </p>
                                    )}
                                </Field>

                                <Field label="Gender" error={err('gender')}>
                                    <Select
                                        value={form.gender}
                                        onChange={set('gender')}
                                        disabled={processing}
                                        hasError={!!err('gender')}
                                    >
                                        <option value="">Select…</option>
                                        {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
                                    </Select>
                                </Field>

                                <Field label="Barangay" error={locationError}>
                                    <Select
                                        value={barangay}
                                        onChange={e => setBarangay(e.target.value)}
                                        disabled={processing}
                                        hasError={!!locationError}
                                    >
                                        <option value="">Select barangay…</option>
                                        {BARANGAYS.map(b => (
                                            <option key={b} value={b}>{b}</option>
                                        ))}
                                    </Select>
                                </Field>

                                <Field label="Purok / Sitio">
                                    <Input
                                        value={purok}
                                        onChange={e => setPurok(e.target.value)}
                                        placeholder="e.g. Purok 4"
                                        disabled={processing}
                                    />
                                </Field>
                            </div>

                            {/* Municipality badge */}
                            <div className="mt-3 flex items-center gap-2 rounded-xl border border-dashed border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 px-3 sm:px-3.5 py-2 min-w-0">
                                <span className="text-xs text-gray-400 dark:text-gray-500 shrink-0">Municipality</span>
                                <span className="text-xs font-medium text-gray-600 dark:text-gray-300 flex-1 truncate">
                                    {MUNICIPALITY}
                                </span>
                                <span className="shrink-0 inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 ring-1 ring-inset ring-indigo-500/20">
                                    fixed
                                </span>
                            </div>

                            {/* Live preview */}
                            {locationPreview && (
                                <div className="mt-3 rounded-xl border border-indigo-100 dark:border-indigo-500/20 bg-indigo-50/50 dark:bg-indigo-500/5 px-3 sm:px-3.5 py-2.5">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-400 dark:text-indigo-500 mb-1">
                                        Will be saved as
                                    </p>
                                    <p className="text-xs sm:text-sm font-medium text-indigo-700 dark:text-indigo-300 break-words leading-relaxed">
                                        {locationPreview}
                                    </p>
                                </div>
                            )}
                        </Section>

                        <Divider />

                        {/* ── Family ── */}
                        <Section title="Family">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <Field label="Mother's Name" required error={err('mother')}>
                                    <Input
                                        value={form.mother} onChange={set('mother')}
                                        placeholder="Full name" required
                                        disabled={processing}
                                        hasError={!!err('mother')}
                                    />
                                </Field>
                                <Field label="Father's Name" required error={err('father')}>
                                    <Input
                                        value={form.father} onChange={set('father')}
                                        placeholder="Full name" required
                                        disabled={processing}
                                        hasError={!!err('father')}
                                    />
                                </Field>
                            </div>
                        </Section>

                    </form>
                </div>

                {/* ── Sticky footer ── */}
                <div className="shrink-0 flex flex-col-reverse xs:flex-row items-stretch xs:items-center justify-end gap-2 px-4 sm:px-6 py-3 sm:py-4 border-t border-gray-100 dark:border-white/10">
                    <button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        disabled={processing}
                        className="w-full xs:w-auto rounded-xl border border-gray-200 dark:border-white/10
                                   bg-white dark:bg-white/5 px-4 py-2.5 text-sm font-medium
                                   text-gray-700 dark:text-gray-300
                                   hover:bg-gray-50 dark:hover:bg-white/10
                                   transition-all duration-150 active:scale-95
                                   focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400
                                   disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="member-form"
                        disabled={
                            processing ||
                            dupStatus === 'checking' ||
                            dupStatus === 'duplicate' ||
                            !form.fname.trim() ||
                            !form.lname.trim() ||
                            !form.mother.trim() ||
                            !form.father.trim()
                        }
                        className="w-full xs:w-auto inline-flex items-center justify-center gap-2
                                   rounded-xl bg-indigo-600 hover:bg-indigo-500
                                   dark:bg-indigo-500 dark:hover:bg-indigo-400
                                   px-4 py-2.5 text-sm font-semibold text-white
                                   shadow-sm shadow-indigo-200 dark:shadow-indigo-900/50
                                   transition-all duration-150 active:scale-95
                                   focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2
                                   dark:focus-visible:ring-offset-transparent
                                   disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
                    >
                        {(processing || dupStatus === 'checking') && (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        )}
                        {isEditing ? 'Save Changes' : 'Create Member'}
                    </button>
                </div>

            </div>
        </Modal>
    );
}

/* ── Shared sub-components ── */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <fieldset>
            <legend className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">
                {title}
            </legend>
            {children}
        </fieldset>
    );
}

function Field({
    label, required, error, children,
}: {
    label: string;
    required?: boolean;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-1.5">
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">
                {label}{required && <span className="text-rose-500 ml-0.5">*</span>}
            </label>
            {children}
            {error && (
                <p className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    {error}
                </p>
            )}
        </div>
    );
}

function Input({
    className = '',
    hasError = false,
    ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }) {
    return (
        <input
            {...props}
            className={`block w-full rounded-xl border
                        px-3 sm:px-3.5 py-2 sm:py-2 text-sm
                        placeholder:text-gray-400 dark:placeholder:text-gray-500
                        focus:outline-none focus:ring-2 focus:border-transparent
                        disabled:opacity-50 disabled:cursor-not-allowed
                        transition duration-150
                        ${hasError
                    ? 'border-rose-300 dark:border-rose-500/50 bg-rose-50/50 dark:bg-rose-500/5 text-rose-900 dark:text-rose-100 focus:ring-rose-500'
                    : 'border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-gray-900 dark:text-white focus:ring-indigo-500'
                }
                        ${className}`}
        />
    );
}

function Select({
    children,
    className = '',
    hasError = false,
    ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { hasError?: boolean }) {
    return (
        <select
            {...props}
            className={`block w-full rounded-xl border
                        px-3 sm:px-3.5 py-2 text-sm
                        [&>option]:bg-white [&>option]:dark:bg-slate-800
                        [&>option]:text-gray-900 [&>option]:dark:text-white
                        focus:outline-none focus:ring-2 focus:border-transparent
                        disabled:opacity-50 disabled:cursor-not-allowed
                        transition duration-150
                        ${hasError
                    ? 'border-rose-300 dark:border-rose-500/50 bg-rose-50/50 dark:bg-slate-800 text-rose-900 dark:text-rose-100 focus:ring-rose-500'
                    : 'border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-indigo-500'
                }
                        ${className}`}
        >
            {children}
        </select>
    );
}

function Divider() {
    return <div className="border-t border-gray-100 dark:border-white/10" />;
}
