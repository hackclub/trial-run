import {
    BadgeCheck,
    Hammer,
    Hourglass,
    Sword,
    TriangleAlert,
    Wrench,
    type LucideIcon,
} from "lucide-react";
import { HUNT_TARGET, type Project, type Status } from "./projects";

export const steps = ["Build", "First review", "Hunt", "Upgrade", "Final review", "Approved"] as const;

export const statusMeta: Record<Status, { label: string; icon: LucideIcon }> = {
    building: { label: "Building", icon: Hammer },
    first_review: { label: "First review", icon: Hourglass },
    rejected: { label: "Rejected", icon: TriangleAlert },
    hunting: { label: "Hunting", icon: Sword },
    upgrading: { label: "Upgrading", icon: Wrench },
    final_review: { label: "Final review", icon: Hourglass },
    approved: { label: "Approved", icon: BadgeCheck },
};

export function stepIndex(p: Project): number {
    switch (p.status) {
        case "building": return 0;
        case "first_review": return 1;
        case "rejected": return p.rejection?.from === "final_review" ? 4 : 1;
        case "hunting": return 2;
        case "upgrading": return 3;
        case "final_review": return 4;
        case "approved": return 5;
    }
}

export function huntComplete(p: Project): boolean {
    return p.huntsGiven >= HUNT_TARGET && p.suggestionsReceived >= HUNT_TARGET;
}

export function summaryLine(p: Project): string {
    switch (p.status) {
        case "building": return "Keep coding, then submit for review.";
        case "first_review": return "Waiting for a reviewer.";
        case "rejected": return p.rejection?.reason ?? "Changes requested.";
        case "hunting": return `Hunted ${p.huntsGiven}/${HUNT_TARGET} · Received ${p.suggestionsReceived}/${HUNT_TARGET}`;
        case "upgrading": return "Apply suggestions, then resubmit.";
        case "final_review": return "Waiting for final review.";
        case "approved": return `${p.hours}h awarded.`;
    }
}