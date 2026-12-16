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