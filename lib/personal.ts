import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";

export async function getPersonal(userId: string) {
    const [u] = await db
        .select({
            birthday: users.birthday,
            addressLine1: users.addressLine1,
            addressLine2: users.addressLine2,
            city: users.city,
            state: users.state,
            country: users.country,
            zip: users.zip,
            verificationStatus: users.verificationStatus,
            personalLinkedAt: users.personalLinkedAt,
            phone: users.phone,
        })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);
    return u ?? null;
}