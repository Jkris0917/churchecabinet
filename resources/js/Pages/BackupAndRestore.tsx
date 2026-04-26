import Authenticated from '@/Layouts/AuthenticatedLayout';
import { Breadcrumb, PageProps } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { useState, useRef, useEffect } from 'react';

interface BackupRecord {
    id: string;
    name: string;
    size: string;
    createdAt: string;
    type: 'manual' | 'scheduled';
    status: 'success' | 'failed' | 'in-progress';
}

interface Schedule {
    enabled: boolean;
    frequency: 'daily' | 'weekly' | 'monthly';
    time: string;
    day?: string;
    date?: string;
    retentionDays: number;
}

type Props = {
    backups: BackupRecord[];
    schedule: Schedule;
    flash?: { success?: string; error?: string };
} & Record<string, unknown>;

// ─── Icons ────────────────────────────────────────────────────────────────────
const Icons = {
    Database: () => (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <ellipse cx="12" cy="5" rx="9" ry="3" />
            <path d="M21 12c0 1.66-4.03 3-9 3S3 13.66 3 12" />
            <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
        </svg>
    ),
    Clock: () => (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
        </svg>
    ),
    History: () => (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 102.13-9.36L1 10" />
        </svg>
    ),
    Download: () => (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
    ),
    Upload: () => (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
    ),
    Plus: () => (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
        </svg>
    ),
    Check: () => (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <polyline points="20 6 9 17 4 12" />
        </svg>
    ),
    X: () => (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
        </svg>
    ),
    Spinner: () => (
        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
    ),
    Trash: () => (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6M9 6V4h6v2" />
        </svg>
    ),
    Save: () => (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
            <polyline points="17 21 17 13 7 13 7 21" />
            <polyline points="7 3 7 8 15 8" />
        </svg>
    ),
    Shield: () => (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
    ),
    AlertTriangle: () => (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
    ),
    CloudUpload: () => (
        <svg className="w-6 h-6 sm:w-8 sm:h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <polyline points="16 16 12 12 8 16" />
            <line x1="12" y1="12" x2="12" y2="21" />
            <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" />
        </svg>
    ),
    Refresh: () => (
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 102.13-9.36L1 10" />
        </svg>
    ),
};

// ─── Reusable UI ─────────────────────────────────────────────────────────────
function GlassCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={`rounded-xl sm:rounded-2xl border bg-white/80 dark:bg-slate-900/80 border-sky-100/80 dark:border-slate-700/60 backdrop-blur-md shadow-sm shadow-sky-100/50 dark:shadow-slate-900/50 ${className}`}>
            {children}
        </div>
    );
}

