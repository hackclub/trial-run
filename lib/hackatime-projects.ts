import "server-only";
import { and, eq, notInArray } from "drizzle-orm";
import { db } from "@/db";
import { projectHackatimeProjects as links } from "@/db/schema";
import { getHackatimeProjects } from "@/lib/hackatime";

export type PickerProject = { name: string; hours: number };
export type PickerData =
    | { linked: false }
    | { linked: true; projects: PickerProject[]; selected: string[] };

const toHours = (seconds: number) => Math.round((seconds / 3600) * 10) / 10;

export async function getAttachedNames(projectId: number): Promise<string[]> {
    const rows = await db
        .select({ name: links.hackatimeProject })
        .from(links)
        .where(eq(links.projectId, projectId));
    return rows.map((r) => r.name);
}

export async function getPickerData(ownerId: string, projectId?: number): Promise<PickerData> {
    const [list, rows] = await Promise.all([
        getHackatimeProjects(ownerId),
        db
            .select({ projectId: links.projectId, name: links.hackatimeProject })
            .from(links)
            .where(eq(links.ownerId, ownerId)),
    ]);

    if (!list) return { linked: false };

    const takenElsewhere = new Set(rows.filter((r) => r.projectId !== projectId).map((r) => r.name));
    const selected = rows.filter((r) => r.projectId === projectId).map((r) => r.name);

    const projects: PickerProject[] = list
        .filter((p) => !takenElsewhere.has(p.name))
        .map((p) => ({ name: p.name, hours: toHours(p.seconds) }));

    for (const name of selected) {
        if (!projects.some((p) => p.name === name)) projects.push({ name, hours: 0 });
    }

    projects.sort((a, b) => b.hours - a.hours || a.name.localeCompare(b.name));
    return { linked: true, projects, selected };
}

export async function resolveSelection(
    ownerId: string,
    requested: string[],
    projectId?: number
): Promise<{ ok: true; names: string[] } | { ok: false; error: string }> {
    const names = [...new Set(requested.map((n) => n.trim()).filter(Boolean))];
    if (names.length === 0) return { ok: true, names };
    if (names.length > 20) return { ok: false, error: "Pick up to 20 Hackatime projects." };

    const data = await getPickerData(ownerId, projectId);

    if (!data.linked) {
        return { ok: false, error: "Could not load your Hackatime projects. Link Hackatime and try again." };
    }

    const allowed = new Set(data.projects.map((p) => p.name));
    if (names.some((n) => !allowed.has(n))) {
        return {
            ok: false,
            error: "One of those Hackatime projects is not available. It may already be attached to another project.",
        };
    }

    return { ok: true, names };
}

export async function setAttachments(ownerId: string, projectId: number, names: string[]) {
    await db
        .delete(links)
        .where(
            and(
                eq(links.projectId, projectId),
                names.length ? notInArray(links.hackatimeProject, names) : undefined
            )
        );

    if (names.length) {
        await db
            .insert(links)
            .values(names.map((hackatimeProject) => ({ projectId, ownerId, hackatimeProject })))
            .onConflictDoNothing();
    }

}