import { requireUser } from "@/lib/dash-access";

export default async function AccessGate({ children }: { children: React.ReactNode }) {
    await requireUser();
    return <>{children}</>;
}