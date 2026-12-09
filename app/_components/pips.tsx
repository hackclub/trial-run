import { HUNT_TARGET } from "@/lib/projects";

export default function Pips({ value, max = HUNT_TARGET }: { value: number; max?: number }) {
    const filled = Math.min(value, max);
    return (
        <span className="inline-flex gap-1" aria-hidden>
            {Array.from({ length: max }, (_, i) => (
                <span
                    key={i}
                    className={`size-2.5 rounded-full border-2 border-current ${i < filled ? "bg-current" : ""}`}
                />
            ))}
        </span>
    );
}