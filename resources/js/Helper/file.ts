import { File } from '@/types';
import { router } from '@inertiajs/react';
import { toast } from 'sonner';
import Swal from 'sweetalert2';

export interface Breadcrumb {
    id: number;
    name: string;
}

export default function useFile() {
    const createFolder = (name: string, parentId: number | null = null) => {
        const toastId = toast.loading(`Creating folder "${name}"...`);  // ✅ add loading toast

        router.post('/files', {
            name,
            type: 'folder',
            parent_id: parentId,
        }, {
            onSuccess: () => toast.success(`Folder "${name}" created.`, { id: toastId }),
            onError: () => toast.error('Failed to create folder.', { id: toastId }),
        });
    };

    const uploadFile = (file: globalThis.File, name: string, parentId: number | null = null) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('name', name);
        formData.append('type', 'file');
        if (parentId) formData.append('parent_id', String(parentId));

        const toastId = toast.loading(`Uploading "${name}"...`);

        router.post('/files', formData, {
            onSuccess: () => toast.success(`"${name}" uploaded successfully.`, { id: toastId }),
            onError: () => toast.error('Upload failed.', { id: toastId }),
        });
    };

    const renameFile = (file: File, newName: string) => {
        router.put(`/files/${file.id}`, { name: newName }, {
            onSuccess: () => toast.success(`Renamed to "${newName}".`),
            onError: () => toast.error('Failed to rename.'),
        });
    };

    const deleteFile = (file: File) => {
        Swal.fire({
            title: `Delete "${file.name}"?`,
            text: file.type === 'folder'
                ? 'This will delete the folder and everything inside it. This cannot be undone.'
                : 'This file will be permanently deleted.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, delete it',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            reverseButtons: true,
            customClass: {
                popup: 'rounded-2xl shadow-xl text-sm',
                title: 'text-base font-semibold text-slate-800',
                confirmButton: 'rounded-lg px-4 py-2 text-sm font-medium',
                cancelButton: 'rounded-lg px-4 py-2 text-sm font-medium',
            },
        }).then((result) => {
            if (!result.isConfirmed) return;

            const toastId = toast.loading(`Deleting "${file.name}"...`);

            router.delete(`/files/${file.id}`, {
                onSuccess: () => toast.success(`"${file.name}" deleted.`, { id: toastId }),
                onError: () => toast.error('Failed to delete.', { id: toastId }),
            });
        });
    };

    const openFolder = (file: File) => {
        router.get(`/files/folder/${file.id}`);
    };

    const downloadFile = (file: File) => {
        toast.success(`Downloading "${file.name}"...`);
        window.open(`/storage/${file.file_path}`, '_blank');
    };

    const formatSize = (bytes: number): string => {
        if (bytes === 0) return '—';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
    };

    const getIcon = (file: File): string => {
        if (file.type === 'folder') return '📁';
        const mime = file.mime_type ?? '';
        if (mime.startsWith('image/')) return '🖼️';
        if (mime === 'application/pdf') return '📄';
        if (mime.startsWith('video/')) return '🎬';
        if (mime.startsWith('audio/')) return '🎵';
        return '📎';
    };

    return { createFolder, uploadFile, renameFile, deleteFile, openFolder, downloadFile, formatSize, getIcon };
}
