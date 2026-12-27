import "server-only";
import type { projects } from "@/db/schema";
import { getAttachedNames } from "@/lib/hackatime-projects";
import { computeHours, toHours } from "@/lib/hours";
import { getPersonal } from "@/lib/personal";
import { MIN_SUBMIT_HOURS } from "@/lib/project-flow";
import { ageOn } from "@/lib/requirements";

type Row = typeof projects.$inferSelect;

export type CheckItem = { label: string; ok: boolean; fix?: { text: string; href: string } };

export async function getSubmitChecklist(userId: string, p: Row) {
    const [names, personal] = await Promise.all([getAttachedNames(p.id), getPersonal(userId)]);
    const result = await computeHours(userId, names);
    const hours = result ? toHours(result.totalSeconds) : null;

    const projectHref = `/dashboard/projects/${p.id}`;
    const items: CheckItem[] = [
        {
            label: "A Hackatime project is attached",
            ok: names.length > 0,
            fix: { text: "Attach one", href: projectHref },
        },
        {
            label: "Repository and demo links are set",
            ok: Boolean(p.repoUrl && p.demoUrl),
            fix: { text: "Edit the project", href: `${projectHref}/edit` },
        },
        {
            label:
                hours === null
                    ? "Hackatime hours could not be loaded, reload in a moment"
                    : `At least ${MIN_SUBMIT_HOURS} hours (you have ${hours})`,
            ok: hours !== null && hours >= MIN_SUBMIT_HOURS,
        },
    ];

    if (result?.banned) items.push({ label: "Your Hackatime account is in good standing", ok: false });

    const hasDetails = Boolean(
        personal?.birthday && personal.phone && personal.addressLine1 && personal.city && personal.country
    );
    items.push(
        {
            label: "Birthday, phone and address are linked",
            ok: hasDetails,
            fix: { text: "Link them", href: "/dashboard/account" },
        },
        {
            label: "Your Hack Club identity is verified",
            ok: personal?.verificationStatus === "verified",
            fix: { text: "Check your status", href: "/dashboard/account" },
        },
        {
            label: "You are 18 or under",
            ok: Boolean(personal?.birthday) && ageOn(personal!.birthday!) <= 18,
            fix: personal?.birthday ? undefined : { text: "Link your birthday", href: "/dashboard/account" },
        }
    );

    return { items, hours, blocked: items.some((i) => !i.ok) };
}