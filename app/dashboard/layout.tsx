import React, { Suspense } from "react";
import { getHackatimeStatus } from "@/lib/hackatime";
import HackatimeNotice from "../_components/hackatime-notice";
import DashboardNav from "@/components/dashboard-nav";
import AccessGate from "../_components/access-gate";

async function HackatimeStatus() {
    const { linked } = await getHackatimeStatus();
    return <HackatimeNotice linked={linked} />;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <Suspense fallback={null}>
            <AccessGate>
                <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-shade-1 px-4 pb-6 pt-6 sm:px-10 sm:pb-10 sm:pt-10">
                    <Suspense fallback={null}>
                        <HackatimeStatus />
                    </Suspense>
                    <DashboardNav />

                    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
                </div>
            </AccessGate>
        </Suspense>
    );
}