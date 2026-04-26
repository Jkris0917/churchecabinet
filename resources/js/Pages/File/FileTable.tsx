import useFile from '@/Helper/file';
import { File } from '@/types';
import { useState } from 'react';
import { Download, Pencil, Trash2, FolderOpen, Check, X } from 'lucide-react';

interface Props {
    files: File[];
}

function formatDate(value: string) {
    return new Date(value).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric',
    });
}

export default function FileTable({ files }: Props) {
    const { openFolder, downloadFile, renameFile, deleteFile, formatSize, getIcon } = useFile();
    const [renamingId, setRenamingId] = useState<number | null>(null);
    const [renameValue, setRenameValue] = useState('');

    const startRename = (file: File) => {
        setRenamingId(file.id);
        setRenameValue(file.name);
    };

    const submitRename = (file: File) => {
        if (renameValue.trim() && renameValue !== file.name) {
            renameFile(file, renameValue.trim());
        }
        setRenamingId(null);
    };

    const cancelRename = () => setRenamingId(null);

    if (files.length === 0) {
        return (
            <div className="rounded-2xl border border-dashed border-sky-200 dark:border-slate-700/50 bg-white/60 dark:bg-slate-800/40 backdrop-blur-sm overflow-hidden shadow-sm">
                <div className="p-12 flex flex-col items-center justify-center text-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-sky-50 dark:bg-slate-700/50 flex items-center justify-center text-2xl">
                        📂
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">This folder is empty</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Upload a file or create a new folder to get started.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-2xl border border-sky-100 dark:border-slate-700/50 bg-white/60 dark:bg-slate-800/40 backdrop-blur-sm overflow-hidden shadow-sm">

            {/* ── Desktop table ── */}
            <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-sky-100 dark:border-slate-700/50 bg-sky-50/60 dark:bg-slate-700/30">
                            <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Name</th>
                            <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Size</th>
                            <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Modified</th>
                            <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-sky-100/80 dark:divide-slate-700/30">
                        {files.map((file) => (
                            <tr key={file.id} className="group hover:bg-sky-50/60 dark:hover:bg-slate-700/30 transition-colors duration-100">
                                <td className="px-6 py-3.5">
                                    <div className="flex items-center gap-3">
                                        <span className="text-xl shrink-0">{getIcon(file)}</span>
                                        {renamingId === file.id ? (
                                            <div className="flex items-center gap-2 flex-1">
                                                <input
                                                    autoFocus
                                                    className="flex-1 rounded-lg border border-indigo-300 dark:border-indigo-500/50
                                                               bg-white dark:bg-slate-700
                                                               px-3 py-1 text-sm text-gray-900 dark:text-white
                                                               focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                    value={renameValue}
                                                    onChange={(e) => setRenameValue(e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') submitRename(file);
                                                        if (e.key === 'Escape') cancelRename();
                                                    }}
                                                />
                                                <button onClick={() => submitRename(file)}
                                                    className="p-1 rounded-md text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors">
                                                    <Check className="w-4 h-4" />
                                                </button>
                                                <button onClick={cancelRename}
                                                    className="p-1 rounded-md text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                className="text-sm font-medium text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors text-left truncate max-w-xs"
                                                onClick={() => file.type === 'folder' ? openFolder(file) : downloadFile(file)}
                                            >
                                                {file.name}
                                            </button>
                                        )}
                                    </div>
                                </td>
                                <td className="px-4 py-3.5 text-gray-500 dark:text-gray-400 text-sm">
                                    {file.type === 'folder' ? '—' : formatSize(file.size)}
                                </td>
                                <td className="px-4 py-3.5 text-gray-500 dark:text-gray-400 text-sm">
                                    {formatDate(file.updated_at)}
                                </td>
                                <td className="px-6 py-3.5">
                                    <div className="flex items-center justify-end gap-1.5">
                                        {file.type === 'folder' ? (
                                            <ActionBtn onClick={() => openFolder(file)} icon={<FolderOpen className="w-3.5 h-3.5" />} label="Open" variant="view" />
                                        ) : (
                                            <ActionBtn onClick={() => downloadFile(file)} icon={<Download className="w-3.5 h-3.5" />} label="Download" variant="view" />
                                        )}
                                        <ActionBtn onClick={() => startRename(file)} icon={<Pencil className="w-3.5 h-3.5" />} label="Rename" variant="edit" />
                                        <ActionBtn onClick={() => deleteFile(file)} icon={<Trash2 className="w-3.5 h-3.5" />} label="Delete" variant="delete" />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* ── Mobile cards ── */}
            <ul className="sm:hidden divide-y divide-sky-100 dark:divide-slate-700/50">
                {files.map((file) => (
                    <li key={file.id} className="px-4 py-3.5">
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <span className="text-xl shrink-0">{getIcon(file)}</span>
                                <div className="min-w-0">
                                    {renamingId === file.id ? (
                                        <div className="flex items-center gap-1.5">
                                            <input
                                                autoFocus
                                                className="w-full rounded-lg border border-indigo-300 dark:border-indigo-500/50
                                                           bg-white dark:bg-slate-700
                                                           px-2 py-1 text-sm text-gray-900 dark:text-white
                                                           focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                value={renameValue}
                                                onChange={(e) => setRenameValue(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') submitRename(file);
                                                    if (e.key === 'Escape') cancelRename();
                                                }}
                                            />
                                            <button onClick={() => submitRename(file)} className="p-1 text-emerald-500"><Check className="w-4 h-4" /></button>
                                            <button onClick={cancelRename} className="p-1 text-gray-400"><X className="w-4 h-4" /></button>
                                        </div>
                                    ) : (
                                        <button
                                            className="text-sm font-medium text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 truncate text-left w-full transition-colors"
                                            onClick={() => file.type === 'folder' ? openFolder(file) : downloadFile(file)}
                                        >
                                            {file.name}
                                        </button>
                                    )}
                                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                                        {file.type === 'folder' ? 'Folder' : formatSize(file.size)} · {formatDate(file.updated_at)}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                                {file.type === 'folder' ? (
                                    <ActionBtn onClick={() => openFolder(file)} icon={<FolderOpen className="w-3.5 h-3.5" />} label="Open" variant="view" />
                                ) : (
                                    <ActionBtn onClick={() => downloadFile(file)} icon={<Download className="w-3.5 h-3.5" />} label="Download" variant="view" />
                                )}
                                <ActionBtn onClick={() => startRename(file)} icon={<Pencil className="w-3.5 h-3.5" />} label="Rename" variant="edit" />
                                <ActionBtn onClick={() => deleteFile(file)} icon={<Trash2 className="w-3.5 h-3.5" />} label="Delete" variant="delete" />
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function ActionBtn({ onClick, icon, label, variant }: {
    onClick: () => void; icon: React.ReactNode; label: string; variant: 'view' | 'edit' | 'delete';
}) {
    const base = "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1";
    const styles = {
        view: "text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10 hover:bg-sky-100 dark:hover:bg-sky-500/20 focus-visible:ring-sky-400 dark:focus-visible:ring-offset-transparent",
        edit: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-transparent",
        delete: "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 focus-visible:ring-rose-400 dark:focus-visible:ring-offset-transparent",
    };
    return (
        <button onClick={onClick} title={label} className={`${base} ${styles[variant]}`}>
            {icon}
            <span className="hidden sm:inline">{label}</span>
        </button>
    );
}
