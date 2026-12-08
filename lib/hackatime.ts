import { cookies } from "next/headers";

export const HACKATIME_COOKIE = "hackatime_token";
export const HACKATIME_BASE = "https://hackatime.hackclub.com";

export async function getHackatimeStatus(): Promise<{ linked: boolean }> {
    const token = (await cookies()).get(HACKATIME_COOKIE)?.value;
    if (!token) return { linked: false };

    try {
        const res = await fetch(`${HACKATIME_BASE}/api/v1/authenticated/me`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
            signal: AbortSignal.timeout(3000),
        });
        if (res.status === 401) return { linked: false };
        if (!res.ok) {
            console.error("hackatime status check failed", res.status);
        }
        return { linked: true };
    } catch {
        return { linked: true };
    }
}