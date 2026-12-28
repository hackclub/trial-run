import { NextRequest, NextResponse } from "next/server";
import { signSession, SESSION_COOKIE } from "@/lib/session";
import { getSlackProfile, slackAvatar } from "@/lib/cachet";

import { db } from "@/db";
import { users } from "@/db/schema";

export async function GET(req: NextRequest) {
    const base = process.env.APP_URL!;
    const code = req.nextUrl.searchParams.get("code");
    const state = req.nextUrl.searchParams.get("state");
    const savedState = req.cookies.get("hc_oauth_state")?.value;

    if (req.nextUrl.searchParams.get("error") || !code || !state || state !== savedState) {
        return NextResponse.redirect(`${base}/?error=auth_failed`);
    }

    const tokenRes = await fetch("https://auth.hackclub.com/oauth/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            client_id: process.env.HACKCLUB_CLIENT_ID!,
            client_secret: process.env.HACKCLUB_CLIENT_SECRET!,
            redirect_uri: `${base}/api/auth/callback`,
            code,
            grant_type: "authorization_code",
        }),
    });

    if (!tokenRes.ok) {
        console.error("token exchange failed", tokenRes.status, await tokenRes.text());
        return NextResponse.redirect(`${base}/?error=token_failed`);
    }
    const tokens = await tokenRes.json();

    const meRes = await fetch("https://auth.hackclub.com/api/v1/me", {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    if (!meRes.ok) return NextResponse.redirect(`${base}/?error=profile_failed`);

    const { identity } = await meRes.json();

    try {
        await db
            .insert(users)
            .values({
                id: identity.id,
                firstName: identity.first_name ?? null,
                lastName: identity.last_name ?? null,
                email: identity.primary_email ?? null,
                slackId: identity.slack_id ?? null,
                verificationStatus: identity.verification_status ?? null,
                yswsEligible: typeof identity.ysws_eligible === "boolean" ? identity.ysws_eligible : null,
                hasDashAccess: process.env.DASHBOARD_LOCKED !== "true",
            })
            .onConflictDoUpdate({
                target: users.id,
                set: {
                    firstName: identity.first_name ?? null,
                    lastName: identity.last_name ?? null,
                    email: identity.primary_email ?? null,
                    slackId: identity.slack_id ?? null,
                    lastLoginAt: new Date(),
                    verificationStatus: identity.verification_status ?? null,
                    yswsEligible: typeof identity.ysws_eligible === "boolean" ? identity.ysws_eligible : null,
                },
            });
    } catch (err) {
        console.error("user upsert failed", err);
        return NextResponse.redirect(`${base}/?error=db_failed`);
    }

    const slack = await getSlackProfile(identity.slack_id);
    const session = await signSession({
        id: identity.id,
        firstName: identity.first_name,
        lastName: identity.last_name,
        email: identity.primary_email,
        slackId: identity.slack_id,
        displayName: slack?.displayName ?? identity.first_name,
        slackPfp: identity.slack_id ? slackAvatar(identity.slack_id) : undefined,
        verificationStatus: identity.verification_status,
        yswsEligible: identity.ysws_eligible,
    });

    const res = NextResponse.redirect(`${base}/dashboard`);
    res.cookies.set(SESSION_COOKIE, session, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7,
        path: "/",
    });
    res.cookies.delete("hc_oauth_state");
    return res;
}