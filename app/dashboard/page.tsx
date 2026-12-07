import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

async function DashboardContent() {
    const user = await getSession();
    if (!user) redirect("/api/auth/login");
    return <h1>Welcome, {user.firstName}!!! it should be working....</h1>;
}

export default function Dashboard() {
    return (
        <Suspense fallback={<p>Loading...</p>}>
            <DashboardContent />
        </Suspense>
    );
}