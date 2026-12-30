import "server-only";
import { count, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { projects, suggestions, users, type ProjectStatus } from "@/db/schema";

import { EDITABLE_STATUSES, isNegative } from "@/lib/project-status";
import { getLatestSnapshot, getProjectHours, toHours } from "@/lib/hours";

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
    huntCredit: number;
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

async function ownerStats(ownerId: string) {
    const [given, credit] = await Promise.all([
        db.select({ n: count() }).from(suggestions).where(eq(suggestions.hunterId, ownerId)),
        db.select({ credit: users.huntCredit }).from(users).where(eq(users.id, ownerId)).limit(1),
    ]);
    return { huntsGiven: given[0].n, huntCredit: credit[0]?.credit ?? 0 };
}
async function receivedByProject(ids: number[]) {
    if (ids.length === 0) return new Map<number, number>();
    const rows = await db
        .select({ id: suggestions.projectId, n: count() })
        .from(suggestions)
        .where(inArray(suggestions.projectId, ids))
        .groupBy(suggestions.projectId);
    return new Map(rows.map((r) => [r.id, r.n]));
}

function toProject(
    r: Row,
    hours: number | null,
    stats: { huntsGiven: number; huntCredit: number; suggestionsReceived: number }
): Project {
    return {
        id: r.id,
        name: r.name,
        description: r.description,
        status: r.status,
        hours,
        ...stats,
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

    const [hoursList, stats, received] = await Promise.all([
        Promise.all(rows.map((r) => getProjectHours(ownerId, r.id, EDITABLE_STATUSES.includes(r.status)))),
        ownerStats(ownerId),
        receivedByProject(rows.map((r) => r.id)),
    ]);

    return rows.map((r, i) =>
        toProject(r, hoursList[i], { ...stats, suggestionsReceived: received.get(r.id) ?? 0 })
    );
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

    const [stats, received, snap] = await Promise.all([
        ownerStats(row.ownerId),
        receivedByProject([id]),
        getLatestSnapshot(id),
    ]);
    const suggestionsReceived = received.get(id) ?? 0;
    const frozenHours = snap ? toHours(snap.totalSeconds) : null;

    if (row.ownerId === viewerId) {
        const hours = EDITABLE_STATUSES.includes(row.status) ? null : frozenHours;
        return { isOwner: true, project: toProject(row, hours, { ...stats, suggestionsReceived }) };
    }

    return {
        isOwner: false,
        project: {
            id: row.id,
            name: row.name,
            description: row.description,
            hours: frozenHours,
            huntsGiven: stats.huntsGiven,
            suggestionsReceived,
        },
    };
}