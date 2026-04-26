import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface StatCard {
    label: string;
    value: number;
    change: number;
    icon: JSX.Element;
    color: string;
    bg: string;
    darkBg: string;
    border: string;
}

interface RecentMember {
    id: number;
    fname: string;
    lname: string;
    gender: string;
    status: { name: string };
    joined: string;
    age: number;
}

interface UpcomingSchedule {
    id: number;
    name: string;
    start: string;
    end: string;
    category: { name: string };
    description: string;
}

interface Props {
    stats: {
        totalMembers: number;
        totalSchedules: number;
        totalFiles: number;
        totalCategories: number;
        newMembersThisMonth: number;
        schedulesThisMonth: number;
    };
    recentMembers: RecentMember[];
    upcomingSchedules: UpcomingSchedule[];
    membersByStatus: { name: string; count: number }[];
    membersByGender: { gender: string; count: number }[];
}

// ─── Icon Components ──────────────────────────────────────────────────────────
const UsersIcon = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
);

const CalendarIcon = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

const FolderIcon = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
    </svg>
);

const TagIcon = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
    </svg>
);

const TrendUpIcon = () => (
    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" />
    </svg>
);

const TrendDownIcon = () => (
    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
    </svg>
);

const ClockIcon = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const ChevronRightIcon = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
);

// ─── Animated Counter ─────────────────────────────────────────────────────────
function AnimatedNumber({ value }: { value: number }) {
    const [display, setDisplay] = useState(0);
    const ref = useRef(false);

    useEffect(() => {
        if (ref.current) return;
        ref.current = true;
        const duration = 1200;
        const step = (timestamp: number, startTs: number) => {
            const progress = Math.min((timestamp - startTs) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.floor(eased * value));
            if (progress < 1) requestAnimationFrame((ts) => step(ts, startTs));
        };
        requestAnimationFrame((ts) => step(ts, ts));
    }, [value]);

    return <span>{display.toLocaleString()}</span>;
}

// ─── Mini Sparkline ───────────────────────────────────────────────────────────
function Sparkline({ color }: { color: string }) {
    const points = [40, 55, 35, 70, 45, 80, 60, 90, 65, 85, 70, 95].map(
        (y, i) => `${(i / 11) * 100},${100 - y}`
    ).join(' ');

    return (
        <svg viewBox="0 0 100 100" className="w-12 h-6 sm:w-16 sm:h-8" preserveAspectRatio="none">
            <polyline points={points} fill="none" stroke={color} strokeWidth="3"
                strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
        </svg>
    );
}

