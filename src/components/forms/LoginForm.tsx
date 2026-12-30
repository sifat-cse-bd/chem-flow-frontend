"use client";

import { useState, type FormEvent } from "react";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const userId = String(data.get("userId") || "").trim();
    const password = String(data.get("password") || "");

    if (!userId || !password) return;

    // Login API
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-[280px] space-y-3">
      {/* User ID */}
      <div>
        <label
          htmlFor="user-id"
          className="mb-1 block text-xs font-medium text-app-text-secondary"
        >
          User ID
        </label>

        <input
          id="user-id"
          name="userId"
          type="text"
          autoComplete="username"
          required
          className="h-8 w-full rounded-md border border-app-border bg-app-surface px-3 text-xs text-app-text outline-none transition focus:border-app-accent focus:ring-2 focus:ring-app-accent/10"
        />
      </div>

      {/* Password */}
      <div>
        <label
          htmlFor="user-password"
          className="mb-1 block text-xs font-medium text-app-text-secondary"
        >
          Password
        </label>

        <div className="relative">
          <input
            id="user-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            className="h-8 w-full rounded-md border border-app-border bg-app-surface px-3 pr-9 text-xs text-app-text outline-none transition focus:border-app-accent focus:ring-2 focus:ring-app-accent/10"
          />

          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-2.5 flex items-center text-app-text-muted transition hover:text-app-text"
          >
            {showPassword ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1-1.3 2.2-2.5 3.3M6.2 6.2C3.8 7.7 2.5 10 2.5 12c1 2.5 4.5 7 9.5 7 1.2 0 2.4-.3 3.4-.8" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
                <circle cx="12" cy="12" r="2.5" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Remember me */}
      <label className="flex w-fit cursor-pointer items-center gap-1.5 text-xs text-app-text-muted">
        <input
          type="checkbox"
          name="remember"
          className="h-3.5 w-3.5 accent-app-accent"
        />
        Remember me
      </label>

      {/* Submit */}
      <button
        type="submit"
        className="h-8 w-full rounded-md bg-app-accent px-4 text-xs font-medium text-app-accent-foreground transition hover:bg-app-accent-hover focus:outline-none focus:ring-2 focus:ring-app-accent/30"
      >
        Sign in
      </button>

      {/* Forgot password */}
      <div className="pt-1 text-center">
        <a
          href="mailto:hello@chemflow.app?subject=ChemFlow%20password%20help"
          className="text-[11px] font-medium text-app-accent-hover transition hover:text-app-accent"
        >
          Forgot password?
        </a>
      </div>
    </form>
  );
}