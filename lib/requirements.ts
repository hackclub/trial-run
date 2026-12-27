import "server-only";
import { getPersonal } from "@/lib/personal";

export function ageOn(birthday: string, now = new Date()): number {
    const [y, m, d] = birthday.split("-").map(Number);
    let age = now.getUTCFullYear() - y;
    const month = now.getUTCMonth() + 1;
    if (month < m || (month === m && now.getUTCDate() < d)) age--;
    return age;
}

export async function getRequirements(userId: string): Promise<{ ok: boolean; missing: string[] }> {
    const p = await getPersonal(userId);
    const missing: string[] = [];

    const hasDetails = Boolean(p?.birthday && p.phone && p.addressLine1 && p.city && p.country);
    if (!hasDetails) missing.push("Link your birthday, phone number and address on the Account page.");

    if (p?.verificationStatus !== "verified") {
        missing.push("Your Hack Club identity must be verified. Verify it, then press Refresh on the Account page.");
    }

    if (p?.birthday && ageOn(p.birthday) > 18) {
        missing.push("Trial Run is for people aged 18 and under.");
    }

    return { ok: missing.length === 0, missing };
}