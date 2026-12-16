import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { HACKATIME_BASE } from "@/lib/hackatime";

import { db } from "@/db";
import { hackatimeConnections } from "@/db/schema";
import { encrypt } from "@/lib/crypto";

export async function GET(req: NextRequest) {
    const base = process.env.APP_URL!;
    const fail = (why: string,) => NextResponse.redirect(`${base}/dashboard?hackatime=${why}`);

    const code = req.nextUrl.searchParams.get("code");
    const state = req.nextUrl.searchParams.get("state");
    const saved = req.cookies.get("hackatime_oauth_state")?.value;

    if (req.nextUrl.searchParams.get("error") || !code || !state || state !== saved) {
        return fail("failed");
    }

    const tokenRes = await fetch(`${HACKATIME_BASE}/oauth/token`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            client_id: process.env.HACKATIME_CLIENT_ID!,
            client_secret: process.env.HACKATIME_CLIENT_SECRET!,
            redirect_uri: `${base}/api/hackatime/callback`,
            code,
            grant_type: "authorization_code",
        }),
    });

    if (!tokenRes.ok) {
        console.error("hackatime token failed", tokenRes.status, await tokenRes.text());
        return fail("failed");
    }

    const { access_token } = await tokenRes.json();

    const meRes = await fetch(`${HACKATIME_BASE}/api/v1/authenticated/me`, {
        headers: { Authorization: `Bearer ${access_token}` },
    });

    if (!meRes.ok) return fail("failed");
    const me = await meRes.json();


    const session = await getSession();
    if (!session) return NextResponse.redirect(`${base}/api/auth/login`);

    if (session.slackId && me.slack_id && session.slackId !== me.slack_id) {
        return fail("mismatch");
    }

    try {
        const encryptedToken = encrypt(access_token);
        await db
            .insert(hackatimeConnections)
            .values({ userId: session.id, hackatimeUserId: String(me.id), encryptedToken })
            .onConflictDoUpdate({
                target: hackatimeConnections.userId,
                set: { hackatimeUserId: String(me.id), encryptedToken, linkedAt: new Date() },
            });
    } catch (err) {
        console.error("hackatime link failed", err);
        return fail("failed");
    }

    const res = NextResponse.redirect(`${base}/dashboard`);
    res.cookies.delete("hackatime_oauth_state");
    res.cookies.delete("hackatime_token");
    return res;
}