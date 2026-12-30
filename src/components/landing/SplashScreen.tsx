"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import Image from "next/image";

export default function SplashScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 1800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-app-surface-strong text-app-text"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3"
          >
            <Image
              src="/images/logo.png"
              alt="ChemFlow Logo"
              width={40}
              height={40}
              priority
              className="h-10 w-10 shrink-0 rounded-xl object-cover"
            />

            <span className="text-3xl font-bold tracking-tight text-app-text-secondary">
              Chem<span className="text-app-accent">Flow</span>
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            transition={{ delay: 0.35, duration: 0.4 }}
            className="mt-2.5 text-xs uppercase tracking-[0.25em] text-app-text-muted"
          >
            Lab Booking &amp; Inventory
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
