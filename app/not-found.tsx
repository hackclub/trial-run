'use client'

import Link from "next/link"

export default function ErrorPage() {
    return (
        <main className="h-screen text-shade-2 p-10 gap-10 flex flex-col items-center justify-center">
            <img src="/trial-run-logo.png" alt="" className="h-70 object-contain drop-shadow-xl drop-shadow-shade-2" />
            <h1 className="text-5xl">Page not found !!!!????</h1>
            <Link
                href={"/dashboard"}
                className="text-2xl p-4 rounded-2xl text-shade-1 bg-shade-3 hover:-translate-y-1 transition"
            >
                Back Home
            </Link>
        </main>
    )
}