import { NextResponse } from "next/server";
import crypto from "crypto";

export async function GET() {
    const state = crypto.randomBytes(16).toString("hex");

    const url = new URL("https://auth.hackclub.com/oauth/authorize");
    url.search = new URLSearchParams({
        client_id: process.env.HACKCLUB_CLIENT_ID!,
        redirect_uri: `${process.env.APP_URL}/api/auth/callback`,
        response_type: "code",
        scope: "openid profile email name slack_id verification_status",
        state,
    }).toString();

    const res = NextResponse.redirect(url);
    res.cookies.set("hc_oauth_state", state, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 600,
        path: "/",
    });
    return res;
}