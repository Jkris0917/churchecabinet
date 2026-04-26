import { Link } from '@inertiajs/react';
import type { Breadcrumb } from '@/types';

interface BreadcrumbsProps {
    items: Breadcrumb[];
}

export default function Breadcrumbs({ items }: BreadcrumbsProps) {
    if (!items || items.length === 0) return null;

    return (
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm min-w-0 overflow-hidden">
            <Link
                href={route('admin.dashboard')}
                className="text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors shrink-0"
            >
                {/* Icon-only on very small screens */}
                <span className="sm:hidden">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0h6" />
                    </svg>
                </span>
                <span className="hidden sm:inline">Home</span>
            </Link>

            {items.map((item, index) => (
                <div key={index} className="flex items-center gap-1 sm:gap-2 min-w-0">
                    <svg className="w-3 h-3 sm:w-4 sm:h-4 text-slate-300 dark:text-slate-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>

                    {item.href ? (
                        <Link
                            href={item.href}
                            className="text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors truncate max-w-[120px] sm:max-w-[200px] md:max-w-none"
                        >
                            {item.title}
                        </Link>
                    ) : (
                        <span className="text-slate-800 dark:text-slate-100 font-semibold truncate max-w-[120px] sm:max-w-[200px] md:max-w-none">
                            {item.title}
                        </span>
                    )}
                </div>
            ))}
        </nav>
    );
}
