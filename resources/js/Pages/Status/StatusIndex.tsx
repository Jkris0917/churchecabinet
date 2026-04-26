import useStatus from "@/Helper/status";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Breadcrumb } from "@/types";
import { Head } from "@inertiajs/react";
import StatusTable from "./StatusTable";
import StatusForm from "./StatusForm";
import { Plus } from "lucide-react";

const breadcrumbs: Breadcrumb[] = [
    { title: "Status" },
];

export default function StatusIndex() {
    const {
        status, open, setOpen, editing,
        handleDelete, handleSave, processing, setEditing,
    } = useStatus();

    return (
        <Authenticated breadcrumbs={breadcrumbs}>
            <Head title="Church Status" />

            {/* Fluid container: snug on mobile, bounded on laptop, wider on xl */}
            <div className="mx-auto w-full max-w-2xl lg:max-w-4xl xl:max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 space-y-6 sm:space-y-8">

                {/* ── Page Header ── */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-gray-900 dark:text-white truncate">
                            Church Status
                        </h1>
                        <p className="mt-1 text-sm sm:text-base text-gray-500 dark:text-gray-400">
                            Manage member status types for your church.
                        </p>
                    </div>

                    <button
                        onClick={() => {
                            setEditing(null);
                            setOpen(true);
                        }}
                        className="
                            inline-flex items-center justify-center gap-2
                            self-start sm:self-auto shrink-0
                            rounded-xl bg-indigo-600 hover:bg-indigo-500
                            dark:bg-indigo-500 dark:hover:bg-indigo-400
                            px-4 py-2.5 text-sm font-semibold text-white
                            shadow-sm shadow-indigo-200 dark:shadow-indigo-900/50
                            transition-all duration-150 active:scale-95
                            focus:outline-none focus-visible:ring-2
                            focus-visible:ring-indigo-500 focus-visible:ring-offset-2
                            dark:focus-visible:ring-offset-transparent
                            w-full sm:w-auto
                        "
                    >
                        <Plus className="w-4 h-4 shrink-0" />
                        Add Status
                    </button>
                </div>

                {/* ── Status count badge ── */}
                {status.length > 0 && (
                    <p className="text-xs text-gray-400 dark:text-gray-500 -mt-2">
                        {status.length} {status.length === 1 ? "status" : "statuses"} configured
                    </p>
                )}

                {/* ── Table ── */}
                <StatusTable
                    status={status}
                    onEdit={(s) => {
                        setEditing(s);
                        setOpen(true);
                    }}
                    onDelete={handleDelete}
                />
            </div>

            {/* ── Modal Form ── */}
            <StatusForm
                open={open}
                onOpenChange={setOpen}
                status={editing || undefined}
                processing={processing}
                onSubmit={(data) => handleSave({ ...data, id: editing?.id || 0 })}
            />
        </Authenticated>
    );
}
