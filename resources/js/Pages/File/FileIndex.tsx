import { Breadcrumb } from "@/Helper/file";
import FileForm from "./FileForm";
import FileTable from "./FileTable";
import { File } from "@/types";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import { ChevronRight, HardDrive } from "lucide-react";

interface Props {
    files: File[];
    folderId: number | null;
    folderName?: string;
    breadcrumbs?: Breadcrumb[];
}

export default function FileIndex({ files, folderId, folderName, breadcrumbs = [] }: Props) {
    return (
        <Authenticated>
            <Head title="File Manager" />
            <nav className="flex items-center gap-1 text-sm flex-wrap">
                <a
                    href="/files"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg
                           text-gray-500 dark:text-gray-400
                           hover:text-indigo-600 dark:hover:text-indigo-400
                           hover:bg-indigo-50 dark:hover:bg-indigo-500/10
                           transition-all duration-150 font-medium"
                >
                    <HardDrive className="w-3.5 h-3.5" />
                    Home
                </a>

                {breadcrumbs.map((crumb) => (
                    <span key={crumb.id} className="flex items-center gap-1">
                        <ChevronRight className="w-3.5 h-3.5 text-gray-300 dark:text-slate-600 shrink-0" />
                        <a
                            href={`/files/folder/${crumb.id}`}
                            className="px-2.5 py-1 rounded-lg
                                   text-gray-500 dark:text-gray-400
                                   hover:text-indigo-600 dark:hover:text-indigo-400
                                   hover:bg-indigo-50 dark:hover:bg-indigo-500/10
                                   transition-all duration-150 font-medium"
                        >
                            {crumb.name}
                        </a>
                    </span>
                ))}
            </nav>
            <div className="mx-auto max-w-5xl space-y-6">
                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-500/10">
                            <HardDrive className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                                {folderName ?? 'File Manager'}
                            </h1>
                            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                                {files.length} {files.length === 1 ? 'item' : 'items'}
                            </p>
                        </div>
                    </div>

                    <FileForm parentId={folderId} />
                </div>

                <FileTable files={files} />
            </div>
        </Authenticated>
    );
}
