"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { api, errorMessages } from "@/lib/api";
import { getPostAuthRoute, type AuthUser } from "@/lib/auth";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    async function redirectIfSignedIn() {
      try {
        const response = await api.get<AuthUser>("/auth/me");
        if (!cancelled) {
          router.replace(getPostAuthRoute(response.data));
          router.refresh();
        }
      } catch (reason) {
        if (
          !cancelled &&
          !(axios.isAxiosError(reason) && reason.response?.status === 401)
        ) {
          setError(errorMessages(reason).join(" "));
        }
      } finally {
        if (!cancelled) setCheckingSession(false);
      }
    }

    void redirectIfSignedIn();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = new FormData(form);
    const userId = String(data.get("userId") || "").trim();
    const password = String(data.get("password") || "");

    if (!userId || !password) {
      setError("Email or user ID and password are required.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      // Send only fields defined on LoginDto to satisfy forbidNonWhitelisted: true
      await api.post("/auth/login", { userId, password });
      const meResponse = await api.get<AuthUser>("/auth/me");
      form.reset();
      router.replace(getPostAuthRoute(meResponse.data));
      router.refresh();
    } catch (e) {
      const messages = errorMessages(e);
      setError(
        axios.isAxiosError(e) &&
          e.config?.url?.includes("/auth/me") &&
          e.response?.status !== 401
          ? `Signed in, but your account details could not be loaded: ${messages.join(" ")}`
          : messages.join(" ") || "Could not sign in",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleToken(idToken: string) {
    setBusy(true);
    setError("");
    try {
      await api.post("/auth/google", { idToken, intent: "SIGN_IN" });
      const { data: user } = await api.get<AuthUser>("/auth/me");
      router.replace(getPostAuthRoute(user));
      router.refresh();
    } catch (reason) {
      const message = errorMessages(reason).join(" ");
      setError(
        message.includes("No ChemFlow account is linked")
          ? "No ChemFlow member account is linked to this Google account yet. Use Create an account to sign up first."
          : message,
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-[280px] space-y-3">
      {/* Email or user ID */}
      <div>
        <label
          htmlFor="user-id"
          className="mb-1 block text-xs font-medium text-app-text-secondary"
        >
          Email or user ID
        </label>

        <input
          id="user-id"
          name="userId"
          type="text"
          autoComplete="username"
          required
          disabled={busy || checkingSession}
          className="h-10 w-full rounded-md border border-app-border bg-app-surface px-3 text-sm text-app-text outline-none transition focus:border-app-accent focus:ring-2 focus:ring-app-accent/10 disabled:opacity-60"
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
            disabled={busy || checkingSession}
            className="h-10 w-full rounded-md border border-app-border bg-app-surface px-3 pr-9 text-sm text-app-text outline-none transition focus:border-app-accent focus:ring-2 focus:ring-app-accent/10 disabled:opacity-60"
          />

          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={busy || checkingSession}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-2.5 flex items-center text-app-text-muted transition hover:text-app-text disabled:opacity-50"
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
          disabled={busy || checkingSession}
          className="h-3.5 w-3.5 accent-app-accent"
        />
        Remember me
      </label>

      {/* Submit */}
      <button
        type="submit"
        disabled={busy || checkingSession}
        className="h-10 w-full rounded-md bg-app-accent px-4 text-sm font-medium text-app-accent-foreground transition hover:bg-app-accent-hover disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-app-accent/30"
      >
        {checkingSession
          ? "Checking account…"
          : busy
            ? "Signing in…"
            : "Sign in"}
      </button>

      {error && (
        <p role="alert" className="rounded-lg bg-red-500/10 p-2 text-xs text-red-400">
          {error}
        </p>
      )}

      <div className="space-y-2 pt-2">
        <div className="flex items-center gap-3 text-[10px] text-app-text-muted">
          <span className="h-px flex-1 bg-app-border" />
          <span>MEMBER SIGN IN</span>
          <span className="h-px flex-1 bg-app-border" />
        </div>
        {busy || checkingSession ? (
          <p role="status" className="text-center text-[10px] text-app-text-muted">
            {checkingSession ? "Checking account…" : "Signing in…"}
          </p>
        ) : (
          <GoogleSignInButton
            onToken={(idToken) => void handleGoogleToken(idToken)}
            onError={setError}
          />
        )}
      </div>

      {/* Forgot password */}
      <div className="pt-1 text-center">
        <a
          href="mailto:hello@chemflow.app?subject=ChemFlow%20password%20help"
          className="text-[11px] font-medium text-app-accent-hover transition hover:text-app-accent"
        >
          Forgot password?
        </a>
      </div>

      <p className="pt-2 text-center text-xs text-app-text-muted">
        New to ChemFlow?{" "}
        <Link className="font-semibold text-app-accent" href="/register">
          Create an account
        </Link>
      </p>
    </form>
  );
}