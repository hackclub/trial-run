import React from "react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen w-full bg-shade-1 px-4 py-12 sm:px-10 sm:py-20">
            {children}
        </div>
    )
}