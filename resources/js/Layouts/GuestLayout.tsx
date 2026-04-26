import { Head } from '@inertiajs/react';
import { PropsWithChildren, useEffect, useRef, useState } from 'react';

const scrambleState = { done: false };

export default function Guest({ children }: PropsWithChildren) {
    const subtitleRef = useRef<HTMLSpanElement>(null);
    const progressRef = useRef<HTMLDivElement>(null);

    const [cardReady, setCardReady] = useState(false);
    const [showLoader, setShowLoader] = useState(true);
    const [statusText, setStatusText] = useState('Initializing system');

    useEffect(() => {
        if (scrambleState.done) {
            setCardReady(true);
            setShowLoader(false);
            return;
        }
        scrambleState.done = true;

        const target = 'CHURCH E\u00B7CABINET';
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*';
        const stepsPerChar = 7;
        const tickMs = 38;

        let iteration = 0;
        const totalIter = target.length * stepsPerChar;

        // Status messages that cycle as progress goes
        const statusStages = [
            { at: 0, text: 'Initializing system' },
            { at: 0.3, text: 'Loading resources' },
            { at: 0.6, text: 'Preparing interface' },
            { at: 0.85, text: 'Almost ready' },
        ];

        function scrambled(iter: number) {
            return target
                .split('')
                .map((char, i) => {
                    if (char === '\u00B7' || char === ' ') return char;
                    if (i < Math.floor(iter / stepsPerChar)) return char;
                    return chars[Math.floor(Math.random() * chars.length)];
                })
                .join('');
        }

        function tick() {
            const pct = Math.min(iteration / totalIter, 1);
            const text = scrambled(iteration);

            if (subtitleRef.current) subtitleRef.current.textContent = text;
            if (progressRef.current) progressRef.current.style.width = `${pct * 100}%`;

            // Update status label based on progress
            const stage = [...statusStages].reverse().find(s => pct >= s.at);
            if (stage) setStatusText(stage.text);

            if (iteration > totalIter) {
                if (subtitleRef.current) subtitleRef.current.textContent = target;
                if (progressRef.current) progressRef.current.style.width = '100%';
                setStatusText('Done');

                setTimeout(() => {
                    setCardReady(true);
                    setTimeout(() => setShowLoader(false), 480);
                }, 260);
                return;
            }

            iteration++;
            setTimeout(tick, tickMs);
        }

        tick();
    }, []);

    return (
        <div className="relative min-h-screen flex flex-col overflow-hidden bg-[#0a1628]">

            <style>{`
                @keyframes churchRunningLight {
                    0%   { background-position: -200% center; }
                    100% { background-position:  200% center; }
                }
                .church-name {
                    background: linear-gradient(
                        90deg,
                        #64748b 0%, #64748b 25%,
                        #bae6fd 38%, #ffffff 50%,
                        #bae6fd 62%, #64748b 75%, #64748b 100%
                    );
                    background-size: 250% auto;
                    -webkit-background-clip: text; background-clip: text;
                    -webkit-text-fill-color: transparent; color: transparent;
                    animation: churchRunningLight 2s ease-in-out infinite alternate;
                }

                /* Loader fades out cleanly — no blink */
                @keyframes loaderOut {
                    0%   { opacity: 1; transform: translateY(0); }
                    100% { opacity: 0; transform: translateY(-8px); }
                }
                .loader-exit { animation: loaderOut 0.35s ease-in forwards; }

                /* Form only enters AFTER loader is fully gone */
                @keyframes formIn {
                    0%   { opacity: 0; transform: translateY(14px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                .form-enter { animation: formIn 0.45s cubic-bezier(.22,1,.36,1) both; }

                /* Status text soft fade on change */
                @keyframes statusFade {
                    0%   { opacity: 0; transform: translateY(3px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                .status-text {
                    animation: statusFade 0.3s ease both;
                }

                /* Solid steady progress fill — no blink, no shimmer */
                .progress-shimmer {
                    background: linear-gradient(90deg, #0ea5e9, #38bdf8);
                    transition: width 60ms linear;
                }

                /* Ellipsis dots after status text */
                @keyframes ellipsis {
                    0%   { content: '.'; }
                    33%  { content: '..'; }
                    66%  { content: '...'; }
                    100% { content: '.'; }
                }
                .ellipsis::after {
                    content: '.';
                    animation: ellipsis 1.2s steps(1) infinite;
                }
            `}</style>
            <Head title='Welcome' />
            {/* ── Background ─────────────────────────────────────────────── */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: "url('/bglogo.png')" }} />
                <div className="absolute inset-0 bg-black/60" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2
                    w-[320px] sm:w-[560px] md:w-[800px] xl:w-[1000px]
                    h-[300px] sm:h-[400px] md:h-[500px]
                    bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.18)_0%,rgba(14,116,144,0.08)_40%,transparent_70%)]" />
                <div className="absolute bottom-0 left-0
                    w-[280px] sm:w-[450px] md:w-[600px]
                    h-[220px] sm:h-[300px] md:h-[400px]
                    bg-[radial-gradient(ellipse_at_bottom_left,rgba(251,191,36,0.07)_0%,transparent_60%)]" />
                <div className="absolute top-1/3 right-0
                    w-[200px] sm:w-[300px] md:w-[400px]
                    h-[400px] sm:h-[500px] md:h-[600px]
                    bg-[radial-gradient(ellipse_at_right,rgba(56,189,248,0.08)_0%,transparent_60%)]" />
                <div className="absolute inset-0 opacity-[0.03]"
                    style={{
                        backgroundImage: `
                            linear-gradient(rgba(148,210,255,1) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(148,210,255,1) 1px, transparent 1px)
                        `,
                        backgroundSize: '60px 60px'
                    }} />
                <div className="absolute inset-0 opacity-[0.04]"
                    style={{
                        backgroundImage: `repeating-linear-gradient(
                            -45deg,
                            rgba(148,210,255,0.5), rgba(148,210,255,0.5) 1px,
                            transparent 1px, transparent 40px
                        )`
                    }} />
                <div className="hidden sm:block absolute top-20 left-[15%] w-3 h-3 rounded-full bg-sky-400/20 blur-sm animate-pulse" style={{ animationDuration: '3s' }} />
                <div className="hidden sm:block absolute top-40 right-[20%] w-2 h-2 rounded-full bg-amber-300/20 blur-sm animate-pulse" style={{ animationDuration: '4s', animationDelay: '1s' }} />
                <div className="hidden md:block absolute bottom-40 left-[30%] w-4 h-4 rounded-full bg-sky-300/15 blur-md animate-pulse" style={{ animationDuration: '5s', animationDelay: '0.5s' }} />
                <div className="hidden md:block absolute bottom-24 right-[25%] w-2 h-2 rounded-full bg-sky-400/25 blur-sm animate-pulse" style={{ animationDuration: '3.5s', animationDelay: '2s' }} />
                <div className="hidden xl:block absolute top-1/2 left-[5%] w-5 h-5 rounded-full bg-cyan-400/10 blur-lg animate-pulse" style={{ animationDuration: '6s' }} />
                <div className="hidden xl:block absolute top-1/3 right-[5%] w-6 h-6 rounded-full bg-sky-400/10 blur-xl animate-pulse" style={{ animationDuration: '7s', animationDelay: '1.5s' }} />
            </div>

            {/* ── Header ─────────────────────────────────────────────────── */}
            <header className="relative z-10 w-full">
                <div className="px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-center
                    border-b border-white/[0.15] bg-black/50 backdrop-blur-md">
                    <div className="flex flex-col items-center gap-1">
                        <span className="church-name font-bold text-lg sm:text-xl tracking-tight"
                            style={{ fontFamily: "'Georgia', 'Times New Roman', serif", letterSpacing: '-0.01em' }}>
                            Hinoba-an Baptist Church
                        </span>
                        <span ref={subtitleRef}
                            className="text-sky-300/80 text-[9px] sm:text-[10px] tracking-[0.18em] sm:tracking-[0.2em] font-medium font-mono">
                            CHURCH E·CABINET
                        </span>
                    </div>
                </div>
            </header>

            {/* ── Main ───────────────────────────────────────────────────── */}
            <main className="relative z-10 flex-1 flex items-center justify-center
                px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-14">
                <div className="w-full max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-md">
                    <div className="relative overflow-hidden rounded-2xl
                        bg-white/[0.07] backdrop-blur-xl
                        border border-white/[0.12]
                        shadow-[0_25px_60px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,255,255,0.05)]">

                        <div className="absolute top-0 left-0 right-0 h-px
                            bg-gradient-to-r from-transparent via-sky-400/60 to-transparent" />

                        <div className="px-5 py-6 sm:px-8 sm:py-8 relative">

                            {/* ── Loader ─────────────────────────────────── */}
                            {showLoader && (
                                <div className={`flex flex-col items-center gap-6 py-6 ${cardReady ? 'loader-exit' : ''}`}>

                                    {/* Spinner */}
                                    <div className="relative w-12 h-12">
                                        <div className="absolute inset-0 rounded-full border-2 border-white/10" />
                                        <div className="absolute inset-0 rounded-full border-2 border-t-sky-400 border-r-transparent border-b-transparent border-l-transparent"
                                            style={{ animation: 'spin 1s linear infinite' }} />
                                        <div className="absolute inset-[4px] rounded-full border border-t-transparent border-r-transparent border-b-sky-300/50 border-l-transparent"
                                            style={{ animation: 'spin 1.6s linear infinite reverse' }} />
                                    </div>

                                    {/* Status label — big and clear */}
                                    <div className="text-center">
                                        <p
                                            key={statusText}
                                            className="status-text ellipsis text-white text-sm font-semibold tracking-wide"
                                        >
                                            {statusText}
                                        </p>
                                        <p className="text-white/50 text-xs mt-1">
                                            Please wait a moment
                                        </p>
                                    </div>

                                    {/* Progress bar */}
                                    <div className="w-full flex flex-col gap-2">
                                        <div className="h-[4px] rounded-full bg-white/10 overflow-hidden">
                                            <div ref={progressRef}
                                                className="progress-shimmer h-full rounded-full"
                                                style={{ width: '0%' }} />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-white/60 text-[11px] font-medium">Loading interface</span>
                                            <span className="text-sky-300 text-[11px] font-mono font-semibold">
                                                {progressRef.current
                                                    ? Math.round(parseFloat(progressRef.current.style.width))
                                                    : 0}%
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ── Form — only renders once loader is fully gone ── */}
                            {!showLoader && (
                                <div className="form-enter">
                                    {children}
                                </div>
                            )}
                        </div>

                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-px
                            bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                    </div>
                </div>
            </main>

            {/* ── Footer ─────────────────────────────────────────────────── */}
            <footer className="relative z-10 w-full border-t border-white/[0.15] bg-black/50 backdrop-blur-md">
                <div className="max-w-4xl xl:max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-5">
                    <div className="flex flex-col items-center gap-3 sm:gap-4 sm:flex-row sm:justify-between">
                        <div className="flex items-center gap-2.5 sm:gap-3">
                            <div className="w-9 h-9 sm:w-11 sm:h-11 shrink-0 rounded-full
                                bg-white/10 border border-white/20 flex items-center justify-center">
                                <img src="/logo.png" alt="CPSU Logo" className="w-8 h-8 sm:w-10 sm:h-10 object-contain" />
                            </div>
                            <div>
                                <p className="text-white/90 text-xs sm:text-sm font-semibold leading-tight"
                                    style={{ fontFamily: "'Georgia', serif" }}>
                                    Central Philippine State University
                                </p>
                                <p className="text-white/50 text-[10px] sm:text-[11px] mt-0.5">CPSU · Hinobaan</p>
                            </div>
                        </div>
                        <div className="text-center sm:text-right">
                            <p className="text-white/50 text-[9px] sm:text-[10px] uppercase tracking-widest font-medium mb-1 sm:mb-1.5">
                                Developed By:
                            </p>
                            <div className="flex flex-wrap justify-center sm:justify-end gap-x-2 sm:gap-x-3 gap-y-1">
                                {['Jane Alimpipinig', 'Jerica Gako', 'Jeneva Casimero'].map((name, i) => (
                                    <span key={name} className="flex items-center gap-1 sm:gap-1.5 text-white/70 text-[10px] sm:text-xs">
                                        {i > 0 && <span className="text-white/30 hidden sm:inline">·</span>}
                                        {name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-white/[0.10] text-center">
                        <p className="text-white/45 text-[10px] sm:text-[11px]">
                            © 2026 Church E·Cabinet. All Rights Reserved.
                        </p>
                    </div>
                </div>
            </footer>

        </div>
    );
}
