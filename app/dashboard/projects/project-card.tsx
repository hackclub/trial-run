import Link from "next/link";
import { Clock } from "lucide-react";
import StatusBadge from "@/app/_components/status-badge";
import Pips from "@/app/_components/pips";
import { HUNT_TARGET, type Project } from "@/lib/projects";
import { summaryLine } from "@/lib/project-status";

export default function ProjectCard({ project: p, index }: { project: Project; index: number }) {
    const rejected = p.status === "rejected";
    const even = index % 2 === 0;

    const surface = rejected
        ? "border-4 border-shade-3 bg-shade-1 text-shade-3"
        : "bg-shade-2 text-shade-1";

    const badge = rejected
        ? "bg-shade-3 text-shade-1"
        : 'bg-shade-1 text-shade-2';

    return (
        <Link
            href={`/dashboard/projects/${p.id}`}
            className={`group min-h-60 rounded-3xl p-6 flex flex-col justify-between gap-4 transition-all duration-300 ease-out hover:-translate-y-1 ${surface}`}
        >
            <StatusBadge status={p.status} className={`w-fit ${badge}`} />

            <div className="flex flex-col gap-2">
                <div>
                    <h2 className="text-2xl sm:text-3xl font-bold wrap-break-word">{p.name}</h2>
                    <p className="line-clamp-1 text-sm sm:text-base opacity-80">{p.description}</p>
                </div>

                {p.status === "hunting" ? (
                    <div className="flex flex-col gap-1 text-sm">
                        <div className="flex items-center justify-between gap-3">
                            <span>Hunted {p.huntsGiven}/{HUNT_TARGET}</span>
                            <Pips value={p.huntsGiven} />
                        </div>
                        <div className="flex items-center justify-between gap-3">
                            <span>Received {p.suggestionsReceived}/{HUNT_TARGET}</span>
                            <Pips value={p.suggestionsReceived} />
                        </div>
                    </div>
                ) : (
                    <p className="line-clamp-2 text-sm sm:text-base font-bold">{summaryLine(p)}</p>
                )}
            </div>

            <span className="inline-flex items-center gap-1.5">
                <Clock size={18} />
                {p.hours}h
            </span>
        </Link>
    );
}