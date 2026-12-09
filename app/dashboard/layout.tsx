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
        <div className="h-screen flex items-center justify-center flex-col relative w-full bg-shade-1 px-4 py-18 sm:px-10 sm:py-32">
            <Suspense fallback={null}>
                <HackatimeStatus />
            </Suspense>
            <DashboardNav />
            {children}
        </div>
    );
}