import React, { Suspense } from "react";
import { getHackatimeStatus } from "@/lib/hackatime";
import HackatimeNotice from "../_components/hackatime-notice";

async function HackatimeStatus() {
    const { linked } = await getHackatimeStatus();
    return <HackatimeNotice linked={linked} />;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="relative min-h-full w-full bg-shade-1 px-4 py-12 sm:px-10 sm:py-20">
            <Suspense fallback={null}>
                <HackatimeStatus />
            </Suspense>
            {children}
        </div>
    );
}