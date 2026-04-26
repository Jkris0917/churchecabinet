import { Member } from "@/types";
import axios from "axios";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";

export type MemberFilters = {
    gender: string;
    age_min: string;
    age_max: string;
    status_id: string;
    joined_from: string;
    joined_to: string;
};

export const EMPTY_FILTERS: MemberFilters = {
    gender: "", age_min: "", age_max: "",
    status_id: "", joined_from: "", joined_to: "",
};

export default function useMember() {
    const [members, setMembers] = useState<Member[]>([]);
    const [editing, setEditing] = useState<Member | null>(null);
    const [open, setOpen] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [filters, setFilters] = useState<MemberFilters>(EMPTY_FILTERS);

    const fetchMembers = async () => {
        setLoading(true);
        try {
            const response = await axios.get("/api/member", {
                params: { search, page, ...filters },
            });
            setMembers(response.data.data);
            setLastPage(response.data.last_page);
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to fetch members");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMembers();
    }, [search, page, filters]);

    const handleFilterChange = (f: MemberFilters) => {
        setFilters(f);
        setPage(1);
    };

    const handleSave = async (data: Member) => {
        setProcessing(true);
        try {
            if (editing) {
                await axios.put(`/api/member/${editing.id}`, data);
            } else {
                await axios.post("/api/member", data);
            }
            toast.success(`Member ${editing ? "updated" : "created"} successfully`);
            fetchMembers();
            setOpen(false);
            setEditing(null);
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to save member");
        } finally {
            setProcessing(false);
        }
    };

    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
        });
        if (result.isConfirmed) {
            try {
                await axios.delete(`/api/member/${id}`);
                toast.success("Member deleted successfully");
                fetchMembers();
            } catch (err: any) {
                toast.error(err.response?.data?.message || "Failed to delete member");
            }
        }
    };

    return {
        members, editing, setEditing,
        open, setOpen,
        processing,
        loading,
        search, setSearch,
        page, setPage,
        lastPage,
        filters, handleFilterChange,
        handleSave, handleDelete,
    };
}
