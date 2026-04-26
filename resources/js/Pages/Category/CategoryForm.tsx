import Modal from "@/Components/Modal";
import { Category } from "@/types";
import { CalendarDays, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

type Props = {
    category?: Category;
    open: boolean;
    processing?: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (data: { name: string }) => void;
};

export default function CategoryForm({ category, open, processing, onOpenChange, onSubmit }: Props) {
    const [name, setName] = useState(category?.name || '');
    const isEditing = !!category;

    useEffect(() => {
        setName(category?.name || '');
    }, [category, open]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        onSubmit({ name: name.trim() });
    };

    return (
        <Modal show={open} onClose={onOpenChange} maxWidth="md">
            <div className="px-1 pt-2 pb-1">
                {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-500/10">
                        <CalendarDays className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div>
                        <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                            {isEditing ? 'Edit Category' : 'Add New Category'}
                        </h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {isEditing ? 'Update the category name below.' : 'Enter a name for the new category.'}
                        </p>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-1.5">
                        <label
                            htmlFor="category-name"
                            className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                        >
                            Category Name
                        </label>
                        <input
                            id="category-name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Worship, Youth, Outreach…"
                            autoFocus
                            disabled={processing}
                            className="block w-full rounded-xl border border-gray-200 dark:border-white/10
                                       bg-gray-50 dark:bg-white/5
                                       px-4 py-2.5 text-sm
                                       text-gray-900 dark:text-white
                                       placeholder:text-gray-400 dark:placeholder:text-gray-500
                                       transition duration-150
                                       focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
                                       disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2 pt-1">
                        <button
                            type="button"
                            onClick={() => onOpenChange(false)}
                            disabled={processing}
                            className="w-full sm:w-auto rounded-xl border border-gray-200 dark:border-white/10
                                       bg-white dark:bg-white/5
                                       px-4 py-2.5 text-sm font-medium
                                       text-gray-700 dark:text-gray-300
                                       hover:bg-gray-50 dark:hover:bg-white/10
                                       transition-all duration-150 active:scale-95
                                       focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400
                                       disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={processing || !name.trim()}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2
                                       rounded-xl bg-indigo-600 hover:bg-indigo-500
                                       dark:bg-indigo-500 dark:hover:bg-indigo-400
                                       px-4 py-2.5 text-sm font-semibold text-white
                                       shadow-sm shadow-indigo-200 dark:shadow-indigo-900/50
                                       transition-all duration-150 active:scale-95
                                       focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2
                                       dark:focus-visible:ring-offset-transparent
                                       disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
                        >
                            {processing && <Loader2 className="w-4 h-4 animate-spin" />}
                            {isEditing ? 'Save Changes' : 'Create Category'}
                        </button>
                    </div>
                </form>
            </div>
        </Modal>
    );
}
