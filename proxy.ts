import { NextRequest, NextResponse } from "next/server";

export function proxy(req: NextRequest) {
    const locked = process.env.DASHBOARD_LOCKED?.trim().toLowerCase() === "true";
    if (!locked) return NextResponse.next();

    if (req.nextUrl.pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Dashboard is locked" }, { status: 503 });
    }

    return NextResponse.redirect(new URL("/locked", req.url));
}

export const config = {
    matcher: ["/dashboard/:path*", "/api/hackatime/:path*", "/api/account/:path*"],
};