function SectionTitle({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle?: string }) {
    return (
        <div className="flex items-center gap-2.5 sm:gap-3 mb-4 sm:mb-6">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center text-white shadow-md shadow-sky-200 dark:shadow-sky-900/50 shrink-0">
                {icon}
            </div>
            <div>
                <h2 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 tracking-tight">{title}</h2>
                {subtitle && <p className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 mt-0.5">{subtitle}</p>}
            </div>
        </div>
    );
}

function Toggle({ checked, onChange, disabled }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
    return (
        <button
            type="button" role="switch" aria-checked={checked} disabled={disabled}
            onClick={() => onChange(!checked)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation
                ${checked ? 'bg-gradient-to-r from-sky-400 to-blue-500 shadow-md shadow-sky-300/50 dark:shadow-sky-900/50' : 'bg-slate-200 dark:bg-slate-700'}`}
        >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
    );
}

function StatusPill({ status }: { status: BackupRecord['status'] }) {
    const map = {
        success: { label: 'Success', bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-600 dark:text-emerald-400', dot: 'bg-emerald-500' },
        failed: { label: 'Failed', bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-red-600 dark:text-red-400', dot: 'bg-red-500' },
        'in-progress': { label: 'Running', bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-600 dark:text-amber-400', dot: 'bg-amber-500 animate-pulse' },
    }[status];
    return (
        <span className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold ${map.bg} ${map.text}`}>
            <span className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${map.dot}`} />
            {map.label}
        </span>
    );
}

function TypePill({ type }: { type: BackupRecord['type'] }) {
    return (
        <span className={`inline-flex items-center px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold
            ${type === 'scheduled'
                ? 'bg-sky-50 dark:bg-sky-900/20 text-sky-600 dark:text-sky-400'
                : 'bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400'}`}>
            {type === 'scheduled' ? '⏰ Scheduled' : '🖱 Manual'}
        </span>
    );
}

function Toast({ message, type = 'success', onDismiss }: { message: string; type?: 'success' | 'error'; onDismiss: () => void }) {
    return (
        <div className={`fixed top-4 right-4 sm:top-5 sm:right-5 z-[100] flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl shadow-2xl border text-xs sm:text-sm font-medium max-w-[calc(100vw-2rem)] sm:max-w-sm
            animate-[slideIn_0.3s_ease-out]
            ${type === 'success' ? 'bg-slate-900 border-slate-700 text-white' : 'bg-red-900 border-red-700 text-white'}`}>
            <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center flex-shrink-0 ${type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}>
                {type === 'success' ? <Icons.Check /> : <Icons.X />}
            </span>
            <span className="truncate">{message}</span>
            <button onClick={onDismiss} className="ml-1 sm:ml-2 opacity-50 hover:opacity-100 transition-opacity flex-shrink-0 touch-manipulation">
                <Icons.X />
            </button>
        </div>
    );
}

function ConfirmModal({ open, title, message, onConfirm, onCancel, danger = true }: {
    open: boolean; title: string; message: string;
    onConfirm: () => void; onCancel: () => void; danger?: boolean;
}) {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onCancel} />
            <div className="relative bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl p-5 sm:p-6 w-full max-w-[calc(100vw-2rem)] sm:max-w-sm animate-[scaleIn_0.2s_ease-out]">
                <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center mb-3 sm:mb-4 ${danger ? 'bg-red-100 dark:bg-red-900/30 text-red-500' : 'bg-sky-100 dark:bg-sky-900/30 text-sky-500'}`}>
                    <Icons.AlertTriangle />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100 mb-1">{title}</h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-5 sm:mb-6">{message}</p>
                <div className="flex gap-2.5 sm:gap-3">
                    <button onClick={onCancel} className="flex-1 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors touch-manipulation">
                        Cancel
                    </button>
                    <button onClick={onConfirm} className={`flex-1 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold text-white transition-colors touch-manipulation ${danger ? 'bg-red-500 hover:bg-red-600' : 'bg-sky-500 hover:bg-sky-600'}`}>
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function BackupAndRestore({ backups: initialBackups, schedule: initialSchedule }: Props) {
    const { props } = usePage<PageProps<Props>>();

    const [tab, setTab] = useState<'backup' | 'schedule' | 'restore'>('backup');
    const [backups, setBackups] = useState<BackupRecord[]>(initialBackups ?? []);
    const [schedule, setSchedule] = useState<Schedule>(initialSchedule ?? {
        enabled: true, frequency: 'daily', time: '09:00', day: 'monday', date: '1', retentionDays: 30,
    });
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [isSavingSchedule, setIsSavingSchedule] = useState(false);
    const [restoreFile, setRestoreFile] = useState<File | null>(null);
    const [isRestoring, setIsRestoring] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
    const [confirm, setConfirm] = useState<{ open: boolean; title: string; message: string; onConfirm: () => void }>({
        open: false, title: '', message: '', onConfirm: () => { },
    });

    useEffect(() => { if (props.backups) setBackups(props.backups); }, [props.backups]);

    const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 4000);
    };

    const askConfirm = (title: string, message: string, onConfirm: () => void) =>
        setConfirm({ open: true, title, message, onConfirm });

    const handleRefresh = () => {
        setIsRefreshing(true);
        router.reload({ only: ['backups'], onFinish: () => setIsRefreshing(false) });
    };

    const handleCreateBackup = () => {
        setIsCreating(true);
        const tempId = `temp-${Date.now()}`;
        setBackups(prev => [{
            id: tempId, name: `backup_${new Date().toISOString().slice(0, 10)}_manual.zip`,
            size: '—', createdAt: new Date().toLocaleString(), type: 'manual', status: 'in-progress',
        }, ...prev]);
        router.post(route('backup.create'), {}, {
            preserveScroll: true,
            onSuccess: () => {
                setBackups(prev => prev.filter(b => b.id !== tempId));
                setIsCreating(false);
                showToast('Backup created successfully!');
                router.reload({ only: ['backups'] });
            },
            onError: (errors) => {
                setBackups(prev => prev.filter(b => b.id !== tempId));
                setIsCreating(false);
                showToast(errors.message ?? 'Backup failed.', 'error');
            },
        });
    };

    const handleDownload = (backup: BackupRecord) => {
        window.location.href = route('backup.download', { filename: backup.name });
        showToast(`Downloading ${backup.name}…`);
    };

    const handleDelete = (backup: BackupRecord) => {
        askConfirm('Delete Backup', `Delete "${backup.name}"? This cannot be undone.`, () => {
            setConfirm(c => ({ ...c, open: false }));
            router.delete(route('backup.destroy', { filename: backup.name }), {
                preserveScroll: true,
                onSuccess: () => { setBackups(prev => prev.filter(b => b.id !== backup.id)); showToast('Backup deleted.'); },
                onError: () => showToast('Delete failed.', 'error'),
            });
        });
    };

    const handleRestoreFromHistory = (backup: BackupRecord) => {
        askConfirm('Restore Database', `Overwrite current database with "${backup.name}"? This cannot be undone.`, () => {
            setConfirm(c => ({ ...c, open: false }));
            router.post(route('backup.restore.history', { filename: backup.name }), {}, {
                preserveScroll: true,
                onSuccess: () => showToast(`Restored from ${backup.name}!`),
                onError: () => showToast('Restore failed.', 'error'),
            });
        });
    };

    const handleRestoreFromFile = () => {
        if (!restoreFile) return;
        askConfirm('Restore Database', 'This will overwrite your current database. This cannot be undone. Continue?', () => {
            setConfirm(c => ({ ...c, open: false }));
            setIsRestoring(true);
            const formData = new FormData();
            formData.append('backup_file', restoreFile);
            router.post(route('backup.restore'), formData, {
                forceFormData: true, preserveScroll: true,
                onSuccess: () => { setIsRestoring(false); setRestoreFile(null); showToast('Database restored successfully!'); },
                onError: () => { setIsRestoring(false); showToast('Restore failed.', 'error'); },
            });
        });
    };

    const handleSaveSchedule = () => {
        setIsSavingSchedule(true);
        router.post(route('backup.schedule.save'), schedule as any, {
            preserveScroll: true,
            onSuccess: () => { showToast('Schedule saved!'); setIsSavingSchedule(false); },
            onError: () => { showToast('Failed to save schedule.', 'error'); setIsSavingSchedule(false); },
        });
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault(); setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) setRestoreFile(file);
    };

    const breadcrumbs: Breadcrumb[] = [{ title: 'Backup & Restore' }];

    const tabs = [
        { key: 'backup' as const, label: 'Backups', shortLabel: 'Backups', icon: <Icons.Database /> },
        { key: 'schedule' as const, label: 'Schedule', shortLabel: 'Schedule', icon: <Icons.Clock /> },
        { key: 'restore' as const, label: 'Restore', shortLabel: 'Restore', icon: <Icons.History /> },
    ];

    return (
        <Authenticated breadcrumbs={breadcrumbs}>
            <Head title="Backup & Restore" />
            <style>{`
                @keyframes slideIn { from { opacity: 0; transform: translateY(-12px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
                @keyframes scaleIn { from { opacity: 0; transform: scale(0.93); } to { opacity: 1; transform: scale(1); } }
                @keyframes progressBar { 0% { width: 0%; } 80% { width: 85%; } 100% { width: 100%; } }
                .progress-bar { animation: progressBar 3.5s ease-in-out forwards; }
                @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
                .shimmer { background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
            `}</style>

            {toast && <Toast message={toast.msg} type={toast.type} onDismiss={() => setToast(null)} />}
            <ConfirmModal open={confirm.open} title={confirm.title} message={confirm.message}
                onConfirm={confirm.onConfirm} onCancel={() => setConfirm(c => ({ ...c, open: false }))} />

            <div className="space-y-4 sm:space-y-6">

                {/* ── Header ── */}
                <div className="flex items-start gap-3">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white shadow-md shadow-sky-200 dark:shadow-sky-900/50 shrink-0 mt-0.5">
                        <Icons.Shield />
                    </div>
                    <div>
                        <h1 className="text-base sm:text-xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">Backup & Restore</h1>
                        <p className="text-[10px] sm:text-sm text-slate-400 dark:text-slate-500 mt-0.5">
                            Protect your church data with automated and manual backups
                        </p>
                    </div>
                </div>

                {/* ── Stats Row ── */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                    {[
                        { label: 'Total Backups', value: backups.length, sub: 'all time', text: 'text-sky-600 dark:text-sky-400', gradient: 'from-sky-400 to-blue-500' },
                        { label: 'Successful', value: backups.filter(b => b.status === 'success').length, sub: 'completed', text: 'text-emerald-600 dark:text-emerald-400', gradient: 'from-emerald-400 to-teal-500' },
                        { label: 'Failed', value: backups.filter(b => b.status === 'failed').length, sub: 'need attention', text: 'text-red-500 dark:text-red-400', gradient: 'from-red-400 to-rose-500' },
                        { label: 'Schedule', value: schedule.enabled ? 'Active' : 'Off', sub: schedule.enabled ? schedule.frequency : 'disabled', text: schedule.enabled ? 'text-violet-600 dark:text-violet-400' : 'text-slate-500', gradient: schedule.enabled ? 'from-violet-400 to-purple-500' : 'from-slate-400 to-slate-500' },
                    ].map(stat => (
                        <GlassCard key={stat.label} className="p-3 sm:p-4 relative overflow-hidden group">
                            <div className={`absolute top-0 right-0 w-16 sm:w-20 h-16 sm:h-20 rounded-bl-[3rem] bg-gradient-to-br ${stat.gradient} opacity-[0.07] group-hover:opacity-[0.12] transition-opacity`} />
                            <p className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 font-medium mb-0.5 sm:mb-1">{stat.label}</p>
                            <p className={`text-xl sm:text-2xl font-black ${stat.text} leading-none`}>{stat.value}</p>
                            <p className="text-[9px] sm:text-[10px] text-slate-400 dark:text-slate-600 mt-0.5 sm:mt-1 capitalize">{stat.sub}</p>
                        </GlassCard>
                    ))}
                </div>

                {/* ── Tabs ── */}
                <div className="flex gap-1 p-1 rounded-xl sm:rounded-2xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/40 w-fit backdrop-blur-sm">
                    {tabs.map(t => (
                        <button key={t.key} onClick={() => setTab(t.key)}
                            className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-[11px] sm:text-sm font-semibold transition-all duration-200 touch-manipulation
                                ${tab === t.key
                                    ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm shadow-sky-100 dark:shadow-slate-900 border border-sky-100 dark:border-slate-700'
                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                            <span className={`${tab === t.key ? 'text-sky-500' : ''} hidden sm:block`}>{t.icon}</span>
                            {t.shortLabel}
                        </button>
                    ))}
                </div>

                {/* ══ BACKUP TAB ══ */}
                {tab === 'backup' && (
                    <div className="space-y-3 sm:space-y-4">
                        <GlassCard className="p-4 sm:p-6">
                            <SectionTitle icon={<Icons.Database />} title="Create Manual Backup" subtitle="Snapshot your database right now" />
                            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                                <button onClick={handleCreateBackup} disabled={isCreating}
                                    className="relative flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold text-white
                                        bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500
                                        shadow-lg shadow-sky-200 dark:shadow-sky-900/40
                                        disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 active:scale-95 overflow-hidden touch-manipulation w-full sm:w-auto">
                                    {isCreating && <span className="absolute inset-0 shimmer" />}
                                    {isCreating ? <><Icons.Spinner /> Creating backup…</> : <><Icons.Plus /> Create Backup Now</>}
                                </button>
                                {isCreating && (
                                    <div className="flex-1 max-w-xs">
                                        <div className="h-1.5 bg-sky-100 dark:bg-sky-900/40 rounded-full overflow-hidden">
                                            <div className="h-full bg-gradient-to-r from-sky-400 to-blue-500 rounded-full progress-bar" />
                                        </div>
                                        <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1.5">Dumping database…</p>
                                    </div>
                                )}
                            </div>
                        </GlassCard>

                        <GlassCard className="overflow-hidden">
                            <div className="p-4 sm:p-6 pb-3 sm:pb-4 flex items-start justify-between gap-3 sm:gap-4">
                                <SectionTitle icon={<Icons.History />} title="Backup History"
                                    subtitle={`${backups.length} backup${backups.length !== 1 ? 's' : ''} on record`} />
                                <button onClick={handleRefresh} disabled={isRefreshing}
                                    className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-[10px] sm:text-xs font-semibold rounded-md sm:rounded-lg
                                        bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300
                                        hover:bg-sky-100 dark:hover:bg-sky-900/30 hover:text-sky-600 dark:hover:text-sky-400
                                        disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0 mt-1 touch-manipulation">
                                    <span className={isRefreshing ? 'animate-spin' : ''}><Icons.Refresh /></span>
                                    <span className="hidden sm:inline">{isRefreshing ? 'Refreshing…' : 'Refresh'}</span>
                                </button>
                            </div>

                            {backups.length === 0 ? (
                                <div className="px-4 sm:px-6 pb-6 sm:pb-8 text-center">
                                    <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-2 sm:mb-3 text-slate-300 dark:text-slate-600">
                                        <Icons.Database />
                                    </div>
                                    <p className="text-xs sm:text-sm text-slate-400 dark:text-slate-500">No backups yet. Create your first one above.</p>
                                </div>
                            ) : (
                                /* Responsive table: scrollable on mobile */
                                <div className="overflow-x-auto">
                                    <table className="w-full text-xs sm:text-sm min-w-[600px]">
                                        <thead>
                                            <tr className="border-y border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40">
                                                {['File', 'Size', 'Created', 'Type', 'Status', ''].map(col => (
                                                    <th key={col} className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-[9px] sm:text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest whitespace-nowrap">
                                                        {col}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {backups.map((backup) => (
                                                <tr key={backup.id}
                                                    className={`group border-b border-slate-50 dark:border-slate-800/60 last:border-0 transition-colors hover:bg-sky-50/40 dark:hover:bg-sky-900/10
                                                        ${backup.status === 'in-progress' ? 'bg-amber-50/40 dark:bg-amber-900/10' : ''}`}>
                                                    <td className="py-3 px-3 sm:px-4">
                                                        <div className="flex items-center gap-1.5 sm:gap-2">
                                                            <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md sm:rounded-lg flex items-center justify-center text-[9px] sm:text-[10px] font-bold flex-shrink-0
                                                                ${backup.status === 'success' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' :
                                                                    backup.status === 'failed' ? 'bg-red-100 dark:bg-red-900/30 text-red-500' :
                                                                        'bg-amber-100 dark:bg-amber-900/30 text-amber-600'}`}>
                                                                ZIP
                                                            </div>
                                                            <span className="font-mono text-[10px] sm:text-[11px] text-slate-600 dark:text-slate-300 truncate max-w-[120px] sm:max-w-[200px]">{backup.name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-3 sm:px-4 text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">{backup.size}</td>
                                                    <td className="py-3 px-3 sm:px-4 text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">{backup.createdAt}</td>
                                                    <td className="py-3 px-3 sm:px-4"><TypePill type={backup.type} /></td>
                                                    <td className="py-3 px-3 sm:px-4"><StatusPill status={backup.status} /></td>
                                                    <td className="py-3 px-3 sm:px-4">
                                                        <div className="flex items-center gap-1 sm:gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button onClick={() => handleDownload(backup)} disabled={backup.status !== 'success'} title="Download"
                                                                className="flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-semibold
                                                                    bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400
                                                                    hover:bg-sky-200 dark:hover:bg-sky-800/50
                                                                    disabled:opacity-30 disabled:cursor-not-allowed transition-colors touch-manipulation">
                                                                <Icons.Download />
                                                                <span className="hidden sm:inline">Download</span>
                                                            </button>
                                                            <button onClick={() => handleDelete(backup)} title="Delete"
                                                                className="p-1.5 rounded-md sm:rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors touch-manipulation">
                                                                <Icons.Trash />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </GlassCard>
                    </div>
                )}

                {/* ══ SCHEDULE TAB ══ */}
                {tab === 'schedule' && (
                    <GlassCard className="p-4 sm:p-6 max-w-2xl">
                        <SectionTitle icon={<Icons.Clock />} title="Backup Schedule" subtitle="Automate your database backups" />
                        <div className="space-y-4 sm:space-y-6">
                            <div className="flex items-center justify-between p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-sky-50 to-blue-50 dark:from-sky-900/20 dark:to-blue-900/10 border border-sky-100 dark:border-sky-800/30">
                                <div>
                                    <p className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">Automatic Backups</p>
                                    <p className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                                        {schedule.enabled ? `Running ${schedule.frequency} at ${schedule.time}` : 'Currently disabled'}
                                    </p>
                                </div>
                                <Toggle checked={schedule.enabled} onChange={v => setSchedule(s => ({ ...s, enabled: v }))} />
                            </div>

                            <div className={`space-y-4 sm:space-y-5 transition-all duration-300 ${!schedule.enabled ? 'opacity-40 pointer-events-none' : ''}`}>
                                <div>
                                    <label className="block text-[10px] sm:text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2 sm:mb-2.5">Frequency</label>
                                    <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                                        {(['daily', 'weekly', 'monthly'] as const).map(f => (
                                            <button key={f} onClick={() => setSchedule(s => ({ ...s, frequency: f }))}
                                                className={`py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-[11px] sm:text-sm font-bold capitalize border transition-all duration-200 touch-manipulation
                                                    ${schedule.frequency === f
                                                        ? 'bg-gradient-to-br from-sky-500 to-blue-600 border-transparent text-white shadow-lg shadow-sky-200 dark:shadow-sky-900/40 scale-[1.02]'
                                                        : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-sky-300 dark:hover:border-sky-700'}`}>
                                                {f}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] sm:text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2 sm:mb-2.5">Time</label>
                                    <input type="time" value={schedule.time} onChange={e => setSchedule(s => ({ ...s, time: e.target.value }))}
                                        className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl border border-slate-200 dark:border-slate-700
                                            bg-white dark:bg-slate-800/50 text-slate-700 dark:text-slate-300
                                            text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400/50 transition-shadow w-full sm:w-auto" />
                                </div>

                                {schedule.frequency === 'weekly' && (
                                    <div>
                                        <label className="block text-[10px] sm:text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2 sm:mb-2.5">Day of Week</label>
                                        <div className="grid grid-cols-7 gap-1">
                                            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => {
                                                const val = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'][i];
                                                return (
                                                    <button key={d} onClick={() => setSchedule(s => ({ ...s, day: val }))}
                                                        className={`py-1.5 sm:py-2 rounded-md sm:rounded-lg text-[9px] sm:text-xs font-bold transition-all touch-manipulation
                                                            ${schedule.day === val ? 'bg-sky-500 text-white shadow-md' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:bg-sky-100 dark:hover:bg-sky-900/30'}`}>
                                                        {d}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {schedule.frequency === 'monthly' && (
                                    <div>
                                        <label className="block text-[10px] sm:text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2 sm:mb-2.5">Day of Month</label>
                                        <select value={schedule.date} onChange={e => setSchedule(s => ({ ...s, date: e.target.value }))}
                                            className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl border border-slate-200 dark:border-slate-700
                                                bg-white dark:bg-slate-800/50 text-slate-700 dark:text-slate-300
                                                text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400/50 w-full sm:w-auto">
                                            {Array.from({ length: 28 }, (_, i) => i + 1).map(d => (
                                                <option key={d} value={String(d)}>
                                                    {d}{d === 1 ? 'st' : d === 2 ? 'nd' : d === 3 ? 'rd' : 'th'} of the month
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                <div>
                                    <div className="flex justify-between items-center mb-2 sm:mb-2.5">
                                        <label className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">Retention</label>
                                        <span className="text-xs sm:text-sm font-black text-sky-600 dark:text-sky-400">{schedule.retentionDays} days</span>
                                    </div>
                                    <input type="range" min={1} max={90} value={schedule.retentionDays}
                                        onChange={e => setSchedule(s => ({ ...s, retentionDays: Number(e.target.value) }))}
                                        className="w-full accent-sky-500 h-2 rounded-full" />
                                    <div className="flex justify-between text-[9px] sm:text-[10px] text-slate-300 dark:text-slate-600 mt-1">
                                        <span>1 day</span><span>90 days</span>
                                    </div>
                                    <p className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 mt-1.5 sm:mt-2">
                                        Backups older than {schedule.retentionDays} days will be automatically deleted.
                                    </p>
                                </div>

                                <div className="p-3 sm:p-4 rounded-lg sm:rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/50 flex items-center gap-2.5 sm:gap-3">
                                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-md sm:rounded-lg bg-sky-100 dark:bg-sky-900/30 flex items-center justify-center text-sky-500 flex-shrink-0">
                                        <Icons.Clock />
                                    </div>
                                    <div>
                                        <p className="text-[9px] sm:text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold">Next Run</p>
                                        <p className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 mt-0.5">
                                            {schedule.frequency === 'daily' && `Every day at ${schedule.time}`}
                                            {schedule.frequency === 'weekly' && `Every ${schedule.day?.charAt(0).toUpperCase()}${schedule.day?.slice(1)} at ${schedule.time}`}
                                            {schedule.frequency === 'monthly' && `${schedule.date}${Number(schedule.date) === 1 ? 'st' : Number(schedule.date) === 2 ? 'nd' : Number(schedule.date) === 3 ? 'rd' : 'th'} of each month at ${schedule.time}`}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <button onClick={handleSaveSchedule} disabled={isSavingSchedule}
                                className="flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold text-white
                                    bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500
                                    shadow-lg shadow-sky-200 dark:shadow-sky-900/40
                                    disabled:opacity-60 transition-all duration-200 active:scale-95 touch-manipulation w-full sm:w-auto">
                                {isSavingSchedule ? <><Icons.Spinner /> Saving…</> : <><Icons.Save /> Save Schedule</>}
                            </button>
                        </div>
                    </GlassCard>
                )}

                {/* ══ RESTORE TAB ══ */}
                {tab === 'restore' && (
                    <div className="space-y-3 sm:space-y-4 max-w-2xl">
                        <GlassCard className="p-4 sm:p-6">
                            <SectionTitle icon={<Icons.Upload />} title="Restore from File" subtitle="Upload a backup to restore your database" />
                            <div
                                onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                                onDragLeave={() => setIsDragging(false)}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                                className={`relative flex flex-col items-center justify-center gap-3 sm:gap-4 p-6 sm:p-10 rounded-xl sm:rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200
                                    ${isDragging ? 'border-sky-400 bg-sky-50/80 dark:bg-sky-900/20 scale-[1.01]' :
                                        restoreFile ? 'border-emerald-400 bg-emerald-50/50 dark:bg-emerald-900/10' :
                                            'border-slate-200 dark:border-slate-700 hover:border-sky-300 dark:hover:border-sky-700 hover:bg-sky-50/30 dark:hover:bg-sky-900/10'}`}>
                                <input ref={fileInputRef} type="file" accept=".zip,.sql,.gz" className="sr-only"
                                    onChange={e => setRestoreFile(e.target.files?.[0] ?? null)} />
                                <div className={`transition-colors ${isDragging ? 'text-sky-400' : restoreFile ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600'}`}>
                                    <Icons.CloudUpload />
                                </div>
                                {restoreFile ? (
                                    <div className="text-center">
                                        <p className="text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400 truncate max-w-[250px]">{restoreFile.name}</p>
                                        <p className="text-[10px] sm:text-xs text-slate-400 mt-1">{(restoreFile.size / 1024 / 1024).toFixed(2)} MB · Ready to restore</p>
                                    </div>
                                ) : (
                                    <div className="text-center">
                                        <p className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
                                            {isDragging ? 'Drop it!' : 'Drop backup file here'}
                                        </p>
                                        <p className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-600 mt-1">or click to browse — .zip, .sql, .gz</p>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-start gap-2 p-3 mt-3 sm:mt-4 rounded-lg sm:rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/30">
                                <span className="text-amber-500 mt-0.5 flex-shrink-0"><Icons.AlertTriangle /></span>
                                <p className="text-[10px] sm:text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                                    <strong>Warning:</strong> Restoring will overwrite your current database. Make sure you have a recent backup first.
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-3 sm:mt-4">
                                <button onClick={handleRestoreFromFile} disabled={!restoreFile || isRestoring}
                                    className="flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold text-white
                                        bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500
                                        shadow-lg shadow-sky-200 dark:shadow-sky-900/40
                                        disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 touch-manipulation w-full sm:w-auto">
                                    {isRestoring ? <><Icons.Spinner /> Restoring…</> : <><Icons.Upload /> Start Restore</>}
                                </button>
                                {restoreFile && !isRestoring && (
                                    <button onClick={() => setRestoreFile(null)} className="text-[10px] sm:text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors touch-manipulation">
                                        Clear
                                    </button>
                                )}
                            </div>

                            {isRestoring && (
                                <div className="mt-3 sm:mt-4">
                                    <div className="h-1.5 bg-sky-100 dark:bg-sky-900/40 rounded-full overflow-hidden">
                                        <div className="h-full bg-gradient-to-r from-sky-400 to-blue-500 rounded-full progress-bar" />
                                    </div>
                                    <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1.5">Restoring database, please don't close this page…</p>
                                </div>
                            )}
                        </GlassCard>

                        <GlassCard className="p-4 sm:p-6">
                            <SectionTitle icon={<Icons.History />} title="Restore from History" subtitle="One-click restore from a previous backup" />
                            {backups.filter(b => b.status === 'success').length === 0 ? (
                                <p className="text-xs sm:text-sm text-slate-400 dark:text-slate-500 text-center py-4">No successful backups available.</p>
                            ) : (
                                <div className="space-y-1.5 sm:space-y-2">
                                    {backups.filter(b => b.status === 'success').slice(0, 5).map(backup => (
                                        <div key={backup.id}
                                            className="group flex items-center justify-between p-3 sm:p-3.5 rounded-lg sm:rounded-xl border
                                                bg-slate-50/80 dark:bg-slate-800/30 border-slate-100 dark:border-slate-700/40
                                                hover:border-sky-200 dark:hover:border-sky-800/60 hover:bg-sky-50/40 dark:hover:bg-sky-900/10
                                                transition-all duration-200">
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    <TypePill type={backup.type} />
                                                    <p className="font-mono text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate">{backup.name}</p>
                                                </div>
                                                <p className="text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500 mt-1">{backup.createdAt} · {backup.size}</p>
                                            </div>
                                            <button onClick={() => handleRestoreFromHistory(backup)}
                                                className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 ml-2 sm:ml-3 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-bold flex-shrink-0
                                                    bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400
                                                    hover:bg-sky-500 hover:text-white sm:opacity-0 sm:group-hover:opacity-100
                                                    transition-all duration-200 touch-manipulation">
                                                <Icons.Upload /> Restore
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </GlassCard>
                    </div>
                )}
            </div>
        </Authenticated>
    );
}
