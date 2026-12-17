import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getSession } from "@/lib/session";
import NewProjectForm from "./new-project-form";
import { getPickerData } from "@/lib/hackatime-projects";


async function NewProjectContent() {
    const user = await getSession();
    if (!user) redirect("/api/auth/login");

    const picker = await getPickerData(user.id);


    return (
        <main className="mx-auto flex w-full max-w-xl flex-col gap-6 text-shade-2 sm:gap-8">
            <Link
                href="/dashboard/projects"
                className="inline-flex w-fit items-center gap-2 text-lg transition-transform hover:-translate-x-1"
            >
                <ArrowLeft size={22} />
                Projects
            </Link>

            <header className="flex flex-col gap-2">
                <h1 className="text-[clamp(2.5rem,12vw,4rem)] leading-none">New project</h1>
                <p className="text-base opacity-70">All fields are required.</p>
            </header>

            <NewProjectForm picker={picker} />
        </main>
    );
}

export default function NewProjectPage() {
    return (
        <Suspense fallback={null}>
            <NewProjectContent />
        </Suspense>
    );
}