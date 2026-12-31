import "server-only";
import { and, asc, count, desc, eq, gt, inArray, ne, notExists, sql } from "drizzle-orm";
import { db } from "@/db";
import { huntSkips, projects, suggestions, users } from "@/db/schema";
import { HUNTABLE_STATUSES } from "@/lib/hunt-config";

export async function canHunt(userId: string) {
    const [u] = await db
        .select({ role: users.role, credit: users.huntCredit })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);
    if (!u) return { allowed: false, credit: 0 };
    if (u.role === "admin") return { allowed: true, credit: u.credit };

    const [{ n }] = await db.select({ n: count() }).from(projects).where(eq(projects.ownerId, userId));
    return { allowed: n > 0, credit: u.credit };
}

function inMyPool(userId: string) {
    return and(
        ne(projects.ownerId, userId),
        inArray(projects.status, [...HUNTABLE_STATUSES]),
        notExists(
            db
                .select({ one: sql`1` })
                .from(suggestions)
                .where(and(eq(suggestions.projectId, projects.id), eq(suggestions.hunterId, userId)))
        )
    );
}

export async function getNextTarget(userId: string) {
    const received = sql<number>`(select count(*)::int from ${suggestions} where ${suggestions.projectId} = ${projects.id})`;

    const [row] = await db
        .select({
            id: projects.id,
            name: projects.name,
            description: projects.description,
            screenshotUrl: projects.screenshotUrl,
            repoUrl: projects.repoUrl,
            demoUrl: projects.demoUrl,
        })
        .from(projects)
        .leftJoin(huntSkips, and(eq(huntSkips.projectId, projects.id), eq(huntSkips.userId, userId)))
        .where(inMyPool(userId))
        .orderBy(
            sql`(${huntSkips.skippedAt} is not null)`,
            sql`${huntSkips.skippedAt} asc`,
            sql`(${projects.status} = 'hunting') desc`,
            asc(received),
            asc(projects.id)
        )
        .limit(1);
    return row ?? null;
}

export async function isHuntable(userId: string, projectId: number) {
    const [row] = await db
        .select({ id: projects.id })
        .from(projects)
        .where(and(eq(projects.id, projectId), inMyPool(userId)))
        .limit(1);
    return Boolean(row);
}

export async function getSkipStreak(userId: string) {
    const [last] = await db
        .select({ at: suggestions.createdAt })
        .from(suggestions)
        .where(eq(suggestions.hunterId, userId))
        .orderBy(desc(suggestions.createdAt))
        .limit(1);

    const [{ n }] = await db
        .select({ n: count() })
        .from(huntSkips)
        .where(and(eq(huntSkips.userId, userId), last ? gt(huntSkips.skippedAt, last.at) : undefined));
    return n;
}

export async function countUnhunted(userId: string) {
    const [{ n }] = await db.select({ n: count() }).from(projects).where(inMyPool(userId));
    return n;
}