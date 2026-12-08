import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const key = new TextEncoder().encode(process.env.SESSION_SECRET!);
export const SESSION_COOKIE = "session";

export type SessionUser = {
    id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    slackId?: string;
    displayName?: string;
    slackPfp?: string;
    verificationStatus?: string;
    yswsEligible?: boolean;
};

export async function signSession(user: SessionUser) {
    return new SignJWT({ user })
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime("7d")
        .sign(key)
}

export async function getSession(): Promise<SessionUser | null> {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    if (!token) return null;

    try {
        const { payload } = await jwtVerify(token, key);
        return payload.user as SessionUser;
    } catch {
        return null;
    }
}