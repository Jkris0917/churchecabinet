import {
    Dialog,
    DialogPanel,
    Transition,
    TransitionChild,
} from '@headlessui/react';
import { PropsWithChildren } from 'react';

export default function Modal({
    children,
    show = false,
    maxWidth = '2xl',
    closeable = true,
    onClose = () => { },
}: PropsWithChildren<{
    show: boolean;
    maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
    closeable?: boolean;
    onClose: CallableFunction;
}>) {
    const close = () => {
        if (closeable) {
            onClose();
        }
    };

    const maxWidthClass = {
        sm: 'sm:max-w-sm',
        md: 'sm:max-w-md',
        lg: 'sm:max-w-lg',
        xl: 'sm:max-w-xl',
        '2xl': 'sm:max-w-2xl',
    }[maxWidth];

    return (
        <Transition show={show} leave="duration-200">
            <Dialog
                as="div"
                id="modal"
                className="fixed inset-0 z-50 flex items-end sm:items-center justify-center overflow-y-auto px-0 sm:px-4 lg:px-6 py-0 sm:py-6 lg:py-8 transition-all"
                onClose={close}
            >
                {/* ── Backdrop ── */}
                <TransitionChild
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm" />
                </TransitionChild>

                {/* ── Panel ── */}
                <TransitionChild
                    enter="ease-out duration-300"
                    enterFrom="opacity-0 translate-y-full sm:translate-y-4 sm:scale-95"
                    enterTo="opacity-100 translate-y-0 sm:scale-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                    leaveTo="opacity-0 translate-y-full sm:translate-y-4 sm:scale-95"
                >
                    <DialogPanel
                        className={[
                            // Base
                            'relative w-full transform overflow-hidden transition-all',
                            // Mobile: bottom sheet, rounded top corners only
                            // sm+: floating card, fully rounded, centred
                            'rounded-t-2xl sm:rounded-2xl',
                            // Width: full-bleed on mobile, max-width capped on sm+
                            // xl gets a touch more room via xl:max-w-lg override when md is passed
                            `sm:mx-auto sm:w-full ${maxWidthClass}`,
                            // Light mode
                            'bg-white border border-gray-200/80 shadow-2xl shadow-black/10',
                            // Dark mode
                            'dark:bg-gray-900 dark:border-white/10 dark:shadow-black/40',
                        ].join(' ')}
                    >
                        {/* Mobile drag handle — hidden on sm+ */}
                        <div className="flex justify-center pt-3 pb-1 sm:hidden">
                            <div className="w-10 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                        </div>

                        {/* Close button */}
                        {closeable && (
                            <button
                                onClick={close}
                                aria-label="Close modal"
                                className={[
                                    'absolute top-3 right-3 z-10',
                                    'flex items-center justify-center w-8 h-8 rounded-full',
                                    'text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300',
                                    'bg-transparent hover:bg-gray-100 dark:hover:bg-white/10',
                                    'transition-all duration-150',
                                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 dark:focus-visible:ring-gray-500',
                                ].join(' ')}
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="w-4 h-4"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            </button>
                        )}

                        {/* Content
                            px: tighter on mobile (sheet hugs edges), roomier on laptop/widescreen
                            pb: extra bottom padding on mobile so content clears home-bar area
                            pt: less on mobile (drag handle already gives visual breathing room)
                        */}
                        <div className="px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-8 sm:pb-6 lg:pb-8">
                            {children}
                        </div>
                    </DialogPanel>
                </TransitionChild>
            </Dialog>
        </Transition>
    );
}
