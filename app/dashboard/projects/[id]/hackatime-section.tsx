'use client'

import { useActionState } from "react";
import HackatimeTags from "@/app/_components/hackatime-tags";
import type { PickerData } from "@/lib/hackatime-projects";
import { saveHackatimeProjects, type AttachState } from "./actions";

export default function HackatimeSection({
    projectId,
    editable,
    attached,
    picker,
}: {
    projectId: number;
    editable: boolean;
    attached: string[];
    picker: PickerData | null;
}) {
    const [state, action, pending] = useActionState(
        saveHackatimeProjects.bind(null, projectId),
        {} as AttachState
    );

    return (
        <section className="flex flex-col gap-4 rounded-3xl border-2 border-shade-2 p-6 text-shade-2 sm:p-8">
            <div>
                <h2 className="text-2xl font-bold sm:text-3xl text-shade-3">hackatime projects:</h2>
                <p className="text-sm">the time on all attached projects is added together.</p>
            </div>

            {!editable ? (
                attached.length === 0 ? (
                    <p className="text-base">no Hackatime projects attached</p>
                ) : (
                    <div className="flex flex-wrap gap-2">
                        {attached.map((name) => (
                            <span key={name} className="rounded-full bg-shade-2 px-4 py-1.5 text-base text-shade-1">
                                {name}
                            </span>
                        ))}
                    </div>
                )
            ) : !picker || !picker.linked ? (
                <div className="flex flex-col items-start gap-3">
                    <p className="text-base">couldnt load your Hackatime projects. link Hackatime, or try again in a moment</p>
                    <a
                        href="/api/hackatime/login"
                        className="rounded-2xl bg-shade-2 px-4 py-2 text-shade-1 transition-transform hover:-translate-y-1"
                    >
                        Link Hackatime
                    </a>
                </div>
            ) : (
                <form action={action} className="flex flex-col gap-4">
                    <HackatimeTags
                        projects={picker.projects}
                        defaultSelected={picker.selected}
                    />

                    {state.error && (
                        <p role="alert" className="text-sm font-medium text-red-500">
                            {state.error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={pending}
                        className="w-fit cursor-pointer rounded-xl bg-shade-3 px-4 py-2 text-md text-shade-1 transition-all duration-200 hover:-translate-y-1 hover:shadow-md active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                    >
                        {pending
                            ? "Saving..."
                            : state.saved
                                ? "Saved"
                                : "Save"}
                    </button>
                </form>
            )}
        </section>
    )
}