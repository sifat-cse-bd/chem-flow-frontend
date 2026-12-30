"use client";
import Link from "next/link";
import Reveal from "@/components/animations/Reveal";

export default function CTASection() {
  return (
    <section id="cta" className="mx-auto max-w-6xl px-6 py-20">
      <Reveal>
        <div className="rounded-3xl border border-app-border bg-gradient-to-b from-app-surface to-app-surface-strong px-8 py-16 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-app-text sm:text-4xl">
            Ready to simplify your inventory & marketing?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-app-text-muted">
            Create your workspace in minutes and bring stock alerts, orders, and
            promotions together.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/register"
              className="rounded-lg bg-app-accent px-6 py-3 text-sm font-semibold text-app-accent-foreground transition hover:bg-app-accent-hover"
            >
              Create Free Account
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-app-border-strong px-6 py-3 text-sm font-semibold text-app-text transition hover:border-app-text-subtle"
            >
              Sign In
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}