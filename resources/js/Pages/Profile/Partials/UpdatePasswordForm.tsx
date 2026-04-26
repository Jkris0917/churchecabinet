import { Transition } from '@headlessui/react';
import { useForm } from '@inertiajs/react';
import { FormEventHandler, useRef, useState } from 'react';

function PasswordInput({
    id, value, onChange, autoComplete, innerRef, placeholder,
}: {
    id: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    autoComplete?: string;
    innerRef?: React.RefObject<HTMLInputElement>;
    placeholder?: string;
}) {
    const [show, setShow] = useState(false);
    return (
        <div className="relative">
            <input
                id={id}
                ref={innerRef}
                type={show ? 'text' : 'password'}
                value={value}
                onChange={onChange}
                autoComplete={autoComplete}
                placeholder={placeholder ?? '••••••••'}
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl text-sm
                    bg-sky-50/60 dark:bg-slate-800/60
                    border border-sky-200/80 dark:border-slate-700/60
                    text-slate-700 dark:text-slate-200
                    placeholder:text-slate-400 dark:placeholder:text-slate-500
                    focus:outline-none focus:ring-2 focus:ring-sky-400/50 dark:focus:ring-sky-500/50
                    focus:border-sky-400 dark:focus:border-sky-500
                    transition-all duration-200"
            />
            <button type="button" tabIndex={-1}
                onClick={() => setShow(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">
                {show ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                )}
            </button>
        </div>
    );
}

function StrengthBar({ password }: { password: string }) {
    const checks = [
        password.length >= 8,
        /[A-Z]/.test(password),
        /[0-9]/.test(password),
        /[^A-Za-z0-9]/.test(password),
    ];
    const score = checks.filter(Boolean).length;
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    const colors = ['', 'bg-rose-400', 'bg-amber-400', 'bg-sky-400', 'bg-emerald-400'];
    const textColors = ['', 'text-rose-500', 'text-amber-500', 'text-sky-500', 'text-emerald-500'];

    if (!password) return null;

    return (
        <div className="mt-2 space-y-1.5">
            <div className="flex gap-1">
                {[1, 2, 3, 4].map(i => (
                    <div key={i}
                        className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= score ? colors[score] : 'bg-slate-200 dark:bg-slate-700'
                            }`} />
                ))}
            </div>
            {score > 0 && (
                <p className={`text-[11px] font-medium ${textColors[score]}`}>
                    {labels[score]} password
                </p>
            )}
        </div>
    );
}

export default function UpdatePasswordForm() {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    const { data, setData, errors, put, reset, processing, recentlySuccessful } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (errors) => {
                if (errors.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }
                if (errors.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    const passwordsMatch = data.password && data.password_confirmation && data.password === data.password_confirmation;

    return (
        <div className="p-6 sm:p-8">
            {/* Header */}
            <div className="mb-6 pb-5 border-b border-sky-100/80 dark:border-slate-700/40">
                <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                    Update Password
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Use a long, random password to keep your account secure.
                </p>
            </div>

            <form onSubmit={updatePassword} className="space-y-5 max-w-lg">

                {/* Current Password */}
                <div className="space-y-1.5">
                    <label htmlFor="current_password"
                        className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                        Current Password <span className="text-rose-400">*</span>
                    </label>
                    <PasswordInput
                        id="current_password"
                        value={data.current_password}
                        onChange={e => setData('current_password', e.target.value)}
                        autoComplete="current-password"
                        innerRef={currentPasswordInput}
                    />
                    {errors.current_password && (
                        <p className="text-xs text-rose-500 dark:text-rose-400">{errors.current_password}</p>
                    )}
                </div>

                <div className="h-px bg-sky-100/60 dark:bg-slate-700/30" />

                {/* New Password */}
                <div className="space-y-1.5">
                    <label htmlFor="password"
                        className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                        New Password <span className="text-rose-400">*</span>
                    </label>
                    <PasswordInput
                        id="password"
                        value={data.password}
                        onChange={e => setData('password', e.target.value)}
                        autoComplete="new-password"
                        innerRef={passwordInput}
                    />
                    <StrengthBar password={data.password} />
                    {errors.password && (
                        <p className="text-xs text-rose-500 dark:text-rose-400">{errors.password}</p>
                    )}
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                    <label htmlFor="password_confirmation"
                        className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                        Confirm Password <span className="text-rose-400">*</span>
                    </label>
                    <PasswordInput
                        id="password_confirmation"
                        value={data.password_confirmation}
                        onChange={e => setData('password_confirmation', e.target.value)}
                        autoComplete="new-password"
                    />
                    {data.password_confirmation && (
                        <p className={`text-xs font-medium flex items-center gap-1 ${passwordsMatch ? 'text-emerald-500' : 'text-rose-500 dark:text-rose-400'
                            }`}>
                            {passwordsMatch ? (
                                <>
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                    </svg>
                                    Passwords match
                                </>
                            ) : (
                                <>
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                    Passwords do not match
                                </>
                            )}
                        </p>
                    )}
                    {errors.password_confirmation && (
                        <p className="text-xs text-rose-500 dark:text-rose-400">{errors.password_confirmation}</p>
                    )}
                </div>

                {/* Tips */}
                <div className="p-4 rounded-xl bg-sky-50/60 dark:bg-slate-800/40 border border-sky-100/60 dark:border-slate-700/30">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Password tips</p>
                    <ul className="space-y-1">
                        {[
                            ['At least 8 characters', data.password.length >= 8],
                            ['Uppercase letter', /[A-Z]/.test(data.password)],
                            ['Number', /[0-9]/.test(data.password)],
                            ['Special character', /[^A-Za-z0-9]/.test(data.password)],
                        ].map(([tip, met]) => (
                            <li key={tip as string} className={`flex items-center gap-2 text-xs transition-colors ${data.password ? (met ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500') : 'text-slate-400 dark:text-slate-500'
                                }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${data.password ? (met ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600') : 'bg-slate-300 dark:bg-slate-600'
                                    }`} />
                                {tip as string}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-2 border-t border-sky-100/60 dark:border-slate-700/30">
                    <Transition
                        show={recentlySuccessful}
                        enter="transition ease-out duration-300"
                        enterFrom="opacity-0 translate-y-1"
                        enterTo="opacity-100 translate-y-0"
                        leave="transition ease-in duration-200"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0">
                        <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                            Password updated!
                        </p>
                    </Transition>

                    <button type="submit" disabled={processing}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold
                            bg-sky-500 hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-700
                            disabled:opacity-60 disabled:cursor-not-allowed
                            text-white shadow-sm shadow-sky-200/50 dark:shadow-sky-900/30
                            transition-all duration-200 hover:shadow-md
                            focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:ring-offset-2">
                        {processing ? (
                            <>
                                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Updating…
                            </>
                        ) : 'Update Password'}
                    </button>
                </div>
            </form>
        </div>
    );
}