import Modal from "@/Components/Modal";
import { Member } from "@/types";
import { User, MapPin, Calendar, Heart, Church, FileText } from "lucide-react";
import { router } from "@inertiajs/react";

type Props = {
    member?: Member;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

function formatDate(value?: string | null): string {
    if (!value) return '—';
    const d = new Date(value);
    if (isNaN(d.getTime())) return value;
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function fullName(m: Member) {
    return [m.fname, m.mname, m.lname, m.suffix].filter(Boolean).join(' ');
}

function GenderBadge({ gender }: { gender?: string }) {
    if (!gender) return <span className="text-gray-400 dark:text-gray-500">—</span>;
    const styles: Record<string, string> = {
        Male: 'bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300',
        Female: 'bg-pink-50 dark:bg-pink-500/10 text-pink-700 dark:text-pink-300',
    };
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[gender] ?? 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300'}`}>
            {gender}
        </span>
    );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="flex items-start justify-between gap-4 py-2.5 border-b border-gray-100 dark:border-white/5 last:border-0">
            <span className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider shrink-0 w-28">
                {label}
            </span>
            <span className="text-sm text-gray-800 dark:text-gray-200 text-right">
                {value ?? '—'}
            </span>
        </div>
    );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
    return (
        <div className="rounded-xl border border-gray-100 dark:border-white/10 bg-gray-50/60 dark:bg-white/5 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-100/60 dark:bg-white/5 border-b border-gray-100 dark:border-white/10">
                <span className="text-indigo-500 dark:text-indigo-400">{icon}</span>
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">{title}</span>
            </div>
            <div className="px-4">
                {children}
            </div>
        </div>
    );
}

export default function MemberView({ member, open, onOpenChange }: Props) {
    if (!member) return null;

    const initials = `${member.fname?.[0] ?? ''}${member.lname?.[0] ?? ''}`.toUpperCase();
    const colors = [
        'from-indigo-400 to-indigo-600',
        'from-sky-400 to-sky-600',
        'from-emerald-400 to-emerald-600',
        'from-violet-400 to-violet-600',
        'from-rose-400 to-rose-600',
        'from-amber-400 to-amber-600',
    ];
    const gradient = colors[(member.fname?.charCodeAt(0) ?? 0) % colors.length];

    const goToPrint = (type: 'dedication' | 'baptismal') => {
        onOpenChange(false);
        router.visit(`/members/${member.id}/print/${type}`);
    };

    return (
        <Modal show={open} onClose={onOpenChange} maxWidth="lg">
            <div className="pb-1">
                {/* Hero banner */}
                <div className={`relative h-20 bg-gradient-to-r ${gradient} rounded-t-xl`}>
                    <div className="absolute -bottom-8 left-6">
                        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient} border-4 border-white dark:border-gray-900 flex items-center justify-center shadow-lg`}>
                            <span className="text-xl font-bold text-white">{initials || '?'}</span>
                        </div>
                    </div>
                </div>

                {/* Name + status */}
                <div className="pt-11 px-6 pb-4 flex items-start justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white leading-tight">
                            {fullName(member)}
                        </h2>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <GenderBadge gender={member.gender} />
                            {member.status && (
                                <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                                    {member.status.name}
                                </span>
                            )}
                            {member.age != null && (
                                <span className="text-xs text-gray-400 dark:text-gray-500">
                                    {member.age} yrs old
                                </span>
                            )}
                        </div>
                    </div>

                    <button
                        onClick={() => onOpenChange(false)}
                        className="shrink-0 mt-1 text-xs font-medium text-gray-500 dark:text-gray-400
                                   hover:text-gray-700 dark:hover:text-gray-200
                                   px-3 py-1.5 rounded-lg border border-gray-200 dark:border-white/10
                                   hover:bg-gray-50 dark:hover:bg-white/5 transition-all duration-150"
                    >
                        Close
                    </button>
                </div>

                {/* Sections */}
                <div className="px-6 pb-4 space-y-3">

                    {/* Personal */}
                    <Section icon={<User className="w-3.5 h-3.5" />} title="Personal Info">
                        <Row label="Birthday" value={formatDate(member.bday)} />
                        <Row label="Age" value={member.age != null ? `${member.age} years old` : '—'} />
                        <Row label="Gender" value={<GenderBadge gender={member.gender} />} />
                        <Row label="Location" value={
                            member.location
                                ? <span className="flex items-center justify-end gap-1"><MapPin className="w-3 h-3 text-gray-400" />{member.location}</span>
                                : '—'
                        } />
                    </Section>

                    {/* Family */}
                    <Section icon={<Heart className="w-3.5 h-3.5" />} title="Family">
                        <Row label="Mother" value={member.mother || '—'} />
                        <Row label="Father" value={member.father || '—'} />
                    </Section>

                    {/* Church */}
                    <Section icon={<Church className="w-3.5 h-3.5" />} title="Church Info">
                        <Row label="Status" value={member.status?.name ?? '—'} />
                        <Row label="Date Joined" value={formatDate(member.joined)} />
                    </Section>

                    {/* ── Print Certificate — shown only if status matches ── */}
                    {(() => {
                        const statusName = member.status?.name?.toLowerCase() ?? '';
                        const isDedication = statusName.includes('dedication');
                        const isBaptismal = statusName.includes('baptismal');
                        if (!isDedication && !isBaptismal) return null;
                        return (
                            <Section icon={<FileText className="w-3.5 h-3.5" />} title="Print Certificate">
                                <div className="py-3">
                                    {isDedication && (
                                        <button
                                            onClick={() => goToPrint('dedication')}
                                            className="w-full inline-flex items-center justify-center gap-2
                                                       rounded-lg border border-indigo-200 dark:border-indigo-500/30
                                                       bg-indigo-50 dark:bg-indigo-500/10
                                                       text-indigo-700 dark:text-indigo-300
                                                       hover:bg-indigo-100 dark:hover:bg-indigo-500/20
                                                       px-3 py-2 text-xs font-semibold
                                                       transition-all duration-150 active:scale-95
                                                       focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                                        >
                                            <FileText className="w-3.5 h-3.5 shrink-0" />
                                            Dedication Certificate
                                        </button>
                                    )}
                                    {isBaptismal && (
                                        <button
                                            onClick={() => goToPrint('baptismal')}
                                            className="w-full inline-flex items-center justify-center gap-2
                                                       rounded-lg border border-sky-200 dark:border-sky-500/30
                                                       bg-sky-50 dark:bg-sky-500/10
                                                       text-sky-700 dark:text-sky-300
                                                       hover:bg-sky-100 dark:hover:bg-sky-500/20
                                                       px-3 py-2 text-xs font-semibold
                                                       transition-all duration-150 active:scale-95
                                                       focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                                        >
                                            <FileText className="w-3.5 h-3.5 shrink-0" />
                                            Baptismal Certificate
                                        </button>
                                    )}
                                </div>
                            </Section>
                        );
                    })()}

                </div>
            </div>
        </Modal>
    );
}
