"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import api, { errorMessages } from "@/lib/api";
import { getPostAuthRoute, type AuthUser } from "@/lib/auth";

type ConsumerType = "STUDENT" | "RESEARCHER";

function needsGuardianConsent(dateOfBirth: string): boolean {
  if (!dateOfBirth) return false;
  const birthDate = new Date(`${dateOfBirth}T00:00:00.000Z`);
  if (Number.isNaN(birthDate.getTime())) return false;
  const today = new Date();
  let age = today.getUTCFullYear() - birthDate.getUTCFullYear();
  const birthdayHasPassed =
    today.getUTCMonth() > birthDate.getUTCMonth() ||
    (today.getUTCMonth() === birthDate.getUTCMonth() &&
      today.getUTCDate() >= birthDate.getUTCDate());
  if (!birthdayHasPassed) age -= 1;
  return age < 18;
}

export default function CompleteMemberProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [name, setName] = useState("");
  const [consumerType, setConsumerType] = useState<ConsumerType>("STUDENT");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [guardianName, setGuardianName] = useState("");
  const [guardianEmail, setGuardianEmail] = useState("");
  const [maxDate, setMaxDate] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const minor = needsGuardianConsent(dateOfBirth);

  useEffect(() => {
    let cancelled = false;

    async function loadMember() {
      try {
        const response = await api.get<AuthUser>("/auth/me");
        if (cancelled) return;
        if (response.data.role !== "MEMBER" || response.data.profileComplete) {
          router.replace(getPostAuthRoute(response.data));
          return;
        }
        setUser(response.data);
        setName(response.data.name ?? "");
        setConsumerType(response.data.consumerType ?? "STUDENT");
        setDateOfBirth(response.data.dateOfBirth?.slice(0, 10) ?? "");
      } catch (reason) {
        if (cancelled) return;
        if (axios.isAxiosError(reason) && reason.response?.status === 401) {
          router.replace("/login");
        } else {
          setError(errorMessages(reason).join(" "));
        }
      } finally {
        if (!cancelled) setCheckingSession(false);
      }
    }

    void loadMember();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function completeProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setBusy(true);
    setError("");

    try {
      await api.patch("/auth/complete-profile", {
        name: name.trim(),
        consumerType,
        dateOfBirth,
        ...(minor
          ? {
              guardianConsent,
              guardianName: guardianName.trim(),
              guardianEmail: guardianEmail.trim(),
            }
          : {}),
      });
      const { data: updatedUser } = await api.get<AuthUser>("/auth/me");
      if (updatedUser.profileComplete === false) {
        throw new Error("Your profile is still incomplete. Please try again.");
      }
      router.replace(getPostAuthRoute(updatedUser));
      router.refresh();
    } catch (reason) {
      setError(errorMessages(reason).join(" "));
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    try {
      await api.post("/auth/logout");
      router.replace("/login");
      router.refresh();
    } catch (reason) {
      setError(errorMessages(reason).join(" "));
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
        <button
          type="button"
          onClick={() => void signOut()}
          disabled={busy || checkingSession}
          className="text-xs text-app-text-muted hover:text-app-text disabled:opacity-50"
        >
          Sign out
        </button>
      </header>

      <section className="mx-auto mt-10 w-full max-w-md rounded-xl border border-app-border bg-app-surface p-5 sm:p-6">
        <div className="mb-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-app-accent">
            Member profile
          </p>
          <h1 className="mt-1 text-xl font-semibold">Complete your profile</h1>
          <p className="mt-1 text-xs leading-5 text-app-text-muted">
            Add a few details to finish setting up your ChemFlow account.
          </p>
          {user && (
            <p className="mt-2 text-[10px] text-app-text-muted">
              Member ID: <span className="font-medium text-app-text">{user.userId}</span>
            </p>
          )}
        </div>

        {checkingSession ? (
          <p role="status" className="text-center text-xs text-app-text-muted">
            Checking account…
          </p>
        ) : (
          <form onSubmit={completeProfile} className="space-y-3">
            <label className="block text-[11px] font-medium text-app-text-secondary">
              Full name
              <input
                type="text"
                autoComplete="name"
                maxLength={100}
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={busy || !user}
                className="mt-1 h-9 w-full rounded-md border border-app-border bg-app-background px-2.5 text-xs"
              />
            </label>

            <label className="block text-[11px] font-medium text-app-text-secondary">
              Member type
              <select
                value={consumerType}
                onChange={(event) =>
                  setConsumerType(event.target.value as ConsumerType)
                }
                disabled={busy || !user}
                className="mt-1 h-9 w-full rounded-md border border-app-border bg-app-background px-2.5 text-xs"
              >
                <option value="STUDENT">Student</option>
                <option value="RESEARCHER">Researcher</option>
              </select>
            </label>

            <label className="block text-[11px] font-medium text-app-text-secondary">
              Date of birth
              <input
                type="date"
                max={maxDate}
                required
                value={dateOfBirth}
                onFocus={() =>
                  setMaxDate(new Date().toISOString().slice(0, 10))
                }
                onChange={(event) => setDateOfBirth(event.target.value)}
                disabled={busy || !user}
                className="mt-1 h-9 w-full rounded-md border border-app-border bg-app-background px-2.5 text-xs"
              />
            </label>

            {minor && (
              <div className="space-y-3 rounded-md border border-amber-500/30 bg-amber-500/5 p-3">
                <p className="text-[10px] leading-4 text-amber-800 dark:text-amber-300">
                  Members under 18 need a guardian&apos;s consent and contact details.
                </p>
                <label className="flex items-start gap-2 text-[11px] text-app-text-secondary">
                  <input
                    type="checkbox"
                    checked={guardianConsent}
                    onChange={(event) =>
                      setGuardianConsent(event.target.checked)
                    }
                    disabled={busy}
                    className="mt-0.5 accent-app-accent"
                  />
                  My guardian consents to my lab membership.
                </label>
                <label className="block text-[11px] font-medium text-app-text-secondary">
                  Guardian name
                  <input
                    type="text"
                    maxLength={100}
                    required
                    value={guardianName}
                    onChange={(event) => setGuardianName(event.target.value)}
                    disabled={busy}
                    className="mt-1 h-9 w-full rounded-md border border-app-border bg-app-background px-2.5 text-xs"
                  />
                </label>
                <label className="block text-[11px] font-medium text-app-text-secondary">
                  Guardian email
                  <input
                    type="email"
                    maxLength={150}
                    required
                    value={guardianEmail}
                    onChange={(event) => setGuardianEmail(event.target.value)}
                    disabled={busy}
                    className="mt-1 h-9 w-full rounded-md border border-app-border bg-app-background px-2.5 text-xs"
                  />
                </label>
              </div>
            )}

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
              disabled={busy || !user}
              className="h-9 w-full rounded-md bg-app-accent px-4 text-xs font-medium text-app-accent-foreground transition hover:bg-app-accent-hover disabled:opacity-60"
            >
              {busy ? "Saving profile…" : "Finish setup"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
