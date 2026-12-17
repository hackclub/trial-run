'use server'

import { redirect } from "next/navigation";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { getSession } from "@/lib/session";
import { resolveSelection, setAttachments } from "@/lib/hackatime-projects";

export type FormState = {
    errors?: Partial<Record<"name" | "description" | "repoUrl" | "demoUrl" | "hackatime" | "form", string>>;
    values?: Record<string, string>;
};

function httpUrl(value: string): string | null {
    try {
        const u = new URL(value);
        return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
    } catch {
        return null;
    }
}

export async function createProject(_prev: FormState, formData: FormData): Promise<FormState> {
    const user = await getSession();
    if (!user) redirect("/api/auth/login");

    const text = (k: string) => String(formData.get(k) ?? "").trim();
    const values = {
        name: text("name"),
        description: text("description"),
        repoUrl: text("repoUrl"),
        demoUrl: text("demoUrl"),
    };

    const errors: NonNullable<FormState["errors"]> = {};
    if (!values.name || values.name.length > 40) errors.name = "Enter a name up to 40 characters.";
    if (!values.description || values.description.length > 140)
        errors.description = "Enter a description up to 140 characters.";
    const repo = httpUrl(values.repoUrl);
    if (!repo || repo.length > 300) errors.repoUrl = "Enter a valid link starting with https://";
    const demo = httpUrl(values.demoUrl);
    if (!demo || demo.length > 300) errors.demoUrl = "Enter a valid link starting with https://";

    const sel = await resolveSelection(user.id, formData.getAll("hackatime").map(String));
    if (!sel.ok) errors.hackatime = sel.error;

    if (Object.keys(errors).length > 0) return { errors, values };

    let id: number;
    try {
        const [row] = await db
            .insert(projects)
            .values({
                ownerId: user.id,
                name: values.name,
                description: values.description,
                repoUrl: repo!,
                demoUrl: demo!,
            })
            .returning({ id: projects.id });
        id = row.id;
    } catch (err) {
        console.error("create project failed", err);
        return { errors: { form: "Something went wrong. Try again." }, values };
    }

    try {
        await setAttachments(user.id, id, sel.ok ? sel.names : []);
    } catch (err) {
        console.error("attach hackatime projects failed", err);
    }

    redirect(`/dashboard/projects/${id}`);
}