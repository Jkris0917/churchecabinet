import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { Transition } from '@headlessui/react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useRef, useState } from 'react';

const SaveIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
);

const UploadIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

function FormField({
    label, id, error, required = false, children,
}: {
    label: string; id: string; error?: string; required?: boolean; children: React.ReactNode;
}) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id}
                className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                {label}
                {required && <span className="text-rose-400 ml-0.5">*</span>}
            </label>
            {children}
            {error && <p className="text-xs text-rose-500 dark:text-rose-400">{error}</p>}
        </div>
    );
}

function StyledInput({
    id, type = 'text', value, onChange, autoComplete, isFocused, placeholder, required,
}: {
    id: string; type?: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    autoComplete?: string; isFocused?: boolean; placeholder?: string; required?: boolean;
}) {
    return (
        <input
            id={id}
            type={type}
            value={value}
            onChange={onChange}
            autoComplete={autoComplete}
            autoFocus={isFocused}
            placeholder={placeholder}
            required={required}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm
                bg-sky-50/60 dark:bg-slate-800/60
                border border-sky-200/80 dark:border-slate-700/60
                text-slate-700 dark:text-slate-200
                placeholder:text-slate-400 dark:placeholder:text-slate-500
                focus:outline-none focus:ring-2 focus:ring-sky-400/50 dark:focus:ring-sky-500/50
                focus:border-sky-400 dark:focus:border-sky-500
                transition-all duration-200"
        />
    );
}

