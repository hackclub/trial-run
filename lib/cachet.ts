const CACHET_BASE = "https://cachet.hackclub.com";

export async function getSlackProfile(slackId?: string | null) {
    if (!slackId) return null;
    try {
        const res = await fetch(
            `${CACHET_BASE}/users/${encodeURIComponent(slackId)}`,
            { next: { revalidate: 60 }, signal: AbortSignal.timeout(3000) }
        );
        if (!res.ok) return null;
        const data = await res.json();
        return { displayName: (data.displayName) || null };
    } catch (err) {
        console.error("getSlackProfile threw", err);
        return null;
    }
}

export const slackAvatar = (slackId: string) =>
    `${CACHET_BASE}/users/${encodeURIComponent(slackId)}/r`;