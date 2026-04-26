import useCategory from "@/Helper/category";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Breadcrumb } from "@/types";
import { Head } from "@inertiajs/react";
import CategoryTable from "./CategoryTable";
import CategoryForm from "./CategoryForm";
import { Plus } from "lucide-react";

const breadcrumbs: Breadcrumb[] = [
    { title: 'Calendar Category' }
];

export default function CategoryIndex() {
    const { category, open, editing, processing, handleSave, setOpen, setEditing, handleDelete } = useCategory();

    return (
        <Authenticated breadcrumbs={breadcrumbs}>
            <Head title="Calendar Category" />

            <div className="mx-auto max-w-4xl space-y-6">
                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                            Calendar Categories
                        </h1>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Organize your church calendar with categories.
                        </p>
                    </div>

                    <button
                        onClick={() => {
                            setEditing(null);
                            setOpen(true);
                        }}
                        className="inline-flex items-center gap-2 self-start sm:self-auto
                                   rounded-xl bg-indigo-600 hover:bg-indigo-500
                                   dark:bg-indigo-500 dark:hover:bg-indigo-400
                                   px-4 py-2.5 text-sm font-semibold text-white
                                   shadow-sm shadow-indigo-200 dark:shadow-indigo-900/50
                                   transition-all duration-150 active:scale-95
                                   focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2
                                   dark:focus-visible:ring-offset-transparent"
                    >
                        <Plus className="w-4 h-4" />
                        Add Category
                    </button>
                </div>

                <CategoryTable
                    category={category}
                    onEdit={(c) => {
                        setEditing(c);
                        setOpen(true);
                    }}
                    onDelete={handleDelete}
                />
            </div>

            <CategoryForm
                category={editing || undefined}
                open={open}
                onOpenChange={setOpen}
                processing={processing}
                onSubmit={(data) => handleSave({ ...data, id: editing?.id || 0 })}
            />
        </Authenticated>
    );
}
