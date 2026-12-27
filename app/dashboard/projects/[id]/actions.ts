'use server'
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { getSession } from "@/lib/session";
import { EDITABLE_STATUSES } from "@/lib/project-status";
import { resolveSelection, setAttachments } from "@/lib/hackatime-projects";
import { submitForReview } from "@/lib/project-flow";
import { revalidatePath, updateTag } from "next/cache";

const GENERIC = "Something went wrong. Please try again.";

export type AttachState = { error?: string; saved?: boolean };
export type SubmitState = { error?: string };

export async function saveHackatimeProjects(
    projectId: number,
    _prev: AttachState,
    formData: FormData
): Promise<AttachState> {
    const user = await getSession();
    if (!user) redirect("/api/auth/login");

    try {
        const [row] = await db
            .select({ status: projects.status })
            .from(projects)
            .where(and(eq(projects.id, projectId), eq(projects.ownerId, user.id)))
            .limit(1);
        if (!row) return { error: "Project not found." };
        if (!EDITABLE_STATUSES.includes(row.status)) {
            return { error: "This project cannot be edited right now." };
        }

        const sel = await resolveSelection(user.id, formData.getAll("hackatime").map(String), projectId);
        if (!sel.ok) return { error: sel.error };

        await setAttachments(user.id, projectId, sel.names);
        updateTag(`hours-${projectId}`);
    } catch (err) {
        console.error("saveHackatimeProjects failed", err);
        return { error: GENERIC };
    }

    revalidatePath(`/dashboard/projects/${projectId}`);
    return { saved: true };
}

export async function submitProject(
    projectId: number,
    _prev: SubmitState,
    formData: FormData
): Promise<SubmitState> {
    const user = await getSession();
    if (!user) redirect("/api/auth/login");

    try {
        const res = await submitForReview(user.id, projectId, formData.get("eligible") === "on");
        if (!res.ok) return { error: res.error };
    } catch (err) {
        console.error("submitProject failed", err);
        return { error: GENERIC };
    }

    revalidatePath(`/dashboard/projects/${projectId}`);
    revalidatePath("/dashboard/projects");
    redirect(`/dashboard/projects/${projectId}`);
}