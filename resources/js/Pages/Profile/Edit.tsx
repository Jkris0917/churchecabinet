import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdateProfileInformation from './Partials/UpdateProfileInformationForm';

const UserCircleIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const LockIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
);

const TrashIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);

const tabs = [
    { id: 'profile', label: 'Profile Info', icon: <UserCircleIcon /> },
    { id: 'password', label: 'Password', icon: <LockIcon /> },
    { id: 'danger', label: 'Danger Zone', icon: <TrashIcon /> },
];

export default function Edit({
    mustVerifyEmail,
    status,
}: {
    mustVerifyEmail: boolean;
    status?: string;
}) {
    const { auth } = usePage().props as any;
    const user = auth.user;
    const [activeTab, setActiveTab] = useState('profile');

    const initials = [user.first_name?.[0], user.last_name?.[0]]
        .filter(Boolean).join('').toUpperCase();

    return (
        <AuthenticatedLayout
            breadcrumbs={[
                { label: 'Dashboard', href: '/dashboard' },
                { label: 'Profile', href: '/profile' },
            ]}
        >
            <Head title="Profile" />

            <div className="max-w-4xl mx-auto space-y-6">

                {/* ── Profile Hero Card ──────────────────────────────────────── */}
                <div className="relative overflow-hidden rounded-2xl
                    bg-gradient-to-br from-sky-500 via-cyan-500 to-blue-600
                    dark:from-sky-600 dark:via-cyan-600 dark:to-blue-700
                    p-6 sm:p-8 shadow-lg shadow-sky-200/50 dark:shadow-sky-900/40">
                    {/* decorative blobs */}
                    <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                    <div className="absolute -bottom-8 -left-8 w-36 h-36 bg-cyan-300/20 rounded-full blur-xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-5">
                        {/* Avatar */}
                        <div className="relative shrink-0">
                            {user.avatar ? (
                                <img src={`/storage/${user.avatar}`} alt={user.first_name}
                                    className="w-20 h-20 rounded-2xl object-cover ring-4 ring-white/30" />
                            ) : (
                                <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm ring-4 ring-white/30 flex items-center justify-center text-2xl font-bold text-white">
                                    {initials}
                                </div>
                            )}
                            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-400 rounded-full border-2 border-white" />
                        </div>

                        {/* Info */}
                        <div className="text-center sm:text-left">
                            <h1 className="text-2xl font-bold text-white">
                                {[user.first_name, user.middle_name, user.last_name, user.suffix]
                                    .filter(Boolean).join(' ')}
                            </h1>
                            <p className="text-sky-100/80 text-sm mt-0.5">@{user.username}</p>
                            <p className="text-sky-100/70 text-sm">{user.email}</p>
                            <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-2">
                                {user.roles?.map((role: any) => (
                                    <span key={role.name}
                                        className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/20 text-white backdrop-blur-sm border border-white/20">
                                        {role.name}
                                    </span>
                                ))}
                                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-400/30 text-emerald-50 border border-emerald-300/30">
                                    ● Active
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Tab Navigation ─────────────────────────────────────────── */}
                <div className="flex gap-1 p-1 rounded-xl
                    bg-white/60 dark:bg-[#1a2535]/60 backdrop-blur-sm
                    border border-sky-100/80 dark:border-slate-700/40 shadow-sm">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                                ${activeTab === tab.id
                                    ? tab.id === 'danger'
                                        ? 'bg-rose-500 dark:bg-rose-600 text-white shadow-sm'
                                        : 'bg-sky-500 dark:bg-sky-600 text-white shadow-sm'
                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-sky-50/60 dark:hover:bg-slate-800/40'
                                }`}>
                            <span className={activeTab === tab.id ? 'text-white' : tab.id === 'danger' && activeTab !== 'danger' ? 'text-rose-400' : ''}>
                                {tab.icon}
                            </span>
                            <span className="hidden sm:inline">{tab.label}</span>
                        </button>
                    ))}
                </div>

                {/* ── Tab Panels ─────────────────────────────────────────────── */}
                <div className="rounded-2xl overflow-hidden
                    bg-white/70 dark:bg-[#1a2535]/70 backdrop-blur-sm
                    border border-sky-100/80 dark:border-slate-700/40 shadow-sm">

                    {activeTab === 'profile' && (
                        <UpdateProfileInformation
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                        />
                    )}

                    {activeTab === 'password' && (
                        <UpdatePasswordForm />
                    )}

                    {activeTab === 'danger' && (
                        <DeleteUserForm />
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}