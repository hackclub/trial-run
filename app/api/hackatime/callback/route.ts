import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { HACKATIME_BASE, HACKATIME_COOKIE } from "@/lib/hackatime";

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
    if (session?.slackId && me.slack_id && session.slackId !== me.slack_id) {
        return fail("mismatch");
    }

    const res = NextResponse.redirect(`${base}/dashboard`);

    res.cookies.set(HACKATIME_COOKIE, access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 180,
        path: "/",
    });

    res.cookies.delete("hackatime_oauth_state");
    return res;
}