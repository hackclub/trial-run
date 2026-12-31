'use client'

import { useRef, useState, useTransition } from "react";
import { X } from "lucide-react";
import { MAX_SCREENSHOT_BYTES } from "@/lib/screenshot";
import { uploadScreenshot } from "./screenshot-actions";

export default function ScreenshotField({ projectId, url }: { projectId: number; url: string | null }) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [pending, startTransition] = useTransition();
    const [dragging, setDragging] = useState(false);
    const [error, setError] = useState<string>();

    function upload(file: File | undefined) {
        if (!file || pending) return;
        if (file.type !== "image/png" && file.type !== "image/jpeg") return setError("Only PNG and JPG images are allowed.");
        if (file.size > MAX_SCREENSHOT_BYTES) return setError("The image must be 4 MB or smaller.");

        setError(undefined);
        const data = new FormData();
        data.append("screenshot", file);
        startTransition(async () => {
            const res = await uploadScreenshot(projectId, {}, data);
            setError(res.error);
        });
    }

    return (
        <div className="flex w-full flex-col gap-2">
            <span className="text-lg font-bold">Screenshot</span>

            <div
                className={`relative h-35 overflow-hidden rounded-2xl border-2 border-dashed border-shade-2 bg-contain bg-repeat ${dragging ? "bg-shade-2/20" : ""}`}
                style={url ? { backgroundImage: `url("${url}")` } : undefined}
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
                }}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    upload(e.dataTransfer.files[0]);
                }}
            >
                <button
                    type="button"
                    disabled={pending}
                    onClick={() => inputRef.current?.click()}
                    className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-1 p-4 text-center                         bg-shade-1/60 hover:bg-shade-1/80"
                >
                    <span className="font-bold">
                        {pending ? "Working…" : url ? "Click or drop to replace" : "Click or drop an image"}
                    </span>
                    {!pending && <span className="text-sm opacity-70">PNG or JPG, up to 4 MB</span>}
                </button>
            </div>

            <input
                ref={inputRef}
                type="file"
                accept="image/png,image/jpeg"
                hidden
                onChange={(e) => {
                    upload(e.target.files?.[0]);
                    e.target.value = "";
                }}
            />
            {error && <p role="alert" className="text-shade-3">{error}</p>}
        </div>
    );
}