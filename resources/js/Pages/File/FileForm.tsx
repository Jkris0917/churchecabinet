import useFile from '@/Helper/file';
import Modal from '@/Components/Modal';
import { useState, useRef } from 'react';
import { Plus, FolderPlus, Upload, Loader2, FolderOpen } from 'lucide-react';

interface Props {
    parentId: number | null;
}

export default function FileForm({ parentId }: Props) {
    const { createFolder, uploadFile } = useFile();
    const [showMenu, setShowMenu] = useState(false);
    const [folderModal, setFolderModal] = useState(false);
    const [folderName, setFolderName] = useState('');
    const [creating, setCreating] = useState(false);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleCreateFolder = async () => {
        if (!folderName.trim()) return;
        setCreating(true);
        await createFolder(folderName.trim(), parentId);
        setFolderName('');
        setFolderModal(false);
        setCreating(false);
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        await uploadFile(file, file.name, parentId);
        e.target.value = '';
        setUploading(false);
    };

    return (
        <div className="relative">
            {/* New button */}
            <button
                onClick={() => setShowMenu(v => !v)}
                className="inline-flex items-center gap-2
                           rounded-xl bg-indigo-600 hover:bg-indigo-500
                           dark:bg-indigo-500 dark:hover:bg-indigo-400
                           px-4 py-2.5 text-sm font-semibold text-white
                           shadow-sm shadow-indigo-200 dark:shadow-indigo-900/50
                           transition-all duration-150 active:scale-95
                           focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2
                           dark:focus-visible:ring-offset-transparent"
            >
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                New
            </button>

            {/* Dropdown menu */}
            {showMenu && (
                <>
                    {/* Click-away backdrop */}
                    <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                    <div className="absolute right-0 mt-2 w-48 z-20
                                    rounded-xl border border-sky-100 dark:border-slate-700/50
                                    bg-white dark:bg-slate-800
                                    shadow-lg shadow-black/10 dark:shadow-black/30
                                    overflow-hidden">
                        <button
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm
                                       text-gray-700 dark:text-gray-300
                                       hover:bg-sky-50 dark:hover:bg-slate-700/50
                                       transition-colors duration-100"
                            onClick={() => { setFolderModal(true); setShowMenu(false); }}
                        >
                            <FolderPlus className="w-4 h-4 text-indigo-500 dark:text-indigo-400 shrink-0" />
                            New Folder
                        </button>
                        <div className="border-t border-sky-100 dark:border-slate-700/50" />
                        <button
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm
                                       text-gray-700 dark:text-gray-300
                                       hover:bg-sky-50 dark:hover:bg-slate-700/50
                                       transition-colors duration-100"
                            onClick={() => { fileInputRef.current?.click(); setShowMenu(false); }}
                        >
                            <Upload className="w-4 h-4 text-sky-500 dark:text-sky-400 shrink-0" />
                            Upload File
                        </button>
                    </div>
                </>
            )}

            {/* Hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileUpload}
            />

            {/* New Folder Modal */}
            <Modal show={folderModal} onClose={setFolderModal} maxWidth="sm">
                <div className="px-1 pt-2 pb-1">
                    {/* Header */}
                    <div className="flex items-center gap-3 mb-5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-500/10">
                            <FolderOpen className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                            <h2 className="text-base font-semibold text-gray-900 dark:text-white">New Folder</h2>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Enter a name for the folder.</p>
                        </div>
                    </div>

                    <div className="space-y-1.5 mb-5">
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">
                            Folder Name
                        </label>
                        <input
                            autoFocus
                            type="text"
                            placeholder="e.g. Documents, Photos…"
                            className="block w-full rounded-xl border border-gray-200 dark:border-white/10
                                       bg-gray-50 dark:bg-white/5
                                       px-4 py-2.5 text-sm text-gray-900 dark:text-white
                                       placeholder:text-gray-400 dark:placeholder:text-gray-500
                                       focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
                                       transition duration-150"
                            value={folderName}
                            onChange={(e) => setFolderName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
                        />
                    </div>

                    <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => { setFolderModal(false); setFolderName(''); }}
                            disabled={creating}
                            className="w-full sm:w-auto rounded-xl border border-gray-200 dark:border-white/10
                                       bg-white dark:bg-white/5 px-4 py-2.5 text-sm font-medium
                                       text-gray-700 dark:text-gray-300
                                       hover:bg-gray-50 dark:hover:bg-white/10
                                       transition-all duration-150 active:scale-95
                                       focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400
                                       disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={handleCreateFolder}
                            disabled={creating || !folderName.trim()}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2
                                       rounded-xl bg-indigo-600 hover:bg-indigo-500
                                       dark:bg-indigo-500 dark:hover:bg-indigo-400
                                       px-4 py-2.5 text-sm font-semibold text-white
                                       shadow-sm shadow-indigo-200 dark:shadow-indigo-900/50
                                       transition-all duration-150 active:scale-95
                                       focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500
                                       disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
                        >
                            {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                            Create Folder
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
