import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getDashAccess } from "@/lib/dash-access";

async function LockedContent() {
    const user = await getSession();

    if (user && (await getDashAccess(user.id)).allowed) redirect("/dashboard");

    return (
        <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-shade-1 p-6 text-center text-shade-2">
            <img src="/trial-run-logo.png" alt="" className="h-50 w-auto object-contain drop-shadow-xl drop-shadow-shade-3" />
            <h1 className="text-4xl font-bold sm:text-5xl">The website is locked</h1>
            {user ? (
                <p className="max-w-md text-lg">
                    Youre logged in as <strong>{user.email}</strong>.
                </p>
            ) : (
                <>
                    <p className="max-w-md text-lg">site is closed right now.</p>
                    <a
                        href="/api/auth/login"
                        className="rounded-2xl bg-shade-2 px-5 py-2 text-lg text-shade-1 transition-transform hover:-translate-y-1"
                    >
                        Log in for access
                    </a>
                </>
            )}
            <a
                href="/"
                className="rounded-2xl bg-shade-3 px-5 py-2 text-lg text-shade-1 transition-transform hover:-translate-y-1"
            >
                Back Home
            </a>
        </main>
    );
}

export default function LockedPage() {
    return (
        <Suspense fallback={null}>
            <LockedContent />
        </Suspense>
    );
}