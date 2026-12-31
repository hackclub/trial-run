import "server-only";

const CDN_API = "https://cdn.hackclub.com/api/v4";

function authHeaders() {
    const key = process.env.CDN_API_KEY;
    if (!key) throw new Error("cdn api key is not set");
    return { Authorization: `Bearer ${key}` };
}

export async function uploadToCdn(
    file: Blob,
    filename: string
): Promise<{ id: string; url: string } | null> {
    const body = new FormData();
    body.append("file", file, filename);

    try {
        const res = await fetch(`${CDN_API}/upload`, {
            method: "POST",
            headers: authHeaders(),
            body,
            signal: AbortSignal.timeout(20_000),
        });
        if (!res.ok) {
            console.error("CDN upload failed", res.status);
            return null;
        }
        const data = await res.json();
        if (typeof data.id !== "string" || typeof data.url !== "string") return null;
        return { id: data.id, url: data.url };
    } catch (err) {
        console.error("CDN upload failed", err);
        return null;
    }
}

export async function deleteFromCdn(id: string): Promise<boolean> {
    try {
        const res = await fetch(`${CDN_API}/upload/${encodeURIComponent(id)}`, {
            method: "DELETE",
            headers: authHeaders(),
            signal: AbortSignal.timeout(10_000),
        });
        return res.ok || res.status === 404;
    } catch (err) {
        console.error("CDN delete failed", err);
        return false;
    }
}