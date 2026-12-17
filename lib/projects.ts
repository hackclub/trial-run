import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { projects, type ProjectStatus } from "@/db/schema";

import { EDITABLE_STATUSES, isNegative } from "@/lib/project-status";
import { getLatestSnapshot, getProjectHours, toHours } from "@/lib/hours";

export const HUNT_TARGET = 5;

export type Status = ProjectStatus;

export type Rejection = {
    from: "first_review" | "final_review";
    reason: string;
};

export type Project = {
    id: number;
    name: string;
    description: string;
    status: Status;
    hours: number | null;
    huntsGiven: number;
    suggestionsReceived: number;
    rejection?: Rejection;
};

export type PublicProject = Pick<
    Project,
    "id" | "name" | "description" | "hours" | "huntsGiven" | "suggestionsReceived"
>;

export type ProjectView =
    | { isOwner: true; project: Project }
    | { isOwner: false; project: PublicProject };

type Row = typeof projects.$inferSelect;

const huntStats = { huntsGiven: 0, suggestionsReceived: 0 };

function toProject(r: Row, hours: number | null): Project {
    return {
        id: r.id,
        name: r.name,
        description: r.description,
        status: r.status,
        hours,
        ...huntStats,
        rejection:
            isNegative(r.status) && r.reviewStage
                ? { from: r.reviewStage, reason: r.reviewReason ?? "No reason was given." }
                : undefined,
    };
}

export async function getProjects(ownerId: string): Promise<Project[]> {
    const rows = await db
        .select()
        .from(projects)
        .where(eq(projects.ownerId, ownerId))
        .orderBy(desc(projects.createdAt));

    const hoursList = await Promise.all(
        rows.map((r) => getProjectHours(ownerId, r.id, EDITABLE_STATUSES.includes(r.status)))
    );

    return rows.map((r, i) => toProject(r, hoursList[i]));
}

function parseId(raw: string): number | null {
    if (!/^[1-9]\d{0,9}$/.test(raw)) return null;
    const n = Number(raw);
    return n <= 2147483647 ? n : null;
}

export async function getProject(viewerId: string, rawId: string): Promise<ProjectView | null> {
    const id = parseId(rawId);
    if (id === null) return null;

    const [row] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
    if (!row) return null;

    if (row.ownerId === viewerId) return { isOwner: true, project: toProject(row, null) };

    const snap = await getLatestSnapshot(id);

    return {
        isOwner: false,
        project: {
            id: row.id,
            name: row.name,
            description: row.description,
            hours: snap ? toHours(snap.totalSeconds) : null,
            ...huntStats,
        },
    };
}