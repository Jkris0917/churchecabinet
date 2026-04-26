import { MemberSummary } from './ReportAnalysis';

type Period = 'daily' | 'weekly' | 'yearly';

const ageGroups = ['All Ages', '0–12', '13–17', '18–25', '26–40', '41–60', '60+'];
const genders = ['All Genders', 'Male', 'Female'];
const joinedOptions = ['All Time', 'This Month', 'Last 3 Months', 'This Year'];

interface Props {
    data: MemberSummary;
    period: Period;
    age: string; setAge: (v: string) => void;
    gender: string; setGender: (v: string) => void;
    joined: string; setJoined: (v: string) => void;
}

const selectClass = `
    px-3 py-1.5 rounded-lg text-sm font-medium border
    bg-white/70 dark:bg-slate-800/70
    border-sky-200 dark:border-slate-600/50
    text-slate-700 dark:text-slate-200
    focus:outline-none focus:ring-2 focus:ring-sky-400/50
    transition-all duration-200
`;

export default function ReportMemberDedication({ data, age, setAge, gender, setGender, joined, setJoined }: Props) {
    const malePct = data.total > 0 ? Math.round((data.male / data.total) * 100) : 0;
    const femalePct = data.total > 0 ? Math.round((data.female / data.total) * 100) : 0;

    return (
        <div className="space-y-5">
            {/* Filters */}
            <div className="flex flex-wrap gap-3 p-4 rounded-xl
                bg-white/60 dark:bg-slate-800/40
                border border-sky-100 dark:border-slate-700/40
                backdrop-blur-sm">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Age</span>
                    <select className={selectClass} value={age} onChange={e => setAge(e.target.value)}>
                        {ageGroups.map(a => <option key={a}>{a}</option>)}
                    </select>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Gender</span>
                    <select className={selectClass} value={gender} onChange={e => setGender(e.target.value)}>
                        {genders.map(g => <option key={g}>{g}</option>)}
                    </select>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Joined</span>
                    <select className={selectClass} value={joined} onChange={e => setJoined(e.target.value)}>
                        {joinedOptions.map(j => <option key={j}>{j}</option>)}
                    </select>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Total Dedicated', value: data.total, color: 'from-sky-500 to-cyan-400', icon: '✝' },
                    { label: 'Male', value: data.male, color: 'from-blue-500 to-indigo-400', icon: '♂' },
                    { label: 'Female', value: data.female, color: 'from-pink-400 to-rose-400', icon: '♀' },
                    { label: 'Avg. Age', value: data.avgAge, color: 'from-violet-500 to-purple-400', icon: '◎' },
                ].map(stat => (
                    <div key={stat.label} className="relative overflow-hidden rounded-xl p-4
                        bg-white/70 dark:bg-slate-800/50
                        border border-sky-100 dark:border-slate-700/40
                        backdrop-blur-sm shadow-sm">
                        <div className={`absolute top-0 right-0 w-16 h-16 bg-gradient-to-br ${stat.color} opacity-10 rounded-bl-full`} />
                        <div className={`text-2xl font-bold mb-0.5 bg-gradient-to-br ${stat.color} bg-clip-text text-transparent`}>
                            {stat.icon}
                        </div>
                        <div className="text-2xl font-bold text-slate-800 dark:text-white">{stat.value}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* Gender Bar */}
            <div className="p-4 rounded-xl bg-white/60 dark:bg-slate-800/40 border border-sky-100 dark:border-slate-700/40 backdrop-blur-sm">
                <div className="flex justify-between text-xs font-semibold mb-2 text-slate-600 dark:text-slate-300">
                    <span>Male — {malePct}%</span>
                    <span>Female — {femalePct}%</span>
                </div>
                <div className="flex rounded-full overflow-hidden h-3">
                    <div className="bg-gradient-to-r from-blue-500 to-indigo-400 transition-all duration-700"
                        style={{ width: `${malePct}%` }} />
                    <div className="bg-gradient-to-r from-pink-400 to-rose-400 flex-1" />
                </div>
            </div>

            {/* Recent Members */}
            <div className="p-4 rounded-xl bg-white/60 dark:bg-slate-800/40 border border-sky-100 dark:border-slate-700/40 backdrop-blur-sm">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Recent Dedications</h4>
                {data.recent.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No records found for this period.</p>
                ) : (
                    <div className="space-y-2">
                        {data.recent.map((name, i) => (
                            <div key={i} className="flex items-center gap-3 py-1.5 px-3 rounded-lg
                                hover:bg-sky-50/80 dark:hover:bg-slate-700/40 transition-colors">
                                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-blue-500
                                    flex items-center justify-center text-white text-xs font-bold">
                                    {name[0]}
                                </div>
                                <span className="text-sm text-slate-700 dark:text-slate-300">{name}</span>
                                <span className="ml-auto text-xs text-sky-500 dark:text-sky-400 font-medium">Dedicated</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
