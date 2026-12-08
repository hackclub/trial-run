import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";
import { HACKATIME_COOKIE } from "@/lib/hackatime";

export async function POST() {
    const res = NextResponse.redirect(`${process.env.APP_URL}/`, { status: 303 });
    res.cookies.delete(SESSION_COOKIE);
    res.cookies.delete(HACKATIME_COOKIE);
    return res;
}