import "server-only";
import dns from "node:dns/promises";
import { isIP } from "node:net";

function isPrivateV4(ip: string) {
    const [a, b] = ip.split(".").map(Number);
    return (
        a === 0 || a === 10 || a === 127 || a >= 224 ||
        (a === 100 && b >= 64 && b <= 127) ||
        (a === 169 && b === 254) ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168) ||
        (a === 192 && b === 0) ||
        (a === 198 && (b === 18 || b === 19))
    );
}

function isPrivate(ip: string) {
    const v = isIP(ip);
    if (v === 4) return isPrivateV4(ip);
    if (v === 6) {
        const l = ip.toLowerCase();
        if (l === "::" || l === "::1") return true;
        if (l.startsWith("::ffff:")) {
            const t = l.slice(7);
            return isIP(t) === 4 ? isPrivateV4(t) : true;
        }
        return /^f[cd]/.test(l) || /^fe[89ab]/.test(l);
    }
    return true;
}

async function hostStatus(host: string): Promise<"ok" | "private" | "missing"> {
    const h = host.replace(/^\[|\]$/g, "");
    if (isIP(h)) return isPrivate(h) ? "private" : "ok";
    try {
        const addrs = await dns.lookup(h, { all: true });
        if (addrs.length === 0) return "missing";
        return addrs.some((a) => isPrivate(a.address)) ? "private" : "ok";
    } catch (err) {
        return (err as { code?: string }).code === "ENOTFOUND" ? "missing" : "ok";
    }
}

async function request(url: URL, method: "HEAD" | "GET"): Promise<number | "error"> {
    try {
        const res = await fetch(url, {
            method,
            redirect: "manual",
            cache: "no-store",
            signal: AbortSignal.timeout(5000),
            headers: { "User-Agent": "TrialRunLinkCheck/1.0" },
        });
        const status = res.status;
        if (status >= 300 && status < 400) {
            const loc = res.headers.get("location");
            await res.body?.cancel().catch(() => { });
            return loc ? (`redirect:${loc}` as unknown as number) : status;
        }
        await res.body?.cancel().catch(() => { });
        return status;
    } catch {
        return "error";
    }
}

async function probe(start: URL): Promise<number | "private" | "missing" | "error"> {
    let url = start;
    for (let hop = 0; hop <= 3; hop++) {
        if (url.protocol !== "http:" && url.protocol !== "https:") return "private";
        if (url.port && url.port !== "80" && url.port !== "443") return "private";

        const host = await hostStatus(url.hostname);
        if (host !== "ok") return host;

        let res = await request(url, "HEAD");
        if (res === 404 || res === 410) res = await request(url, "GET");
        if (res === "error") return "error";

        if (typeof res === "string" || (typeof res === "number" && res >= 300 && res < 400)) {
            const loc = typeof res === "string" ? String(res).slice("redirect:".length) : null;
            if (!loc) return res as number;
            try {
                url = new URL(loc, url);
                continue;
            } catch {
                return "error";
            }
        }
        return res;
    }
    return "error";
}

export async function checkLink(raw: string, label: string): Promise<{ ok: true } | { ok: false; error: string }> {
    let url: URL;
    try {
        url = new URL(raw);
    } catch {
        return { ok: false, error: `The ${label} link is not valid.` };
    }

    const result = await probe(url);
    if (result === "private") return { ok: false, error: `The ${label} link must be a public web address.` };
    if (result === "missing" || result === 404 || result === 410) {
        return { ok: false, error: `The ${label} link does not seem to work (page not found).` };
    }
    return { ok: true };
}