import { FilesSummary } from './ReportAnalysis';

type Period = 'daily' | 'weekly' | 'yearly';

interface Props {
    data: FilesSummary;
    period?: Period;
}

const typeColors: Record<string, string> = {
    PDF: 'from-red-400 to-orange-400',
    Image: 'from-sky-400 to-blue-500',
    Document: 'from-violet-400 to-purple-500',
    Other: 'from-slate-400 to-slate-500',
};

function formatBytes(bytes: number): string {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function ReportFiles({ data }: Props) {
    const typeTotal = Object.values(data.types).reduce((a, b) => a + b, 0);

    return (
        <div className="space-y-5">
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                    { label: 'Files Uploaded', value: data.uploaded, color: 'from-sky-500 to-blue-500', icon: '⬆' },
                    { label: 'Folders', value: data.folders, color: 'from-amber-400 to-orange-400', icon: '📁' },
                    { label: 'Storage Used', value: formatBytes(data.totalSize), color: 'from-emerald-500 to-teal-400', icon: '🗄' },
                ].map(stat => (
                    <div key={stat.label} className="relative overflow-hidden rounded-xl p-4
                        bg-white/70 dark:bg-slate-800/50
                        border border-sky-100 dark:border-slate-700/40
                        backdrop-blur-sm shadow-sm">
                        <div className={`absolute top-0 right-0 w-16 h-16 bg-gradient-to-br ${stat.color} opacity-10 rounded-bl-full`} />
                        <div className="text-2xl mb-0.5">{stat.icon}</div>
                        <div className={`text-2xl font-bold bg-gradient-to-br ${stat.color} bg-clip-text text-transparent`}>{stat.value}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* File Type Breakdown */}
            <div className="p-4 rounded-xl bg-white/60 dark:bg-slate-800/40 border border-sky-100 dark:border-slate-700/40 backdrop-blur-sm">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">File Type Breakdown</h4>
                {typeTotal === 0 ? (
                    <p className="text-xs text-slate-400 italic">No files uploaded in this period.</p>
                ) : (
                    <div className="space-y-3">
                        {Object.entries(data.types).map(([type, count]) => {
                            const pct = Math.round((count / typeTotal) * 100);
                            const color = typeColors[type] ?? typeColors['Other'];
                            return (
                                <div key={type}>
                                    <div className="flex justify-between text-xs mb-1">
                                        <span className="font-medium text-slate-600 dark:text-slate-300">{type}</span>
                                        <span className="text-slate-500 dark:text-slate-400">{count} file{count !== 1 ? 's' : ''} ({pct}%)</span>
                                    </div>
                                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700/50 overflow-hidden">
                                        <div
                                            className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-700`}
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
