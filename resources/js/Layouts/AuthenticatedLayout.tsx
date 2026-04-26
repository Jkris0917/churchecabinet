import { PropsWithChildren, ReactNode, useState, useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import Header from '@/Layouts/Header';
import Sidebar from '@/Layouts/Sidebar';
import Footer from '@/Layouts/Footer';
import Breadcrumbs from '@/Components/Breadcrumbs';

export default function Authenticated({
    header,
    breadcrumbs: breadcrumbsProp,
    children,
}: PropsWithChildren<{ header?: ReactNode; breadcrumbs?: any }>) {
    const { auth } = usePage().props as any;
    const user = auth.user;
    const breadcrumbs = breadcrumbsProp;

    // Track actual viewport width so layout re-renders correctly on resize / DevTools toggle
    const [isLargeScreen, setIsLargeScreen] = useState(
        typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
    );

    // Sidebar open: desktop defaults open, mobile defaults closed
    const [isSidebarOpen, setIsSidebarOpen] = useState(
        typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
    );

    const [isDark, setIsDark] = useState(() => {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem('theme');
            if (stored) return stored === 'dark';
            return window.matchMedia('(prefers-color-scheme: dark)').matches;
        }
        return false;
    });

    // Apply dark class + persist preference
    useEffect(() => {
        const html = document.documentElement;
        isDark ? html.classList.add('dark') : html.classList.remove('dark');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    }, [isDark]);

    // Resize handler: auto-open on desktop, auto-close on mobile
    useEffect(() => {
        const onResize = () => {
            const large = window.innerWidth >= 1024;
            setIsLargeScreen(large);
            setIsSidebarOpen(large);
        };
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    return (
        <div className="flex h-screen overflow-hidden transition-colors duration-300
            bg-sky-50/60 dark:bg-[#141e2d]">

            {/* Ambient background gradients */}
            <div className="fixed inset-0 pointer-events-none z-0"
                style={{
                    backgroundImage: isDark
                        ? `radial-gradient(ellipse at 20% 20%, rgba(14,116,144,0.07) 0%, transparent 50%),
                           radial-gradient(ellipse at 80% 80%, rgba(29,78,216,0.06) 0%, transparent 50%)`
                        : `radial-gradient(ellipse at 10% 10%, rgba(186,230,253,0.5) 0%, transparent 50%),
                           radial-gradient(ellipse at 90% 90%, rgba(219,234,254,0.4) 0%, transparent 50%),
                           radial-gradient(ellipse at 50% 50%, rgba(240,249,255,0.3) 0%, transparent 70%)`
                }}
            />

            <Sidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            {/*
                Content area:
                - Desktop: shifts right via marginLeft to sit beside sidebar (no overlap)
                - Mobile/tablet: full width, sidebar overlays on top
                - min-w-0 + overflow-hidden prevent horizontal blowout
            */}
            <div
                className="relative z-10 flex flex-col flex-1 min-w-0 overflow-hidden transition-[margin-left] duration-300 ease-in-out"
                style={{
                    marginLeft: isLargeScreen
                        ? isSidebarOpen ? '16rem' : '4rem'
                        : '0',
                }}
            >
                <Header
                    user={user}
                    isSidebarOpen={isSidebarOpen}
                    onToggleSidebar={() => setIsSidebarOpen(v => !v)}
                    isDark={isDark}
                    onToggleDark={() => setIsDark(v => !v)}
                    notifications={user.notifications ?? []}
                    unreadCount={user.unread_count ?? 0}
                />

                {/* Breadcrumbs */}
                {breadcrumbs && breadcrumbs.length > 0 && (
                    <div className="px-3 sm:px-4 lg:px-6 py-2 sm:py-3
                        bg-white/50 dark:bg-[#1a2535]/30
                        backdrop-blur-sm
                        border-b border-sky-100 dark:border-slate-700/30
                        shrink-0">
                        <div className="max-w-7xl mx-auto">
                            <Breadcrumbs items={breadcrumbs} />
                        </div>
                    </div>
                )}

                {/* Page header */}
                {header && (
                    <div className="px-3 sm:px-4 lg:px-6 py-3 sm:py-4
                        bg-white/70 dark:bg-[#1a2535]/70
                        backdrop-blur-sm
                        border-b border-sky-100 dark:border-slate-700/50
                        shrink-0">
                        <div className="max-w-7xl mx-auto">{header}</div>
                    </div>
                )}

                {/* Main scrollable content */}
                <main className="flex-1 overflow-y-auto overflow-x-hidden
                    p-3 sm:p-4 md:p-6 lg:p-8
                    min-w-0">
                    <div className="max-w-7xl mx-auto w-full">
                        {children}
                    </div>
                </main>

                <Footer />
            </div>
        </div>
    );
}
