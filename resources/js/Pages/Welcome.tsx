import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { PageProps } from '@/types';

export default function Welcome({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const { auth } = usePage<PageProps>().props;
    const isLoggedIn = !!auth?.user;

    const { data, setData, post, processing, errors, reset } = useForm({
        login: '',
        password: '',
        remember: false as boolean,
    });

    const [showPassword, setShowPassword] = useState(false);

    // Show logout toast when redirected back after logging out
    useEffect(() => {
        if (status === 'logged_out') {
            toast.success('You have been logged out.');
        }
    }, [status]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            preserveScroll: true,
            onFinish: () => reset('password'),
            onError: (errors) => {
                const firstError = Object.values(errors)[0];
                toast.error((firstError as string) ?? 'Login failed. Please try again.');
            },
            onSuccess: () => {
                toast.success('Logged in successfully.');
            },
        });
    };

    return (
        <GuestLayout>
            <Head title="Log in" />

            <style>{`
                @keyframes up {
                    from { opacity: 0; transform: translateY(10px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                .a1 { animation: up .35s cubic-bezier(.22,1,.36,1) both; }
                .a2 { animation: up .35s cubic-bezier(.22,1,.36,1) .06s both; }
                .a3 { animation: up .35s cubic-bezier(.22,1,.36,1) .12s both; }
                .a4 { animation: up .35s cubic-bezier(.22,1,.36,1) .18s both; }
                .a5 { animation: up .35s cubic-bezier(.22,1,.36,1) .24s both; }

                .field {
                    width: 100%;
                    padding: 0 12px 0 38px;
                    height: 42px;
                    border-radius: 10px;
                    border: 1px solid rgba(255,255,255,0.15);
                    background: rgba(255,255,255,0.08);
                    color: #fff;
                    font-size: 14px;
                    font-weight: 500;
                    outline: none;
                    transition: border-color .15s, background .15s, box-shadow .15s;
                    caret-color: #38bdf8;
                }
                .field::placeholder { color: rgba(255,255,255,0.35); font-weight: 400; }
                .field:hover  { background: rgba(255,255,255,0.11); border-color: rgba(255,255,255,0.22); }
                .field:focus  {
                    border-color: rgba(56,189,248,0.65);
                    background: rgba(255,255,255,0.10);
                    box-shadow: 0 0 0 3px rgba(56,189,248,0.12);
                }
                .field-icon {
                    position: absolute;
                    left: 12px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: rgba(255,255,255,0.35);
                    pointer-events: none;
                    transition: color .15s;
                }
                .field-wrap:focus-within .field-icon { color: rgba(56,189,248,0.75); }
                .field-pr { padding-right: 42px; }

                @keyframes btnPulse {
                    0%, 100% { box-shadow: 0 4px 14px rgba(14,165,233,0.35); }
                    50%      { box-shadow: 0 4px 28px rgba(14,165,233,0.65); }
                }
                @keyframes btnShine {
                    0%   { left: -80%; opacity: 0; }
                    15%  { opacity: 1; }
                    100% { left: 130%; opacity: 0; }
                }
                @keyframes arrowBounce {
                    0%, 100% { transform: translateX(0); }
                    50%      { transform: translateX(4px); }
                }
                @keyframes progressFill {
                    0%   { width: 0%; }
                    60%  { width: 75%; }
                    100% { width: 92%; }
                }
                @keyframes textBlink {
                    0%, 100% { opacity: 1; }
                    50%      { opacity: 0.55; }
                }
                .verifying-bar {
                    height: 2px;
                    border-radius: 2px;
                    background: rgba(255,255,255,0.9);
                    animation: progressFill 2.5s cubic-bezier(.4,0,.2,1) forwards;
                }
                .verifying-text {
                    animation: textBlink 1.4s ease-in-out infinite;
                }
                .btn-primary {
                    width: 100%;
                    height: 42px;
                    border-radius: 10px;
                    border: none;
                    background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%);
                    color: #fff;
                    font-size: 13px;
                    font-weight: 600;
                    letter-spacing: .02em;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 7px;
                    position: relative;
                    overflow: hidden;
                    box-shadow: 0 4px 14px rgba(14,165,233,0.35);
                    animation: btnPulse 2.8s ease-in-out infinite;
                    transition: transform .18s cubic-bezier(.22,1,.36,1), box-shadow .18s;
                }
                .btn-primary::before {
                    content: '';
                    position: absolute;
                    top: -10%; left: -80%;
                    width: 45%; height: 120%;
                    background: linear-gradient(115deg, transparent 0%, rgba(255,255,255,0.22) 50%, transparent 100%);
                    transform: skewX(-18deg);
                    opacity: 0;
                }
                .btn-primary:hover:not(:disabled)::before { animation: btnShine 0.52s ease forwards; }
                .btn-primary:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 24px rgba(14,165,233,0.55);
                    animation: none;
                }
                .btn-primary:active:not(:disabled) { transform: translateY(0) scale(0.97); box-shadow: 0 3px 10px rgba(14,165,233,0.3); }
                .btn-primary:disabled { opacity: .65; cursor: not-allowed; animation: none; }
                .btn-primary:hover:not(:disabled) .btn-arrow { animation: arrowBounce 0.5s ease infinite; }

                .err { display: flex; align-items: center; gap: 5px; font-size: 11px; color: #f87171; margin-top: 5px; }

                .check-box {
                    width: 17px; height: 17px; border-radius: 5px; flex-shrink: 0;
                    border: 1px solid rgba(255,255,255,0.25);
                    background: rgba(255,255,255,0.06);
                    display: flex; align-items: center; justify-content: center;
                    transition: all .15s;
                }
                .check-box.checked { background: #0ea5e9; border-color: #0ea5e9; }

                .field-label {
                    display: block;
                    font-size: 11px;
                    font-weight: 600;
                    color: rgba(255,255,255,0.70);
                    text-transform: uppercase;
                    letter-spacing: .12em;
                    margin-bottom: 6px;
                }
            `}</style>

            {/* ── Already logged in ─────────────────────────────────────────── */}
            {isLoggedIn ? (
                <div className="flex flex-col items-center gap-4 py-1 text-center a1">
                    <div className="relative mt-1">
                        {auth.user.avatar ? (
                            <img
                                src={`storage/${auth.user.avatar}`}
                                alt={auth.user.full_name || auth.user.name}
                                className="w-16 h-16 rounded-full object-cover ring-2 ring-sky-400/30 shadow-lg shadow-black/40"
                            />
                        ) : (
                            <div className="w-16 h-16 rounded-full flex items-center justify-center
                                ring-2 ring-sky-400/30 shadow-lg shadow-sky-900/40"
                                style={{ background: 'linear-gradient(135deg,#0ea5e9,#06b6d4)' }}>
                                <span className="text-2xl font-bold text-white" style={{ fontFamily: "'Georgia',serif" }}>
                                    {(auth.user.full_name || auth.user.name || 'U').charAt(0).toUpperCase()}
                                </span>
                            </div>
                        )}
                        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-black/30 shadow-sm" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-white/50 text-[10px] uppercase tracking-[.18em] font-medium">Signed in as</p>
                        <p className="text-white font-semibold text-base leading-tight" style={{ fontFamily: "'Georgia',serif" }}>
                            {auth.user.full_name || auth.user.name}
                        </p>
                        {auth.user.email && <p className="text-white/40 text-xs">{auth.user.email}</p>}
                        {auth.user.role && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full
                                text-[10px] font-semibold tracking-wide bg-sky-500/15 border border-sky-500/20 text-sky-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                                {auth.user.role}
                            </span>
                        )}
                    </div>
                    <div className="w-full h-px bg-white/[0.07] my-1" />
                    <Link href={route('admin.dashboard')} className="btn-primary w-full inline-flex" style={{ textDecoration: 'none' }}>
                        <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        Go to Dashboard
                    </Link>
                </div>

            ) : (
                <>
                    <div className="mb-6 text-center a1">
                        <h1 className="text-xl font-bold text-white tracking-tight"
                            style={{ fontFamily: "'Georgia','Times New Roman',serif" }}>
                            Welcome Back
                        </h1>
                        <p className="mt-1.5 text-xs text-white/50">
                            Sign in to your account to continue
                        </p>
                    </div>

                    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                        <div className="a2">
                            <label htmlFor="login" className="field-label">Email or Username</label>
                            <div className="field-wrap" style={{ position: 'relative' }}>
                                <span className="field-icon">
                                    <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                </span>
                                <input
                                    id="login" type="text" name="login"
                                    value={data.login} autoComplete="username" autoFocus
                                    onChange={e => setData('login', e.target.value)}
                                    placeholder="Enter email or username"
                                    className="field"
                                />
                            </div>
                            {errors.login && (
                                <p className="err">
                                    <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    {errors.login}
                                </p>
                            )}
                        </div>

                        <div className="a3">
                            <div className="field-wrap" style={{ position: 'relative' }}>
                                <span className="field-icon">
                                    <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                </span>
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password" value={data.password}
                                    autoComplete="current-password"
                                    onChange={e => setData('password', e.target.value)}
                                    placeholder="Enter your password"
                                    className="field field-pr"
                                />
                                <button type="button" tabIndex={-1}
                                    onClick={() => setShowPassword(v => !v)}
                                    style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,.35)', background: 'none', border: 'none', cursor: 'pointer', padding: '4px', borderRadius: '6px', display: 'flex', transition: 'color .15s' }}
                                    onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,.7)')}
                                    onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,.35)')}>
                                    {showPassword ? (
                                        <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                                d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                        </svg>
                                    ) : (
                                        <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                            {errors.password && (
                                <p className="err">
                                    <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        <label className="a4" style={{ display: 'flex', alignItems: 'center', gap: '9px', cursor: 'pointer', userSelect: 'none' }}>
                            <input type="checkbox" name="remember" checked={data.remember}
                                onChange={e => setData('remember', e.target.checked as false)}
                                style={{ display: 'none' }} />
                            <div className={`check-box ${data.remember ? 'checked' : ''}`}>
                                {data.remember && (
                                    <svg width="10" height="10" fill="none" stroke="white" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                )}
                            </div>
                            <span style={{ fontSize: '13px', color: 'rgba(255,255,255,.55)', fontWeight: 500 }}>Keep me signed in</span>
                        </label>

                        <div className="a5" style={{ marginTop: '2px' }}>
                            <button type="submit" disabled={processing} className="btn-primary">
                                {processing ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', width: '100%', padding: '0 16px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                            <span className="verifying-text" style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '.05em' }}>
                                                Verifying credentials
                                            </span>
                                            <span style={{ fontSize: '11px', opacity: 0.7 }}>···</span>
                                        </div>
                                        <div style={{ width: '100%', height: '2px', borderRadius: '2px', background: 'rgba(255,255,255,0.2)', overflow: 'hidden' }}>
                                            <div className="verifying-bar" />
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        Sign In
                                        <svg className="btn-arrow" width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                        </svg>
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </>
            )}
        </GuestLayout>
    );
}
