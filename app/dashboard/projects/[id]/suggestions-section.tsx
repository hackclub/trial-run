import { Check } from "lucide-react";
import { getSuggestions } from "@/lib/suggestions";
import { toggleHelpful } from "./suggestion-actions";

export default async function SuggestionsSection({ projectId }: { projectId: number }) {
    const list = await getSuggestions(projectId);
    if (list.length === 0) return null;

    return (
        <section className="flex flex-col gap-4 rounded-3xl border-2 border-shade-2 p-6 text-shade-2 sm:p-8">
            <div>
                <h2 className="text-2xl font-bold sm:text-3xl">Suggestions</h2>
                <p className="text-base opacity-70">Mark the ones that helped you.</p>
            </div>

            <ul className="flex flex-col gap-4">
                {list.map((s) => {
                    const who = s.firstName ? `${s.firstName}${s.lastName ? ` ${s.lastName[0]}.` : ""}` : "A hunter";
                    const marked = s.helpfulAt !== null;
                    return (
                        <li key={s.id} className="flex flex-col gap-3 rounded-2xl border-2 border-shade-2 p-4">
                            <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm opacity-70">
                                <span>{who}</span>
                                <span>{s.createdAt.toISOString().slice(0, 10)}</span>
                            </div>
                            <div>
                                <p className="text-sm uppercase tracking-wide opacity-70">Wants to see</p>
                                <p className="whitespace-pre-line text-base">{s.seeText}</p>
                            </div>
                            <div>
                                <p className="text-sm uppercase tracking-wide opacity-70">To fix</p>
                                <p className="whitespace-pre-line text-base">{s.fixText}</p>
                            </div>
                            <form action={toggleHelpful.bind(null, s.id)}>
                                <button
                                    className={`inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-shade-2 px-4 py-1.5 text-base transition-transform hover:-translate-y-0.5 ${marked ? "bg-shade-2 text-shade-1" : ""
                                        }`}
                                >
                                    {marked && <Check size={16} />}
                                    {marked ? "Marked helpful" : "Mark helpful"}
                                </button>
                            </form>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}