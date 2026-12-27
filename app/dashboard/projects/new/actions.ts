'use server'

import { redirect } from "next/navigation";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { getSession } from "@/lib/session";
import { validateFields, type FieldErrors } from "@/lib/project-fields";
import { resolveSelection, setAttachments } from "@/lib/hackatime-projects";

export type FormState = { errors?: FieldErrors };

export async function createProject(_prev: FormState, formData: FormData): Promise<FormState> {
    const user = await getSession();
    if (!user) redirect("/api/auth/login");

    const parsed = validateFields(formData);
    const sel = await resolveSelection(user.id, formData.getAll("hackatime").map(String));

    if (!parsed.ok || !sel.ok) {
        return {
            errors: {
                ...(parsed.ok ? {} : parsed.errors),
                ...(sel.ok ? {} : { hackatime: sel.error }),
            },
        };
    }

    let id: number;
    try {
        const [row] = await db
            .insert(projects)
            .values({ ownerId: user.id, ...parsed.data })
            .returning({ id: projects.id });
        id = row.id;
    } catch (err) {
        console.error("createProject failed", err);
        return { errors: { form: "Something went wrong. Please try again." } };
    }

    try {
        await setAttachments(user.id, id, sel.names);
    } catch (err) {
        console.error("attach hackatime projects failed", err);
    }

    redirect(`/dashboard/projects/${id}`);
}