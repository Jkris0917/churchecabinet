import { Status } from "@/types";
import { Pencil, Trash2 } from "lucide-react";

type Props = {
    status: Status[];
    onEdit: (status: Status) => void;
    onDelete: (id: number) => void;
};

export default function StatusTable({ status, onEdit, onDelete }: Props) {
    if (!status.length) {
        return (
            <div className="rounded-2xl border border-dashed border-sky-200 dark:border-slate-700/50 bg-white/60 dark:bg-slate-800/40 backdrop-blur-sm overflow-hidden shadow-sm">
                <div className="p-10 sm:p-14 flex flex-col items-center justify-center text-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center">
                        <svg className="w-6 h-6 text-gray-400 dark:text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">No statuses yet</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Add your first status to get started.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-2xl border border-sky-100 dark:border-slate-700/50 bg-white/60 dark:bg-slate-800/40 backdrop-blur-sm overflow-hidden shadow-sm">

            {/* ── Desktop / Tablet table (sm and up) ── */}
            <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-sky-100 dark:border-slate-700/50 bg-sky-50/60 dark:bg-slate-700/30">
                            <th className="px-5 lg:px-8 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 w-full">
                                Name
                            </th>
                            {/* Extra descriptive column on xl+ */}
                            <th className="hidden xl:table-cell px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                ID
                            </th>
                            <th className="px-5 lg:px-8 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-sky-100/80 dark:divide-slate-700/30">
                        {status.map((s) => (
                            <tr
                                key={s.id}
                                className="group hover:bg-sky-50/60 dark:hover:bg-slate-700/30 transition-colors duration-100"
                            >
                                <td className="px-5 lg:px-8 py-4 font-medium text-gray-900 dark:text-white">
                                    {s.name}
                                </td>
                                {/* ID only shown on xl */}
                                <td className="hidden xl:table-cell px-5 py-4 text-gray-400 dark:text-gray-500 text-xs font-mono">
                                    #{s.id}
                                </td>
                                <td className="px-5 lg:px-8 py-4">
                                    <div className="flex items-center justify-end gap-2">
                                        <ActionButton
                                            onClick={() => onEdit(s)}
                                            label="Edit"
                                            variant="edit"
                                            icon={<Pencil className="w-3.5 h-3.5" />}
                                        />
                                        <ActionButton
                                            onClick={() => onDelete(s.id)}
                                            label="Delete"
                                            variant="delete"
                                            icon={<Trash2 className="w-3.5 h-3.5" />}
                                        />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* ── Mobile card list ── */}
            <ul className="sm:hidden divide-y divide-sky-100 dark:divide-slate-700/50">
                {status.map((s) => (
                    <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-4">
                        <div className="min-w-0">
                            <span className="block font-medium text-gray-900 dark:text-white text-sm truncate">
                                {s.name}
                            </span>
                            <span className="block text-xs text-gray-400 dark:text-gray-500 font-mono mt-0.5">
                                #{s.id}
                            </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            {/* Icon-only on mobile to save space */}
                            <ActionButton
                                onClick={() => onEdit(s)}
                                label="Edit"
                                variant="edit"
                                icon={<Pencil className="w-3.5 h-3.5" />}
                                iconOnly
                            />
                            <ActionButton
                                onClick={() => onDelete(s.id)}
                                label="Delete"
                                variant="delete"
                                icon={<Trash2 className="w-3.5 h-3.5" />}
                                iconOnly
                            />
                        </div>
                    </li>
                ))}
            </ul>

            {/* ── Footer row with count (shown on sm+) ── */}
            <div className="hidden sm:flex items-center justify-between px-5 lg:px-8 py-3 border-t border-sky-100 dark:border-slate-700/50 bg-sky-50/30 dark:bg-slate-700/10">
                <p className="text-xs text-gray-400 dark:text-gray-500">
                    {status.length} {status.length === 1 ? "record" : "records"} total
                </p>
            </div>
        </div>
    );
}

function ActionButton({
    onClick, label, variant, icon, iconOnly = false,
}: {
    onClick: () => void;
    label: string;
    variant: "edit" | "delete";
    icon: React.ReactNode;
    iconOnly?: boolean;
}) {
    const base = "inline-flex items-center gap-1.5 rounded-lg text-xs font-medium transition-all duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1";
    const padding = iconOnly ? "p-2" : "px-3 py-1.5";
    const styles = {
        edit: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-gray-900",
        delete: "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 focus-visible:ring-rose-400 dark:focus-visible:ring-offset-gray-900",
    };

    return (
        <button
            onClick={onClick}
            aria-label={label}
            title={label}
            className={`${base} ${padding} ${styles[variant]}`}
        >
            {icon}
            {!iconOnly && <span>{label}</span>}
        </button>
    );
}
