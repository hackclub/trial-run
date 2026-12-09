'use client'

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { AlertTriangle, TriangleAlert, X } from "lucide-react";

export default function HackatimeNotice({ linked }: { linked: boolean }) {
    const error = useSearchParams().get("hackatime");
    const [open, setOpen] = useState(false);

    useEffect(() => {
        setOpen(!linked);
    }, [linked]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    if (linked) return null;

    return (
        <>
            <div className="absolute right-4 top-6 z-10 rounded-full border-2 border-shade-3 bg-shade-1 p-1 sm:right-10 sm:top-10">
                <a
                    href="/api/hackatime/login"
                    aria-label="Hackatime not linked"
                    title="Hackatime not linked"
                    className="inline-flex h-11 items-center gap-2 rounded-full px-3 sm:px-4 text-base sm:text-lg text-shade-3 hover:bg-shade-3 hover:text-shade-1 transition-colors"
                >
                    <AlertTriangle size={22} />
                    <span className="hidden sm:inline">Hackatime not linked</span>
                </a>
            </div>

            {open && (
                <div
                    className="fixed inset-0 z-200 grid place-items-center bg-transparent backdrop-blur-sm p-4 "
                    onClick={() => setOpen(false)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="hackatime-title"
                        onClick={(e) => e.stopPropagation()}
                        className="relative w-full max-w-md rounded-3xl border-4 border-shade-3 bg-shade-1 p-6 sm:p-8 text-center shadow-2xl shadow-shade-2"
                    >

                        <span className="mx-auto grid place-items-center text-shade-3">
                            <TriangleAlert size={64} />
                        </span>

                        <h2 id="hackatime-title" className="mt-4 text-3xl sm:text-4xl font-bold text-shade-3">
                            Link Hackatime!
                        </h2>
                        <p className="mt-2 text-base sm:text-lg text-shade-2">
                            We track your coding time with Hackatime. Link it so your hours count towards your prizes.
                        </p>

                        {error === "mismatch" && (
                            <p className="mt-3 text-sm text-shade-3">
                                That Hackatime account isn't the same person as your Hack Club login. Sign into the right one and try again
                            </p>
                        )}
                        {error === "failed" && (
                            <p className="mt-3 text-sm text-shade-3">Linking didn't work. Give it another go</p>
                        )}

                        <div className="mt-6 flex flex-col gap-3">
                            <a
                                href="/api/hackatime/login"
                                className="transition-all duration-300 ease-in-out rounded-2xl bg-shade-2 p-3 text-xl sm:text-2xl text-shade-1 hover:-translate-y-1"
                            >
                                Link Hackatime
                            </a>
                            <button
                                onClick={() => setOpen(false)}
                                className="transition-all duration-300 ease-in-out text-shade-3 underline underline-offset-4 hover:text-shade-2 cursor-pointer"
                            >
                                Maybe later
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}