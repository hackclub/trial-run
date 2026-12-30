'use server'

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { huntSkips, suggestions, users } from "@/db/schema";
import { requireUser } from "@/lib/dash-access";
import { advanceAfterHunt } from "@/lib/hunt-progress";
import { HUNT } from "@/lib/hunt-config";
import { canHunt, getSkipStreak, isHuntable } from "@/lib/hunt";


export type HuntState = {
    errors?: { see?: string; fix?: string; form?: string };
    values?: { see: string; fix: string };
}

const lengthError = (v: string) =>
    v.length < HUNT.textMin
        ? `Write at least ${HUNT.textMin} characters (you have written only ${v.length}).`
        : v.length > HUNT.textMax
            ? `Keep the text under ${HUNT.textMax} characters.`
            : undefined;

const isUniqueViolation = (err: unknown) => {
    const e = err as { code?: string; cause?: { code?: string } };
    return e?.code === "23505" || e?.cause?.code === "23505";
};

export async function submitHunt(projectId: number, _prev: HuntState, formData: FormData): Promise<HuntState> {
    const user = await requireUser();

    const see = String(formData.get("see") ?? "").trim();
    const fix = String(formData.get("fix") ?? "").trim();
    const values = { see, fix };

    const errors: NonNullable<HuntState["errors"]> = {};
    const seeErr = lengthError(see);
    const fixErr = lengthError(fix);
    if (seeErr) errors.see = seeErr;
    if (fixErr) errors.fix = fixErr;
    if (errors.see || errors.fix) return { values, errors };

    try {
        const ctx = await canHunt(user.id);
        if (!ctx.allowed) {
            return { values, errors: { form: "you need a shipped project of your own before you can hunt" } };
        }

        if (!(await isHuntable(user.id, projectId))) {
            return { values, errors: { form: "this project is no longer available to hunt" } };
        }

        await db.insert(suggestions).values({ hunterId: user.id, projectId, seeText: see, fixText: fix });

        await db
            .update(users)
            .set({ huntCredit: sql`least(${users.huntCredit} + 1, ${HUNT.creditCap})` })
            .where(eq(users.id, user.id));
    } catch (err) {
        if (isUniqueViolation(err)) return {
            values, errors: { form: "you already hunted this project" }
        }
        console.error("submitHunt failed", err);
        return { values, errors: { form: "smtg went wrong. plz try again." } };
    }

    try {
        const moved = await advanceAfterHunt(user.id, projectId);
        for (const id of moved) revalidatePath(`/dashboard/projects/${id}`);
        if (moved.length > 0) revalidatePath("/dashboard/projects");
    } catch (err) {
        console.error("advanceAfterHunt failed", err);
    }

    revalidatePath("/dashboard/hunt");
    revalidatePath(`/dashboard/projects/${projectId}`);
    redirect("/dashboard/hunt?hunted=1");
}

export async function skipHunt(projectId: number) {
    const user = await requireUser();

    try {
        const [ctx, streak] = await Promise.all([canHunt(user.id), getSkipStreak(user.id)]);
        if (ctx.allowed && streak < HUNT.skipStreak && (await isHuntable(user.id, projectId))) {
            await db
                .insert(huntSkips)
                .values({ userId: user.id, projectId })
                .onConflictDoUpdate({
                    target: [huntSkips.userId, huntSkips.projectId],
                    set: { skippedAt: new Date() },
                });
        }
    } catch (err) {
        console.error("skipping hunt failed", err);
    }

    revalidatePath("/dashboard/hunt");
    redirect("/dashboard/hunt");
}