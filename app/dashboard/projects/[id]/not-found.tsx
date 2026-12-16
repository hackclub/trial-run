import Link from "next/link";

export default function ProjectNotFound() {
    return (
        <main className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 text-center text-shade-2">
            <h1 className="text-[clamp(2.5rem,12vw,4rem)] leading-none text-shade-3">Project not found!!!</h1>
            <p className="text-lg sm:text-xl">It may have been removed, or it is not yours.</p>
            <Link
                href="/dashboard/projects"
                className="rounded-2xl bg-shade-2 px-5 py-3 text-xl text-shade-1 transition-transform hover:-translate-y-1"
            >
                Back to projects
            </Link>
        </main>
    );
}