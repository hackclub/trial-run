import { NextResponse } from "next/server";
import crypto from "crypto";
import { getSession } from "@/lib/session";
import { HACKATIME_BASE } from "@/lib/hackatime";

export async function GET() {
    if (!(await getSession())) return NextResponse.redirect(`${process.env.APP_URL}/api/auth/login`);

    const state = crypto.randomBytes(16).toString("hex");
    const url = new URL(`${HACKATIME_BASE}/oauth/authorize`);

    url.search = new URLSearchParams({
        client_id: process.env.HACKATIME_CLIENT_ID!,
        redirect_uri: `${process.env.APP_URL}/api/hackatime/callback`,
        response_type: "code",
        scope: "profile read",
        state,
    }).toString();

    const res = NextResponse.redirect(url);
    res.cookies.set("hackatime_oauth_state", state, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 600,
        path: "/",
    });
    return res;
}