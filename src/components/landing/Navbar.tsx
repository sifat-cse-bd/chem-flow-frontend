"use client";
import Link from "next/link";
import { motion } from "motion/react";
import Image from "next/image";


export default function Navbar() {
    return (
        <motion.header
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="theme-navbar fixed inset-x-0 top-0 z-[60] border-b border-app-border/70 backdrop-blur-md"
        >
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
                <Link href="/" className="flex items-center gap-3 font-bold">
                    <Image
                        src="/images/logo.png"
                        alt="ChemFlow — Inventory and marketing analytics dashboard"
                        width={32}
                        height={32}
                        priority
                        className="h-8 w-8 shrink-0 rounded-xl object-cover"
                    />
                    <div className="flex flex-col">
                        <span className="text-lg leading-tight tracking-tight text-app-text-secondary">
                            Chem<span className="text-app-accent">Flow</span>
                        </span>
                        <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-app-text-muted">
                            Research Lab Platform
                        </span>
                    </div>
                </Link>


                <nav className="hidden items-center gap-8 text-sm text-app-text-muted md:flex">
                    <Link href="#features" className="transition hover:text-app-text">
                        Features
                    </Link>
                    <Link href="#how-it-works" className="transition hover:text-app-text">
                        How It Works
                    </Link>
                    <Link href="/pricing" className="transition hover:text-app-text">
                        Membership
                    </Link>
                    <Link href="#contact" className="transition hover:text-app-text">
                        Contact
                    </Link>
                </nav>

                <div className="flex items-center gap-3">
        
                    <Link
                        href="/login"
                        className="rounded-lg bg-app-button px-4 py-2 text-sm font-semibold text-app-accent-foreground transition hover:bg-app-button-hover"
                    >
                        Sign in
                    </Link>
                    <Link href="/register" className="hidden rounded-lg border border-app-border px-4 py-2 text-sm font-semibold text-app-text transition hover:border-app-accent sm:inline-flex">Join the lab</Link>
                </div>
            </div>
        </motion.header>
    );
}
