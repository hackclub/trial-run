import { getProjectHours } from "@/lib/hours";

export default async function HoursStat({
    userId,
    projectId,
    editable,
}: {
    userId: string;
    projectId: number;
    editable: boolean;
}) {
    const hours = await getProjectHours(userId, projectId, editable);

    if (hours === null) {
        return (
            <>
                <span>_</span>
                <span className="block text-sm opacity-70">Hackatime is unavailable. Reload in a moment.</span>
            </>
        );
    }
    return <>{hours}h</>
}