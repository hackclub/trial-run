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

    const projects = await getProjects(user.id);

    return (
        <main className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col gap-4 sm:gap-6">
            <div className="flex items-center justify-between">
                <h1 className="shrink-0 text-[clamp(2.5rem,12vw,4rem)] leading-none text-shade-2">
                    Projects
                </h1>
                <Link
                    href="/dashboard/projects/new"
                    className="group rounded-2xl border-2 border-shade-3 p-2 text-shade-3 flex items-center justify-center gap-3 transition-all duration-300 ease-out hover:bg-shade-3 hover:text-shade-1"
                >
                    <Plus size={24} />
                    <span className="text-lg">New project</span>
                </Link>
            </div>
            {projects.length === 0 ? (
                <p className="self-center text-xl text-shade-3">
                    No projects yet. Hit new project to start your first one!!!!!!!!!
                </p>
            ) :
                <div className="grid min-h-0 flex-1 grid-cols-1 content-start gap-4 overflow-y-auto p-2 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">

                    {projects.map((p, i) => (
                        <ProjectCard key={p.id} project={p} index={i} />
                    ))}
                </div>
            }

        </main>
    );
}

function ProjectsSkeleton() {
    return (
        <main className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col gap-4 sm:gap-6">
            <div className="h-14 w-56 animate-pulse rounded-2xl bg-shade-2/30" />
            <div className="grid grid-cols-1 gap-4 p-2 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                {Array.from({ length: 3 }, (_, i) => (
                    <div key={i} className="min-h-60 animate-pulse rounded-3xl bg-shade-2/30" />
                ))}
            </div>
        </main>
    );
}

export default function ProjectsPage() {
    return (
        <Suspense fallback={<ProjectsSkeleton />}>
            <ProjectsContent />
        </Suspense>
    );
}