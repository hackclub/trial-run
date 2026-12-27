import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { getAttachedNames } from "@/lib/hackatime-projects";
import { computeHours, takeSnapshot, toHours } from "@/lib/hours";
import { stat } from "fs";
import { getRequirements } from "./requirements";
import { checkLink } from "@/lib/link-check";

export const MIN_SUBMIT_HOURS = Number(process.env.MIN_SUBMIT_HOURS ?? 2);

type Target = { to: "first_review" | "final_review"; kind: "first" | "final" };

export function targetFor(status: string, stage: string | null): Target | null {
    if (status === "building") return { to: "first_review", kind: "first" };
    if (status === "upgrading") return { to: "final_review", kind: "final" };
    if (status === "needs_changes") {
        if (stage === "first_review") return { to: "first_review", kind: "first" };
        if (stage === "final_review") return { to: "final_review", kind: "final" };
    }
    return null;
}

export async function submitForReview(userId: string, projectId: number, eligible: boolean): Promise<{ ok: true } | { ok: false; error: string }> {
    const [p] = await db
        .select()
        .from(projects)
        .where(and(eq(projects.id, projectId), eq(projects.ownerId, userId)))
        .limit(1);
    if (!p) return { ok: false, error: "project not found" };


    const target = targetFor(p.status, p.reviewStage);
    if (!target) {
        return {
            ok: false,
            error:
                p.status === "needs_changes"
                    ? "Something went wrong, please contact an organiser. Reference code: 434832" //project is missing its review stage (for me to remember)
                    : "This project cannot be submitted right now.",
        };
    }

    if (!eligible) return { ok: false, error: "Please confirm your eligibility first." };

    const req = await getRequirements(userId);
    if (!req.ok) return { ok: false, error: req.missing[0] };


    if (!p.repoUrl || !p.demoUrl) {
        return { ok: false, error: "add a repository link and a demo link before shipped" };
    }

    const [repoOk, demoOk] = await Promise.all([
        checkLink(p.repoUrl, "repository"),
        checkLink(p.demoUrl, "demo"),
    ]);
    if (!repoOk.ok) return repoOk;
    if (!demoOk.ok) return demoOk;

    const names = await getAttachedNames(projectId);
    if (names.length === 0) return { ok: false, error: "attach at least one hackatime project first" };

    const hours = await computeHours(userId, names);
    if (!hours) return { ok: false, error: "could not reach hackatime. try again" };
    if (hours.banned) return { ok: false, error: "your hackatime account cannot submit projects at the moment" };

    if (toHours(hours.totalSeconds) < MIN_SUBMIT_HOURS) {
        return {
            ok: false,
            error: `you need at least ${MIN_SUBMIT_HOURS} hours to submit. You have only ${toHours(hours.totalSeconds)}.`,
        };
    }

    const snap = await takeSnapshot(userId, projectId, target.kind, hours);
    if (!snap.ok) return snap;

    const moved = await db
        .update(projects)
        .set({
            status: target.to,
            reviewStage: target.to,
            reviewReason: null,
            submittedAt: new Date(),
            eligibilityConfirmedAt: new Date(),
        })
        .where(and(eq(projects.id, projectId), eq(projects.ownerId, userId), eq(projects.status, p.status)))
        .returning({ id: projects.id });

    if (moved.length === 0) return { ok: false, error: "this project was already submitted" };
    return { ok: true };
}