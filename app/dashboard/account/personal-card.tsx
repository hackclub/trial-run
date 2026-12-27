import { getPersonal } from "@/lib/personal";

const statusLabel: Record<string, string> = {
    verified: "Verified",
    pending: "Pending review",
    needs_submission: "Not submitted",
    ineligible: "Ineligible",
};

const btn =
    "inline-block rounded-2xl px-5 py-2 text-lg transition-transform hover:-translate-y-1";

export default async function PersonalCard({ userId }: { userId: string }) {
    const p = await getPersonal(userId);
    const linked = Boolean(p?.personalLinkedAt);

    const address =
        p && p.addressLine1
            ? [p.addressLine1, p.addressLine2, [p.city, p.state, p.zip].filter(Boolean).join(", "), p.country].filter(Boolean)
            : null;
    const status = p?.verificationStatus ?? null;

    return (
        <section className="flex flex-col gap-4 rounded-3xl border-2 border-shade-2 p-6 text-shade-2 sm:p-8">
            <h2 className="text-2xl font-bold sm:text-3xl">Your details</h2>

            {!linked ? (
                <>
                    <p className="text-base">
                        Link your birthday and address from Hack Club Auth. You need them, and a verified Hack Club
                        identity, to submit projects and use the shop.
                    </p>
                    <a href="/api/personal/link" className={`${btn} w-fit bg-shade-2 text-shade-1`}>
                        Link my details
                    </a>
                </>
            ) : (
                <>
                    <dl className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <dt className="text-sm uppercase tracking-wide opacity-70">Birthday</dt>
                            <dd className="text-lg">{p?.birthday ?? "Not set"}</dd>
                        </div>
                        <div>
                            <dt className="text-sm uppercase tracking-wide opacity-70">Address</dt>
                            <dd className="text-lg">
                                {address ? address.map((line, i) => <span key={i} className="block">{line}</span>) : "Not set"}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-sm uppercase tracking-wide opacity-70">Identity</dt>
                            <dd className="text-lg">{status ? statusLabel[status] ?? status : "Unknown"}</dd>
                        </div>
                        <div>
                            <dt className="text-sm uppercase tracking-wide opacity-70">Phone</dt>
                            <dd className="text-lg">{p?.phone ?? "Not set"}</dd>
                        </div>
                    </dl>

                    {(!address || !p?.birthday || status !== "verified") && (
                        <p className="text-base">
                            Something is missing. Fix it in Hack Club Auth, then press Refresh.
                        </p>
                    )}

                    <div className="flex flex-wrap gap-3">
                        <a href="/api/personal/link" className={`${btn} bg-shade-2 text-shade-1`}>
                            Refresh
                        </a>
                        <a
                            href="https://auth.hackclub.com"
                            target="_blank"
                            rel="noreferrer"
                            className={`${btn} border-2 border-shade-2`}
                        >
                            Open Hack Club Auth
                        </a>
                    </div>
                </>
            )}
        </section>
    );
}