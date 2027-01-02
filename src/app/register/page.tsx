"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import api, { errorMessages } from "@/lib/api";
import { getPostAuthRoute, type AuthUser } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");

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

  async function registerWithEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    if (!email || !password) {
      setError("Enter your email address and password.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      await api.post("/auth/register", { email, password });
      router.replace("/register/complete");
      router.refresh();
    } catch (reason) {
      setError(errorMessages(reason).join(" "));
    } finally {
      setBusy(false);
    }
  }

  async function registerWithGoogle(idToken: string) {
    setError("");
    setBusy(true);
    try {
      await api.post("/auth/google", {
        idToken,
        intent: "SIGN_UP",
      });
      const { data: user } = await api.get<AuthUser>("/auth/me");
      router.replace(getPostAuthRoute(user));
      router.refresh();
    } catch (reason) {
      setError(errorMessages(reason).join(" "));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-app-background px-4 py-6 text-app-text">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link href="/" className="flex items-center gap-2" aria-label="ChemFlow home">
          <Image
            src="/images/logo.png"
            alt=""
            width={32}
            height={32}
            className="rounded-lg"
            priority
          />
          <span className="text-sm font-semibold">
            Chem<span className="text-app-accent">Flow</span>
          </span>
        </Link>
        <Link href="/" className="text-xs text-app-text-muted hover:text-app-text">
          Back to home
        </Link>
      </header>

      <section className="mx-auto mt-10 w-full max-w-md rounded-xl border border-app-border bg-app-surface p-5 sm:p-6">
        <div className="mb-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-app-accent">
            Member registration
          </p>
          <h1 className="mt-1 text-xl font-semibold">Create your account</h1>
          <p className="mt-1 text-xs leading-5 text-app-text-muted">
            Create a ChemFlow member account with your email or Google account.
            You&apos;ll complete your member profile next.
          </p>
        </div>

        <form onSubmit={registerWithEmail} className="space-y-3">
          <label className="block text-[11px] font-medium text-app-text-secondary">
            Email address
            <input
              type="email"
              name="email"
              autoComplete="email"
              maxLength={150}
              required
              disabled={busy || checkingSession}
              className="mt-1 h-9 w-full rounded-md border border-app-border bg-app-background px-2.5 text-xs"
            />
          </label>

          <label className="block text-[11px] font-medium text-app-text-secondary">
            Password
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              minLength={6}
              maxLength={64}
              required
              disabled={busy || checkingSession}
              className="mt-1 h-9 w-full rounded-md border border-app-border bg-app-background px-2.5 text-xs"
            />
            <span className="mt-1 block text-[10px] font-normal text-app-text-muted">
              At least 6 characters with uppercase, lowercase, and a number or
              symbol.
            </span>
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-md border border-red-500/20 bg-red-500/10 px-3 py-2 text-[11px] text-red-500"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy || checkingSession}
            className="h-9 w-full rounded-md bg-app-accent px-4 text-xs font-medium text-app-accent-foreground transition hover:bg-app-accent-hover disabled:opacity-60"
          >
            {checkingSession
              ? "Checking account…"
              : busy
                ? "Creating account…"
                : "Create account"}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-[10px] text-app-text-muted">
          <span className="h-px flex-1 bg-app-border" />
          <span>OR</span>
          <span className="h-px flex-1 bg-app-border" />
        </div>

        {checkingSession || busy ? (
          <p role="status" className="text-center text-[10px] text-app-text-muted">
            {checkingSession ? "Checking account…" : "Creating your account…"}
          </p>
        ) : (
          <GoogleSignInButton
            mode="signup"
            onToken={(idToken) => void registerWithGoogle(idToken)}
            onError={setError}
          />
        )}

        <p className="pt-4 text-center text-[11px] text-app-text-muted">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-app-accent hover:underline"
          >
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
