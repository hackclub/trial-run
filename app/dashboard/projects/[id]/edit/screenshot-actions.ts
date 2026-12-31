'use server'

import { revalidatePath } from "next/cache";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { requireUser } from "@/lib/dash-access";
import { EDITABLE_STATUSES } from "@/lib/project-status";
import { deleteFromCdn, uploadToCdn } from "@/lib/cdn";
import { detectImage, MAX_SCREENSHOT_BYTES } from "@/lib/screenshot";

export type ScreenshotState = { error?: string; saved?: boolean };

export async function uploadScreenshot(
    projectId: number,
    _prev: ScreenshotState,
    formData: FormData
): Promise<ScreenshotState> {
    const user = await requireUser();

    const file = formData.get("screenshot");
    if (!(file instanceof File) || file.size === 0) return { error: "Choose an image first." };
    if (file.size > MAX_SCREENSHOT_BYTES) return { error: "The image must be 4 MB or smaller." };

    const bytes = new Uint8Array(await file.arrayBuffer());
    const kind = detectImage(bytes);
    if (!kind) return { error: "Only PNG and JPG images are allowed." };

    let newId: string | undefined;
    let oldId: string | null;

    try {
        const mine = and(
            eq(projects.id, projectId),
            eq(projects.ownerId, user.id),
            inArray(projects.status, EDITABLE_STATUSES)
        );
        const [row] = await db.select({ oldId: projects.screenshotCdnId }).from(projects).where(mine).limit(1);
        if (!row) return { error: "This project cannot be edited right now." };
        oldId = row.oldId;

        const uploaded = await uploadToCdn(
            new Blob([bytes], { type: kind.type }),
            `${crypto.randomUUID()}.${kind.ext}`
        );
        if (!uploaded) return { error: "Upload failed. Please try again." };
        newId = uploaded.id;

        const updated = await db
            .update(projects)
            .set({ screenshotUrl: uploaded.url, screenshotCdnId: uploaded.id })
            .where(and(mine, oldId ? eq(projects.screenshotCdnId, oldId) : isNull(projects.screenshotCdnId)))
            .returning({ id: projects.id });

        if (updated.length === 0) {
            await deleteFromCdn(newId);
            return { error: "The project changed during the upload. Please try again." };
        }
    } catch (err) {
        console.error("uploadScreenshot failed", err);
        if (newId) await deleteFromCdn(newId);
        return { error: "Something went wrong. Please try again." };
    }

    if (oldId) await deleteFromCdn(oldId);

    revalidatePath(`/dashboard/projects/${projectId}`);
    revalidatePath(`/dashboard/projects/${projectId}/edit`);
    return { saved: true };
}