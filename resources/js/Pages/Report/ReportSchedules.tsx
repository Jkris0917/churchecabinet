import { SchedulesSummary } from './ReportAnalysis';

type Period = 'daily' | 'weekly' | 'yearly';

interface Props {
    data: SchedulesSummary;
    period?: Period;
}

export default function ReportSchedules({ data }: Props) {
    const completionRate = data.total > 0
        ? Math.round(((data.byCategory['Completed'] ?? 0) / data.total) * 100)
        : 0;

    // Flatten byCategory for display
    const categoryEntries = Object.entries(data.byCategory);

    return (
        <div className="space-y-5">
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="relative overflow-hidden rounded-xl p-4
                    bg-white/70 dark:bg-slate-800/50
                    border border-sky-100 dark:border-slate-700/40
                    backdrop-blur-sm shadow-sm">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-sky-500 to-blue-500 opacity-10 rounded-bl-full" />
                    <div className="text-2xl font-bold bg-gradient-to-br from-sky-500 to-blue-500 bg-clip-text text-transparent">
                        {data.total}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Schedules</div>
                </div>

                <div className="relative overflow-hidden rounded-xl p-4
                    bg-white/70 dark:bg-slate-800/50
                    border border-sky-100 dark:border-slate-700/40
                    backdrop-blur-sm shadow-sm">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-violet-500 to-purple-400 opacity-10 rounded-bl-full" />
                    <div className="text-2xl font-bold bg-gradient-to-br from-violet-500 to-purple-400 bg-clip-text text-transparent">
                        {categoryEntries.length}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Categories</div>
                </div>

                <div className="relative overflow-hidden rounded-xl p-4
                    bg-white/70 dark:bg-slate-800/50
                    border border-sky-100 dark:border-slate-700/40
                    backdrop-blur-sm shadow-sm col-span-2 md:col-span-1">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-400 opacity-10 rounded-bl-full" />
                    <div className="text-2xl font-bold bg-gradient-to-br from-emerald-500 to-teal-400 bg-clip-text text-transparent">
                        {completionRate}%
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Completion Rate</div>
                </div>
            </div>

            {/* Completion progress bar */}
            {data.total > 0 && (
                <div className="p-4 rounded-xl bg-white/60 dark:bg-slate-800/40 border border-sky-100 dark:border-slate-700/40 backdrop-blur-sm">
                    <div className="flex justify-between text-xs font-semibold mb-2 text-slate-600 dark:text-slate-300">
                        <span>Completion Rate</span>
                        <span>{completionRate}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-700/50 overflow-hidden">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 transition-all duration-700"
                            style={{ width: `${completionRate}%` }}
                        />
                    </div>
                </div>
            )}

            {/* Breakdown by Category */}
            <div className="p-4 rounded-xl bg-white/60 dark:bg-slate-800/40 border border-sky-100 dark:border-slate-700/40 backdrop-blur-sm">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Schedules by Category</h4>
                {categoryEntries.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No schedules found for this period.</p>
                ) : (
                    <div className="space-y-2">
                        {categoryEntries.map(([cat, count]) => {
                            const pct = data.total > 0 ? Math.round((count / data.total) * 100) : 0;
                            return (
                                <div key={cat}>
                                    <div className="flex justify-between text-xs mb-1">
                                        <span className="font-medium text-slate-600 dark:text-slate-300">{cat}</span>
                                        <span className="text-slate-500 dark:text-slate-400">{count} ({pct}%)</span>
                                    </div>
                                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700/50 overflow-hidden">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500 transition-all duration-700"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
