'use server'

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { getSession } from "@/lib/session";
import { EDITABLE_STATUSES } from "@/lib/project-status";
import { resolveSelection, setAttachments } from "@/lib/hackatime-projects";

export type AttachState = { error?: string; saved?: boolean };


export async function saveHackatimeProjects(
    projectId: number,
    _prev: AttachState,
    formData: FormData
): Promise<AttachState> {

    const user = await getSession();
    if (!user) redirect("/api/auth/login");

    const [row] = await db
        .select({ status: projects.status })
        .from(projects)
        .where(and(eq(projects.id, projectId), eq(projects.ownerId, user.id)))
        .limit(1);

    if (!row) return { error: "Project not found" };
    if (!EDITABLE_STATUSES.includes(row.status)) {
        return { error: "This project cant be edited right now." };
    }

    const sel = await resolveSelection(user.id, formData.getAll("hackatime").map(String), projectId);
    if (!sel.ok) return { error: sel.error };

    await setAttachments(user.id, projectId, sel.names);
    revalidatePath(`/dashboard/projects/${projectId}`);
    return ({ saved: true });
}