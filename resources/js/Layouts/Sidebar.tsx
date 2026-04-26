import { Link } from '@inertiajs/react';

interface SidebarProps {
    isOpen: boolean;
    onClose?: () => void;
}

const navItems = [
    {
        label: 'Dashboard',
        route: 'admin.dashboard',
        icon: (
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M3 3h7v7H3V3zm0 11h7v7H3v-7zm11-11h7v7h-7V3zm0 11h7v7h-7v-7z" />
            </svg>
        ),
    },
    {
        label: 'Church Members',
        route: 'admin.members',
        icon: (
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        ),
    },
    {
        label: 'Calendar',
        route: 'admin.calendar',
        icon: (
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
        ),
    },
    {
        label: 'File Manager',
        route: 'files.index',
        icon: (
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
            </svg>
        ),
    },
    {
        label: 'Church Statuses',
        route: 'admin.statuses',
        icon: (
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        ),
    },
    {
        label: 'Calendar Categories',
        route: 'admin.categories',
        icon: (
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M7 7h.01M3 3h8l9.707 9.707a2 2 0 010 2.828l-5.172 5.172a2 2 0 01-2.828 0L3 11V3z" />
            </svg>
        ),
    },
    {
        label: 'Report',
        route: 'reports.analysis',
        icon: (
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
        ),
    },
    {
        label: 'Backup & Restore',
        route: 'admin.backup-restore',
        icon: (
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
        ),
    },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
    return (
        <>
            {/* Mobile/tablet backdrop — covers content when sidebar slides in */}
            <div
                onClick={onClose}
                className={`
                    fixed inset-0 z-20 bg-sky-950/30 backdrop-blur-sm
                    transition-opacity duration-300 lg:hidden
                    ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
                `}
            />

            {/* Sidebar panel */}
            <aside
                className={`
                    fixed top-0 left-0 z-30 h-full flex flex-col
                    bg-white dark:bg-[#1a2535]
                    border-r border-sky-100 dark:border-slate-700/50
                    shadow-lg shadow-sky-100/60 dark:shadow-slate-900/60
                    transition-[width,transform] duration-300 ease-in-out overflow-hidden

                    ${/* Mobile: full-width drawer that slides in/out */''}
                    ${isOpen
                        ? 'translate-x-0 w-64'
                        : '-translate-x-full w-64 lg:translate-x-0 lg:w-16'
                    }
                `}
            >
                {/* Logo header */}
                <div className={`
                    flex items-center h-14 sm:h-16 border-b border-sky-100 dark:border-slate-700/50 flex-shrink-0
                    bg-gradient-to-r from-sky-500 to-blue-600 dark:from-sky-800 dark:to-blue-900
                    ${isOpen ? 'px-3 sm:px-4 gap-3' : 'justify-center'}
                `}>
                    <div className="flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/20 border border-white/25 flex items-center justify-center shadow-sm">
                        <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M11 2h2v7h7v2h-7v11h-2V11H4V9h7z" />
                        </svg>
                    </div>
                    <div className={`overflow-hidden transition-all duration-300 whitespace-nowrap ${isOpen ? 'opacity-100 max-w-xs' : 'opacity-0 max-w-0'}`}>
                        <h1 className="text-sm sm:text-base font-bold text-white leading-tight">
                            Church<span className="text-sky-200">E</span>
                        </h1>
                        <p className="text-[8px] sm:text-[9px] uppercase tracking-widest text-white/55 font-medium">Cabinet</p>
                    </div>
                </div>

                {/* Nav links */}
                <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 sm:py-4 space-y-0.5 px-1.5 sm:px-2">
                    <div className={`overflow-hidden transition-all duration-300 ${isOpen ? 'opacity-100 max-h-8 mb-2' : 'opacity-0 max-h-0'}`}>
                        <p className="text-[9px] uppercase tracking-widest font-semibold text-sky-400 dark:text-sky-600 px-2 pb-1">
                            Navigation
                        </p>
                    </div>

                    {navItems.map((item) => {
                        let isActive = false;
                        try { isActive = route().current(item.route); } catch { }

                        return (
                            <div key={item.route} className="relative group/nav">
                                <Link
                                    href={(() => { try { return route(item.route); } catch { return '#'; } })()}
                                    className={`
                                        relative flex items-center rounded-xl text-sm font-medium
                                        transition-all duration-200
                                        ${isOpen ? 'gap-3 px-3 py-2.5' : 'justify-center p-2.5'}
                                        ${isActive
                                            ? 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300'
                                            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/40 hover:text-sky-600 dark:hover:text-sky-300'
                                        }
                                    `}
                                >
                                    {isActive && (
                                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full bg-sky-500 dark:bg-sky-400" />
                                    )}

                                    <span className={`transition-colors duration-200 flex-shrink-0 ${isActive ? 'text-sky-500 dark:text-sky-400' : 'text-slate-400 dark:text-slate-500 group-hover/nav:text-sky-500 dark:group-hover/nav:text-sky-400'}`}>
                                        {item.icon}
                                    </span>

                                    <span className={`overflow-hidden transition-all duration-300 whitespace-nowrap text-xs sm:text-sm ${isOpen ? 'opacity-100 max-w-xs' : 'opacity-0 max-w-0 absolute'}`}>
                                        {item.label}
                                    </span>

                                    {isActive && isOpen && (
                                        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-sky-500 dark:bg-sky-400 flex-shrink-0" />
                                    )}
                                </Link>

                                {/* Tooltip — collapsed desktop only, not needed on mobile overlay */}
                                {!isOpen && (
                                    <div className="
                                        absolute left-full top-1/2 -translate-y-1/2 ml-3 z-50
                                        pointer-events-none hidden lg:block
                                        opacity-0 group-hover/nav:opacity-100
                                        translate-x-1 group-hover/nav:translate-x-0
                                        transition-all duration-200
                                    ">
                                        <div className="relative bg-slate-800 dark:bg-slate-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg shadow-lg whitespace-nowrap">
                                            {item.label}
                                            <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-800 dark:border-r-slate-700" />
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </nav>

                {/* Bottom tag */}
                <div className={`px-1.5 sm:px-2 pb-3 sm:pb-4 pt-2 border-t border-sky-100 dark:border-slate-700/50 flex-shrink-0 ${isOpen ? '' : 'flex justify-center'}`}>
                    {isOpen ? (
                        <div className="flex items-center gap-2 px-2.5 sm:px-3 py-2 rounded-xl bg-sky-50 dark:bg-sky-900/20 border border-sky-100 dark:border-sky-800/30">
                            <span className="text-sky-500 dark:text-sky-400 text-sm flex-shrink-0">✝</span>
                            <p className="text-[9px] sm:text-[10px] font-medium text-sky-500/80 dark:text-sky-400/60 truncate">
                                Serving with purpose
                            </p>
                        </div>
                    ) : (
                        <div className="relative group/footer">
                            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-sky-50 dark:bg-sky-900/20 border border-sky-100 dark:border-sky-800/30 flex items-center justify-center">
                                <span className="text-sky-500 dark:text-sky-400 text-sm">✝</span>
                            </div>
                            <div className="
                                absolute left-full top-1/2 -translate-y-1/2 ml-3 z-50
                                pointer-events-none hidden lg:block
                                opacity-0 group-hover/footer:opacity-100
                                translate-x-1 group-hover/footer:translate-x-0
                                transition-all duration-200
                            ">
                                <div className="relative bg-slate-800 dark:bg-slate-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg shadow-lg whitespace-nowrap">
                                    Serving with purpose
                                    <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-800 dark:border-r-slate-700" />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </aside>
        </>
    );
}
