import { Category } from "@/types";
import axios from "axios";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";

export default function useCategory() {
    const [category, setCategory] = useState<Category[]>([]);
    const [editing, setEditing] = useState<Category | null>(null);
    const [open, setOpen] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(true);
    const [processing, setProcessing] = useState<boolean>(false);
    const [page, setPage] = useState<number>(1);
    const [lastPage, setLastPage] = useState<number>(1);

    const fetchCategory = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`/api/category?page=${page}`);
            setCategory(response.data.data);
            setLastPage(response.data.last_page);
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to fetch category');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchCategory();
    }, []);

    const handleSave = async (data: Category) => {
        setProcessing(true);
        try {
            if (editing) {
                await axios.put(`/api/category/${editing.id}`, data);
            } else {
                await axios.post('/api/category', data);
            }
            toast.success(`Category ${editing ? 'updated' : 'created'} successfully`);
            fetchCategory();
            setOpen(false);
            setEditing(null);
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to save category');
        } finally {
            setProcessing(false);
        }
    }

    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!"
        });
        if (result.isConfirmed) {
            try {
                await axios.delete(`/api/category/${id}`);
                toast.success("Category deleted successfully");
                fetchCategory();
            } catch (err: any) {
                toast.error(err.response?.data?.message || 'Failed to delete category');
            }
        }
    }

    return {
        category,
        editing,
        open,
        loading,
        processing,
        page,
        lastPage,
        setEditing,
        setOpen,
        setPage,
        handleSave,
        handleDelete
    }

}
