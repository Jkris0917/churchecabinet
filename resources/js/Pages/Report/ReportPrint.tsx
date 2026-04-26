import { useRef } from 'react';
import { usePage } from '@inertiajs/react';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Member {
    id: number;
    fname: string;
    mname?: string;
    lname: string;
    suffix?: string;
    bday: string;
    age: number;
    gender: string;
    location: string;
    mother: string;
    father: string;
    joined: string;
    status: { id: number; name: string } | null;
}

export interface FileRecord {
    id: number;
    name: string;
    file_name?: string;
    file_path?: string;
    mime_type?: string;
    size: number;
    type: 'file' | 'folder';
    parent_id?: number;
    created_at: string;
}

export interface Schedule {
    id: number;
    name: string;
    start: string;
    end: string;
    description: string;
    category: { id: number; name: string } | null;
}

export type ReportType = 'dedication' | 'baptismal' | 'files' | 'schedules';
export type Period = 'daily' | 'weekly' | 'yearly';

// ─── Inertia page props from controller ───────────────────────────────────────

interface PrintPageProps {
    type: ReportType;
    period: Period;
    filterAge?: string;
    filterGender?: string;
    filterJoined?: string;
    generatedAt?: string;
    // Only one of these will be populated depending on `type`
    members?: Member[];
    files?: FileRecord[];
    schedules?: Schedule[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatBytes(bytes: number): string {
    if (!bytes) return '0 B';
    const k = 1024, sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

function formatDate(d: string): string {
    return new Date(d).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatDateTime(d: string): string {
    return new Date(d).toLocaleString('en-PH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

const TYPE_LABELS: Record<ReportType, string> = {
    dedication: 'Member Dedication Report',
    baptismal: 'Member Baptismal Report',
    files: 'Files Report',
    schedules: 'Schedules Report',
};

const PERIOD_LABELS: Record<Period, string> = {
    daily: 'Daily',
    weekly: 'Weekly',
    yearly: 'Yearly',
};

// ─── Sub-tables ───────────────────────────────────────────────────────────────

function MemberTable({ members }: { members: Member[] }) {
    const male = members.filter(m => m.gender?.toLowerCase() === 'male').length;
    const female = members.filter(m => m.gender?.toLowerCase() === 'female').length;
    const avgAge = members.length ? Math.round(members.reduce((s, m) => s + m.age, 0) / members.length) : 0;

    return (
        <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
                {[
                    { label: 'Total Members', value: members.length },
                    { label: 'Male', value: male },
                    { label: 'Female', value: female },
                    { label: 'Average Age', value: avgAge },
                ].map(s => (
                    <div key={s.label} style={{ border: '1px solid #e2e8f0', borderRadius: 6, padding: 12, textAlign: 'center' }}>
                        <div style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>{s.value}</div>
                        <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {members.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 0', color: '#94a3b8', fontStyle: 'italic' }}>
                    No records found for this period / filter combination.
                </div>
            ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: '#1e293b', color: 'white' }}>
                            {['#', 'Full Name', 'Gender', 'Age', 'Birthday', 'Date Joined', 'Status', 'Location'].map(h => (
                                <th key={h} style={{ padding: '7px 10px', textAlign: 'left', fontSize: 10, fontWeight: 600, letterSpacing: '0.05em' }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {members.map((m, i) => {
                            const name = [m.fname, m.mname, m.lname, m.suffix].filter(Boolean).join(' ');
                            return (
                                <tr key={m.id} style={{ background: i % 2 === 0 ? 'white' : '#f8fafc' }}>
                                    <td style={{ padding: '7px 10px', color: '#94a3b8' }}>{i + 1}</td>
                                    <td style={{ padding: '7px 10px', fontWeight: 600, color: '#0f172a' }}>{name}</td>
                                    <td style={{ padding: '7px 10px', color: '#475569' }}>{m.gender}</td>
                                    <td style={{ padding: '7px 10px', color: '#475569' }}>{m.age}</td>
                                    <td style={{ padding: '7px 10px', color: '#475569' }}>{formatDate(m.bday)}</td>
                                    <td style={{ padding: '7px 10px', color: '#475569' }}>{formatDate(m.joined)}</td>
                                    <td style={{ padding: '7px 10px' }}>
                                        <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 999, fontSize: 9, fontWeight: 600, border: '1px solid #e2e8f0', background: '#f8fafc', color: '#475569' }}>
                                            {m.status?.name ?? '—'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '7px 10px', color: '#64748b', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.location}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colSpan={8} style={{ padding: '8px 10px', color: '#94a3b8', fontStyle: 'italic', fontSize: 10, borderTop: '1px solid #e2e8f0' }}>
                                Total of {members.length} record{members.length !== 1 ? 's' : ''} shown.
                            </td>
                        </tr>
                    </tfoot>
                </table>
            )}
        </div>
    );
}

function FilesTable({ files }: { files: FileRecord[] }) {
    const onlyFiles = files.filter(f => f.type === 'file');
    const onlyFolders = files.filter(f => f.type === 'folder');
    const totalSize = onlyFiles.reduce((s, f) => s + (f.size ?? 0), 0);

    return (
        <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
                {[
                    { label: 'Total Files', value: onlyFiles.length },
                    { label: 'Total Folders', value: onlyFolders.length },
                    { label: 'Storage Used', value: formatBytes(totalSize) },
                ].map(s => (
                    <div key={s.label} style={{ border: '1px solid #e2e8f0', borderRadius: 6, padding: 12, textAlign: 'center' }}>
                        <div style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>{s.value}</div>
                        <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {files.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 0', color: '#94a3b8', fontStyle: 'italic' }}>
                    No files found for this period.
                </div>
            ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: '#1e293b', color: 'white' }}>
                            {['#', 'Name', 'Type', 'MIME Type', 'Size', 'Date Added'].map(h => (
                                <th key={h} style={{ padding: '7px 10px', textAlign: 'left', fontSize: 10, fontWeight: 600, letterSpacing: '0.05em' }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {files.map((f, i) => (
                            <tr key={f.id} style={{ background: i % 2 === 0 ? 'white' : '#f8fafc' }}>
                                <td style={{ padding: '7px 10px', color: '#94a3b8' }}>{i + 1}</td>
                                <td style={{ padding: '7px 10px', fontWeight: 600, color: '#0f172a' }}>{f.name}</td>
                                <td style={{ padding: '7px 10px' }}>
                                    <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 999, fontSize: 9, fontWeight: 600, border: '1px solid #e2e8f0', background: f.type === 'folder' ? '#fffbeb' : '#f0f9ff', color: f.type === 'folder' ? '#b45309' : '#0369a1' }}>
                                        {f.type}
                                    </span>
                                </td>
                                <td style={{ padding: '7px 10px', color: '#64748b' }}>{f.mime_type ?? '—'}</td>
                                <td style={{ padding: '7px 10px', color: '#475569' }}>{f.type === 'file' ? formatBytes(f.size) : '—'}</td>
                                <td style={{ padding: '7px 10px', color: '#64748b' }}>{formatDateTime(f.created_at)}</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colSpan={6} style={{ padding: '8px 10px', color: '#94a3b8', fontStyle: 'italic', fontSize: 10, borderTop: '1px solid #e2e8f0' }}>
                                Total of {files.length} record{files.length !== 1 ? 's' : ''} shown.
                                {onlyFiles.length > 0 && ` Combined size: ${formatBytes(totalSize)}.`}
                            </td>
                        </tr>
                    </tfoot>
                </table>
            )}
        </div>
    );
}

function SchedulesTable({ schedules }: { schedules: Schedule[] }) {
    const cats = [...new Set(schedules.map(s => s.category?.name ?? 'Uncategorized'))];

    return (
        <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 24 }}>
                {[
                    { label: 'Total Schedules', value: schedules.length },
                    { label: 'Categories', value: cats.length },
                ].map(s => (
                    <div key={s.label} style={{ border: '1px solid #e2e8f0', borderRadius: 6, padding: 12, textAlign: 'center' }}>
                        <div style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>{s.value}</div>
                        <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {schedules.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 0', color: '#94a3b8', fontStyle: 'italic' }}>
                    No schedules found for this period.
                </div>
            ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: '#1e293b', color: 'white' }}>
                            {['#', 'Event Name', 'Category', 'Start', 'End', 'Description'].map(h => (
                                <th key={h} style={{ padding: '7px 10px', textAlign: 'left', fontSize: 10, fontWeight: 600, letterSpacing: '0.05em' }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {schedules.map((s, i) => (
                            <tr key={s.id} style={{ background: i % 2 === 0 ? 'white' : '#f8fafc' }}>
                                <td style={{ padding: '7px 10px', color: '#94a3b8' }}>{i + 1}</td>
                                <td style={{ padding: '7px 10px', fontWeight: 600, color: '#0f172a' }}>{s.name}</td>
                                <td style={{ padding: '7px 10px' }}>
                                    <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 999, fontSize: 9, fontWeight: 600, border: '1px solid #e2e8f0', background: '#f8fafc', color: '#475569' }}>
                                        {s.category?.name ?? '—'}
                                    </span>
                                </td>
                                <td style={{ padding: '7px 10px', color: '#475569' }}>{formatDateTime(s.start)}</td>
                                <td style={{ padding: '7px 10px', color: '#475569' }}>{formatDateTime(s.end)}</td>
                                <td style={{ padding: '7px 10px', color: '#64748b', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.description}</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colSpan={6} style={{ padding: '8px 10px', color: '#94a3b8', fontStyle: 'italic', fontSize: 10, borderTop: '1px solid #e2e8f0' }}>
                                Total of {schedules.length} schedule{schedules.length !== 1 ? 's' : ''} shown.
                            </td>
                        </tr>
                    </tfoot>
                </table>
            )}
        </div>
    );
}

// ─── Main ReportPrint ─────────────────────────────────────────────────────────

export default function ReportPrint() {
    // Pull everything from Inertia props — no prop drilling needed since this is a standalone page
    const {
        type,
        period,
        filterAge,
        filterGender,
        filterJoined,
        generatedAt,
        members = [],
        files = [],
        schedules = [],
    } = usePage().props as unknown as PrintPageProps;

    const printRef = useRef<HTMLDivElement>(null);

    const handlePrint = () => {
        const content = printRef.current?.innerHTML ?? '';
        const win = window.open('', '_blank', 'width=950,height=750');
        if (!win) return;
        win.document.write(`<!DOCTYPE html><html><head>
            <title>${TYPE_LABELS[type]} — ${PERIOD_LABELS[period]}</title>
            <style>
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap');
                * { box-sizing: border-box; margin: 0; padding: 0; }
                body { font-family: 'DM Sans', sans-serif; font-size: 11px; color: #1e293b; background: white; padding: 32px 40px; }
                table { width: 100%; border-collapse: collapse; }
                th { background: #1e293b !important; color: white !important; padding: 7px 10px; text-align: left; font-size: 10px; font-weight: 600; }
                td { padding: 7px 10px; border-bottom: 1px solid #f1f5f9; }
                @media print { body { padding: 16px 20px; } }
            </style>
        </head><body>${content}</body></html>`);
        win.document.close();
        setTimeout(() => win.print(), 500);
    };

    const showFilters = (type === 'dedication' || type === 'baptismal') && (filterAge || filterGender || filterJoined);

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-[#141e2d] p-6">
            {/* Toolbar */}
            <div className="max-w-5xl mx-auto mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="font-medium">{TYPE_LABELS[type]}</span>
                    <span className="text-slate-400">—</span>
                    <span>{PERIOD_LABELS[period]}</span>
                </div>
                <button
                    onClick={handlePrint}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
                        bg-slate-800 hover:bg-slate-700 text-white
                        transition-all duration-200 shadow-sm"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                    Print / Save PDF
                </button>
            </div>

            {/* Paper preview */}
            <div
                ref={printRef}
                className="max-w-5xl mx-auto bg-white rounded-lg shadow-md p-10"
                style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: '#1e293b' }}
            >
                {/* ── Header ── */}
                <div style={{ marginBottom: 28 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 16, borderBottom: '2px solid #1e293b' }}>
                        <div style={{ width: 52, height: 52, border: '2px solid #1e293b', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <svg viewBox="0 0 40 40" style={{ width: 28, height: 28 }} fill="#1e293b">
                                <rect x="17" y="4" width="6" height="32" rx="1" />
                                <rect x="8" y="13" width="24" height="6" rx="1" />
                            </svg>
                        </div>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: '-0.5px', color: '#0f172a', textTransform: 'uppercase' }}>
                                Church E-Cabinet
                            </div>
                            <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2, letterSpacing: '0.04em' }}>
                                Official Church Records Management System
                            </div>
                        </div>
                        <div style={{ textAlign: 'right', fontSize: 10, color: '#94a3b8', lineHeight: 1.7 }}>
                            <div>Generated: {generatedAt
                                ? new Date(generatedAt).toLocaleString('en-PH', { dateStyle: 'long', timeStyle: 'short' })
                                : new Date().toLocaleString('en-PH', { dateStyle: 'long', timeStyle: 'short' })
                            }</div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 14 }}>
                        <div>
                            <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#94a3b8', marginBottom: 2 }}>
                                {PERIOD_LABELS[period]} Report
                            </div>
                            <div style={{ fontSize: 18, fontWeight: 700, color: '#0f172a' }}>
                                {TYPE_LABELS[type]}
                            </div>
                        </div>
                        {showFilters && (
                            <div style={{ display: 'flex', gap: 16, fontSize: 10, color: '#64748b' }}>
                                {filterAge && <span><strong>Age:</strong> {filterAge}</span>}
                                {filterGender && <span><strong>Gender:</strong> {filterGender}</span>}
                                {filterJoined && <span><strong>Joined:</strong> {filterJoined}</span>}
                            </div>
                        )}
                    </div>
                    <div style={{ marginTop: 10, height: 1, background: 'linear-gradient(to right, #1e293b, #94a3b8, transparent)' }} />
                </div>

                {/* ── Content ── */}
                {(type === 'dedication' || type === 'baptismal') && <MemberTable members={members} />}
                {type === 'files' && <FilesTable files={files} />}
                {type === 'schedules' && <SchedulesTable schedules={schedules} />}

                {/* ── Footer ── */}
                <div style={{ marginTop: 48, paddingTop: 14, borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: 10, color: '#94a3b8' }}>
                    <div>
                        <div style={{ fontWeight: 600, color: '#475569' }}>Church E-Cabinet</div>
                        <div>Official Records Management System</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ marginTop: 32, borderTop: '1px solid #94a3b8', width: 180, marginLeft: 'auto', marginRight: 'auto' }} />
                        <div style={{ marginTop: 4 }}>Authorized Signature</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div>Printed: {new Date().toLocaleDateString('en-PH', { dateStyle: 'long' })}</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
