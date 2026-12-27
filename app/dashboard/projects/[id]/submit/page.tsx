import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { Check, X } from "lucide-react";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { getSession } from "@/lib/session";
import { targetFor } from "@/lib/project-flow";
import { getSubmitChecklist } from "@/lib/submit-check";
import SubmitForm from "./submit-form";

async function SubmitContent({ params }: { params: Promise<{ id: string }> }) {
    const user = await getSession();
    if (!user) redirect("/api/auth/login");

    const { id } = await params;
    if (!/^[1-9]\d{0,9}$/.test(id) || Number(id) > 2147483647) notFound();
    const projectId = Number(id);

    const [p] = await db
        .select()
        .from(projects)
        .where(and(eq(projects.id, projectId), eq(projects.ownerId, user.id)))
        .limit(1);
    if (!p) notFound();

    const target = targetFor(p.status, p.reviewStage);
    if (!target) redirect(`/dashboard/projects/${projectId}`);

    const { items, hours, blocked } = await getSubmitChecklist(user.id, p);
    const isFinal = target.kind === "final";
    const label = p.status === "needs_changes" ? "Resubmit" : isFinal ? "Submit for final review" : "Submit for review";

    return (
        <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-6 text-shade-2 sm:py-10">
            <Link href={`/dashboard/projects/${projectId}`} className="w-fit text-base underline underline-offset-4">
                Back to project
            </Link>
            <h1 className="text-3xl font-bold sm:text-4xl">{isFinal ? "Final review" : "Submit for review"}</h1>

            <section className="flex flex-col gap-3 rounded-3xl border-2 border-shade-2 p-6">
                <h2 className="text-2xl font-bold">{p.name}</h2>
                <p className="whitespace-pre-line text-base">{p.description}</p>
                <dl className="grid gap-2 text-base sm:grid-cols-2">
                    <div>
                        <dt className="text-sm uppercase tracking-wide opacity-70">Repository</dt>
                        <dd className="break-all">{p.repoUrl || "Not set"}</dd>
                    </div>
                    <div>
                        <dt className="text-sm uppercase tracking-wide opacity-70">Demo</dt>
                        <dd className="break-all">{p.demoUrl || "Not set"}</dd>
                    </div>
                    <div>
                        <dt className="text-sm uppercase tracking-wide opacity-70">Hours to submit</dt>
                        <dd className="text-lg">{hours === null ? "—" : `${hours}h`}</dd>
                    </div>
                </dl>
                <p className="text-sm opacity-70">
                    Your hours are frozen the moment you submit. Time you code afterwards is not added to THIS submission.
                </p>
            </section>

            <section className="flex flex-col gap-3 rounded-3xl border-2 border-shade-2 p-6">
                <h2 className="text-xl font-bold">Checklist</h2>
                <ul className="flex flex-col gap-3">
                    {items.map((item) => (
                        <li key={item.label} className="flex items-start gap-3 text-base">
                            <span
                                className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-shade-2 ${item.ok ? "bg-shade-2 text-shade-1" : ""
                                    }`}
                            >
                                {item.ok ? <Check size={14} /> : <X size={14} />}
                            </span>
                            <span>
                                {item.label}
                                {!item.ok && item.fix && (
                                    <>
                                        {" "}
                                        <Link href={item.fix.href} className="underline underline-offset-4">
                                            {item.fix.text}
                                        </Link>
                                    </>
                                )}
                            </span>
                        </li>
                    ))}
                </ul>
            </section>

            <SubmitForm projectId={projectId} label={label} blocked={blocked} />
        </main>
    );
}

export default function SubmitPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <Suspense fallback={<main className="mx-auto w-full max-w-2xl px-4 py-10 text-shade-2">Loading...</main>}>
            <SubmitContent params={params} />
        </Suspense>
    );
}