import Link from "next/link";
import { Lock } from "lucide-react";

export default function LockedPage() {
    return (
        <main className="grid min-h-dvh place-items-center bg-shade-1 px-4 text-center text-shade-2">
            <div className="flex max-w-md flex-col items-center gap-4">
                <Lock size={64} />
                <h1 className="text-[clamp(2.5rem,12vw,4rem)] leading-none text-shade-3">Locked</h1>
                <p className="text-lg sm:text-xl">The dashboard isnt open yet. Check back soon!!!</p>
                <Link
                    href="/"
                    className="rounded-2xl bg-shade-2 px-5 py-3 text-xl text-shade-1 transition-transform hover:-translate-y-1"
                >
                    Go Back home
                </Link>
            </div>
        </main>
    );
}