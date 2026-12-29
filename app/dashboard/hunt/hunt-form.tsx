'use client'

import { useActionState } from "react";
import { HUNT } from "@/lib/hunt-config";
import { submitHunt, type HuntState } from "./actions";

const input = "w-full resize-none rounded-2xl border-2 border-shade-2 bg-shade-1 px-4 py-3 text-lg text-shade-2 placeholder:opacity-50 focus:outline-2 focus:outline-offset-2 focus:outline-shade-3";

export default function HuntForm({ projectId }: { projectId: number }) {
    const [state, action, pending] = useActionState(submitHunt.bind(null, projectId), {} as HuntState);
    const e = state.errors ?? {};
    const v = state.values ?? { see: "", fix: "" };

    return (
        <form action={action} className="flex flex-col gap-5">
            {e.form && <p role="alert" className="rounded-2xl border-2 border-shade-3 p-3 text-shade-3">{e.form}</p>}

            <div className="flex flex-col gap-5">
                <label className="flex flex-col gap-1.5">
                    <span className="text-sm uppercase tracking-wide">One new thing youd like to see</span>
                    <textarea
                        name="see"
                        rows={4}
                        maxLength={HUNT.textMax}
                        defaultValue={v.see}
                        placeholder="A feature, a page, a detail that would make this better"
                        className={input}
                    />
                    {e.see && <span role="alert" className="text-sm font-bold">{e.see}</span>}
                </label>

                <label className="flex flex-col gap-1.5">
                    <span className="text-sm uppercase tracking-wide">one thing to fix or change</span>
                    <textarea
                        name="fix"
                        rows={4}
                        maxLength={HUNT.textMax}
                        defaultValue={v.fix}
                        placeholder="A bug, something confusing, something that did not work"
                        className={input}
                    />
                    {e.fix && <span role="alert" className="text-sm font-bold">{e.fix}</span>}
                </label>
            </div>

            <button
                disabled={pending}
                className="w-fit cursor-pointer rounded-2xl bg-shade-3 px-6 py-3 text-xl text-shade-1 transition-transform hover:-translate-y-1 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
                {pending ? "Sending..." : "Send hunt"}
            </button>
        </form>
    )
}
