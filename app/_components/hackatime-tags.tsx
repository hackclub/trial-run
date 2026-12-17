'use client'

import { Check } from "lucide-react";
import { useState } from "react";

export type TagProject = { name: string; hours: number };

export default function HackatimeTags({
    projects,
    defaultSelected = [],
}: {
    projects: TagProject[];
    defaultSelected?: string[];
}) {
    const [selected, setSelected] = useState<string[]>(defaultSelected);

    if (projects.length === 0) {
        return (
            <p className="text-base">
                No Hackatime projects yet... Code in your editor for a bit, then reload this page ;p
            </p>
        );
    }

    const total = projects.filter((p) => selected.includes(p.name)).reduce((sum, p) => sum + p.hours, 0);

    function toggle(name: string) {
        setSelected((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]));
    }

    return (
        <>
            <div className="flex flex-wrap gap-2">
                {projects.map((p) => {
                    const on = selected.includes(p.name);
                    return (
                        <label
                            key={p.name}
                            className={`inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-shade-2 px-4 py-1.5 text-base transition-all hover:-translate-y-0.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-shade-2 ${on ? "bg-shade-2 text-shade-1" : ""
                                }`}
                        >
                            {on && <Check size={16} />}
                            <span>{p.name}</span>
                            <span className="text-sm opacity-70">{p.hours}h</span>
                            <input
                                type="checkbox"
                                name="hackatime"
                                value={p.name}
                                checked={on}
                                onChange={() => toggle(p.name)}
                                className="sr-only"
                            />
                        </label>
                    );
                })}
            </div>

            <span className="text-sm">
                {selected.length === 0
                    ? "Select the hackatime projects."
                    : `${selected.length} selected · ${Math.round(total * 10) / 10}h`}
            </span>
        </>
    )

}