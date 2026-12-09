import { statusMeta } from "@/lib/project-status";
import type { Status } from "@/lib/projects";

export default function StatusBadge({ status, className = "" }: { status: Status; className?: string }) {
    const { label, icon: Icon } = statusMeta[status];
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${className}`}>
            <Icon size={16} />
            {label}
        </span>
    );
}