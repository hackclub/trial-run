import { Suspense } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getSession } from "@/lib/session";
import { getHackatimeStatus } from "@/lib/hackatime";

const hackatimeProjects = [
    { name: "pixel-portfolio", hours: 4.5 },
    { name: "retro-recipes", hours: 9.2 },
    { name: "color-clock", hours: 14 },
    { name: "my-first-site", hours: 1.5 },
];

const input =
    "w-full rounded-2xl border-2 border-shade-2 bg-shade-1 px-4 py-3 text-lg text-shade-2 placeholder:opacity-50 focus:outline-2 focus:outline-offset-2 focus:outline-shade-2";

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
    return (
        <label className="flex flex-col gap-1.5">
            <span className="text-sm uppercase tracking-wide">{label}</span>
            {children}
        </label>
    );
}

async function NewProjectContent() {
    const user = await getSession();
    if (!user) redirect("/api/auth/login");

    const { linked } = await getHackatimeStatus();

    return (
        <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 text-shade-2 sm:gap-8">
            <Link
                href="/dashboard/projects"
                className="inline-flex w-fit items-center gap-2 text-lg transition-transform hover:-translate-x-1"
            >
                <ArrowLeft size={22} />
                Projects
            </Link>

            <h1 className="text-[clamp(2.5rem,12vw,4rem)] leading-none">New project</h1>

            <form
                action="/dashboard/projects/draft"
                method="get"
                className="flex flex-col gap-5 pb-4"
            >
                <Field label="Name*">
                    <input
                        name="name"
                        required
                        maxLength={40}
                        placeholder="My cool site"
                        className={input}
                    />
                </Field>

                <Field label="Description*">
                    <textarea
                        name="description"
                        required
                        rows={4}
                        maxLength={140}
                        placeholder="What are you building?"
                        className={`${input} resize-none`}
                    />
                </Field>
                <div className="w-full grid grid-cols-2 gap-2">
                    <Field label="Repository URL">
                        <input
                            name="repo"
                            type="url"
                            inputMode="url"
                            placeholder="https://github.com/you/project"
                            className={input}
                        />
                    </Field>

                    <Field label="Live demo URL">
                        <input
                            name="demo"
                            type="url"
                            inputMode="url"
                            placeholder="https://your-project.vercel.app"
                            className={input}
                        />
                    </Field>
                </div>

                <fieldset className="flex flex-col gap-2">
                    <legend className="mb-1.5 text-sm uppercase tracking-wide">Hackatime project(s)</legend>

                    {linked ? (
                        <>
                            {hackatimeProjects.map((p) => (
                                <label
                                    key={p.name}
                                    className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 border-shade-2 px-4 py-3 transition-all hover:-translate-y-0.5 has-checked:bg-shade-2 has-checked:text-shade-1"
                                >
                                    <span className="text-lg">{p.name}</span>
                                    <span className="text-sm">{p.hours}h</span>
                                    <input type="radio" name="hackatime" value={p.name} className="sr-only" />
                                </label>
                            ))}
                        </>
                    ) : (
                        <div className="flex flex-col items-start gap-3 rounded-2xl border-2 border-dashed border-shade-2 p-4">
                            <p className="text-base">Link Hackatime to pick projects you will track your time on.</p>
                            <a
                                href="/api/hackatime/login"
                                className="rounded-2xl bg-shade-2 px-4 py-2 text-shade-1 transition-transform hover:-translate-y-1"
                            >
                                Link Hackatime
                            </a>
                        </div>
                    )}
                </fieldset>

                <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <Link
                        href="/dashboard/projects"
                        className="text-center underline underline-offset-4 transition-opacity hover:opacity-70"
                    >
                        Cancel
                    </Link>
                    <button
                        disabled={!linked}
                        className="cursor-pointer rounded-2xl bg-shade-2 px-6 py-3 text-xl text-shade-1 transition-transform hover:-translate-y-1 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:text-2xl"
                    >
                        Create project
                    </button>
                </div>
            </form>
        </main>
    );
}

export default function NewProjectPage() {
    return (
        <Suspense fallback={null}>
            <NewProjectContent />
        </Suspense>
    );
}