import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { suggestions, users } from "@/db/schema";

export async function getSuggestions(projectId: number) {
    return db
        .select({
            id: suggestions.id,
            seeText: suggestions.seeText,
            fixText: suggestions.fixText,
            helpfulAt: suggestions.helpfulAt,
            createdAt: suggestions.createdAt,
            firstName: users.firstName,
            lastName: users.lastName,
        })
        .from(suggestions)
        .innerJoin(users, eq(users.id, suggestions.hunterId))
        .where(eq(suggestions.projectId, projectId))
        .orderBy(desc(suggestions.createdAt));
}