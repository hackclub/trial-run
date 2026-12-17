'use server'

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { getSession } from "@/lib/session";
import { EDITABLE_STATUSES } from "@/lib/project-status";
import { validateFields, type FieldErrors } from "@/lib/project-fields";

export type EditState = { errors?: FieldErrors };

export async function updateProject(projectId: number, _prev: EditState, formData: FormData): Promise<EditState> {
    const user = await getSession();
    if (!user) redirect("/api/auth/login");

    const parsed = validateFields(formData);
    if (!parsed.ok) return { errors: parsed.errors };

    try {
        const updated = await db
            .update(projects)
            .set(parsed.data)
            .where(
                and(
                    eq(projects.id, projectId),
                    eq(projects.ownerId, user.id),
                    inArray(projects.status, EDITABLE_STATUSES)
                )
            )
            .returning({ id: projects.id });

        if (updated.length === 0) {
            return { errors: { form: "This project cannot be edited right now." } };
        }
    } catch (err) {
        console.error("updateProject failed", err);
        return { errors: { form: "Something went wrong. Please try again." } };
    }

    revalidatePath(`/dashboard/projects/${projectId}`);
    revalidatePath(`/dashboard/projects/${projectId}/edit`);
    revalidatePath("/dashboard/projects");
    redirect(`/dashboard/projects/${projectId}`);
}