import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { HACKATIME_BASE, getHackatimeToken } from "@/lib/hackatime";

export async function GET(req: Request) {
    if (process.env.NODE_ENV === "production") return new NextResponse("Not found", { status: 404 });
    const user = await getSession();
    if (!user) return new NextResponse("Unauthorized", { status: 401 });
    const token = await getHackatimeToken(user.id);
    if (!token) return NextResponse.json({ error: "not linked" });

    const name = new URL(req.url).searchParams.get("p") ?? "";
    const start = Math.floor(new Date(process.env.HOURS_START_DATE!).getTime() / 1000);
    const url = `${HACKATIME_BASE}/api/v1/authenticated/project_time?projects=${encodeURIComponent(name)}&start_date=${start}&end_date=${Math.floor(Date.now() / 1000)}`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    return NextResponse.json({ status: res.status, body: await res.json().catch(() => null) });
}