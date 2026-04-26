import { Status } from "@/types";
import axios from "axios";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";

export default function useStatus() {
    const [status, setStatus] = useState<Status[]>([]);
    const [editing, setEditing] = useState<Status | null>(null);
    const [open, setOpen] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(true);
    const [processing, setProcessing] = useState<boolean>(false);

    const fetchStatus = async () => {
        try {
            const response = await axios.get('/api/status');
            setStatus(response.data);
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to fetch status');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStatus();
    }, []);

    const handleSave = async (data: Status) => {
        setProcessing(true);
        try {
            if (editing) {
                await axios.put(`/api/status/${editing.id}`, data);
            } else {
                await axios.post('/api/status', data);
            }
            toast.success(`Status ${editing ? 'updated' : 'created'} successfully`);
            fetchStatus();
            setOpen(false);
            setEditing(null);
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to save status');
        } finally {
            setProcessing(false);
        }
    };

    const handleDelete = async (id: number) => {
        const result = Swal.fire({
            title: 'Are you sure?',
            text: 'This action cannot be undone.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, delete it!',
        });

        if ((await result).isConfirmed) {
            setProcessing(true);
            try {
                await axios.delete(`/api/status/${id}`);
                toast.success('Status deleted successfully');
                fetchStatus();
            } catch (err: any) {
                toast.error(err.response?.data?.message || 'Failed to delete status');
            } finally {
                setProcessing(false);
            }
        }
    };

    return {
        status,
        editing,
        loading,
        processing,
        setEditing,
        handleSave,
        handleDelete,
        setOpen,
        open,
    };
}
