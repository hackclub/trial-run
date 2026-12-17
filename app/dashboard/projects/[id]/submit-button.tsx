'use client'

import { useActionState } from "react";
import { submitProject, type SubmitState } from "./actions";

export default function SubmitButton({ projectId, label }: { projectId: number; label: string }) {
    const [state, action, pending] = useActionState(submitProject.bind(null, projectId), {} as SubmitState);

    return (
        <form action={action} className="flex flex-col items-start gap-2">
            <button
                disabled={pending}
                className="cursor-pointer rounded-2xl bg-shade-1 px-5 py-2 text-lg text-shade-3 border-2 border-shade-3 transition-transform hover:-translate-y-1 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
                {pending ? "Shipping..." : label}
            </button>
            {state.error && <p role="alert" className="text-sm font-bold">{state.error}</p>}
        </form>
    );

}