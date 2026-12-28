'use client'

import type { ReactNode } from "react";
import { useActionState } from "react";
import Link from "next/link";
import { createProject, type FormState, type FormValues } from "./actions";

import HackatimeTags from "@/app/_components/hackatime-tags";
import type { PickerData } from "@/lib/hackatime-projects";

const input =
    "w-full rounded-2xl border-2 border-shade-2 bg-shade-1 px-4 py-3 text-lg text-shade-2 placeholder:opacity-50 focus:outline-2 focus:outline-offset-2 focus:outline-shade-2";

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
    return (
        <label className="flex flex-col gap-1.5">
            <span className="text-sm uppercase tracking-wide">{label}</span>
            {children}
            {error ? (
                <span role="alert" className="text-sm font-bold">{error}</span>
            ) : (
                hint && <span className="text-sm opacity-70">{hint}</span>
            )}
        </label>
    );
}

export default function NewProjectForm({ picker }: { picker: PickerData }) {
    const [state, action, pending] = useActionState(createProject, {} as FormState);
    const e = state.errors ?? {};
    const v: Partial<FormValues> = state.values ?? {};

    return (
        <form action={action} className="flex flex-col gap-5 pb-4">
            {e.form && (
                <p role="alert" className="rounded-2xl border-2 border-shade-2 p-3">{e.form}</p>
            )}

            <Field label="Name" error={e.name}>
                <input name="name" required maxLength={40} defaultValue={v.name} placeholder="My cool site" className={input} />
            </Field>

            <Field label="Description" error={e.description}>
                <textarea name="description" required rows={6} maxLength={600} defaultValue={v.description} placeholder="What are you building, and what are its main technical features?" className={`${input} resize-none`} />
            </Field>

            <Field label="Repository URL" hint="Reviewers need to be able to open your code." error={e.repoUrl}>
                <input name="repoUrl" type="url" inputMode="url" required defaultValue={v.repoUrl} placeholder="https://github.com/you/project" className={input} />
            </Field>

            <Field label="Live demo URL" hint="A link where your site is running." error={e.demoUrl}>
                <input name="demoUrl" type="url" inputMode="url" required defaultValue={v.demoUrl} placeholder="https://your-project.vercel.app" className={input} />
            </Field>

            <fieldset className="flex flex-col gap-2">
                <legend className="mb-1.5 text-sm uppercase tracking-wide">Hackatime projects</legend>
                {picker.linked ? (
                    <HackatimeTags projects={picker.projects} />
                ) : (
                    <div className="flex flex-col items-start gap-3 rounded-2xl border-2 border-dashed border-shade-2 p-4">
                        <p className="text-base">Link Hackatime to pick the projects you track your time on.</p>
                        <a
                            href="/api/hackatime/login"
                            className="rounded-2xl bg-shade-2 px-4 py-2 text-shade-1 transition-transform hover:-translate-y-1"
                        >
                            Link Hackatime
                        </a>
                    </div>
                )}
                <span className="text-sm opacity-70">
                    Optional for now. You can attach or change them on the project page when you are ready.
                </span>
                {e.hackatime && <span role="alert" className="text-sm font-bold">{e.hackatime}</span>}
            </fieldset>

            <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
                <Link href="/dashboard/projects" className="text-center underline underline-offset-4 transition-opacity hover:opacity-70">
                    Cancel
                </Link>
                <button
                    disabled={pending}
                    className="cursor-pointer rounded-2xl bg-shade-2 px-6 py-3 text-xl text-shade-1 transition-transform hover:-translate-y-1 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:text-2xl"
                >
                    {pending ? "Creating..." : "Create project"}
                </button>
            </div>
        </form>
    );
}