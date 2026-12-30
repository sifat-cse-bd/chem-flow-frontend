"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";

const SPLASH_DELAY = 2.1;
const EASE = [0.22, 1, 0.36, 1] as const;

export default function HeroSection() {
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);

  return (
    <section className="hero-section relative flex min-h-screen w-full items-center overflow-hidden bg-app-surface-strong px-6 pt-28 pb-24">
      {/* 1. Background Image */}
      <motion.div
        initial={{ scale: 1.08, y: -22, opacity: 0 }}
        animate={{ scale: 1.02, y: 0, opacity: 0.88 }}
        transition={{ delay: SPLASH_DELAY - 0.15, duration: 1.25, ease: EASE }}
        className="absolute inset-0 z-0"
      >
        <Image
          src="/images/hero/landing-preview.jpeg"
          alt="ChemFlow research laboratory building"
          fill
          priority
          className="object-cover object-[78%_75%]"
        />
      </motion.div>

      <div className="hero-image-overlay pointer-events-none absolute inset-0 z-0" />
      <div className="hero-top-overlay pointer-events-none absolute inset-x-0 top-0 z-0 h-36" />
      <div className="hero-bottom-overlay pointer-events-none absolute inset-x-0 bottom-0 z-0 h-36" />
      <div className="hero-vignette pointer-events-none absolute inset-0 z-0" />

      {/* 3. Left-Aligned Content Container */}
      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <div className="flex max-w-xl flex-col items-start text-left">
          {/* Badge */}
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: SPLASH_DELAY, duration: 0.65, ease: EASE }}
            className="mb-5 inline-flex items-center rounded-full border border-app-accent/30 bg-app-accent-soft px-4 py-1 text-xs font-medium text-app-accent-hover backdrop-blur-md"
          >
            Lab Slot Booking • Chemical Inventory
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: SPLASH_DELAY + 0.15, duration: 0.7, ease: EASE }}
            className="hero-title text-4xl font-bold tracking-tight sm:text-6xl"
          >
            Book Lab Slots.{" "}
            <span className="hero-secondary-title block">Manage Chemicals.</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: SPLASH_DELAY + 0.3, duration: 0.7, ease: EASE }}
            className="hero-description mt-5 max-w-md text-base leading-relaxed sm:text-lg"
          >
            Reserve research lab access on demand while tracking institutional
            chemical stock in real time.
          </motion.p>

          {/* Action Button */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: SPLASH_DELAY + 0.45, duration: 0.7, ease: EASE }}
            className="mt-8"
          >
            <motion.div
              onHoverStart={() => setIsHovered(true)}
              onHoverEnd={() => {
                setIsHovered(false);
                setIsClicked(false);
              }}
              onTapStart={() => setIsClicked(true)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="inline-block"
            >
              <Link
                href="/register"
                className="inline-flex items-center overflow-hidden rounded-lg border border-app-border-strong/40 bg-app-surface-strong/85 px-6 py-3.5 text-sm font-semibold text-app-text shadow-lg shadow-app-accent-soft backdrop-blur-md transition-all duration-300 hover:border-app-text-secondary hover:bg-app-accent-soft hover:shadow-app-accent-soft"
              >
                <span>Book a Lab Slot</span>

                <motion.span
                  initial={false}
                  animate={{
                    width: isHovered || isClicked ? 22 : 0,
                    opacity: isHovered || isClicked ? 1 : 0,
                    x: isClicked ? 10 : isHovered ? 4 : -6,
                  }}
                  transition={{ duration: 0.28, ease: EASE }}
                  className="inline-flex items-center justify-end overflow-hidden text-app-text-muted"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-4 w-4 shrink-0"
                  >
                    <path
                      fillRule="evenodd"
                      d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                      clipRule="evenodd"
                    />
                  </svg>
                </motion.span>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}