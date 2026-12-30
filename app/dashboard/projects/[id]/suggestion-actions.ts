'use server'

import { revalidatePath } from "next/cache";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { projects, suggestions } from "@/db/schema";
import { requireUser } from "@/lib/dash-access";

export async function toggleHelpful(suggestionId: number) {
    const user = await requireUser();

    try {
        const updated = await db
            .update(suggestions)
            .set({ helpfulAt: sql`case when ${suggestions.helpfulAt} is null then now() else null end` })
            .where(
                and(
                    eq(suggestions.id, suggestionId),
                    inArray(
                        suggestions.projectId,
                        db.select({ id: projects.id }).from(projects).where(eq(projects.ownerId, user.id))
                    )
                )
            )
            .returning({ projectId: suggestions.projectId });

        if (updated[0]) revalidatePath(`/dashboard/projects/${updated[0].projectId}`);
    } catch (err) {
        console.error("toggleHelpful failed", err);
    }
}