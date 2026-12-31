import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { EDITABLE_STATUSES } from "@/lib/project-status";
import EditProjectForm from "./edit-project-form";
import { requireUser } from "@/lib/dash-access";
import ScreenshotField from "./screenshot-field";

async function EditContent({ params }: { params: Promise<{ id: string }> }) {
    const user = await requireUser();

    const { id } = await params;
    if (!/^[1-9]\d{0,9}$/.test(id) || Number(id) > 2147483647) notFound();
    const projectId = Number(id);

    const [p] = await db
        .select()
        .from(projects)
        .where(and(eq(projects.id, projectId), eq(projects.ownerId, user.id)))
        .limit(1);
    if (!p) notFound();
    if (!EDITABLE_STATUSES.includes(p.status)) redirect(`/dashboard/projects/${projectId}`);

    return (
        <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 text-shade-2 sm:py-10">
            <h1 className="text-3xl font-bold sm:text-4xl">Edit project</h1>
            <ScreenshotField projectId={projectId} url={p.screenshotUrl} />
            <EditProjectForm
                projectId={projectId}
                defaults={{
                    name: p.name,
                    description: p.description ?? "",
                    repoUrl: p.repoUrl ?? "",
                    demoUrl: p.demoUrl ?? "",
                }}
            />
        </main>
    );
}

export default function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <Suspense fallback={<main className="mx-auto w-full max-w-2xl px-4 py-10 text-shade-2">Loading...</main>}>
            <EditContent params={params} />
        </Suspense>
    );
}