import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSession } from "@/lib/session";
import { personalFields } from "@/lib/personal-fields";

const back = (flag: string) =>
    NextResponse.redirect(new URL(`/dashboard/account?personal=${flag}`, process.env.APP_URL));

export async function GET(req: NextRequest) {
    const user = await getSession();
    if (!user) return NextResponse.redirect(new URL("/api/auth/login", process.env.APP_URL));

    const params = req.nextUrl.searchParams;
    const code = params.get("code");
    const state = params.get("state");

    const jar = await cookies();
    const expected = jar.get("personal_state")?.value;
    jar.delete("personal_state");

    if (params.get("error") || !code || !state || !expected || state !== expected) return back("failed");

    try {
        const tokenRes = await fetch("https://auth.hackclub.com/oauth/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                client_id: process.env.HACKCLUB_CLIENT_ID!,
                client_secret: process.env.HACKCLUB_CLIENT_SECRET!,
                redirect_uri: `${process.env.APP_URL}/api/personal/callback`,
                code,
                grant_type: "authorization_code",
            }),
        });
        if (!tokenRes.ok) {
            console.error("personal token exchange failed", tokenRes.status);
            return back("failed");
        }
        const { access_token } = (await tokenRes.json()) as { access_token?: string };
        if (!access_token) return back("failed");

        const meRes = await fetch("https://auth.hackclub.com/api/v1/me", {
            headers: { Authorization: `Bearer ${access_token}` },
            cache: "no-store",
        });
        if (!meRes.ok) {
            console.error("personal /me failed", meRes.status);
            return back("failed");
        }
        const me = await meRes.json();
        const identity = (me.identity ?? me) as Record<string, unknown>;

        if (identity.id !== user.id) return back("mismatch");

        await db
            .update(users)
            .set({
                ...personalFields(identity),
                verificationStatus: typeof identity.verification_status === "string" ? identity.verification_status : null,
                yswsEligible: typeof identity.ysws_eligible === "boolean" ? identity.ysws_eligible : null,
                personalLinkedAt: new Date(),
            })
            .where(eq(users.id, user.id));
    } catch (err) {
        console.error("personal link failed", err);
        return back("failed");
    }

    return back("ok");
}