// ─── Donut Chart ──────────────────────────────────────────────────────────────
function DonutChart({ data, colors }: { data: { label: string; value: number }[]; colors: string[] }) {
    const total = data.reduce((s, d) => s + d.value, 0);
    let cumulative = 0;

    const segments = data.map((d, i) => {
        const pct = total > 0 ? d.value / total : 0;
        const start = cumulative;
        cumulative += pct;
        const startAngle = start * 360 - 90;
        const endAngle = cumulative * 360 - 90;
        const r = 36;
        const cx = 50; const cy = 50;
        const toRad = (deg: number) => (deg * Math.PI) / 180;
        const x1 = cx + r * Math.cos(toRad(startAngle));
        const y1 = cy + r * Math.sin(toRad(startAngle));
        const x2 = cx + r * Math.cos(toRad(endAngle));
        const y2 = cy + r * Math.sin(toRad(endAngle));
        const large = pct > 0.5 ? 1 : 0;
        return {
            d: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`,
            color: colors[i % colors.length], pct, label: d.label, value: d.value
        };
    });

    return (
        <div className="flex items-center gap-3 sm:gap-6">
            <svg viewBox="0 0 100 100" className="w-20 h-20 sm:w-28 sm:h-28 shrink-0">
                {segments.map((seg, i) => (
                    <path key={i} d={seg.d} fill={seg.color} className="transition-opacity hover:opacity-80" />
                ))}
                <circle cx="50" cy="50" r="22" className="fill-white dark:fill-[#1a2535]" />
                <text x="50" y="47" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200"
                    style={{ fontSize: '10px', fontWeight: 700, fontFamily: 'inherit' }}>{total}</text>
                <text x="50" y="57" textAnchor="middle" className="fill-slate-400"
                    style={{ fontSize: '6px', fontFamily: 'inherit' }}>total</text>
            </svg>
            <div className="flex flex-col gap-1.5 sm:gap-2 flex-1 min-w-0">
                {segments.map((seg, i) => (
                    <div key={i} className="flex items-center justify-between gap-1 sm:gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                            <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full shrink-0" style={{ background: seg.color }} />
                            <span className="text-[10px] sm:text-xs text-slate-600 dark:text-slate-400 truncate">{seg.label}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                            <span className="text-[10px] sm:text-xs font-semibold text-slate-700 dark:text-slate-200">{seg.value}</span>
                            <span className="text-[9px] sm:text-[10px] text-slate-400 hidden sm:inline">({(seg.pct * 100).toFixed(0)}%)</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── Status Badge ─────────────────────────────────────────────────────────────
function StatusBadge({ name }: { name: string }) {
    const styles: Record<string, string> = {
        active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
        inactive: 'bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-400',
        member: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400',
        visitor: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    };
    const key = name.toLowerCase();
    const cls = styles[key] ?? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400';
    return (
        <span className={`inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium ${cls}`}>
            {name}
        </span>
    );
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
function Avatar({ name, index }: { name: string; index: number }) {
    const palettes = [
        'from-sky-400 to-cyan-500',
        'from-violet-400 to-purple-500',
        'from-amber-400 to-orange-500',
        'from-emerald-400 to-teal-500',
        'from-rose-400 to-pink-500',
    ];
    const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
    return (
        <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br ${palettes[index % palettes.length]} flex items-center justify-center text-white text-[10px] sm:text-xs font-bold shrink-0`}>
            {initials}
        </div>
    );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDate(dateStr: string) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatTime(dateStr: string) {
    const d = new Date(dateStr);
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

function isToday(dateStr: string) {
    const d = new Date(dateStr);
    const now = new Date();
    return d.toDateString() === now.toDateString();
}

// ─── Quick Action ─────────────────────────────────────────────────────────────
function QuickAction({ href, icon, label, description, accent }: {
    href: string; icon: JSX.Element; label: string; description: string; accent: string;
}) {
    return (
        <Link href={href}
            className={`group relative flex items-center sm:items-start gap-2.5 sm:gap-3 p-3 sm:p-4 rounded-xl border
                bg-white/60 dark:bg-[#1a2535]/60 backdrop-blur-sm
                border-sky-100/80 dark:border-slate-700/40
                hover:border-sky-300/60 dark:hover:border-slate-600/60
                hover:shadow-lg hover:shadow-sky-100/50 dark:hover:shadow-slate-900/50
                transition-all duration-200 overflow-hidden`}>
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${accent}`} />
            <div className="relative z-10 p-1.5 sm:p-2 rounded-lg bg-sky-50 dark:bg-slate-800/60 group-hover:scale-110 transition-transform duration-200 shrink-0">
                {icon}
            </div>
            <div className="relative z-10 min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">{label}</p>
                <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed hidden sm:block">{description}</p>
            </div>
            <ChevronRightIcon className="relative z-10 w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-300 dark:text-slate-600 group-hover:text-sky-500 ml-auto shrink-0 sm:mt-0.5 transition-colors" />
        </Link>
    );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export default function Dashboard({ stats, recentMembers, upcomingSchedules, membersByStatus, membersByGender }: Props) {
    const [mounted, setMounted] = useState(false);
    useEffect(() => { setMounted(true); }, []);

    const statCards: StatCard[] = [
        {
            label: 'Total Members', value: stats.totalMembers, change: stats.newMembersThisMonth,
            icon: <UsersIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
            color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-50 dark:bg-sky-900/20',
            darkBg: 'dark:bg-sky-900/20', border: 'border-sky-200/60 dark:border-sky-800/40',
        },
        {
            label: 'Schedules', value: stats.totalSchedules, change: stats.schedulesThisMonth,
            icon: <CalendarIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
            color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-900/20',
            darkBg: 'dark:bg-violet-900/20', border: 'border-violet-200/60 dark:border-violet-800/40',
        },
        {
            label: 'Files & Folders', value: stats.totalFiles, change: 0,
            icon: <FolderIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
            color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20',
            darkBg: 'dark:bg-amber-900/20', border: 'border-amber-200/60 dark:border-amber-800/40',
        },
        {
            label: 'Categories', value: stats.totalCategories, change: 0,
            icon: <TagIcon className="w-5 h-5 sm:w-6 sm:h-6" />,
            color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20',
            darkBg: 'dark:bg-emerald-900/20', border: 'border-emerald-200/60 dark:border-emerald-800/40',
        },
    ];

    const statusColors = ['#0ea5e9', '#8b5cf6', '#f59e0b', '#10b981', '#f43f5e'];
    const genderColors = ['#0ea5e9', '#ec4899', '#a78bfa'];

    const today = new Date();
    const calDays = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        const hasSchedule = upcomingSchedules.some(s => new Date(s.start).toDateString() === d.toDateString());
        return { date: d, hasSchedule };
    });
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    return (
        <AuthenticatedLayout breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }]}>
            <Head title="Dashboard" />

            <div className={`space-y-4 sm:space-y-6 transition-all duration-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>

                {/* ── Welcome Banner ─────────────────────────────────────────── */}
                <div className="relative overflow-hidden rounded-2xl
                    bg-gradient-to-br from-sky-500 via-cyan-500 to-blue-600
                    dark:from-sky-600 dark:via-cyan-600 dark:to-blue-700
                    p-4 sm:p-6 lg:p-8 shadow-lg shadow-sky-200/50 dark:shadow-sky-900/40">
                    <div className="absolute -top-10 -right-10 w-36 sm:w-48 h-36 sm:h-48 bg-white/10 rounded-full blur-2xl" />
                    <div className="absolute -bottom-8 -left-8 w-28 sm:w-36 h-28 sm:h-36 bg-cyan-300/20 rounded-full blur-xl" />

                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                        <div className="flex-1 min-w-0">
                            <p className="text-sky-100 text-[11px] sm:text-sm font-medium tracking-wide uppercase">
                                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                            </p>
                            <h1 className="mt-1 text-xl sm:text-2xl lg:text-3xl font-bold text-white leading-tight">
                                Welcome back 👋
                            </h1>
                            <p className="mt-1.5 sm:mt-2 text-sky-100/80 text-xs sm:text-sm max-w-md">
                                Here's what's happening with your church community today.
                            </p>
                        </div>
                        {upcomingSchedules.slice(0, 1).map(s => (
                            <div key={s.id} className="bg-white/15 backdrop-blur-sm rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 border border-white/20 sm:min-w-[140px]">
                                <p className="text-sky-100 text-[10px] sm:text-[11px] font-medium uppercase tracking-wide">Next Event</p>
                                <p className="text-white text-xs sm:text-sm font-bold mt-0.5 truncate">{s.name}</p>
                                <p className="text-sky-100/80 text-[10px] sm:text-xs mt-1">{formatDate(s.start)}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── Stat Cards ─────────────────────────────────────────────── */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
                    {statCards.map((card, i) => (
                        <div key={card.label}
                            className="group relative overflow-hidden rounded-xl sm:rounded-2xl
                                bg-white/70 dark:bg-[#1a2535]/70 backdrop-blur-sm
                                border border-sky-100/80 dark:border-slate-700/40
                                p-3.5 sm:p-5 shadow-sm hover:shadow-md hover:shadow-sky-100/50 dark:hover:shadow-slate-900/40
                                transition-all duration-300 hover:-translate-y-0.5">
                            <div className={`absolute top-0 left-0 right-0 h-0.5 ${i === 0 ? 'bg-gradient-to-r from-sky-400 to-cyan-400' :
                                i === 1 ? 'bg-gradient-to-r from-violet-400 to-purple-400' :
                                    i === 2 ? 'bg-gradient-to-r from-amber-400 to-orange-400' :
                                        'bg-gradient-to-r from-emerald-400 to-teal-400'}`} />

                            <div className="flex items-start justify-between mb-2.5 sm:mb-4">
                                <div className={`p-2 sm:p-2.5 rounded-lg sm:rounded-xl ${card.bg} ${card.color}`}>
                                    {card.icon}
                                </div>
                                <Sparkline color={i === 0 ? '#0ea5e9' : i === 1 ? '#8b5cf6' : i === 2 ? '#f59e0b' : '#10b981'} />
                            </div>

                            <div>
                                <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                                    <AnimatedNumber value={card.value} />
                                </div>
                                <div className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium">{card.label}</div>
                                {card.change !== 0 && (
                                    <div className={`mt-1.5 sm:mt-2 flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold
                                        ${card.change > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>
                                        {card.change > 0 ? <TrendUpIcon /> : <TrendDownIcon />}
                                        +{card.change} this month
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── Calendar Strip ─────────────────────────────────────────── */}
                <div className="rounded-xl sm:rounded-2xl bg-white/70 dark:bg-[#1a2535]/70 backdrop-blur-sm
                    border border-sky-100/80 dark:border-slate-700/40 p-4 sm:p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                        <h2 className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                            {monthNames[today.getMonth()]} {today.getFullYear()}
                        </h2>
                        <Link href="/admin/calendar"
                            className="text-[10px] sm:text-xs text-sky-600 dark:text-sky-400 hover:underline font-medium">
                            View all →
                        </Link>
                    </div>
                    <div className="grid grid-cols-7 gap-1 sm:gap-2">
                        {calDays.map((day, i) => {
                            const isT = i === 0;
                            return (
                                <div key={i}
                                    className={`flex flex-col items-center gap-0.5 sm:gap-1 p-1.5 sm:p-2 rounded-lg sm:rounded-xl transition-colors ${isT
                                        ? 'bg-sky-500 dark:bg-sky-600'
                                        : 'hover:bg-sky-50 dark:hover:bg-slate-800/50'}`}>
                                    <span className={`text-[8px] sm:text-[10px] font-medium uppercase ${isT ? 'text-sky-100' : 'text-slate-400 dark:text-slate-500'}`}>
                                        {dayNames[day.date.getDay()]}
                                    </span>
                                    <span className={`text-xs sm:text-sm font-bold ${isT ? 'text-white' : 'text-slate-700 dark:text-slate-200'}`}>
                                        {day.date.getDate()}
                                    </span>
                                    <div className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${day.hasSchedule
                                        ? isT ? 'bg-sky-200' : 'bg-sky-500 dark:bg-sky-400'
                                        : 'opacity-0'}`} />
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* ── Middle Row: Schedules + Charts ─────────────────────────── */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">

                    {/* Upcoming Schedules */}
                    <div className="lg:col-span-2 rounded-xl sm:rounded-2xl bg-white/70 dark:bg-[#1a2535]/70 backdrop-blur-sm
                        border border-sky-100/80 dark:border-slate-700/40 p-4 sm:p-5 shadow-sm">
                        <div className="flex items-center justify-between mb-3 sm:mb-4">
                            <div className="flex items-center gap-1.5 sm:gap-2">
                                <CalendarIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-500" />
                                <h2 className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">Upcoming Schedules</h2>
                            </div>
                            <Link href="/admin/calendar"
                                className="text-[10px] sm:text-xs text-sky-600 dark:text-sky-400 hover:underline font-medium">
                                View all →
                            </Link>
                        </div>

                        {upcomingSchedules.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-8 sm:py-10 text-slate-400">
                                <CalendarIcon className="w-8 h-8 sm:w-10 sm:h-10 mb-2 opacity-30" />
                                <p className="text-xs sm:text-sm">No upcoming schedules</p>
                            </div>
                        ) : (
                            <div className="space-y-2 sm:space-y-3">
                                {upcomingSchedules.map((s, i) => {
                                    const today_ = isToday(s.start);
                                    const catColors = ['sky', 'violet', 'amber', 'emerald', 'rose'];
                                    const cc = catColors[i % catColors.length];
                                    return (
                                        <div key={s.id}
                                            className="flex items-start gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-lg sm:rounded-xl
                                                bg-sky-50/50 dark:bg-slate-800/40
                                                hover:bg-sky-50 dark:hover:bg-slate-800/60 transition-colors">
                                            {/* date column */}
                                            <div className="flex flex-col items-center gap-0.5 shrink-0 w-9 sm:w-12 text-center">
                                                <span className="text-[9px] sm:text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase">
                                                    {new Date(s.start).toLocaleDateString('en-US', { month: 'short' })}
                                                </span>
                                                <span className="text-base sm:text-lg font-bold text-slate-700 dark:text-slate-100 leading-tight">
                                                    {new Date(s.start).getDate()}
                                                </span>
                                                {today_ && (
                                                    <span className="text-[8px] sm:text-[9px] bg-sky-500 text-white px-1 sm:px-1.5 py-0.5 rounded-full font-bold uppercase">
                                                        Today
                                                    </span>
                                                )}
                                            </div>
                                            <div className={`w-0.5 self-stretch rounded-full bg-${cc}-300 dark:bg-${cc}-700 shrink-0`} />
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{s.name}</p>
                                                    {s.category && (
                                                        <span className="text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded-full bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 font-medium shrink-0">
                                                            {s.category.name}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-1 mt-1 text-[10px] sm:text-xs text-slate-400 dark:text-slate-500">
                                                    <ClockIcon className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                                                    {formatTime(s.start)} – {formatTime(s.end)}
                                                </div>
                                                {s.description && (
                                                    <p className="mt-0.5 text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 line-clamp-1 hidden sm:block">{s.description}</p>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Charts column */}
                    <div className="flex flex-col gap-3 sm:gap-4">
                        {/* By Status */}
                        <div className="flex-1 rounded-xl sm:rounded-2xl bg-white/70 dark:bg-[#1a2535]/70 backdrop-blur-sm
                            border border-sky-100/80 dark:border-slate-700/40 p-4 sm:p-5 shadow-sm">
                            <div className="flex items-center gap-1.5 sm:gap-2 mb-3 sm:mb-4">
                                <UsersIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-500" />
                                <h2 className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">By Status</h2>
                            </div>
                            {membersByStatus.length > 0 ? (
                                <DonutChart data={membersByStatus.map(s => ({ label: s.name, value: s.count }))} colors={statusColors} />
                            ) : (
                                <p className="text-xs text-slate-400 text-center py-6">No data available</p>
                            )}
                        </div>

                        {/* By Gender */}
                        <div className="flex-1 rounded-xl sm:rounded-2xl bg-white/70 dark:bg-[#1a2535]/70 backdrop-blur-sm
                            border border-sky-100/80 dark:border-slate-700/40 p-4 sm:p-5 shadow-sm">
                            <div className="flex items-center gap-1.5 sm:gap-2 mb-3 sm:mb-4">
                                <UsersIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-500" />
                                <h2 className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">By Gender</h2>
                            </div>
                            {membersByGender.length > 0 ? (
                                <DonutChart data={membersByGender.map(g => ({ label: g.gender, value: g.count }))} colors={genderColors} />
                            ) : (
                                <p className="text-xs text-slate-400 text-center py-6">No data available</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* ── Bottom Row: Recent Members + Quick Actions ──────────────── */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">

                    {/* Recent Members */}
                    <div className="lg:col-span-2 rounded-xl sm:rounded-2xl bg-white/70 dark:bg-[#1a2535]/70 backdrop-blur-sm
                        border border-sky-100/80 dark:border-slate-700/40 shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-sky-100/60 dark:border-slate-700/40">
                            <div className="flex items-center gap-1.5 sm:gap-2">
                                <UsersIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-500" />
                                <h2 className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">Recent Members</h2>
                            </div>
                            <Link href="/admin/members"
                                className="text-[10px] sm:text-xs text-sky-600 dark:text-sky-400 hover:underline font-medium">
                                View all →
                            </Link>
                        </div>

                        {recentMembers.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-8 sm:py-10 text-slate-400">
                                <UsersIcon className="w-8 h-8 sm:w-10 sm:h-10 mb-2 opacity-30" />
                                <p className="text-xs sm:text-sm">No members yet</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-sky-50/80 dark:divide-slate-700/30">
                                {recentMembers.map((m, i) => (
                                    <div key={m.id}
                                        className="flex items-center gap-2.5 sm:gap-3 px-4 sm:px-5 py-2.5 sm:py-3
                                            hover:bg-sky-50/50 dark:hover:bg-slate-800/30 transition-colors">
                                        <Avatar name={`${m.fname} ${m.lname}`} index={i} />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
                                                {m.fname} {m.lname}
                                            </p>
                                            <p className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 truncate">
                                                Joined {formatDate(m.joined)}
                                                <span className="hidden sm:inline"> · {m.gender}</span>
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                                            {m.status && <StatusBadge name={m.status.name} />}
                                            <span className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 hidden md:block">Age {m.age}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Quick Actions */}
                    <div className="rounded-xl sm:rounded-2xl bg-white/70 dark:bg-[#1a2535]/70 backdrop-blur-sm
                        border border-sky-100/80 dark:border-slate-700/40 p-4 sm:p-5 shadow-sm">
                        <h2 className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3 sm:mb-4">Quick Actions</h2>
                        <div className="flex flex-col gap-1.5 sm:gap-2">
                            <QuickAction href="/admin/members" label="Add Member" description="Register a new church member"
                                accent="bg-gradient-to-r from-sky-50 to-transparent dark:from-sky-900/10"
                                icon={<UsersIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-600 dark:text-sky-400" />} />
                            <QuickAction href="/admin/calendar" label="New Schedule" description="Create an event or service"
                                accent="bg-gradient-to-r from-violet-50 to-transparent dark:from-violet-900/10"
                                icon={<CalendarIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-violet-600 dark:text-violet-400" />} />
                            <QuickAction href="/admin/files" label="Manage Files" description="Upload and organize documents"
                                accent="bg-gradient-to-r from-amber-50 to-transparent dark:from-amber-900/10"
                                icon={<FolderIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 dark:text-amber-400" />} />
                            <QuickAction href="/admin/calendar-categories" label="Categories" description="Manage schedule categories"
                                accent="bg-gradient-to-r from-emerald-50 to-transparent dark:from-emerald-900/10"
                                icon={<TagIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 dark:text-emerald-400" />} />
                        </div>

                        {/* Activity summary */}
                        <div className="mt-3 sm:mt-4 p-2.5 sm:p-3 rounded-xl bg-sky-50/60 dark:bg-slate-800/40 border border-sky-100/60 dark:border-slate-700/30">
                            <p className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 sm:mb-2">
                                This Month
                            </p>
                            <div className="space-y-1 sm:space-y-1.5">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] sm:text-xs text-slate-600 dark:text-slate-400">New Members</span>
                                    <span className="text-[10px] sm:text-xs font-bold text-sky-600 dark:text-sky-400">+{stats.newMembersThisMonth}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] sm:text-xs text-slate-600 dark:text-slate-400">Schedules</span>
                                    <span className="text-[10px] sm:text-xs font-bold text-violet-600 dark:text-violet-400">+{stats.schedulesThisMonth}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </AuthenticatedLayout>
    );
}
