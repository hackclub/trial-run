import Link from "next/link"
import { House, User, ShoppingBag, Blocks, Sword } from "lucide-react";

const pill = "rounded-full border-2 border-shade-2 bg-shade-1 p-1";
const item = "inline-flex h-11 items-center justify-center gap-2 rounded-full px-2 text-base sm:text-xl text-shade-2 hover:bg-shade-2 hover:text-shade-1 transition-colors";

export default function DashboardNav() {
    return (
        <nav
            aria-label="Dashboard"
            className="mb-6 sm:mb-8 grid shrink-0 grid-cols-3 items-center gap-3"
        >
            <div className="justify-self-start">
                <div className={pill}>
                    <Link href="/dashboard" aria-label="Dashboard home" className={item}>
                        <House size={22} />
                    </Link>
                </div>
            </div>

            <div className={`${pill} grid grid-cols-4 items-center justify-center`}>
                <Link href="/dashboard/projects" aria-label="Projects" className={item}>
                    <Blocks size={22} />
                    <span className="hidden sm:inline">Projects</span>
                </Link>
                <Link href="/dashboard/hunt" aria-label="Hunt" className={item}>
                    <Sword size={22} />
                    <span className="hidden sm:inline">Hunt</span>
                </Link>
                <Link href="/dashboard/shop" aria-label="Shop" className={item}>
                    <ShoppingBag size={22} />
                    <span className="hidden sm:inline">Shop</span>
                </Link>
                <Link href="/dashboard/account" aria-label="Account" className={item}>
                    <User size={22} />
                    <span className="hidden sm:inline">Account</span>
                </Link>
            </div>

            {/* todo some stuff */}
            <div />
        </nav>
    )
}