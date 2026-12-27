import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export async function GET() {
    const user = await getSession();
    if (!user) return NextResponse.redirect(new URL("/api/auth/login", process.env.APP_URL));

    const state = randomBytes(16).toString("hex");
    (await cookies()).set("personal_state", state, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 600,
        path: "/",
    });

    const url = new URL("https://auth.hackclub.com/oauth/authorize");
    url.searchParams.set("client_id", process.env.HACKCLUB_CLIENT_ID!);
    url.searchParams.set("redirect_uri", `${process.env.APP_URL}/api/personal/callback`);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", "openid verification_status birthdate address basic_info phone");
    url.searchParams.set("state", state);
    return NextResponse.redirect(url);
}