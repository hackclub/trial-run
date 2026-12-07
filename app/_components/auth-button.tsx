import { getSession } from "@/lib/session";

const btn =
    "p-4 text-[clamp(1.5rem,7vw,2rem)] rounded-2xl hover:-translate-y-3 transition-transform bg-shade-2 text-shade-1";

export default async function AuthButton() {
    const user = await getSession();

    return user ? (
        <a href="/dashboard" className={btn}>Dashboard!</a>
    ) : (
        <a href="/api/auth/login" className={btn}>Login!</a>
    );
}

export function AuthButtonFallback() {
    return <span className={`${btn} invisible`}>Login!</span>;
}