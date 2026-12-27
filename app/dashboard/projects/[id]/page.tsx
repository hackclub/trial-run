import { Suspense } from "react";
import Link from "next/link";
import { Check, Clock, Sword, Lightbulb, TriangleAlert } from "lucide-react";
import { getSession } from "@/lib/session";
import { notFound, redirect } from "next/navigation";
import { HUNT_TARGET, getProject, type Project } from "@/lib/projects";
import { huntComplete, isNegative, stepIndex, steps, EDITABLE_STATUSES } from "@/lib/project-status";
import Pips from "@/app/_components/pips";
import PublicProjectView from "./public-project-view";

import { getAttachedNames, getPickerData } from "@/lib/hackatime-projects";
import HackatimeSection from "./hackatime-section";
import HoursStat from "./hours-stat";

type Props = { params: Promise<{ id: string }> };

async function ProjectContent({ params }: Props) {
    const user = await getSession();
    if (!user) redirect("/api/auth/login");

    const { id } = await params;
    const view = await getProject(user.id, id);
    if (!view) notFound();
    if (!view.isOwner) return <PublicProjectView project={view.project} />;

    const baseProject = view.project;

    const project = view.project;
    const editable = EDITABLE_STATUSES.includes(baseProject.status);


    const current = stepIndex(project);

    const [attached, picker] = await Promise.all([
        getAttachedNames(project.id),
        editable ? getPickerData(user.id, project.id) : Promise.resolve(null),
    ]);

    const rejected = isNegative(project.status);
    const approved = project.status === "approved";

    return (
        <main className="mx-auto w-full max-w-5xl flex flex-col gap-6 sm:gap-8">

            <header className="flex items-baseline justify-between">
                <div>
                    <h1 className="text-[clamp(2.5rem,12vw,4rem)] leading-none text-shade-3 text-shadow-md text-shadow-shade-2 wrap-break-word">
                        {project.name}
                    </h1>
                    <p className="text-lg sm:text-2xl font-light text-shade-2">{project.description}</p>
                </div>
                {editable && (
                    <Link
                        href={`/dashboard/projects/${project.id}/edit`}
                        className="rounded-2xl border-2 border-shade-2 px-4 py-1.5 text-shade-2 text-2xl transition-transform hover:-translate-y-1"
                    >
                        Edit
                    </Link>
                )}
            </header>

            <section className="rounded-3xl border-2 border-shade-2 bg-shade-1 p-4 sm:p-6 text-shade-2">

                <ol className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3">
                    {steps.map((label, i) => {
                        const isCurrent = i === current;
                        const done = i < current || (approved && isCurrent);
                        const style = done
                            ? "bg-shade-3 text-shade-1"
                            : isCurrent
                                ? "bg-shade-2 text-shade-1"
                                : "border-2 border-shade-2 text-shade-2";

                        return (
                            <li
                                key={label}
                                aria-current={isCurrent ? "step" : undefined}
                                className={`rounded-2xl p-3 text-center ${style}`}
                            >
                                <span className="grid h-8 place-items-center">
                                    {done ? (
                                        <Check size={24} />
                                    ) : isCurrent && rejected ? (
                                        <TriangleAlert size={24} />
                                    ) : (
                                        <span className="text-2xl font-black">{i + 1}</span>
                                    )}
                                </span>
                                <span className="block text-sm sm:text-base font-bold">{label}</span>
                            </li>
                        );
                    })}
                </ol>
            </section>

            <StatusPanel project={project} />
            <HackatimeSection projectId={project.id} editable={editable} attached={attached} picker={picker} />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                <section className="flex items-center gap-4 rounded-3xl bg-shade-3 p-5 text-shade-1">
                    <Clock size={36} />
                    <div>
                        <p className="text-3xl font-black">
                            <Suspense fallback={<span className="opacity-50">…</span>}>
                                <HoursStat userId={user.id} projectId={project.id} editable={editable} />
                            </Suspense>
                        </p>
                        <p className="text-sm sm:text-base">Time tracked</p>
                    </div>
                </section>
                <section className="flex items-center gap-4 rounded-3xl bg-shade-2 p-5 text-shade-1">
                    <Lightbulb size={36} />
                    <div>
                        <p className="text-3xl font-black">{project.suggestionsReceived}</p>
                        <p className="text-sm sm:text-base">Suggestions received</p>
                    </div>
                </section>
                <section className="flex items-center gap-4 rounded-3xl bg-shade-3 p-5 text-shade-1">
                    <Sword size={36} />
                    <div>
                        <p className="text-3xl font-black">{project.huntsGiven}</p>
                        <p className="text-sm sm:text-base">Projects hunted</p>
                    </div>
                </section>
            </div>
        </main>
    );
}


