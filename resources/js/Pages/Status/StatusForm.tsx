import Modal from "@/Components/Modal";
import { Status } from "@/types";
import { useEffect, useState } from "react";
import { Loader2, Tag } from "lucide-react";

type Props = {
    status?: Status;
    processing?: boolean;
    onSubmit: (data: { name: string }) => void;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export default function StatusForm({ status, processing, onSubmit, open, onOpenChange }: Props) {
    const [name, setName] = useState(status?.name || "");
    const isEditing = !!status;

    useEffect(() => {
        setName(status?.name || "");
    }, [status, open]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        onSubmit({ name: name.trim() });
    };

    return (
        /*
         * maxWidth="md" keeps it compact on desktop.
         * On mobile the Modal component should already go full-width;
         * if your Modal accepts a className, pass additional padding there.
         */
        <Modal show={open} onClose={onOpenChange} maxWidth="md">
            {/* Inner wrapper: comfortable padding on all sizes */}
            <div className="px-4 sm:px-6 pt-5 sm:pt-6 pb-4 sm:pb-5">

                {/* ── Header ── */}
                <div className="flex items-start gap-3 mb-5 sm:mb-6">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-500/10">
                        <Tag className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="min-w-0 pt-0.5">
                        <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white leading-snug">
                            {isEditing ? "Edit Status" : "Add New Status"}
                        </h2>
                        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                            {isEditing
                                ? "Update the status name below."
                                : "Enter a name for the new status."}
                        </p>
                    </div>
                </div>

                {/* ── Form ── */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-1.5">
                        <label
                            htmlFor="status-name"
                            className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                        >
                            Status Name
                        </label>
                        <input
                            id="status-name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Active, Inactive, Visitor…"
                            autoFocus
                            disabled={processing}
                            className="
                                block w-full rounded-xl
                                border border-gray-200 dark:border-white/10
                                bg-gray-50 dark:bg-white/5
                                px-4 py-2.5 text-sm
                                text-gray-900 dark:text-white
                                placeholder:text-gray-400 dark:placeholder:text-gray-500
                                transition duration-150
                                focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
                                disabled:opacity-50 disabled:cursor-not-allowed
                            "
                        />
                    </div>

                    {/* ── Actions ──
                        Stack vertically on mobile (primary on top), row on sm+
                    */}
                    <div className="flex flex-col sm:flex-row-reverse items-stretch sm:items-center gap-2 pt-1">
                        <button
                            type="submit"
                            disabled={processing || !name.trim()}
                            className="
                                flex-1 sm:flex-none
                                inline-flex items-center justify-center gap-2
                                rounded-xl bg-indigo-600 hover:bg-indigo-500
                                dark:bg-indigo-500 dark:hover:bg-indigo-400
                                px-5 py-2.5 text-sm font-semibold text-white
                                shadow-sm shadow-indigo-200 dark:shadow-indigo-900
                                transition-all duration-150 active:scale-95
                                focus:outline-none focus-visible:ring-2
                                focus-visible:ring-indigo-500 focus-visible:ring-offset-2
                                dark:focus-visible:ring-offset-gray-900
                                disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100
                            "
                        >
                            {processing && <Loader2 className="w-4 h-4 animate-spin" />}
                            {isEditing ? "Save Changes" : "Create Status"}
                        </button>

                        <button
                            type="button"
                            onClick={() => onOpenChange(false)}
                            disabled={processing}
                            className="
                                flex-1 sm:flex-none
                                rounded-xl border border-gray-200 dark:border-white/10
                                bg-white dark:bg-white/5
                                px-5 py-2.5 text-sm font-medium
                                text-gray-700 dark:text-gray-300
                                hover:bg-gray-50 dark:hover:bg-white/10
                                transition-all duration-150 active:scale-95
                                focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400
                                disabled:opacity-50 disabled:cursor-not-allowed
                            "
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </Modal>
    );
}
