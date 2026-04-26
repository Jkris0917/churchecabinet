import { Category } from "@/types";
import { Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
    category: Category[];
    onEdit: (category: Category) => void;
    onDelete: (id: number) => void;
    page?: number;
    lastPage?: number;
    onChangePage?: (page: number) => void;
};

export default function CategoryTable({ category, onEdit, onDelete, page = 1, lastPage = 1, onChangePage }: Props) {
    if (!category.length) {
        return (
            <div className="rounded-2xl border border-dashed border-sky-200 dark:border-slate-700/50 bg-white/60 dark:bg-slate-800/40 backdrop-blur-sm overflow-hidden shadow-sm">
                <div className="p-12 flex flex-col items-center justify-center text-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-sky-50 dark:bg-slate-700/50 flex items-center justify-center">
                        <svg className="w-6 h-6 text-sky-400 dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">No categories yet</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Add your first category to get started.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-2xl border border-sky-100 dark:border-slate-700/50 bg-white/60 dark:bg-slate-800/40 backdrop-blur-sm overflow-hidden shadow-sm">
            {/* Desktop table */}
            <table className="hidden sm:table w-full text-sm">
                <thead>
                    <tr className="border-b border-sky-100 dark:border-slate-700/50 bg-sky-50/60 dark:bg-slate-700/30">
                        <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                            Name
                        </th>
                        <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                            Actions
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-sky-100/80 dark:divide-slate-700/30">
                    {category.map((c) => (
                        <tr
                            key={c.id}
                            className="group hover:bg-sky-50/60 dark:hover:bg-slate-700/30 transition-colors duration-100"
                        >
                            <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                {c.name}
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex items-center justify-end gap-2">
                                    <ActionButton onClick={() => onEdit(c)} label="Edit" variant="edit" icon={<Pencil className="w-3.5 h-3.5" />} />
                                    <ActionButton onClick={() => onDelete(c.id)} label="Delete" variant="delete" icon={<Trash2 className="w-3.5 h-3.5" />} />
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Mobile card list */}
            <ul className="sm:hidden divide-y divide-sky-100 dark:divide-slate-700/50">
                {category.map((c) => (
                    <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-4">
                        <span className="font-medium text-gray-900 dark:text-white text-sm">{c.name}</span>
                        <div className="flex items-center gap-2 shrink-0">
                            <ActionButton onClick={() => onEdit(c)} label="Edit" variant="edit" icon={<Pencil className="w-3.5 h-3.5" />} />
                            <ActionButton onClick={() => onDelete(c.id)} label="Delete" variant="delete" icon={<Trash2 className="w-3.5 h-3.5" />} />
                        </div>
                    </li>
                ))}
            </ul>

            {/* Pagination */}
            {lastPage > 1 && onChangePage && (
                <div className="flex items-center justify-between px-6 py-3 border-t border-sky-100 dark:border-slate-700/50 bg-sky-50/40 dark:bg-slate-700/20">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        Page <span className="font-semibold text-gray-700 dark:text-gray-200">{page}</span> of <span className="font-semibold text-gray-700 dark:text-gray-200">{lastPage}</span>
                    </p>
                    <div className="flex items-center gap-1.5">
                        <PaginationButton
                            onClick={() => onChangePage(page - 1)}
                            disabled={page <= 1}
                            icon={<ChevronLeft className="w-4 h-4" />}
                            label="Previous"
                        />
                        <PaginationButton
                            onClick={() => onChangePage(page + 1)}
                            disabled={page >= lastPage}
                            icon={<ChevronRight className="w-4 h-4" />}
                            label="Next"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

function ActionButton({ onClick, label, variant, icon }: {
    onClick: () => void;
    label: string;
    variant: 'edit' | 'delete';
    icon: React.ReactNode;
}) {
    const base = "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1";
    const styles = {
        edit: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-transparent",
        delete: "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 focus-visible:ring-rose-400 dark:focus-visible:ring-offset-transparent",
    };
    return (
        <button onClick={onClick} className={`${base} ${styles[variant]}`}>
            {icon}
            <span className="hidden sm:inline">{label}</span>
        </button>
    );
}

function PaginationButton({ onClick, disabled, icon, label }: {
    onClick: () => void;
    disabled: boolean;
    icon: React.ReactNode;
    label: string;
}) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg
                       text-gray-600 dark:text-gray-400
                       bg-white dark:bg-slate-700/50
                       border border-sky-100 dark:border-slate-600/50
                       hover:bg-sky-50 dark:hover:bg-slate-700
                       disabled:opacity-40 disabled:cursor-not-allowed
                       transition-all duration-150 active:scale-95
                       focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
            {icon}
        </button>
    );
}
