import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { hackatimeConnections, hourSnapshots } from "@/db/schema";
import { HACKATIME_BASE, getHackatimeToken } from "@/lib/hackatime";
import { getAttachedNames } from "@/lib/hackatime-projects";

export type HourLine = { project: string; seconds: number; aiSeconds: number };
export type HoursResult = {
    lines: HourLine[];
    totalSeconds: number;
    aiSeconds: number;
    banned: boolean;
    cutoff: Date;
};

export const toHours = (seconds: number) => Math.round((seconds / 3600) * 10) / 10;

async function fetchOne(
    token: string,
    name: string,
    startEpoch: number,
    endEpoch: number
): Promise<(HourLine & { banned: boolean }) | null> {
    const url = new URL(`${HACKATIME_BASE}/api/v1/authenticated/project_time`);
    url.searchParams.set("projects", name);
    url.searchParams.set("start_date", String(startEpoch));
    url.searchParams.set("end_date", String(endEpoch));

    try {
        const res = await fetch(url, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
            signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) {
            console.error("hackatime project_time failed", res.status, name);
            return null;
        }
        const data = (await res.json()) as { total_seconds?: number; ai_seconds?: number; banned?: boolean };
        return {
            project: name,
            seconds: Math.max(0, Math.round(Number(data.total_seconds) || 0)),
            aiSeconds: Math.max(0, Math.round(Number(data.ai_seconds) || 0)),
            banned: Boolean(data.banned),
        };
    } catch (err) {
        console.error("hackatime project_time threw", name, err);
        return null;
    }
}

export async function computeHours(userId: string, names: string[]): Promise<HoursResult | null> {
    const cutoff = new Date();
    const empty: HoursResult = { lines: [], totalSeconds: 0, aiSeconds: 0, banned: false, cutoff };
    if (names.length === 0) return empty;

    const token = await getHackatimeToken(userId);
    const start = process.env.HOURS_START_DATE;
    if (!token || !start) return null;

    const startEpoch = Math.floor(new Date(start).getTime() / 1000);
    const endEpoch = Math.floor(cutoff.getTime() / 1000);
    if (!Number.isFinite(startEpoch) || endEpoch <= startEpoch) return empty;

    const results = await Promise.all(names.map((n) => fetchOne(token, n, startEpoch, endEpoch)));
    if (results.some((r) => r === null)) return null;

    const rows = results as (HourLine & { banned: boolean })[];
    return {
        lines: rows.map(({ project, seconds, aiSeconds }) => ({ project, seconds, aiSeconds })),
        totalSeconds: rows.reduce((s, l) => s + l.seconds, 0),
        aiSeconds: rows.reduce((s, l) => s + l.aiSeconds, 0),
        banned: rows.some((l) => l.banned),
        cutoff,
    };
}

export async function getLatestSnapshot(projectId: number) {
    const [row] = await db
        .select()
        .from(hourSnapshots)
        .where(eq(hourSnapshots.projectId, projectId))
        .orderBy(desc(hourSnapshots.takenAt))
        .limit(1);
    return row ?? null;
}

async function liveSeconds(userId: string, projectId: number): Promise<number> {
    "use cache";
    cacheLife({ stale: 60, revalidate: 60, expire: 300 });
    cacheTag(`hours-${projectId}`);

    const live = await computeHours(userId, await getAttachedNames(projectId));
    if (!live) throw new Error("hackatime unavailable");
    return live.totalSeconds;
}

export async function getProjectHours(
    userId: string,
    projectId: number,
    editable: boolean
): Promise<number | null> {
    if (!editable) {
        const snap = await getLatestSnapshot(projectId);
        if (snap) return toHours(snap.totalSeconds);
    }
    try {
        return toHours(await liveSeconds(userId, projectId));
    } catch {
        return null;
    }
}

export async function takeSnapshot(
    userId: string,
    projectId: number,
    kind: "first" | "final",
    precomputed?: HoursResult
): Promise<{ ok: true; totalSeconds: number } | { ok: false; error: string }> {
    const [conn] = await db
        .select({ hackatimeUserId: hackatimeConnections.hackatimeUserId })
        .from(hackatimeConnections)
        .where(eq(hackatimeConnections.userId, userId))
        .limit(1);
    if (!conn) return { ok: false, error: "Link Hackatime first." };

    const result = precomputed ?? (await computeHours(userId, await getAttachedNames(projectId)));
    if (!result) return { ok: false, error: "Could not reach Hackatime. Try again in a moment." };

    await db.insert(hourSnapshots).values({
        projectId,
        kind,
        hackatimeUserId: conn.hackatimeUserId,
        cutoffAt: result.cutoff,
        totalSeconds: result.totalSeconds,
        breakdown: result.lines.map((l) => ({ project: l.project, seconds: l.seconds })),
    });
    return { ok: true, totalSeconds: result.totalSeconds };
}