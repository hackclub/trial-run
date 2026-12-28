'use server'

import { redirect } from "next/navigation";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { requireUser } from "@/lib/dash-access";
import { validateFields, type FieldErrors } from "@/lib/project-fields";
import { resolveSelection, setAttachments } from "@/lib/hackatime-projects";

export type FormValues = {
    name: string;
    description: string;
    repoUrl: string;
    demoUrl: string;
};

export type FormState = { errors?: FieldErrors; values?: FormValues };

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "");

export async function createProject(_prev: FormState, formData: FormData): Promise<FormState> {
    const user = await requireUser();

    const values: FormValues = {
        name: text(formData, "name"),
        description: text(formData, "description"),
        repoUrl: text(formData, "repoUrl"),
        demoUrl: text(formData, "demoUrl"),
    };

    const parsed = validateFields(formData);
    const sel = await resolveSelection(user.id, formData.getAll("hackatime").map(String));

    if (!parsed.ok || !sel.ok) {
        return {
            values,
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
        return { values, errors: { form: "Something went wrong. Please try again." } };
    }

    try {
        await setAttachments(user.id, id, sel.names);
    } catch (err) {
        console.error("attach hackatime projects failed", err);
    }

    redirect(`/dashboard/projects/${id}`);
}