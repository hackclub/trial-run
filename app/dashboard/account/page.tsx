import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Link2, Unlink, LogOut } from "lucide-react";
import { getSession } from "@/lib/session";
import { getHackatimeStatus } from "@/lib/hackatime";


async function AccountContent() {
    const user = await getSession();
    if (!user) redirect("/api/auth/login");

    const { linked } = await getHackatimeStatus();
    const initial = (user.displayName ?? user.firstName ?? "?").charAt(0).toUpperCase();


    return (
        <main className="mx-auto w-full max-w-3xl flex flex-col gap-6 sm:gap-8">
            <Link
                href="/dashboard"
                className="inline-flex w-fit items-center gap-2 text-shade-2 text-lg hover:-translate-x-1 transition-transform"
            >
                <ArrowLeft size={22} />
                Dashboard
            </Link>

            <h1 className="text-[clamp(2.5rem,12vw,4rem)] leading-none text-shade-3 text-shadow-md text-shadow-shade-2">
                Account
            </h1>

            <section className="rounded-3xl bg-shade-3 p-6 sm:p-8 text-shade-1 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
                {user.slackPfp ? (
                    <img
                        src={user.slackPfp}
                        alt=""
                        className="size-28 shrink-0 rounded-full border-4 border-shade-1 object-cover"
                    />
                ) : (
                    <span className="grid size-28 shrink-0 place-items-center rounded-full border-4 border-shade-1 bg-shade-2 text-5xl font-bold">
                        {initial}
                    </span>
                )}
                <div className="min-w-0">
                    <h2 className="text-2xl sm:text-5xl font-bold wrap-break-word">
                        {user.displayName ?? "__"}
                    </h2>

                    <p className="mt-1 text-md sm:text-2xl font-light wrap-break-word">{user.firstName} {user.lastName}</p>

                </div>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8">
                <section className="rounded-3xl bg-shade-2 p-6 sm:p-8 text-shade-1 flex flex-col justify-between gap-5">
                    <div className="flex flex-col gap-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="text-2xl sm:text-3xl font-bold">Hackatime</h2>

                        </div>
                        <p className="text-base sm:text-lg">
                            {linked
                                ? "Hackatime is liked :D"
                                : "Hackatime is not linked. link now."}
                        </p>
                    </div>

                    {linked ? (
                        <form action="/api/hackatime/unlink" method="POST">
                            <button className="inline-flex items-center gap-2 rounded-2xl bg-shade-1 px-5 py-3 text-lg sm:text-xl text-shade-2 hover:-translate-y-1 transition-transform cursor-pointer">
                                <Unlink size={22} />
                                Unlink
                            </button>
                        </form>
                    ) : (
                        <a
                            href="/api/hackatime/login"
                            className="inline-flex w-fit items-center gap-2 rounded-2xl bg-shade-1 px-5 py-3 text-lg sm:text-xl text-shade-2 hover:-translate-y-1 transition-transform"
                        >
                            <Link2 size={22} />
                            Link
                        </a>
                    )}
                </section>

                <section className="rounded-3xl bg-shade-3 p-6 sm:p-8 text-shade-1 flex flex-col justify-between gap-5">
                    <div className="flex flex-col gap-3">
                        <h2 className="text-2xl sm:text-3xl font-bold">Log out</h2>
                        <p className="text-base sm:text-lg">
                            Sign out of trial run :(
                        </p>
                    </div>

                    <form action="/api/auth/logout" method="POST">
                        <button className="inline-flex items-center gap-2 rounded-2xl bg-shade-1 px-5 py-3 text-lg sm:text-xl text-shade-3 hover:-translate-y-1 transition-transform cursor-pointer">
                            <LogOut size={22} />
                            Log out
                        </button>
                    </form>
                </section>
            </div>
        </main>
    )
}

export default function AccountPage() {
    return (
        <Suspense fallback={null}>
            <AccountContent />
        </Suspense>
    );
}