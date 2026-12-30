"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import Reveal from "@/components/animations/Reveal";

export default function FeaturesGrid() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Side columns drift up on scroll down; center column drifts down
  const sideY = useTransform(scrollYProgress, [0, 1], [65, -85]);
  const centerY = useTransform(scrollYProgress, [0, 1], [-85, 65]);

  return (
    <section
      ref={sectionRef}
      id="features"
      className="mx-auto max-w-6xl overflow-x-clip px-6 py-24"
    >
      <Reveal className="mb-14 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-app-accent-hover">
          ChemFlow System
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-app-text sm:text-5xl">
          Lab Operations, Visualized
        </h2>
      </Reveal>

      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-3">
        {/* Column 1 */}
        <motion.div style={{ y: sideY }} className="flex flex-col gap-4 will-change-transform">
          <div className="overflow-hidden rounded-xl border border-app-border bg-app-surface/80">
            <div className="relative aspect-[16/10] w-full">
              <Image
                src="/images/hero/tracking.png"
                alt="Stock tracking preview"
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
            </div>
            <div className="p-4">
              <p className="text-sm font-semibold text-app-text">Live Stock Sync</p>
              <p className="mt-1 text-xs text-app-text-muted">
                Real-time bottle, reagent & equipment counts.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-app-border bg-app-surface/60 p-4">
            <div className="rounded-lg border border-app-border/80 bg-app-surface-strong p-3">
              <p className="text-xs font-semibold text-app-text">For Labs</p>
              <p className="mt-1 text-[11px] text-app-text-muted">Slot rules & safety checks.</p>
            </div>
            <div className="rounded-lg border border-app-border/80 bg-app-surface-strong p-3">
              <p className="text-xs font-semibold text-app-text">For Teams</p>
              <p className="mt-1 text-[11px] text-app-text-muted">RBAC & audit trail logs.</p>
            </div>
          </div>
        </motion.div>

        {/* Column 2 (Opposite direction + slight offset) */}
        <motion.div
          style={{ y: centerY }}
          className="flex flex-col gap-4 md:mt-10 will-change-transform"
        >
          <div className="rounded-xl border border-app-border bg-app-surface/80 px-6 py-10 text-center">
            <span className="text-2xl font-bold text-app-accent-hover">“</span>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-app-text-secondary">
              Safer lab scheduling starts with verified storage and instant stock visibility.
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-app-border bg-app-surface/80 p-5">
            <p className="text-xs uppercase tracking-wider text-app-accent-hover">
              Compatibility Guard
            </p>
            <h3 className="mt-2 text-lg font-semibold text-app-text">
              Prevent unsafe chemical pairings before approval
            </h3>
            <div className="relative mt-4 aspect-[16/9] w-full overflow-hidden rounded-lg border border-app-border">
              <Image
                src="/images/hero/analytics.png"
                alt="Compatibility matrix"
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
            </div>
          </div>
        </motion.div>

        {/* Column 3 */}
        <motion.div style={{ y: sideY }} className="flex flex-col gap-4 will-change-transform">
          <div className="overflow-hidden rounded-xl border border-app-border bg-app-surface/80">
            <div className="relative aspect-[16/10] w-full">
              <Image
                src="/images/hero/dashboard-preview.png"
                alt="Campaign and booking console"
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
            </div>
            <div className="p-4">
              <p className="text-sm font-semibold text-app-text">Booking & Promo Flow</p>
              <p className="mt-1 text-xs text-app-text-muted">
                Unified approvals, alerts & Swagger API docs.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-app-border bg-app-surface/60 p-5">
            <div className="flex items-center justify-between border-b border-app-border pb-3">
              <span className="text-xs font-medium text-app-text">01. Request Slot</span>
              <span className="text-[11px] text-app-text-subtle">Auto-check</span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <span className="text-xs font-medium text-app-text">02. Issue Stock</span>
              <span className="text-[11px] text-app-accent-hover">Logged</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}