import { NextRequest, NextResponse } from "next/server";
import { HACKATIME_BASE, HACKATIME_COOKIE } from "@/lib/hackatime";

export async function POST(req: NextRequest) {
    const token = req.cookies.get(HACKATIME_COOKIE)?.value;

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

    const res = NextResponse.redirect(`${process.env.APP_URL}/dashboard/account`, { status: 303 });
    res.cookies.delete(HACKATIME_COOKIE);
    return res;
}