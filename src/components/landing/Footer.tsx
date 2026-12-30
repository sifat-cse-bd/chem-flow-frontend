"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const socialLinks = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/",
    path: "M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047v-2.66c0-3.025 1.792-4.697 4.533-4.697 1.313 0 2.686.236 2.686.236v2.971h-1.513c-1.49 0-1.956.931-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073Z",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/",
    path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124Zm1.782 13.019H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/",
    path: "M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.25-3.25a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z",
  },
];

export default function Footer() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("chemflow-theme");
    const initialTheme = savedTheme === "light" ? "light" : "dark";
    const frameId = window.requestAnimationFrame(() => {
      setTheme(initialTheme);
    });

    document.documentElement.dataset.theme = initialTheme;

    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";

    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("chemflow-theme", nextTheme);
  };

  return (
    <footer id="contact" className="border-t border-app-border/80 bg-app-surface-strong/40">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-3" aria-label="ChemFlow home">
              <Image
                src="/images/logo.png"
                alt="ChemFlow"
                width={40}
                height={40}
                className="h-10 w-10 rounded-xl object-cover"
              />
              <span className="text-xl font-bold tracking-tight text-app-text-secondary">
                Chem<span className="text-app-accent">Flow</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-app-text-muted">
              Smart lab slot booking and chemical inventory management for modern institutions.
            </p>
            <div className="mt-5 flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-app-border text-app-text-muted transition hover:border-app-accent/50 hover:text-app-accent-hover"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                    <path d={social.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-app-text">Contact</h3>
            <ul className="mt-4 space-y-3 text-sm text-app-text-muted">
              <li>
                <span className="block text-xs text-app-text-subtle">Location</span>
                <span className="mt-1 block">Dhaka, Bangladesh</span>
              </li>
              <li>
                <span className="block text-xs text-app-text-subtle">Phone</span>
                <a href="tel:+8801700000000" className="mt-1 block transition hover:text-app-text">
                  +880 1700-000000
                </a>
              </li>
              <li>
                <span className="block text-xs text-app-text-subtle">Email</span>
                <a href="mailto:hello@chemflow.app" className="mt-1 block break-all transition hover:text-app-text">
                  hello@chemflow.app
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-app-text">Pricing</h3>
            <ul className="mt-4 space-y-3 text-sm text-app-text-muted">
              <li className="flex items-center justify-between gap-4">
                <span>Starter</span>
                <span className="font-semibold text-app-text">Free</span>
              </li>
              <li className="flex items-center justify-between gap-4">
                <span>Campus</span>
                <span className="font-semibold text-app-text">Custom</span>
              </li>
              <li className="flex items-center justify-between gap-4">
                <span>Enterprise</span>
                <span className="font-semibold text-app-text">Custom</span>
              </li>
            </ul>
            <a href="#cta" className="mt-5 inline-block text-sm font-medium text-app-accent-hover transition hover:text-app-accent">
              View plans →
            </a>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-app-text">Quick Links</h3>
            <ul className="mt-4 space-y-3 text-sm text-app-text-muted">
              <li><a href="#features" className="transition hover:text-app-text">Features</a></li>
              <li><a href="#how-it-works" className="transition hover:text-app-text">How It Works</a></li>
              <li><a href="#cta" className="transition hover:text-app-text">Pricing</a></li>
              <li><a href="/login" className="transition hover:text-app-text">Login</a></li>
              <li><a href="/register" className="transition hover:text-app-text">Create Account</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-app-border pt-6 text-center text-xs text-app-text-subtle sm:flex-row sm:text-left">
          <p>© 2026 ChemFlow. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a href="#" className="transition hover:text-app-text-secondary">Privacy Policy</a>
            <a href="#" className="transition hover:text-app-text-secondary">Terms of Service</a>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              className="flex h-8 w-14 items-center rounded-full border border-app-border bg-app-surface p-1 transition hover:border-app-border-strong"
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full bg-app-accent text-app-accent-foreground shadow-sm transition-transform ${
                  theme === "light" ? "translate-x-6" : "translate-x-0"
                }`}
              >
                {theme === "dark" ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5" aria-hidden="true">
                    <path d="M20.4 15.1A8.5 8.5 0 0 1 8.9 3.6 8.5 8.5 0 1 0 20.4 15Z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5" aria-hidden="true">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" />
                  </svg>
                )}
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}