import useMember, { EMPTY_FILTERS, MemberFilters } from "@/Helper/member";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Breadcrumb } from "@/types";
import { Head } from "@inertiajs/react";
import MemberTable from "./MemberTable";
import MemberForm from "./MemberForm";
import MemberView from "./MemberView";
import { Plus, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Member } from "@/types";

type GroupByKey = "none" | "status" | "joined";
type Status = { id: number; name: string };

const breadcrumbs: Breadcrumb[] = [{ title: "Members" }];

export default function MemberIndex() {
    const {
        members, open, editing, processing, loading,
        search, setSearch, page, setPage, lastPage,
        filters, handleFilterChange,
        handleSave, handleDelete, setOpen, setEditing,
    } = useMember();

    const [searchInput, setSearchInput] = useState(search);
    const [statuses, setStatuses] = useState<Status[]>([]);
    const [viewing, setViewing] = useState<Member | null>(null);
    const [viewOpen, setViewOpen] = useState(false);
    const [groupBy, setGroupBy] = useState<GroupByKey>("none");

    // Fetch statuses once
    useEffect(() => {
        axios.get("/api/status")
            .then(res => setStatuses(res.data))
            .catch(() => toast.error("Failed to fetch statuses"));
    }, []);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput);
            setPage(1);
        }, 400);
        return () => clearTimeout(timer);
    }, [searchInput]);

    return (
        <Authenticated breadcrumbs={breadcrumbs}>
            <Head title="Members" />

            <div className="mx-auto max-w-7xl space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                            Members
                        </h1>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Manage all church members and their information.
                        </p>
                    </div>

                    <button
                        onClick={() => { setEditing(null); setOpen(true); }}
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
                        Add Member
                    </button>
                </div>

                {/* Search */}
                <div className="relative max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500 pointer-events-none" />
                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search by name…"
                        className="w-full pl-9 pr-9 py-2.5 text-sm rounded-xl
                                   border border-sky-100 dark:border-slate-700/50
                                   bg-white/60 dark:bg-slate-800/40 backdrop-blur-sm
                                   text-gray-900 dark:text-white
                                   placeholder:text-gray-400 dark:placeholder:text-gray-500
                                   focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
                                   transition duration-150"
                    />
                    {searchInput && (
                        <button
                            onClick={() => setSearchInput("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>

                {/* Table */}
                <MemberTable
                    members={members}
                    loading={loading}
                    page={page}
                    lastPage={lastPage}
                    statuses={statuses}
                    filters={filters}
                    groupBy={groupBy}
                    onFilterChange={handleFilterChange}
                    onGroupByChange={setGroupBy}
                    onChangePage={setPage}
                    onView={(m) => { setViewing(m); setViewOpen(true); }}
                    onEdit={(m) => { setEditing(m); setOpen(true); }}
                    onDelete={handleDelete}
                />
            </div>

            <MemberView
                member={viewing || undefined}
                open={viewOpen}
                onOpenChange={setViewOpen}
            />

            <MemberForm
                open={open}
                onOpenChange={setOpen}
                member={editing || undefined}
                processing={processing}
                statuses={statuses}
                onSubmit={handleSave}
            />
        </Authenticated>
    );
}
