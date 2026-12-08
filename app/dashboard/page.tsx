import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { User, ShoppingBag, Blocks, Sword } from "lucide-react";
import { getSession } from "@/lib/session";

import { getHackatimeStatus } from "@/lib/hackatime";
import HackatimePrompt from "../_components/hackatime-prompt";

async function DashboardContent({
    searchParams,
}: {
    searchParams: Promise<{ hackatime?: string }>;
}) {
    const user = await getSession();
    if (!user) redirect("/api/auth/login");

    const hackatime = await getHackatimeStatus();
    const { hackatime: hackatimeError } = await searchParams;

    return (
        <main className="min-h-screen bg-shade-1 flex flex-col items-center px-4 sm:px-10 py-12 sm:py-20 gap-10 sm:gap-14">
            <HackatimePrompt linked={hackatime.linked} error={hackatimeError} />

            <header className="flex flex-col items-center gap-3 text-center">
                <h1 className="text-[clamp(2.5rem,11vw,3.5rem)] leading-none text-shade-3 text-shadow-sm text-shadow-shade-2">
                    Trial Run
                </h1>
                <p className="text-shade-2 text-lg sm:text-2xl font-light">Welcome! {user.displayName ?? "hacker"}</p>

                {!hackatime.linked && (
                    <a
                        href="/api/hackatime/login"
                        className="mt-1 inline-flex items-center gap-2 rounded-full border-2 border-shade-3 px-4 py-1.5 text-sm sm:text-base text-shade-3    hover:bg-shade-3 hover:text-shade-1 transition-colors"
                    >
                        Hackatime not linked!!!
                    </a>
                )}
            </header>

            <nav className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-center gap-6 sm:gap-8 lg:gap-12 max-w-6xl w-full">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-6">
                    <Link
                        href="/dashboard/account"
                        className="group relative min-h-40 sm:min-h-52 rounded-3xl bg-shade-3 p-5 sm:p-6 text-shade-1 flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-x-3 hover:-translate-y-3 hover:-rotate-2"
                    >
                        <span className="grid place-items-center size-12 sm:size-14 rounded-2xl bg-shade-1 text-shade-3 ">
                            <User size={28} />
                        </span>
                        <div>
                            <h2 className="text-2xl sm:text-3xl font-bold">Account</h2>
                            <p className="mt-1 text-sm sm:text-base">Your profile and details</p>
                        </div>
                    </Link>

                    <Link
                        href="/dashboard/projects"
                        className="group relative min-h-40 sm:min-h-52 rounded-3xl bg-shade-2 p-5 sm:p-6 text-shade-1 flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-x-3 hover:translate-y-3 hover:-rotate-2"
                    >

                        <span className="grid place-items-center size-12 sm:size-14 rounded-2xl bg-shade-1 text-shade-2">
                            <Blocks size={28} />
                        </span>

                        <div>
                            <h2 className="text-2xl sm:text-3xl font-bold">Projects</h2>
                            <p className="mt-1 text-sm sm:text-base">Build, edit and ship your projects</p>
                        </div>
                    </Link>
                </div>

                <Link
                    href="/"
                    aria-label="Trial Run"
                    className="order-first lg:order-none justify-self-center"
                >
                    <img
                        src="/trial-run-logo.png"
                        alt="Trial Run"
                        className="size-40 sm:size-56 lg:size-72 object-contain select-none drop-shadow-xl drop-shadow-shade-3 transition-transform duration-500 ease-out hover:scale-105 hover:rotate-3"
                    />
                </Link>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-6">
                    <Link
                        href="/dashboard/hunt"
                        className="group relative min-h-40 sm:min-h-52 rounded-3xl bg-shade-2 p-5 sm:p-6 text-shade-1 flex flex-col justify-between transition-all duration-300 ease-out hover:translate-x-3 hover:-translate-y-3 hover:rotate-2"
                    >

                        <span className="grid place-items-center size-12 sm:size-14 rounded-2xl bg-shade-1 text-shade-2">
                            <Sword size={28} />
                        </span>


                        <div>
                            <h2 className="text-2xl sm:text-3xl font-bold">Hunt</h2>
                            <p className="mt-1 text-sm sm:text-base">Collect tweaks and suggestions from others.</p>
                        </div>
                    </Link >

                    <Link
                        href="/dashboard/shop"
                        className="group relative min-h-40 sm:min-h-52 rounded-3xl bg-shade-3 p-5 sm:p-6 text-shade-1 flex flex-col justify-between transition-all duration-300 ease-out hover:translate-x-3 hover:translate-y-3 hover:rotate-2"
                    >

                        <span className="grid place-items-center size-12 sm:size-14 rounded-2xl bg-shade-1 text-shade-3">
                            <ShoppingBag size={28} />
                        </span>


                        <div>
                            <h2 className="text-2xl sm:text-3xl font-bold">Shop</h2>
                            <p className="mt-1 text-sm sm:text-base">Spend what you earn on prizes</p>
                        </div>
                    </Link >
                </div >
            </nav >
        </main >
    );
}

export default function Dashboard({
    searchParams,
}: {
    searchParams: Promise<{ hackatime?: string }>;
}) {
    return (
        <Suspense fallback={<main className="min-h-screen bg-shade-1" />}>
            <DashboardContent searchParams={searchParams} />
        </Suspense>
    );
}