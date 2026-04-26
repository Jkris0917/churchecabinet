import { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import ReportMemberDedication from './ReportMemberDedication';
import ReportMemberBaptismal from './ReportMemberBaptismal';
import ReportFiles from './ReportFiles';
import ReportSchedules from './ReportSchedules';
import Authenticated from '@/Layouts/AuthenticatedLayout';

type Tab = 'dedication' | 'baptismal' | 'files' | 'schedules';
type Period = 'daily' | 'weekly' | 'yearly';

export interface MemberSummary {
    total: number;
    male: number;
    female: number;
    avgAge: number;
    recent: string[];
}

export interface FilesSummary {
    uploaded: number;
    folders: number;
    totalSize: number;
    types: Record<string, number>;
}

export interface SchedulesSummary {
    total: number;
    byCategory: Record<string, number>;
}

interface PageProps {
    initialPeriod: Period;
    filterAge?: string;
    filterGender?: string;
    filterJoined?: string;
    dedicationData: MemberSummary;
    baptismalData: MemberSummary;
    filesData: FilesSummary;
    schedulesData: SchedulesSummary;
}

const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: 'dedication', label: 'Member Dedication', icon: '✝' },
    { key: 'baptismal', label: 'Member Baptismal', icon: '💧' },
    { key: 'files', label: 'Files', icon: '📁' },
    { key: 'schedules', label: 'Schedules', icon: '📅' },
];

const periods: { key: Period; label: string }[] = [
    { key: 'daily', label: 'Daily' },
    { key: 'weekly', label: 'Weekly' },
    { key: 'yearly', label: 'Yearly' },
];

export default function ReportAnalysis() {
    const {
        initialPeriod,
        filterAge,
        filterGender,
        filterJoined,
        dedicationData,
        baptismalData,
        filesData,
        schedulesData,
    } = usePage().props as unknown as PageProps;

    const [activeTab, setActiveTab] = useState<Tab>('dedication');
    const [period, setPeriod] = useState<Period>(initialPeriod ?? 'daily');
    const [age, setAge] = useState(filterAge ?? 'All Ages');
    const [gender, setGender] = useState(filterGender ?? 'All Genders');
    const [joined, setJoined] = useState(filterJoined ?? 'All Time');

    // Navigate to the print page in a new tab
    const handlePrint = () => {
        const params: Record<string, string> = { period };
        if (activeTab === 'dedication' || activeTab === 'baptismal') {
            if (age !== 'All Ages') params.age = age;
            if (gender !== 'All Genders') params.gender = gender;
            if (joined !== 'All Time') params.joined = joined;
        }
        const qs = new URLSearchParams(params).toString();
        window.open(`/reports/print/${activeTab}?${qs}`, '_blank');
    };

    // Central re-fetch — called whenever any filter or period changes
    const refetch = (overrides: { period?: Period; age?: string; gender?: string; joined?: string }) => {
        const params = {
            period: overrides.period ?? period,
            age: overrides.age ?? age,
            gender: overrides.gender ?? gender,
            joined: overrides.joined ?? joined,
        };
        router.get('/reports/analysis', params, { preserveScroll: true, preserveState: true });
    };

    const handlePeriodChange = (p: Period) => {
        setPeriod(p);
        refetch({ period: p });
    };

    // Each filter setter also triggers a server re-fetch with the new value
    const handleAgeChange = (v: string) => { setAge(v); refetch({ age: v }); };
    const handleGenderChange = (v: string) => { setGender(v); refetch({ gender: v }); };
    const handleJoinedChange = (v: string) => { setJoined(v); refetch({ joined: v }); };

    const renderContent = () => {
        switch (activeTab) {
            case 'dedication':
                return (
                    <ReportMemberDedication
                        data={dedicationData}
                        age={age} setAge={handleAgeChange}
                        gender={gender} setGender={handleGenderChange}
                        joined={joined} setJoined={handleJoinedChange}
                        period={period}
                    />
                );
            case 'baptismal':
                return (
                    <ReportMemberBaptismal
                        data={baptismalData}
                        age={age} setAge={handleAgeChange}
                        gender={gender} setGender={handleGenderChange}
                        joined={joined} setJoined={handleJoinedChange}
                        period={period}
                    />
                );
            case 'files':
                return <ReportFiles data={filesData} period={period} />;
            case 'schedules':
                return <ReportSchedules data={schedulesData} period={period} />;
        }
    };

    return (
        <Authenticated
            header={
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-sky-500/10 dark:bg-sky-400/10">
                            <svg className="w-5 h-5 text-sky-600 dark:text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-lg font-semibold text-slate-800 dark:text-white">Report Analysis</h1>
                            <p className="text-xs text-slate-500 dark:text-slate-400">View insights across all church records</p>
                        </div>
                    </div>

                    {/* Print button — opens /reports/print/{activeTab} in new tab */}
                    <button
                        onClick={handlePrint}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
                            bg-slate-800 dark:bg-slate-700
                            hover:bg-slate-700 dark:hover:bg-slate-600
                            text-white transition-all duration-200 shadow-sm"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                        Print Report
                    </button>
                </div>
            }
            breadcrumbs={[
                { label: 'Home', href: '/' },
                { label: 'Reports', href: '/reports/analysis' },
                { label: 'Analysis' },
            ]}
        >
            <Head title='Report Analysis' />
            <div className="space-y-5">

                {/* Period Switcher */}
                <div className="flex items-center gap-1 p-1 rounded-xl w-fit
                    bg-white/70 dark:bg-slate-800/50
                    border border-sky-100 dark:border-slate-700/40
                    backdrop-blur-sm shadow-sm">
                    {periods.map(p => (
                        <button
                            key={p.key}
                            onClick={() => handlePeriodChange(p.key)}
                            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${period === p.key
                                ? 'bg-sky-500 text-white shadow-sm shadow-sky-500/30'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                                }`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>

                {/* Tabs */}
                <div className="rounded-2xl overflow-hidden
                    bg-white/50 dark:bg-[#1a2535]/50
                    border border-sky-100 dark:border-slate-700/40
                    backdrop-blur-sm shadow-sm">

                    {/* Tab Headers */}
                    <div className="flex overflow-x-auto
                        border-b border-sky-100 dark:border-slate-700/40
                        bg-white/30 dark:bg-slate-800/20">
                        {tabs.map(tab => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`
                                    relative flex items-center gap-2 px-5 py-3.5 text-sm font-medium
                                    whitespace-nowrap transition-all duration-200 shrink-0
                                    ${activeTab === tab.key
                                        ? 'text-sky-600 dark:text-sky-400'
                                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                                    }
                                `}
                            >
                                <span className="text-base leading-none">{tab.icon}</span>
                                <span>{tab.label}</span>
                                {activeTab === tab.key && (
                                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-sky-500 to-cyan-400 rounded-full" />
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    <div className="p-5">
                        {renderContent()}
                    </div>
                </div>
            </div>
        </Authenticated>
    );
}
