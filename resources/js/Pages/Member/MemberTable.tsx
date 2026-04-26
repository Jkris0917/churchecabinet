import { Member } from "@/types";
import {
    Pencil, Trash2, ChevronLeft, ChevronRight,
    Users, Eye, ChevronDown, Filter, X,
} from "lucide-react";
import { useState, useMemo } from "react";
import { MemberFilters, EMPTY_FILTERS } from "@/Helper/member";

// ─── Types ───────────────────────────────────────────────────────────────────

type Status = { id: number; name: string };
type GroupByKey = "none" | "status" | "joined";

type Props = {
    members: Member[];
    loading: boolean;
    page: number;
    lastPage: number;
    statuses: Status[];
    filters: MemberFilters;
    groupBy: GroupByKey;
    onFilterChange: (f: MemberFilters) => void;
    onGroupByChange: (g: GroupByKey) => void;
    onChangePage: (page: number) => void;
    onView: (member: Member) => void;
    onEdit: (member: Member) => void;
    onDelete: (id: number) => void;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(value?: string | null): string {
    if (!value) return "—";
    const d = new Date(value);
    if (isNaN(d.getTime())) return value;
    return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

function fullName(m: Member) {
    return [m.fname, m.mname ? `${m.mname[0]}.` : "", m.lname, m.suffix]
        .filter(Boolean).join(" ");
}

function joinedMonthYear(value?: string | null): string {
    if (!value) return "Unknown";
    const d = new Date(value);
    if (isNaN(d.getTime())) return "Unknown";
    return d.toLocaleDateString("en-US", { year: "numeric", month: "long" });
}

function activeFilterCount(f: MemberFilters) {
    return Object.values(f).filter(Boolean).length;
}

// ─── Badges ──────────────────────────────────────────────────────────────────

function GenderBadge({ gender }: { gender: string }) {
    const map: Record<string, string> = {
        Male: "bg-sky-50  dark:bg-sky-500/10  text-sky-700  dark:text-sky-300",
        Female: "bg-pink-50 dark:bg-pink-500/10 text-pink-700 dark:text-pink-300",
    };
    return (
        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium
            ${map[gender] ?? "bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300"}`}>
            {gender || "—"}
        </span>
    );
}

function StatusBadge({ status }: { status?: { name: string } }) {
    if (!status) return <span className="text-gray-400 dark:text-gray-500 text-xs">—</span>;
    return (
        <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium
            bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
            {status.name}
        </span>
    );
}

// ─── Avatar ───────────────────────────────────────────────────────────────────

function Avatar({ member }: { member: Member }) {
    const initials = `${member.fname?.[0] ?? ""}${member.lname?.[0] ?? ""}`.toUpperCase();
    const colors = [
        "bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300",
        "bg-sky-100    dark:bg-sky-500/20    text-sky-700    dark:text-sky-300",
        "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300",
        "bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300",
        "bg-rose-100   dark:bg-rose-500/20   text-rose-700   dark:text-rose-300",
        "bg-amber-100  dark:bg-amber-500/20  text-amber-700  dark:text-amber-300",
    ];
    const color = colors[(member.fname?.charCodeAt(0) ?? 0) % colors.length];
    return (
        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${color}`}>
            {initials || "?"}
        </div>
    );
}

// ─── Buttons ─────────────────────────────────────────────────────────────────

function ActionButton({ onClick, label, variant, icon }: {
    onClick: () => void; label: string; variant: "view" | "edit" | "delete"; icon: React.ReactNode;
}) {
    const base = "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1";
    const styles = {
        view: "text-sky-600    dark:text-sky-400    bg-sky-50    dark:bg-sky-500/10    hover:bg-sky-100    dark:hover:bg-sky-500/20    focus-visible:ring-sky-400    dark:focus-visible:ring-offset-transparent",
        edit: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-transparent",
        delete: "text-rose-600   dark:text-rose-400   bg-rose-50   dark:bg-rose-500/10   hover:bg-rose-100   dark:hover:bg-rose-500/20   focus-visible:ring-rose-400   dark:focus-visible:ring-offset-transparent",
    };
    return (
        <button onClick={onClick} className={`${base} ${styles[variant]}`}>
            {icon}
            <span className="hidden sm:inline">{label}</span>
        </button>
    );
}

function PaginationButton({ onClick, disabled, icon, label }: {
    onClick: () => void; disabled: boolean; icon: React.ReactNode; label: string;
}) {
    return (
        <button onClick={onClick} disabled={disabled} aria-label={label}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg
                       text-gray-600 dark:text-gray-400
                       bg-white dark:bg-slate-700/50
                       border border-sky-100 dark:border-slate-600/50
                       hover:bg-sky-50 dark:hover:bg-slate-700
                       disabled:opacity-40 disabled:cursor-not-allowed
                       transition-all duration-150 active:scale-95
                       focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400">
            {icon}
        </button>
    );
}

// ─── Toolbar ─────────────────────────────────────────────────────────────────

function Toolbar({ filters, groupBy, showFilters, onToggleFilters, onGroupByChange }: {
    filters: MemberFilters;
    groupBy: GroupByKey;
    showFilters: boolean;
    onToggleFilters: () => void;
    onGroupByChange: (g: GroupByKey) => void;
}) {
    const count = activeFilterCount(filters);
    const btnBase = "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400";
    const active = "bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-400";
    const inactive = "bg-white dark:bg-slate-700/50 border-sky-100 dark:border-slate-600 text-gray-500 dark:text-gray-400 hover:bg-sky-50 dark:hover:bg-slate-700";

    const groups: { label: string; value: GroupByKey }[] = [
        { label: "No grouping", value: "none" },
        { label: "By Status", value: "status" },
        { label: "By Joined", value: "joined" },
    ];

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-sky-100 dark:border-slate-700/50 bg-white/50 dark:bg-slate-800/30">
            {/* Filter toggle */}
            <button onClick={onToggleFilters} className={`${btnBase} ${showFilters ? active : inactive}`}>
                <Filter className="w-3.5 h-3.5" />
                Filters
                {count > 0 && (
                    <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-indigo-500 text-white text-[10px] font-bold">
                        {count}
                    </span>
                )}
                <ChevronDown className={`w-3 h-3 transition-transform ${showFilters ? "rotate-180" : ""}`} />
            </button>

            {/* Group pills */}
            <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 hidden sm:block mr-0.5">
                    Group
                </span>
                {groups.map(o => (
                    <button key={o.value} onClick={() => onGroupByChange(o.value)}
                        className={`${btnBase} ${groupBy === o.value ? active : inactive}`}>
                        {o.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

// ─── Filter panel ─────────────────────────────────────────────────────────────

function FilterPanel({ filters, statuses, onChange, onReset }: {
    filters: MemberFilters;
    statuses: Status[];
    onChange: (f: MemberFilters) => void;
    onReset: () => void;
}) {
    const set = (key: keyof MemberFilters) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
            onChange({ ...filters, [key]: e.target.value });

    const inputCls = "w-full rounded-lg border border-sky-100 dark:border-slate-600 bg-white dark:bg-slate-700/50 px-2.5 py-1.5 text-xs text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-400";
    const labelCls = "block text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1";

    return (
        <div className="px-4 py-3 border-b border-sky-100 dark:border-slate-700/50 bg-sky-50/40 dark:bg-slate-800/40">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div>
                    <label className={labelCls}>Gender</label>
                    <select value={filters.gender} onChange={set("gender")} className={inputCls}>
                        <option value="">All</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                    </select>
                </div>
                <div>
                    <label className={labelCls}>Age min</label>
                    <input type="number" min={0} placeholder="0" value={filters.age_min} onChange={set("age_min")} className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Age max</label>
                    <input type="number" min={0} placeholder="∞" value={filters.age_max} onChange={set("age_max")} className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Status</label>
                    <select value={filters.status_id} onChange={set("status_id")} className={inputCls}>
                        <option value="">All</option>
                        {statuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className={labelCls}>Joined from</label>
                    <input type="date" value={filters.joined_from} onChange={set("joined_from")} className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Joined to</label>
                    <input type="date" value={filters.joined_to} onChange={set("joined_to")} className={inputCls} />
                </div>
            </div>
            {activeFilterCount(filters) > 0 && (
                <div className="mt-2.5 flex justify-end">
                    <button onClick={onReset}
                        className="inline-flex items-center gap-1.5 text-xs text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 font-medium transition-colors">
                        <X className="w-3 h-3" /> Clear filters
                    </button>
                </div>
            )}
        </div>
    );
}

// ─── Group header ─────────────────────────────────────────────────────────────

function GroupHeader({ label, count }: { label: string; count: number }) {
    return (
        <tr className="bg-slate-50 dark:bg-slate-700/40">
            <td colSpan={7} className="px-6 py-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    {label}
                </span>
                <span className="ml-2 inline-flex items-center rounded-full bg-white dark:bg-slate-700 border border-sky-100 dark:border-slate-600 px-1.5 py-0.5 text-xs font-medium text-gray-500 dark:text-gray-400">
                    {count}
                </span>
            </td>
        </tr>
    );
}

// ─── Row & Card ───────────────────────────────────────────────────────────────

function MemberRow({ m, onView, onEdit, onDelete }: {
    m: Member; onView: (m: Member) => void; onEdit: (m: Member) => void; onDelete: (id: number) => void;
}) {
    return (
        <tr className="hover:bg-sky-50/60 dark:hover:bg-slate-700/30 transition-colors duration-100">
            <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                    <Avatar member={m} />
                    <div>
                        <p className="font-medium text-gray-900 dark:text-white leading-snug">{fullName(m)}</p>
                        {m.bday && <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{formatDate(m.bday)}</p>}
                    </div>
                </div>
            </td>
            <td className="px-4 py-4"><GenderBadge gender={m.gender} /></td>
            <td className="px-4 py-4 text-gray-600 dark:text-gray-300">{m.age ?? "—"}</td>
            <td className="px-4 py-4 text-gray-600 dark:text-gray-300 max-w-[140px] truncate">{m.location || "—"}</td>
            <td className="px-4 py-4"><StatusBadge status={m.status} /></td>
            <td className="px-4 py-4 text-gray-600 dark:text-gray-300">{formatDate(m.joined)}</td>
            <td className="px-6 py-4">
                <div className="flex items-center justify-end gap-2">
                    <ActionButton onClick={() => onView(m)} label="View" variant="view" icon={<Eye className="w-3.5 h-3.5" />} />
                    <ActionButton onClick={() => onEdit(m)} label="Edit" variant="edit" icon={<Pencil className="w-3.5 h-3.5" />} />
                    <ActionButton onClick={() => onDelete(m.id)} label="Delete" variant="delete" icon={<Trash2 className="w-3.5 h-3.5" />} />
                </div>
            </td>
        </tr>
    );
}

function MobileCard({ m, onView, onEdit, onDelete }: {
    m: Member; onView: (m: Member) => void; onEdit: (m: Member) => void; onDelete: (id: number) => void;
}) {
    return (
        <li className="px-4 py-4 space-y-2">
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <Avatar member={m} />
                    <div>
                        <p className="font-medium text-sm text-gray-900 dark:text-white leading-snug">{fullName(m)}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{m.location || "—"}</p>
                    </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                    <ActionButton onClick={() => onView(m)} label="View" variant="view" icon={<Eye className="w-3.5 h-3.5" />} />
                    <ActionButton onClick={() => onEdit(m)} label="Edit" variant="edit" icon={<Pencil className="w-3.5 h-3.5" />} />
                    <ActionButton onClick={() => onDelete(m.id)} label="Delete" variant="delete" icon={<Trash2 className="w-3.5 h-3.5" />} />
                </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap pl-12">
                <GenderBadge gender={m.gender} />
                <StatusBadge status={m.status} />
                {m.age != null && <span className="text-xs text-gray-400 dark:text-gray-500">Age {m.age}</span>}
                {m.joined && <span className="text-xs text-gray-400 dark:text-gray-500">Joined {formatDate(m.joined)}</span>}
            </div>
        </li>
    );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function MemberTable({
    members, loading, page, lastPage, statuses,
    filters, groupBy,
    onFilterChange, onGroupByChange,
    onChangePage, onView, onEdit, onDelete,
}: Props) {
    const [showFilters, setShowFilters] = useState(false);

    const grouped = useMemo(() => {
        if (groupBy === "none") return null;
        const getKey = (m: Member) =>
            groupBy === "status" ? (m.status?.name ?? "No Status") : joinedMonthYear(m.joined);
        const map = new Map<string, Member[]>();
        for (const m of members) {
            const key = getKey(m);
            if (!map.has(key)) map.set(key, []);
            map.get(key)!.push(m);
        }
        return map;
    }, [members, groupBy]);

    if (loading) {
        return (
            <div className="rounded-2xl border border-sky-100 dark:border-slate-700/50 bg-white/60 dark:bg-slate-800/40 backdrop-blur-sm overflow-hidden shadow-sm">
                <div className="divide-y divide-sky-100/80 dark:divide-slate-700/30">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="flex items-center gap-4 px-6 py-4 animate-pulse">
                            <div className="w-9 h-9 rounded-full bg-sky-100 dark:bg-slate-700 shrink-0" />
                            <div className="flex-1 space-y-2">
                                <div className="h-3 bg-sky-100 dark:bg-slate-700 rounded-full w-40" />
                                <div className="h-2.5 bg-sky-50 dark:bg-slate-700/50 rounded-full w-24" />
                            </div>
                            <div className="h-5 w-16 bg-sky-50 dark:bg-slate-700/50 rounded-full" />
                            <div className="h-5 w-16 bg-sky-50 dark:bg-slate-700/50 rounded-full hidden sm:block" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    const isEmpty = !members.length;

    return (
        <div className="rounded-2xl border border-sky-100 dark:border-slate-700/50 bg-white/60 dark:bg-slate-800/40 backdrop-blur-sm overflow-hidden shadow-sm">

            <Toolbar
                filters={filters}
                groupBy={groupBy}
                showFilters={showFilters}
                onToggleFilters={() => setShowFilters(p => !p)}
                onGroupByChange={onGroupByChange}
            />

            {showFilters && (
                <FilterPanel
                    filters={filters}
                    statuses={statuses}
                    onChange={onFilterChange}
                    onReset={() => onFilterChange(EMPTY_FILTERS)}
                />
            )}

            {isEmpty ? (
                <div className="p-12 flex flex-col items-center justify-center text-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-sky-50 dark:bg-slate-700/50 flex items-center justify-center">
                        <Users className="w-6 h-6 text-sky-400 dark:text-slate-400" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">No members found</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Try a different search or adjust your filters.</p>
                    </div>
                </div>
            ) : (
                <>
                    {/* Desktop */}
                    <div className="hidden sm:block overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-sky-100 dark:border-slate-700/50 bg-sky-50/60 dark:bg-slate-700/30">
                                    <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Member</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Gender</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Age</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Location</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Status</th>
                                    <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Joined</th>
                                    <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-sky-100/80 dark:divide-slate-700/30">
                                {grouped
                                    ? Array.from(grouped.entries()).map(([label, rows]) => (
                                        <>
                                            <GroupHeader key={`hdr-${label}`} label={label} count={rows.length} />
                                            {rows.map(m => <MemberRow key={m.id} m={m} onView={onView} onEdit={onEdit} onDelete={onDelete} />)}
                                        </>
                                    ))
                                    : members.map(m => <MemberRow key={m.id} m={m} onView={onView} onEdit={onEdit} onDelete={onDelete} />)
                                }
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile */}
                    <ul className="sm:hidden divide-y divide-sky-100 dark:divide-slate-700/50">
                        {(grouped
                            ? Array.from(grouped.entries()).flatMap(([label, rows]) => [
                                <li key={`hdr-${label}`} className="px-4 py-2 bg-slate-50 dark:bg-slate-700/40 flex items-center gap-2">
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">{label}</span>
                                    <span className="text-[10px] font-medium text-gray-400 bg-white dark:bg-slate-700 border border-sky-100 dark:border-slate-600 rounded-full px-1.5 py-0.5">{rows.length}</span>
                                </li>,
                                ...rows.map(m => <MobileCard key={m.id} m={m} onView={onView} onEdit={onEdit} onDelete={onDelete} />),
                            ])
                            : members.map(m => <MobileCard key={m.id} m={m} onView={onView} onEdit={onEdit} onDelete={onDelete} />)
                        )}
                    </ul>
                </>
            )}

            {lastPage > 1 && (
                <div className="flex items-center justify-between px-6 py-3 border-t border-sky-100 dark:border-slate-700/50 bg-sky-50/40 dark:bg-slate-700/20">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        Page <span className="font-semibold text-gray-700 dark:text-gray-200">{page}</span> of{" "}
                        <span className="font-semibold text-gray-700 dark:text-gray-200">{lastPage}</span>
                    </p>
                    <div className="flex items-center gap-1.5">
                        <PaginationButton onClick={() => onChangePage(page - 1)} disabled={page <= 1} icon={<ChevronLeft className="w-4 h-4" />} label="Previous" />
                        <PaginationButton onClick={() => onChangePage(page + 1)} disabled={page >= lastPage} icon={<ChevronRight className="w-4 h-4" />} label="Next" />
                    </div>
                </div>
            )}
        </div>
    );
}
