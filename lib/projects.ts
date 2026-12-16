import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { projects, type ProjectStatus } from "@/db/schema";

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
    hours: number;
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

// Placeholders: hours = item 9, hunts and suggestions = the hunt tier
const stats = { hours: 0, huntsGiven: 0, suggestionsReceived: 0 };

function toProject(r: Row): Project {
    return {
        id: r.id,
        name: r.name,
        description: r.description,
        status: r.status,
        ...stats,
        rejection: r.reviewStage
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
    return rows.map(toProject);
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

    if (row.ownerId === viewerId) return { isOwner: true, project: toProject(row) };

    return {
        isOwner: false,
        project: { id: row.id, name: row.name, description: row.description, ...stats },
    };
}