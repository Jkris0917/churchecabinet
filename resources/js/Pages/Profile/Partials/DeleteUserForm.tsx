import { useForm } from '@inertiajs/react';
import { FormEventHandler, useRef, useState } from 'react';

export default function DeleteUserForm() {
    const [confirmingDeletion, setConfirmingDeletion] = useState(false);
    const [typedConfirm, setTypedConfirm] = useState('');
    const passwordInput = useRef<HTMLInputElement>(null);

    const { data, setData, delete: destroy, processing, reset, errors } = useForm({
        password: '',
    });

    const deleteUser: FormEventHandler = (e) => {
        e.preventDefault();
        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    const closeModal = () => {
        setConfirmingDeletion(false);
        setTypedConfirm('');
        reset();
    };

    const confirmWord = 'DELETE';
    const canDelete = typedConfirm === confirmWord;

    return (
        <div className="p-6 sm:p-8">
            {/* Header */}
            <div className="mb-6 pb-5 border-b border-rose-100/80 dark:border-rose-900/30">
                <h2 className="text-base font-semibold text-rose-600 dark:text-rose-400">
                    Delete Account
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Once your account is deleted, all data will be permanently removed. This action cannot be undone.
                </p>
            </div>

            {/* Warning card */}
            <div className="mb-6 flex items-start gap-4 p-5 rounded-xl
                bg-rose-50/70 dark:bg-rose-900/20
                border border-rose-200/60 dark:border-rose-800/40">
                <div className="p-2 rounded-lg bg-rose-100 dark:bg-rose-900/40 shrink-0">
                    <svg className="w-5 h-5 text-rose-600 dark:text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                </div>
                <div>
                    <p className="text-sm font-semibold text-rose-800 dark:text-rose-300">What will be deleted:</p>
                    <ul className="mt-2 space-y-1">
                        {['Your account and login credentials', 'All personal profile data', 'Access to this system'].map(item => (
                            <li key={item} className="flex items-center gap-2 text-xs text-rose-700 dark:text-rose-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                                {item}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {!confirmingDeletion ? (
                <button
                    onClick={() => setConfirmingDeletion(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold
                        bg-rose-500 hover:bg-rose-600 dark:bg-rose-600 dark:hover:bg-rose-700
                        text-white shadow-sm shadow-rose-200/50 dark:shadow-rose-900/40
                        transition-all duration-200 hover:shadow-md
                        focus:outline-none focus:ring-2 focus:ring-rose-400/50 focus:ring-offset-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete My Account
                </button>
            ) : (
                <div className="space-y-5 max-w-lg">
                    <div className="h-px bg-rose-100/60 dark:bg-rose-900/20" />

                    <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Type <code className="px-1.5 py-0.5 rounded text-xs font-bold bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400">{confirmWord}</code> to confirm
                        </label>
                        <input
                            type="text"
                            value={typedConfirm}
                            onChange={e => setTypedConfirm(e.target.value.toUpperCase())}
                            placeholder={confirmWord}
                            className={`w-full px-3.5 py-2.5 rounded-xl text-sm
                                bg-sky-50/60 dark:bg-slate-800/60
                                border transition-all duration-200
                                text-slate-700 dark:text-slate-200
                                placeholder:text-slate-400 dark:placeholder:text-slate-500
                                focus:outline-none focus:ring-2
                                ${canDelete
                                    ? 'border-rose-400 dark:border-rose-600 focus:ring-rose-400/50 focus:border-rose-400'
                                    : 'border-sky-200/80 dark:border-slate-700/60 focus:ring-sky-400/50 focus:border-sky-400'
                                }`}
                        />
                    </div>

                    <form onSubmit={deleteUser} className="space-y-4">
                        <div className="space-y-1.5">
                            <label htmlFor="delete_password"
                                className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Enter your password
                            </label>
                            <input
                                id="delete_password"
                                type="password"
                                ref={passwordInput}
                                value={data.password}
                                onChange={e => setData('password', e.target.value)}
                                autoComplete="current-password"
                                placeholder="••••••••"
                                className="w-full px-3.5 py-2.5 rounded-xl text-sm
                                    bg-sky-50/60 dark:bg-slate-800/60
                                    border border-sky-200/80 dark:border-slate-700/60
                                    text-slate-700 dark:text-slate-200
                                    placeholder:text-slate-400 dark:placeholder:text-slate-500
                                    focus:outline-none focus:ring-2 focus:ring-sky-400/50
                                    focus:border-sky-400 transition-all duration-200"
                            />
                            {errors.password && (
                                <p className="text-xs text-rose-500 dark:text-rose-400">{errors.password}</p>
                            )}
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-2 border-t border-rose-100/60 dark:border-rose-900/20">
                            <button type="button" onClick={closeModal}
                                className="px-5 py-2.5 rounded-xl text-sm font-medium
                                    text-slate-600 dark:text-slate-300
                                    bg-slate-100 dark:bg-slate-800/60
                                    hover:bg-slate-200 dark:hover:bg-slate-700/60
                                    border border-slate-200/60 dark:border-slate-700/40
                                    transition-all duration-200
                                    focus:outline-none focus:ring-2 focus:ring-slate-300/50">
                                Cancel
                            </button>

                            <button type="submit"
                                disabled={processing || !canDelete || !data.password}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold
                                    bg-rose-500 hover:bg-rose-600 dark:bg-rose-600 dark:hover:bg-rose-700
                                    disabled:opacity-40 disabled:cursor-not-allowed
                                    text-white shadow-sm shadow-rose-200/50 dark:shadow-rose-900/40
                                    transition-all duration-200
                                    focus:outline-none focus:ring-2 focus:ring-rose-400/50 focus:ring-offset-2">
                                {processing ? (
                                    <>
                                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                        </svg>
                                        Deleting…
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                        Delete Account
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}