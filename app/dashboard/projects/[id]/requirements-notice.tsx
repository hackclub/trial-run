import Link from "next/link";
import { getRequirements } from "@/lib/requirements";

export default async function RequirementsNotice({ userId }: { userId: string }) {
    const req = await getRequirements(userId);
    if (req.ok) return null;

    return (
        <section className="flex flex-col gap-3 rounded-3xl border-2 border-dashed border-shade-2 p-6 text-shade-2">
            <h2 className="text-xl font-bold">Before you can submit</h2>
            <ul className="list-disc pl-5 text-base">
                {req.missing.map((m) => (
                    <li key={m}>{m}</li>
                ))}
            </ul>
            <Link
                href="/dashboard/account"
                className="w-fit rounded-2xl bg-shade-2 px-5 py-2 text-lg text-shade-1 transition-transform hover:-translate-y-1"
            >
                Go to Account
            </Link>
        </section>
    );
}