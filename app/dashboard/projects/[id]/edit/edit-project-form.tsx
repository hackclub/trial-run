'use client'

import Link from "next/link";
import { useActionState } from "react";
import { updateProject, type EditState } from "./actions";

type Defaults = { name: string; description: string; repoUrl: string; demoUrl: string };

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return (
        <label className="flex flex-col gap-1.5">
            <span className="text-sm uppercase tracking-wide">{label}</span>
            {children}
            {error && <span role="alert" className="text-sm font-bold">{error}</span>}
        </label>
    );
}

const input =
    "w-full rounded-2xl border-2 border-shade-2 bg-transparent px-4 py-2 text-base outline-none focus:ring-2 focus:ring-shade-2";

export default function EditProjectForm({ projectId, defaults }: { projectId: number; defaults: Defaults }) {
    const [state, action, pending] = useActionState(updateProject.bind(null, projectId), {} as EditState);
    const e = state.errors ?? {};

    return (
        <form action={action} className="flex flex-col gap-5">
            <Field label="Name" error={e.name}>
                <input name="name" defaultValue={defaults.name} maxLength={40} className={input} />
            </Field>
            <Field label="Description: what you built and its technical features" error={e.description}>
                <textarea name="description" defaultValue={defaults.description} maxLength={600} rows={6} className={input} />
            </Field>
            <Field label="Repository link" error={e.repoUrl}>
                <input name="repoUrl" defaultValue={defaults.repoUrl} placeholder="https://" className={input} />
            </Field>
            <Field label="Demo link" error={e.demoUrl}>
                <input name="demoUrl" defaultValue={defaults.demoUrl} placeholder="https://your-project.example" className={input} />
            </Field>

            {e.form && <p role="alert" className="text-sm font-bold">{e.form}</p>}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Link
                    href={`/dashboard/projects/${projectId}`}
                    className="rounded-2xl border-2 border-shade-2 px-5 py-2 text-center text-lg transition-transform hover:-translate-y-1"
                >
                    Cancel
                </Link>
                <button
                    disabled={pending}
                    className="cursor-pointer rounded-2xl bg-shade-2 px-5 py-2 text-lg text-shade-1 transition-transform hover:-translate-y-1 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                >
                    {pending ? "Saving..." : "Save changes"}
                </button>
            </div>
        </form>
    );
}