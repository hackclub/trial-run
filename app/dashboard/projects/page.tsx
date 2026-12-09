import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { getSession } from "@/lib/session";
import { getProjects } from "@/lib/projects";
import ProjectCard from "./project-card";

async function ProjectsContent() {
    const user = await getSession();
    if (!user) redirect("/api/auth/login");

    const projects = await getProjects();

    return (
        <main className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col gap-4 sm:gap-6">
            <h1 className="shrink-0 text-[clamp(2.5rem,12vw,4rem)] leading-none text-shade-2">
                Projects
            </h1>

            <div className="grid min-h-0 flex-1 grid-cols-1 content-start gap-4 overflow-y-auto p-2 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                <Link
                    href="/dashboard/projects/new"
                    className="group min-h-60 rounded-3xl border-4 border-dashed border-shade-3 p-6 text-shade-3 flex flex-col items-center justify-center gap-3 transition-all duration-300 ease-out hover:bg-shade-3 hover:text-shade-1"
                >
                    <Plus size={48} />
                    <span className="text-2xl sm:text-3xl font-bold">New project</span>
                </Link>

                {projects.map((p, i) => (
                    <ProjectCard key={p.id} project={p} index={i} />
                ))}
            </div>
        </main>
    );
}

export default function ProjectsPage() {
    return (
        <Suspense fallback={null}>
            <ProjectsContent />
        </Suspense>
    );
}