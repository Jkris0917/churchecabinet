import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, router } from '@inertiajs/react';

interface Notification {
    id: string;
    data: {
        message: string;
        type: 'today' | 'upcoming';
        schedule_name: string;
        start: string;
        category?: string;
    };
    created_at: string;
}

interface HeaderProps {
    user: {
        first_name: string;
        last_name: string;
        full_name: string;
        email: string;
        avatar?: string | null;
        role?: string;
    };
    isSidebarOpen: boolean;
    onToggleSidebar: () => void;
    isDark: boolean;
    onToggleDark: () => void;
    notifications?: Notification[];
    unreadCount?: number;
}

const POLL_INTERVAL = 30_000;
const LS_NOTIFS_KEY = 'notif_list';
const LS_READ_KEY = 'notif_read_ids';
const LS_DELETED_KEY = 'notif_deleted_ids';

// ── localStorage helpers ──────────────────────────────────────────────────────
function lsGet<T>(key: string, fallback: T): T {
    try {
        const raw = localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : fallback;
    } catch { return fallback; }
}
function lsSet(key: string, value: unknown) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { }
}

export default function Header({
    user,
    isSidebarOpen,
    onToggleSidebar,
    isDark,
    onToggleDark,
    notifications: serverNotifications = [],
    unreadCount: initialUnreadCount = 0,
}: HeaderProps) {
    const [profileOpen, setProfileOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [hasNew, setHasNew] = useState(false);
    const [unreadCount, setUnreadCount] = useState(initialUnreadCount);

    // Read/deleted sets — persisted across page loads
    const [readIds, setReadIds] = useState<Set<string>>(() => new Set(lsGet<string[]>(LS_READ_KEY, [])));
    const [deletedIds, setDeletedIds] = useState<Set<string>>(() => new Set(lsGet<string[]>(LS_DELETED_KEY, [])));

    // Full notification list — merge localStorage cache with fresh server props on init
    const [notifications, setNotifications] = useState<Notification[]>(() => {
        const deleted = new Set(lsGet<string[]>(LS_DELETED_KEY, []));
        const cached = lsGet<Notification[]>(LS_NOTIFS_KEY, []).filter(n => !deleted.has(n.id));
        const cachedIds = new Set(cached.map(n => n.id));
        // Add any brand-new ones from server props that aren't cached yet
        const fresh = serverNotifications.filter(n => !cachedIds.has(n.id) && !deleted.has(n.id));
        const merged = [...fresh, ...cached];
        lsSet(LS_NOTIFS_KEY, merged);
        return merged;
    });

    const profileRef = useRef<HTMLDivElement>(null);
    const notifRef = useRef<HTMLDivElement>(null);
    const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const deletedRef = useRef(deletedIds);
    useEffect(() => { deletedRef.current = deletedIds; }, [deletedIds]);

    // Sync to localStorage whenever list changes
    useEffect(() => { lsSet(LS_NOTIFS_KEY, notifications); }, [notifications]);
    useEffect(() => { lsSet(LS_READ_KEY, [...readIds]); }, [readIds]);
    useEffect(() => { lsSet(LS_DELETED_KEY, [...deletedIds]); }, [deletedIds]);

    // ── Polling — merge only, never replace ──────────────────────────────────
    const fetchNotifications = useCallback(async () => {
        try {
            const res = await fetch(route('notifications.poll'), {
                headers: { 'X-Requested-With': 'XMLHttpRequest' },
                credentials: 'same-origin',
            });
            if (!res.ok) return;
            const data = await res.json();

            setUnreadCount((prev: number) => {
                if (data.unread_count > prev) setHasNew(true);
                return data.unread_count;
            });

            setNotifications(prev => {
                const existingIds = new Set(prev.map((n: Notification) => n.id));
                const incoming = (data.notifications as Notification[]).filter(
                    (n: Notification) => !existingIds.has(n.id) && !deletedRef.current.has(n.id)
                );
                if (!incoming.length) return prev;
                const merged = [...incoming, ...prev];
                lsSet(LS_NOTIFS_KEY, merged);
                return merged;
            });
        } catch { /* ignore */ }
    }, []);

    useEffect(() => {
        fetchNotifications();
        pollRef.current = setInterval(fetchNotifications, POLL_INTERVAL);
        return () => { if (pollRef.current) clearInterval(pollRef.current); };
    }, [fetchNotifications]);

    useEffect(() => {
        if (!hasNew) return;
        const t = setTimeout(() => setHasNew(false), 1000);
        return () => clearTimeout(t);
    }, [hasNew]);

    // ── Click-outside ─────────────────────────────────────────────────────────
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
            if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const initials = [user.first_name?.[0], user.last_name?.[0]].filter(Boolean).join('').toUpperCase() || '??';
    const handleLogout = () => router.post(route('logout'));

    const handleMarkAllRead = () => {
        router.post(route('notifications.readAll'), {}, { preserveScroll: true });
        const allIds = new Set(notifications.map(n => n.id));
        setReadIds(allIds);
        setUnreadCount(0);
    };

    // Click → mark read in localStorage + navigate; notification stays
    const handleNotificationClick = (id: string) => {
        if (!readIds.has(id)) {
            router.post(route('notifications.read', id), {}, { preserveScroll: true });
            setReadIds(prev => {
                const next = new Set([...prev, id]);
                lsSet(LS_READ_KEY, [...next]);
                return next;
            });
            setUnreadCount(prev => Math.max(0, prev - 1));
        }
        setNotifOpen(false);
        window.location.href = route('admin.calendar');
    };

    // ✕ → remove from list + localStorage permanently
    const handleDelete = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (!readIds.has(id)) {
            router.post(route('notifications.read', id), {}, { preserveScroll: true });
            setUnreadCount(prev => Math.max(0, prev - 1));
        }
        setDeletedIds(prev => {
            const next = new Set([...prev, id]);
            lsSet(LS_DELETED_KEY, [...next]);
            return next;
        });
        setNotifications(prev => {
            const next = prev.filter(n => n.id !== id);
            lsSet(LS_NOTIFS_KEY, next);
            return next;
        });
    };

    return (
        <header className="
            sticky top-0 z-20 flex items-center justify-between
            h-12 sm:h-14 lg:h-16 px-3 sm:px-4 lg:px-6
            bg-white/90 dark:bg-[#1a2535]/90 backdrop-blur-md
            border-b border-sky-100 dark:border-slate-700/50
            shadow-sm shadow-sky-100/80 dark:shadow-slate-900/40">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-sky-400 via-blue-500 to-sky-400 dark:from-sky-700 dark:via-blue-700 dark:to-sky-700 pointer-events-none" />

            {/* ── Left ─────────────────────────────────────────────────────── */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <button onClick={onToggleSidebar} aria-label="Toggle Sidebar"
                    className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl text-slate-400 dark:text-slate-500 hover:bg-sky-50 dark:hover:bg-slate-700/60 hover:text-sky-600 dark:hover:text-sky-400 transition-all duration-200 flex-shrink-0 touch-manipulation">
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {isSidebarOpen
                            ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7M18 19l-7-7 7-7" />
                            : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
                    </svg>
                </button>
                <div className="hidden sm:block h-6 w-px bg-sky-100 dark:bg-slate-700 flex-shrink-0" />
                <div className="hidden sm:block min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 leading-none truncate">
                        Welcome back, <span className="text-sky-600 dark:text-sky-400">{user.first_name}</span> 👋
                    </p>
                    <p className="text-[9px] sm:text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">
                        {new Date().toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </div>
                <div className="sm:hidden min-w-0">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                        Hi, <span className="text-sky-600 dark:text-sky-400">{user.first_name}</span> 👋
                    </p>
                </div>
            </div>

            {/* ── Right ────────────────────────────────────────────────────── */}
            <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">

                {/* Theme toggle */}
                <button onClick={onToggleDark} aria-label="Toggle Theme"
                    className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl text-slate-400 dark:text-slate-500 hover:bg-sky-50 dark:hover:bg-slate-700/60 hover:text-sky-600 dark:hover:text-sky-400 transition-all duration-200 touch-manipulation">
                    {isDark
                        ? <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" /></svg>
                        : <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>}
                </button>

                <div className="h-6 w-px bg-sky-100 dark:bg-slate-700 mx-0.5 flex-shrink-0" />

                {/* ── Notification Bell ──────────────────────────────────── */}
                <div className="relative" ref={notifRef}>
                    <button onClick={() => setNotifOpen(v => !v)} aria-label="Notifications"
                        className="relative w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl text-slate-400 dark:text-slate-500 hover:bg-sky-50 dark:hover:bg-slate-700/60 hover:text-sky-600 dark:hover:text-sky-400 transition-all duration-200 touch-manipulation">
                        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                            style={hasNew ? { animation: 'wiggle 0.6s ease-in-out' } : {}}>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                        {unreadCount > 0 && (
                            <span className={`absolute top-1 right-1 min-w-[14px] h-[14px] bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none px-0.5 transition-transform ${hasNew ? 'scale-125' : 'scale-100'}`}>
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </button>

                    {notifOpen && (
                        <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl overflow-hidden bg-white dark:bg-[#1e2d40] border border-sky-100 dark:border-slate-700/60 shadow-xl shadow-sky-100/50 dark:shadow-slate-900/60 z-50">

                            <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-br from-sky-50 to-blue-50/40 dark:from-slate-700/40 dark:to-slate-700/10 border-b border-sky-100 dark:border-slate-700/40">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Notifications</span>
                                    {unreadCount > 0 && (
                                        <span className="text-[9px] font-bold bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-400 px-1.5 py-0.5 rounded-full">
                                            {unreadCount} new
                                        </span>
                                    )}
                                </div>
                                {unreadCount > 0 && (
                                    <button onClick={handleMarkAllRead}
                                        className="text-[10px] text-sky-600 dark:text-sky-400 hover:text-sky-800 dark:hover:text-sky-300 hover:underline transition-colors">
                                        Mark all read
                                    </button>
                                )}
                            </div>

                            <div className="max-h-72 overflow-y-auto divide-y divide-sky-50 dark:divide-slate-700/30">
                                {notifications.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-8 gap-2">
                                        <svg className="w-8 h-8 text-slate-200 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                        </svg>
                                        <p className="text-xs text-slate-400 dark:text-slate-500">No notifications</p>
                                    </div>
                                ) : notifications.map(n => {
                                    const isRead = readIds.has(n.id);
                                    return (
                                        <div key={n.id} onClick={() => handleNotificationClick(n.id)}
                                            className={`relative flex gap-3 px-4 py-3 cursor-pointer transition-colors group ${isRead ? 'opacity-60 hover:bg-slate-50 dark:hover:bg-slate-700/20' : 'hover:bg-sky-50 dark:hover:bg-slate-700/30'}`}>

                                            <div className={`flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center text-sm ${n.data.type === 'today' ? 'bg-sky-100 dark:bg-sky-500/20' : 'bg-amber-50 dark:bg-amber-500/10'}`}>
                                                {n.data.type === 'today' ? '📅' : '⏰'}
                                            </div>

                                            <div className="min-w-0 flex-1 pr-6">
                                                <p className="text-xs font-medium text-slate-700 dark:text-slate-200 leading-snug">{n.data.message}</p>
                                                {n.data.category && (
                                                    <span className="inline-block mt-1 text-[9px] font-semibold uppercase tracking-wide text-sky-700 dark:text-sky-400 bg-sky-100 dark:bg-sky-500/20 px-1.5 py-0.5 rounded-md">
                                                        {n.data.category}
                                                    </span>
                                                )}
                                                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{n.created_at}</p>
                                            </div>

                                            {!isRead && <div className="flex-shrink-0 w-2 h-2 rounded-full bg-sky-400 dark:bg-sky-500 mt-1.5" />}

                                            <button onClick={(e) => handleDelete(e, n.id)} aria-label="Dismiss"
                                                className="absolute top-2 right-2 w-5 h-5 flex items-center justify-center rounded-md text-slate-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 opacity-0 group-hover:opacity-100 transition-all duration-150">
                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="border-t border-sky-100 dark:border-slate-700/40 px-4 py-2">
                                <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center">
                                    Click to open calendar · hover &amp; ✕ to dismiss
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                <div className="h-6 w-px bg-sky-100 dark:bg-slate-700 mx-0.5 flex-shrink-0" />

                {/* ── Profile dropdown ───────────────────────────────────── */}
                <div className="relative" ref={profileRef}>
                    <button onClick={() => setProfileOpen(v => !v)}
                        className="flex items-center gap-1.5 sm:gap-2.5 pl-1 pr-1.5 sm:pr-3 py-1 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-700/60 transition-all duration-200 group touch-manipulation">
                        {user.avatar
                            ? <img src={`/storage/${user.avatar}`} alt={user.full_name} className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-cover flex-shrink-0 ring-1 ring-sky-200 dark:ring-slate-600" />
                            : <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white text-[10px] sm:text-xs font-bold shadow-sm flex-shrink-0">{initials}</div>}
                        <div className="hidden sm:block text-left min-w-0">
                            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 leading-none truncate max-w-[100px] md:max-w-[130px]">{user.full_name}</p>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-[100px] md:max-w-[130px]">{user.role ?? user.email}</p>
                        </div>
                        <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 dark:text-slate-500 hidden sm:block group-hover:text-sky-500 transition-colors flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>

                    {profileOpen && (
                        <div className="absolute right-0 mt-2 w-52 sm:w-56 rounded-2xl overflow-hidden bg-white dark:bg-[#1e2d40] border border-sky-100 dark:border-slate-700/60 shadow-xl shadow-sky-100/50 dark:shadow-slate-900/60 z-50">
                            <div className="px-3 sm:px-4 py-2.5 sm:py-3 bg-gradient-to-br from-sky-50 to-blue-50/40 dark:from-slate-700/40 dark:to-slate-700/10 border-b border-sky-100 dark:border-slate-700/40">
                                <div className="flex items-center gap-2 sm:gap-2.5">
                                    {user.avatar
                                        ? <img src={`/storage/${user.avatar}`} alt={user.full_name} className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover flex-shrink-0" />
                                        : <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white text-xs sm:text-sm font-bold shadow-sm flex-shrink-0">{initials}</div>}
                                    <div className="min-w-0">
                                        <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{user.full_name}</p>
                                        <p className="text-[9px] sm:text-[10px] text-slate-400 dark:text-slate-500 truncate">{user.email}</p>
                                        {user.role && (
                                            <span className="inline-block mt-1 text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 bg-sky-100 dark:bg-sky-500/20 px-1.5 py-0.5 rounded-md">{user.role}</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="py-1.5">
                                <Link href={route('profile.edit')} onClick={() => setProfileOpen(false)}
                                    className="flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-slate-700/40 hover:text-sky-700 dark:hover:text-sky-300 transition-colors">
                                    <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 dark:text-slate-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    My Profile
                                </Link>
                            </div>
                            <div className="border-t border-sky-100 dark:border-slate-700/40 py-1.5">
                                <button onClick={handleLogout}
                                    className="flex items-center gap-2.5 sm:gap-3 w-full px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/15 transition-colors touch-manipulation">
                                    <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                    Log Out
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                @keyframes wiggle {
                    0%, 100% { transform: rotate(0deg); }
                    15%       { transform: rotate(14deg); }
                    30%       { transform: rotate(-10deg); }
                    45%       { transform: rotate(8deg); }
                    60%       { transform: rotate(-6deg); }
                    75%       { transform: rotate(4deg); }
                    90%       { transform: rotate(-2deg); }
                }
            `}</style>
        </header>
    );
}
