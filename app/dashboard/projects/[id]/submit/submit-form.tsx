'use client'

import { useActionState, useState } from "react";
import { submitProject, type SubmitState } from "../actions";

export default function SubmitForm({
    projectId,
    label,
    blocked,
}: {
    projectId: number;
    label: string;
    blocked: boolean;
}) {
    const [state, action, pending] = useActionState(submitProject.bind(null, projectId), {} as SubmitState);
    const [checked, setChecked] = useState(false);

    return (
        <form action={action} className="flex flex-col items-start gap-4">
            <label className="flex cursor-pointer items-start gap-3 text-base">
                <input
                    type="checkbox"
                    name="eligible"
                    checked={checked}
                    onChange={(e) => setChecked(e.target.checked)}
                    className="mt-1 size-5 accent-shade-2"
                />
                <span>
                    This project is not a school assignment, not paid Hack Club work, and not a project made for
                    another hackathon.
                </span>
            </label>
            <button
                disabled={pending || blocked || !checked}
                className="cursor-pointer rounded-2xl bg-shade-2 px-5 py-2 text-lg text-shade-1 transition-transform hover:-translate-y-1 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
                {pending ? "Checking and submitting..." : label}
            </button>
            {blocked && <p className="text-sm opacity-70">Fix the unchecked items above to submit.</p>}
            {state.error && <p role="alert" className="text-sm font-bold">{state.error}</p>}
        </form>
    );
}