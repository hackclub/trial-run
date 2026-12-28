import "server-only";
import { cache } from "react"
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSession } from "@/lib/session";

export const getDashAccess = cache(async (userId: string) => {
    const [user] = await db
        .select({ hasDashAccess: users.hasDashAccess, role: users.role })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1)
    return { allowed: Boolean(user && (user.role === "admin" || user.hasDashAccess)) }
})

export async function requireUser() {
    const user = await getSession();
    if (!user) redirect("/api/auth/login");

    const { allowed } = await getDashAccess(user.id);
    if (!allowed) redirect("/locked");

    return user;
}