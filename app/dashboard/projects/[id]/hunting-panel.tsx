import Link from "next/link";
import { getHuntProgress } from "@/lib/hunt-progress";

export default async function HuntingPanel({ userId, projectId }: { userId: string; projectId: number }) {
    const p = await getHuntProgress(userId, projectId);
    const receiveDone = p.received >= p.receiveNeeded;

    return (
        <section className="flex flex-col gap-4 rounded-3xl border-2 border-shade-2 p-6 text-shade-2 sm:p-8">
            <div>
                <h2 className="text-2xl font-bold sm:text-3xl">Hunting</h2>
            </div>

            <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                    <dt className="text-sm uppercase tracking-wide opacity-70">Hunts you give</dt>
                    <dd className="text-lg">
                        {p.credit} of {p.need} {p.giveDone && "done"}
                    </dd>
                </div>
                <div>
                    <dt className="text-sm uppercase tracking-wide opacity-70">Suggestions you receive</dt>
                    <dd className="text-lg">
                        {p.received} of {p.receiveNeeded} {receiveDone && "done"}
                    </dd>
                </div>
            </dl>

            {!p.giveDone ? (
                <Link
                    href="/dashboard/hunt"
                    className="w-fit rounded-2xl bg-shade-2 px-5 py-2 text-lg text-shade-1 transition-transform hover:-translate-y-1"
                >
                    Go hunting
                </Link>
            ) : !receiveDone ? (
                <p className="text-base">
                    Waiting for others to hunt your project. Keep building in the meantime, your hours still count.
                </p>
            ) : null}
        </section>
    );
}