'use client'

import { useEffect, useState } from "react";
import { TriangleAlert, X } from "lucide-react";

export default function HackatimePrompt({
    linked,
    error,
}: {
    linked: boolean;
    error?: string;
}) {
    const [open, setOpen] = useState(!linked);

    useEffect(() => {
        if (linked) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey)
    }, [linked])

    if (linked || !open) return null;

    return (
        <div
            className="fixed inset-0 z-200 grid place-items-center bg-transparent backdrop-blur-xl p-4"
            onClick={() => setOpen(false)}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="hackatime-title"
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-md rounded-3xl border-4 border-shade-3 bg-shade-1 p-6 sm:p-8 text-center shadow-2xl shadow-shade-2s"
            >
                <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-shade-3 text-shade-1">
                    <TriangleAlert size={32} />
                </span>

                <h2 id="hackatime-title" className="mt-4 text-3xl sm:text-4xl font-bold text-shade-3">
                    Link Hackatime!
                </h2>
                <p className="mt-2 text-base sm:text-lg text-shade-2">
                    We track your coding time with Hackatime. Link it so your hours count towards your prizes.
                </p>

                {error === "mismatch" && (
                    <p className="mt-3 text-sm text-shade-3">
                        That Hackatime account isnt the same person as your hack club login. sign into the right one and try again.
                    </p>
                )}
                {error === "failed" && (
                    <p className="mt-3 text-sm text-shade-3">Linking didnt work. Give it another go</p>
                )}

                <div className="mt-6 flex flex-col gap-3">
                    <a
                        href="/api/hackatime/login"
                        className="rounded-2xl bg-shade-2 p-3 text-xl sm:text-2xl text-shade-1 hover:-translate-y-1 transition-all duration-300"
                    >
                        Link Hackatime
                    </a>
                    <button
                        onClick={() => setOpen(false)}
                        className="text-shade-3 underline underline-offset-4 hover:text-shade-2 transition-colors cursor-pointer"
                    >
                        Maybe later
                    </button>
                </div>
            </div>
        </div>
    )
}