import "server-only";
import { and, count, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { projects, suggestions, users } from "@/db/schema";
import { HUNT } from "@/lib/hunt-config";
import { countUnhunted } from "@/lib/hunt";

async function receivedCount(projectId: number) {
    const [{ n }] = await db.select({ n: count() }).from(suggestions).where(eq(suggestions.projectId, projectId));
    return n;
}

export async function getHuntProgress(ownerId: string, projectId: number) {
    const [u] = await db.select({ credit: users.huntCredit }).from(users).where(eq(users.id, ownerId)).limit(1);
    const credit = u?.credit ?? 0;
    const received = await receivedCount(projectId);
    const unhunted = await countUnhunted(ownerId);

    return {
        credit,
        received,
        receiveNeeded: HUNT.receive,
        need: Math.min(HUNT.give, credit + unhunted),
        giveDone: credit >= HUNT.give || unhunted === 0,
    };
}

export async function tryAdvance(projectId: number): Promise<boolean> {
    const [p] = await db
        .select({ ownerId: projects.ownerId, status: projects.status })
        .from(projects)
        .where(eq(projects.id, projectId))
        .limit(1);
    if (!p || p.status !== "hunting") return false;

    const progress = await getHuntProgress(p.ownerId, projectId);
    if (progress.received < HUNT.receive || !progress.giveDone) return false;

    const spend = Math.min(HUNT.give, progress.credit);
    if (spend > 0) {
        const paid = await db
            .update(users)
            .set({ huntCredit: sql`${users.huntCredit} - ${spend}` })
            .where(and(eq(users.id, p.ownerId), gte(users.huntCredit, spend)))
            .returning({ id: users.id });
        if (paid.length === 0) return false;
    }

    const moved = await db
        .update(projects)
        .set({ status: "upgrading" })
        .where(and(eq(projects.id, projectId), eq(projects.status, "hunting")))
        .returning({ id: projects.id });

    if (moved.length === 0) {
        if (spend > 0) {
            await db
                .update(users)
                .set({ huntCredit: sql`least(${users.huntCredit} + ${spend}, ${HUNT.creditCap})` })
                .where(eq(users.id, p.ownerId));
        }
        return false;
    }
    return true;
}


export async function advanceAfterHunt(hunterId: string, targetId: number): Promise<number[]> {
    const mine = await db
        .select({ id: projects.id })
        .from(projects)
        .where(and(eq(projects.ownerId, hunterId), eq(projects.status, "hunting")));

    const ids = [targetId, ...mine.map((m) => m.id).filter((id) => id !== targetId)];
    const moved: number[] = [];
    for (const id of ids) {
        if (await tryAdvance(id)) moved.push(id);
    }
    return moved;
}