import { Suspense } from "react";

async function ProjectsContent() {
    return (
        <main className="mx-auto w-full max-w-4xl flex flex-col gap-6 sm:gap-8">
            <h1 className="text-2xl text-shade-3">Your Projects</h1>
        </main>
    )
}

export default function ProjectsPage() {
    return (
        <Suspense fallback={null}>
            <ProjectsContent />
        </Suspense>
    )
}