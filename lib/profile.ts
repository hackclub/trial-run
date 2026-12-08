import { cache } from "react";
import { getSession } from "@/lib/session";
import { getSlackProfile, slackAvatar } from "@/lib/cachet";

export const getProfile = cache(async () => {
    const user = await getSession();
    if (!user) return null;

    const slack = await getSlackProfile(user.slackId);

    return {
        ...user,
        displayName: slack?.displayName ?? user.displayName ?? user.firstName,
        slackPfp: user.slackId ? slackAvatar(user.slackId) : undefined,
    };
});