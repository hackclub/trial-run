import "server-only";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { hackatimeConnections } from "@/db/schema";
import { getSession } from "@/lib/session";
import { decrypt } from "@/lib/crypto";

export const HACKATIME_BASE = "https://hackatime.hackclub.com";

export async function getHackatimeToken(userId: string): Promise<string | null> {
    const [row] = await db
        .select()
        .from(hackatimeConnections)
        .where(eq(hackatimeConnections.userId, userId))
        .limit(1);
    if (!row) return null;
    try {
        return decrypt(row.encryptedToken);
    } catch {
        return null;
    }
}

export const getHackatimeStatus = cache(async (): Promise<{ linked: boolean }> => {
    const user = await getSession();
    if (!user) return { linked: false };

    const token = await getHackatimeToken(user.id);
    if (!token) return { linked: false };

    try {
        const res = await fetch(`${HACKATIME_BASE}/api/v1/authenticated/me`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
            signal: AbortSignal.timeout(3000),
        });
        if (res.status === 401) return { linked: false }; // revoked on Hackatime
        if (!res.ok) console.error("hackatime status check failed", res.status);
        return { linked: true };
    } catch {
        return { linked: true };
    }
});

export type HackatimeProject = { name: string; seconds: number };

export const getHackatimeProjects = cache(
    async (userId: string): Promise<HackatimeProject[] | null> => {
        const token = await getHackatimeToken(userId);
        if (!token) return null;

        try {
            const url = new URL(`${HACKATIME_BASE}/api/v1/authenticated/projects`);
            if (process.env.HOURS_START_DATE) url.searchParams.set("start", process.env.HOURS_START_DATE);

            const res = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` },
                cache: "no-store",
                signal: AbortSignal.timeout(5000),
            });

            if (!res.ok) {
                console.error("hackatime projects failed", res.status);
                return null;
            }

            const data = (await res.json()) as {
                projects?: { name?: string; total_seconds?: number; archived?: boolean }[];
            };

            return (data.projects ?? [])
                .filter((p) => p.name && !p.archived)
                .map((p) => ({ name: p.name!, seconds: Number(p.total_seconds) || 0 }));
        } catch (err) {
            console.error("hackatime projects threw", err);
            return null;
        }
    }
);