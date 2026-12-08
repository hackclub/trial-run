import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { User, ShoppingBag, Blocks, Sword } from "lucide-react";

import { getHackatimeStatus } from "@/lib/hackatime";
import HackatimePrompt from "../_components/hackatime-prompt";
import { getSlackProfile } from "@/lib/cachet";
import { getProfile } from "@/lib/profile";

async function DashboardContent({
    searchParams,
}: {
    searchParams: Promise<{ hackatime?: string }>;
}) {
    const user = await getProfile();
    if (!user) redirect("/api/auth/login");

    const hackatime = await getHackatimeStatus();
    const { hackatime: hackatimeError } = await searchParams;

    const slack = await getSlackProfile(user.slackId);
    const displayName = slack?.displayName ?? user.displayName;

    return (
        <main className="flex flex-col items-center gap-10 sm:gap-14">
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
                        className="group relative isolate overflow-hidden min-h-40 sm:min-h-52 rounded-3xl bg-shade-3 p-5 sm:p-6 text-shade-1 flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-x-3 hover:-translate-y-3 hover:-rotate-2"
                    >
                        <User
                            className="absolute -bottom-5 -right-5 size-63 text-shade-1 opacity-30 rotate-12 transition-all duration-500"
                        />
                        <div>
                            <h2 className="text-5xl sm:text-6xl font-bold">Account</h2>
                            <p className="mt-1 text-md sm:text-lg">Your profile and details</p>
                        </div>
                    </Link>

                    <Link
                        href="/dashboard/projects"
                        className="group relative isolate overflow-hidden min-h-40 sm:min-h-52 rounded-3xl bg-shade-2 p-5 sm:p-6 text-shade-1 flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-x-3 hover:translate-y-3 hover:rotate-2"
                    >

                        <Blocks
                            className="absolute -bottom-5 -right-5 size-63 text-shade-1 opacity-30 rotate-12 transition-all duration-500"
                        />

                        <div>
                            <h2 className="text-5xl sm:text-6xl font-bold">Projects</h2>
                            <p className="mt-1 text-md sm:text-lg">Build, edit and ship your projects</p>
                        </div>
                    </Link>
                </div>

                <Link
                    href="/dashboard"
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
                        className="group relative isolate overflow-hidden min-h-40 sm:min-h-52 rounded-3xl bg-shade-2 p-5 sm:p-6 text-shade-1 flex flex-col justify-between transition-all duration-300 ease-out hover:translate-x-3 hover:-translate-y-3 hover:rotate-2"
                    >

                        <Sword
                            className="absolute -bottom-5 -right-5 size-63 text-shade-1 opacity-30 rotate-12 transition-all duration-500"
                        />

                        <div className="relative h-full w-full  z-10 ">
                            <h2 className="text-5xl sm:text-6xl font-bold">Hunt</h2>
                            <p className="mt-1 text-md sm:text-lg">
                                Collect tweaks and suggestions from others
                            </p>
                        </div>
                    </Link >

                    <Link
                        href="/dashboard/shop"
                        className="group relative isolate overflow-hidden min-h-40 sm:min-h-52 rounded-3xl bg-shade-3 p-5 sm:p-6 text-shade-1 flex flex-col justify-between transition-all duration-300 ease-out hover:translate-x-3 hover:translate-y-3 hover:-rotate-2"
                    >
                        <ShoppingBag
                            className="absolute -bottom-5 -right-5 size-63 text-shade-1 opacity-30 rotate-12 transition-all duration-500"
                        />

                        <div className="relative h-full w-full  z-10 ">
                            <h2 className="text-5xl sm:text-6xl font-bold">Shop</h2>
                            <p className="mt-1 text-md sm:text-lg">
                                Spend what you earn on prizes
                            </p>
                        </div>
                    </Link>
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
        <Suspense fallback={<main aria-busy="true" />}>
            <DashboardContent searchParams={searchParams} />
        </Suspense>
    );
}