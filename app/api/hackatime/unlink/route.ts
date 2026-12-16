import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { hackatimeConnections } from "@/db/schema";
import { getSession } from "@/lib/session";
import { HACKATIME_BASE, getHackatimeToken } from "@/lib/hackatime";

export async function POST(_req: NextRequest) {
    const base = process.env.APP_URL!;
    const user = await getSession();
    if (!user) return NextResponse.redirect(`${base}/api/auth/login`, { status: 303 });

    const token = await getHackatimeToken(user.id);
    if (token) {
        try {
            await fetch(`${HACKATIME_BASE}/oauth/revoke`, {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams({
                    token,
                    client_id: process.env.HACKATIME_CLIENT_ID!,
                    client_secret: process.env.HACKATIME_CLIENT_SECRET!,
                }),
                signal: AbortSignal.timeout(3000),
            });
        } catch {

        }
    }

    await db.delete(hackatimeConnections).where(eq(hackatimeConnections.userId, user.id));

    const res = NextResponse.redirect(`${base}/dashboard/account`, { status: 303 });
    res.cookies.delete("hackatime_token");
    return res;
}