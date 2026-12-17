import Link from "next/link";
import { ArrowLeft, Clock, Sword, Lightbulb } from "lucide-react";
import type { PublicProject } from "@/lib/projects";

export default function PublicProjectView({ project }: { project: PublicProject }) {
    return (
        <main className="mx-auto w-full max-w-3xl flex flex-col gap-6 sm:gap-8">
            <Link
                href="/dashboard/projects"
                className="inline-flex w-fit items-center gap-2 text-shade-2 text-lg hover:-translate-x-1 transition-transform"
            >
                <ArrowLeft size={22} />
                Projects
            </Link>

            <header className="flex flex-col gap-2">
                <h1 className="text-[clamp(2.5rem,12vw,4rem)] leading-none text-shade-3 text-shadow-md text-shadow-shade-2 wrap-break-word">
                    {project.name}
                </h1>
                <p className="text-lg sm:text-2xl font-light text-shade-2">{project.description}</p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                <section className="flex items-center gap-4 rounded-3xl bg-shade-3 p-5 text-shade-1">
                    <Clock size={36} />
                    <div>
                        <p className="text-3xl font-black">{project.hours}h</p>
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