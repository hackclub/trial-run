import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { requireUser } from "@/lib/dash-access";
import { HUNT } from "@/lib/hunt-config";
import { canHunt, getNextTarget, getSkipStreak } from "@/lib/hunt";
import { skipHunt } from "./actions";
import HuntForm from "./hunt-form";

const isWeb = (u: string) => /^https?:\/\//i.test(u);
const linkBtn =
    "inline-block rounded-2xl border-2 border-shade-3 px-4 py-1.5 text-base text-shade-3 transition-all hover:-translate-y-1 hover:bg-shade-3 hover:text-shade-1";

async function HuntContent({ searchParams }: { searchParams: Promise<{ hunted?: string }> }) {
    const user = await requireUser();
    const { hunted } = await searchParams;

    const [ctx, streak] = await Promise.all([canHunt(user.id), getSkipStreak(user.id)]);
    const target = ctx.allowed ? await getNextTarget(user.id) : null;
    const skipsLocked = streak >= HUNT.skipStreak;

    return (
        <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 text-shade-2 sm:gap-8">
            <header className="flex flex-wrap items-baseline justify-between gap-2">
                <h1 className="text-[clamp(2.5rem,12vw,4rem)] leading-none text-shade-2">Hunt</h1>
                <p className="text-xl text-shade-3">
                    Hunt credit: <strong>{ctx.credit}</strong> <small className="text-xs">(max no. of times you can hunt before shipping)</small>
                </p>
            </header>

            {hunted && (
                <p role="status" className="rounded-2xl border-2 border-shade-3 p-3 text-shade-3">
                    Hunted, thank you! heres the next one for you.
                </p>
            )}

            {!ctx.allowed ? (
                <section className="flex flex-col items-start gap-3 rounded-3xl border-2 border-dashed border-shade-2 p-6">
                    <p className="text-lg">You need a project of your own before you can hunt.</p>
                    <Link
                        href="/dashboard/projects/new"
                        className="rounded-2xl bg-shade-2 px-5 py-2 text-lg text-shade-1 transition-transform hover:-translate-y-1"
                    >
                        Create a project
                    </Link>
                </section>
            ) : !target ? (
                <section className="rounded-3xl border-2 border-dashed border-shade-2 p-6">
                    <p className="text-lg">nothing to hunt right now. come back later, new projects arrive.</p>
                </section>
            ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <section className="flex flex-col gap-3 rounded-3xl border-2 border-shade-2 p-6 text-shade-2">
                        <h2 className="text-2xl font-bold sm:text-3xl">{target.name}</h2>
                        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-shade-2/10">
                            {target.screenshotUrl && (
                                <Image
                                    src={target.screenshotUrl}
                                    alt={`${target.name} project screenshot`}
                                    fill
                                    unoptimized
                                    sizes="(max-width: 768px) 100vw, 50vw"
                                    className="object-contain"
                                />
                            )}
                        </div>
                        <p className="whitespace-pre-line text-base">{target.description}</p>
                        <div className="flex flex-wrap gap-3">
                            {isWeb(target.repoUrl) && (
                                <a href={target.repoUrl} target="_blank" rel="noreferrer" className={linkBtn}>
                                    Open the code
                                </a>
                            )}
                            {isWeb(target.demoUrl) && (
                                <a href={target.demoUrl} target="_blank" rel="noreferrer" className={linkBtn}>
                                    Open the demo
                                </a>
                            )}
                        </div>
                        <p className="text-sm text-shade-3">Try it out for a few minutes, then tell the creator what you think.</p>
                    </section>

                    <section className="flex flex-col gap-5 rounded-3xl border-2 border-shade-2 p-6 text-shade-2">
                        <HuntForm key={target.id} projectId={target.id} />

                        <form action={skipHunt.bind(null, target.id)} className="flex flex-col items-start gap-2">
                            <button
                                disabled={skipsLocked}
                                className="cursor-pointer underline underline-offset-4 transition-opacity hover:text-shade-2 disabled:cursor-not-allowed disabled:no-underline disabled:opacity-50"
                            >
                                Skip this one
                            </button>
                            {skipsLocked && (
                                <p className="text-sm opacity-70">
                                    You have skipped {streak} in a row. Send a hunt to skip again.
                                </p>
                            )}
                        </form>
                    </section>
                </div>
            )}
        </main>
    );
}

export default function HuntPage({ searchParams }: { searchParams: Promise<{ hunted?: string }> }) {
    return (
        <Suspense fallback={null}>
            <HuntContent searchParams={searchParams} />
        </Suspense>
    );
}