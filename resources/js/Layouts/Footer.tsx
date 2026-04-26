export default function Footer() {
    return (
        <footer className="
            shrink-0
            py-2.5 sm:py-3 px-3 sm:px-4 md:px-6
            border-t border-sky-100 dark:border-slate-700/50
            bg-white/80 dark:bg-[#1a2535]/80
            backdrop-blur-sm
        ">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 min-w-0">

                {/* Left */}
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink-0">
                    <img
                        src="/logo.png"
                        alt="CPSU Logo"
                        className="h-5 sm:h-7 w-auto object-contain flex-shrink-0"
                    />
                    {/* Full name: md+ */}
                    <span className="font-semibold text-slate-500 dark:text-slate-400 truncate hidden md:block">
                        Central Philippine State University
                    </span>
                    {/* Short name: sm–md */}
                    <span className="font-semibold text-slate-500 dark:text-slate-400 truncate hidden sm:block md:hidden">
                        CPSU · Hinobaan
                    </span>
                    {/* Shortest: xs */}
                    <span className="font-semibold text-slate-500 dark:text-slate-400 sm:hidden">
                        CPSU
                    </span>
                </div>

                {/* Right — members */}
                <div className="text-right min-w-0 truncate">
                    {/* Full names: lg+ */}
                    <span className="hidden lg:inline">
                        Members: Jane Alimpipinig, Jerica Gako, Jeneva Casimero
                    </span>
                    {/* Abbreviated: sm–lg */}
                    <span className="hidden sm:inline lg:hidden">
                        J. Alimpipinig · J. Gako · J. Casimero
                    </span>
                    {/* Hidden on mobile to avoid overflow */}
                    <span className="sm:hidden text-[9px]">
                        © 2026 Church E·Cabinet
                    </span>
                </div>

            </div>

            {/* Copyright row — visible on sm+ below main row */}
            <div className="hidden sm:block mt-1 text-center text-[9px] sm:text-[10px] text-slate-300 dark:text-slate-600">
                © 2026 Church E·Cabinet. All Rights Reserved.
            </div>
        </footer>
    );
}