function PanelBody({ p, btn, inset }: { p: Project; btn: string; inset: string }) {
    const title = "text-2xl sm:text-3xl font-bold";
    const text = "text-base sm:text-lg";

    switch (p.status) {
        case "building":
            return (
                <div className="flex items-center justify-between">
                    <div className="flex flex-col items-start gap-2">
                        <h2 className={title}>Keep working</h2>
                        <p className={text}>
                            Submit when your project is ready!
                        </p>
                    </div>
                    <Link
                        href={`/dashboard/projects/${p.id}/submit`}
                        className="rounded-2xl bg-shade-1 px-5 py-2 text-lg text-shade-2 transition-transform hover:-translate-y-1"
                    >
                        Ship Project
                    </Link>
                </div>
            );

        case "first_review":
            return (
                <>
                    <h2 className={title}>Awaiting first review</h2>
                    <p className={text}>
                        A reviewer is looking at your project. It's currently locked while you wait.
                    </p>
                </>
            );

        case "needs_changes": {
            const first = p.rejection?.from !== "final_review";
            return (
                <>
                    <h2 className={title}>Changes requested</h2>
                    <p className={text}>at the {first ? "first" : "final"} review, please make the required changes and reship.</p>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                        <p className={`min-w-0 flex-1 rounded-2xl p-4 ${text} ${inset}`}>
                            {p.rejection?.reason ?? "No reason was given."}
                        </p>
                        <Link
                            href={`/dashboard/projects/${p.id}/submit`}
                            className="rounded-2xl bg-shade-1 px-5 py-2 text-lg text-shade-2 transition-transform hover:-translate-y-1"
                        >
                            Submit
                        </Link>
                    </div>
                </>
            );
        }

        case "rejected":
            return (
                <>
                    <h2 className={title}>Rejected</h2>
                    <p className={text}>This project cannot be resubmitted.</p>
                    <p className={`rounded-2xl p-4 ${text} ${inset}`}>
                        {p.rejection?.reason ?? "No reason was given."}
                    </p>
                </>
            );

        case "hunting": {
            const ready = huntComplete(p);
            return (
                <>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex flex-col items-start">
                            <h2 className={title}>Time to hunt</h2>
                            <p className={text}>
                                Hunt {HUNT_TARGET} other projects and collect {HUNT_TARGET} suggestions on yours to move on.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link href="/dashboard/hunt" className={btn}>Go hunting</Link>
                        </div>
                    </div>
                    <div className={`flex flex-col gap-3 rounded-2xl p-4 ${inset}`}>
                        <div className="flex items-center justify-between gap-4">
                            <span>Projects you have hunted</span>
                            <span className="inline-flex items-center gap-3 font-bold">
                                {p.huntsGiven}/{HUNT_TARGET}
                                <Pips value={p.huntsGiven} />
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                            <span>Suggestions received</span>
                            <span className="inline-flex items-center gap-3 font-bold">
                                {p.suggestionsReceived}/{HUNT_TARGET}
                                <Pips value={p.suggestionsReceived} />
                            </span>
                        </div>
                    </div>

                </>
            );
        }

        case "upgrading":
            return (
                <div className="flex items-center justify-between">
                    <div className="flex flex-col items-start gap-2 max-w-[70%]">
                        <h2 className={title}>Upgrade it</h2>
                        <p className={text}>
                            Apply the suggestions you liked most, then send it back for final review. You have {" "}
                            {p.suggestionsReceived} to choose from.
                        </p>
                    </div>
                    <Link
                        href={`/dashboard/projects/${p.id}/submit`}
                        className="rounded-2xl bg-shade-1 px-5 py-2 text-lg text-shade-2 transition-transform hover:-translate-y-1"
                    >
                        Ship Project
                    </Link>
                </div>
            );

        case "final_review":
            return (
                <>
                    <h2 className={title}>In final review</h2>
                    <p className={text}>
                        One last look. If it is approved, your hours are awarded and you can spend them in the shop!! ;)
                    </p>
                </>
            );

        case "approved":
            return (
                <>
                    <h2 className={title}>Approved!</h2>
                    <p className="text-4xl sm:text-5xl font-black">{p.hours}h awarded</p>
                    <p className={text}>Your hours are ready to spend!!!!!</p>
                    <Link href="/dashboard/shop" className={btn}>Go to the shop</Link>
                </>
            );
    }
}

function StatusPanel({ project }: { project: Project }) {
    const rejected = project.status === "rejected";

    const panel = rejected ? "border-2 border-shade-2 bg-shade-2 text-shade-1" : "bg-shade-2 text-shade-1";
    const inset = "bg-shade-1 text-shade-2";
    const btn = `inline-flex w-fit items-center rounded-2xl px-5 py-3 text-lg sm:text-xl transition-transform hover:-translate-y-1 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${inset}`;

    return (
        <section className={`flex flex-col gap-2 rounded-3xl p-4 sm:p-6 ${panel}`}>
            <PanelBody p={project} btn={btn} inset={inset} />
        </section>
    );
}

export default function ProjectPage({ params }: Props) {
    return (
        <Suspense fallback={null}>
            <ProjectContent params={params} />
        </Suspense>
    );
}