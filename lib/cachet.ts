export async function getSlackProfile(slackId?: string | null) {
    if (!slackId) return null;
    try {
        const res = await fetch(
            `https://cachet.dunkirk.sh/users/${encodeURIComponent(slackId)}`,
            { next: { revalidate: 300 }, signal: AbortSignal.timeout(3000) }
        );
        if (!res.ok) return null;
        const data = await res.json();
        return { displayName: (data.displayName as string) || null };
    } catch {
        return null;
    }
}

export const slackAvatar = (slackId: string) =>
    `https://cachet.dunkirk.sh/users/${encodeURIComponent(slackId)}/r`;