export default function UpdateProfileInformation({
    mustVerifyEmail,
    status,
}: {
    mustVerifyEmail: boolean;
    status?: string;
}) {
    const user = (usePage().props as any).auth.user;
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

    const { data, setData, post, errors, processing, recentlySuccessful } = useForm({
        avatar: null as File | null,
        first_name: user.first_name ?? '',
        middle_name: user.middle_name ?? '',
        last_name: user.last_name ?? '',
        suffix: user.suffix ?? '',
        extension: user.extension ?? '',
        username: user.username ?? '',
        email: user.email ?? '',
        _method: 'PATCH',
    });

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('avatar', file);
            const reader = new FileReader();
            reader.onload = (ev) => setAvatarPreview(ev.target?.result as string);
            reader.readAsDataURL(file);
        }
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('profile.update'), { forceFormData: true });
    };

    const initials = [user.first_name?.[0], user.last_name?.[0]].filter(Boolean).join('').toUpperCase();
    const avatarSrc = avatarPreview ?? (user.avatar ? `/storage/${user.avatar}` : null);

    return (
        <div className="p-6 sm:p-8">
            {/* Header */}
            <div className="mb-6 pb-5 border-b border-sky-100/80 dark:border-slate-700/40">
                <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                    Profile Information
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Update your personal details and contact information.
                </p>
            </div>

            <form onSubmit={submit} className="space-y-6">

                {/* ── Avatar Upload ──────────────────────────────────────────── */}
                <div className="flex items-center gap-5">
                    <div
                        className="relative cursor-pointer group"
                        onClick={() => fileInputRef.current?.click()}>
                        {avatarSrc ? (
                            <img src={avatarSrc} alt="Avatar"
                                className="w-20 h-20 rounded-2xl object-cover ring-4 ring-sky-200/60 dark:ring-sky-800/40" />
                        ) : (
                            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-sky-400 to-cyan-500 flex items-center justify-center text-white text-xl font-bold ring-4 ring-sky-200/60 dark:ring-sky-800/40">
                                {initials || '?'}
                            </div>
                        )}
                        <div className="absolute inset-0 rounded-2xl bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <UploadIcon />
                        </div>
                    </div>
                    <input ref={fileInputRef} type="file" accept="image/*"
                        className="hidden" onChange={handleAvatarChange} />
                    <div>
                        <button type="button" onClick={() => fileInputRef.current?.click()}
                            className="text-sm font-medium text-sky-600 dark:text-sky-400 hover:underline">
                            Change photo
                        </button>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                            JPG, PNG or GIF · Max 2MB
                        </p>
                        {errors.avatar && (
                            <p className="text-xs text-rose-500 mt-1">{errors.avatar}</p>
                        )}
                    </div>
                </div>

                {/* ── Name Fields ────────────────────────────────────────────── */}
                <div>
                    <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
                        Full Name
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField label="First Name" id="first_name" error={errors.first_name} required>
                            <StyledInput
                                id="first_name"
                                value={data.first_name}
                                onChange={e => setData('first_name', e.target.value)}
                                placeholder="Juan"
                                isFocused
                                required
                            />
                        </FormField>

                        <FormField label="Middle Name" id="middle_name" error={errors.middle_name}>
                            <StyledInput
                                id="middle_name"
                                value={data.middle_name}
                                onChange={e => setData('middle_name', e.target.value)}
                                placeholder="Dela"
                            />
                        </FormField>

                        <FormField label="Last Name" id="last_name" error={errors.last_name} required>
                            <StyledInput
                                id="last_name"
                                value={data.last_name}
                                onChange={e => setData('last_name', e.target.value)}
                                placeholder="Cruz"
                                required
                            />
                        </FormField>

                        <div className="grid grid-cols-2 gap-3">
                            <FormField label="Suffix" id="suffix" error={errors.suffix}>
                                <StyledInput
                                    id="suffix"
                                    value={data.suffix}
                                    onChange={e => setData('suffix', e.target.value)}
                                    placeholder="Jr."
                                />
                            </FormField>
                            <FormField label="Extension" id="extension" error={errors.extension}>
                                <StyledInput
                                    id="extension"
                                    value={data.extension}
                                    onChange={e => setData('extension', e.target.value)}
                                    placeholder="III"
                                />
                            </FormField>
                        </div>
                    </div>
                </div>

                {/* ── Account Fields ─────────────────────────────────────────── */}
                <div>
                    <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
                        Account Details
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField label="Username" id="username" error={errors.username} required>
                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-sm select-none">@</span>
                                <input
                                    id="username"
                                    type="text"
                                    value={data.username}
                                    onChange={e => setData('username', e.target.value)}
                                    autoComplete="username"
                                    placeholder="juandelacruz"
                                    required
                                    className="w-full pl-7 pr-3.5 py-2.5 rounded-xl text-sm
                                        bg-sky-50/60 dark:bg-slate-800/60
                                        border border-sky-200/80 dark:border-slate-700/60
                                        text-slate-700 dark:text-slate-200
                                        placeholder:text-slate-400 dark:placeholder:text-slate-500
                                        focus:outline-none focus:ring-2 focus:ring-sky-400/50 dark:focus:ring-sky-500/50
                                        focus:border-sky-400 dark:focus:border-sky-500
                                        transition-all duration-200"
                                />
                            </div>
                        </FormField>

                        <FormField label="Email Address" id="email" error={errors.email} required>
                            <StyledInput
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={e => setData('email', e.target.value)}
                                autoComplete="email"
                                placeholder="juan@example.com"
                                required
                            />
                        </FormField>
                    </div>
                </div>

                {/* ── Email verification notice ──────────────────────────────── */}
                {mustVerifyEmail && user.email_verified_at === null && (
                    <div className="flex items-start gap-3 p-4 rounded-xl
                        bg-amber-50/70 dark:bg-amber-900/20
                        border border-amber-200/60 dark:border-amber-700/40">
                        <svg className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <div>
                            <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                                Your email address is unverified.
                            </p>
                            <Link href={route('verification.send')} method="post" as="button"
                                className="text-sm text-amber-600 dark:text-amber-400 underline mt-0.5 hover:text-amber-800 dark:hover:text-amber-200 transition-colors">
                                Click here to re-send the verification email.
                            </Link>
                            {status === 'verification-link-sent' && (
                                <p className="mt-1 text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                                    Verification link sent to your email!
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {/* ── Actions ────────────────────────────────────────────────── */}
                <div className="flex items-center justify-end gap-3 pt-2 border-t border-sky-100/60 dark:border-slate-700/30">
                    <Transition
                        show={recentlySuccessful}
                        enter="transition ease-out duration-300"
                        enterFrom="opacity-0 translate-y-1"
                        enterTo="opacity-100 translate-y-0"
                        leave="transition ease-in duration-200"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0">
                        <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1.5">
                            <SaveIcon /> Changes saved!
                        </p>
                    </Transition>

                    <button type="submit" disabled={processing}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold
                            bg-sky-500 hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-700
                            disabled:opacity-60 disabled:cursor-not-allowed
                            text-white shadow-sm shadow-sky-200/50 dark:shadow-sky-900/30
                            transition-all duration-200 hover:shadow-md hover:shadow-sky-200/60 dark:hover:shadow-sky-900/40
                            focus:outline-none focus:ring-2 focus:ring-sky-400/50 dark:focus:ring-sky-500/50 focus:ring-offset-2">
                        {processing ? (
                            <>
                                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Saving…
                            </>
                        ) : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
}