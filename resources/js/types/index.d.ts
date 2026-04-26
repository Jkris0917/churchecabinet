export interface User {
    id: number;
    name?: string;
    first_name: string;
    last_name: string;
    full_name: string;
    email: string;
    avatar?: string | null;
    email_verified_at?: string;
    role?: string;
}

export interface Breadcrumb {
    title: string;
    href?: string;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
    breadcrumbs?: Breadcrumb[];
};

export interface Status {
    id: number;
    name: string;
}

export interface Category {
    id: number;
    name: string;
}

export interface Member {
    id: number;
    fname: string;
    mname?: string;
    lname: string;
    suffix?: string;
    bday: string;
    age: number;
    gender: string;
    location: string;
    mother: string;
    father: string;
    status_id: number;
    joined: string;
    status?: Status;
}

export interface File {
    id: number;
    name: string;
    file_name: string | null;
    file_path: string | null;
    mime_type: string | null;
    size: number;
    type: 'file' | 'folder';
    parent_id: number | null;
    created_at: string;
    updated_at: string;
}

export interface Schedule {
    id: number;
    category_id: number;
    name: string;
    start: string;
    end: string;
    description: string;
    category?: Category;
}
