import React, { Suspense } from "react";
import { getHackatimeStatus } from "@/lib/hackatime";
import HackatimeNotice from "../_components/hackatime-notice";
import DashboardNav from "@/components/dashboard-nav";

async function HackatimeStatus() {
    const { linked } = await getHackatimeStatus();
    return <HackatimeNotice linked={linked} />;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="relative min-h-full w-full bg-shade-1 px-4 py-16 sm:px-10 sm:py-20">
            <Suspense fallback={null}>
                <HackatimeStatus />
            </Suspense>
            <DashboardNav />
            {children}
        </div>
    );
}