"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import AppShell from "@/components/AppShell";
import api, { errorMessages } from "@/lib/api";
import { getPostAuthRoute, type AuthUser } from "@/lib/auth";
import type { Chemical } from "@/types/chemical";

const workspaceCopy = {
  MANAGER: {
    title: "Manager dashboard",
    description:
      "Monitor the chemical catalog and open the tools used to coordinate your lab.",
  },
  LAB_ASSISTANT: {
    title: "Lab assistant dashboard",
    description:
      "Review registered chemicals and open the tools used in day-to-day lab operations.",
  },
} as const;

export default function RoleWorkspace({
  expectedRole,
}: {
  expectedRole: keyof typeof workspaceCopy;
}) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [chemicalCount, setChemicalCount] = useState<number | null>(null);
  const [dashboardError, setDashboardError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadWorkspace() {
      try {
        const response = await api.get<AuthUser>("/auth/me");
        if (cancelled) return;
        if (response.data.role !== expectedRole) {
          router.replace(getPostAuthRoute(response.data));
          return;
        }
        setUser(response.data);
      } catch (reason) {
        if (cancelled) return;
        if (axios.isAxiosError(reason) && reason.response?.status === 401) {
          router.replace("/login");
          router.refresh();
          return;
        }
        setError(errorMessages(reason).join(" "));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadWorkspace();
    return () => {
      cancelled = true;
    };
  }, [expectedRole, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function loadDashboard() {
      try {
        const response = await api.get<Chemical[] | { data?: Chemical[] }>(
          "/chemicals/all",
        );
        const chemicals = Array.isArray(response.data)
          ? response.data
          : response.data.data ?? [];
        if (!cancelled) {
          setChemicalCount(chemicals.length);
          setDashboardError("");
        }
      } catch (reason) {
        if (cancelled) return;
        if (axios.isAxiosError(reason) && reason.response?.status === 401) {
          router.replace("/login");
          router.refresh();
          return;
        }
        setDashboardError(errorMessages(reason).join(" "));
      }
    }

    void loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [router, user]);

  const content = workspaceCopy[expectedRole];

  if (loading || (!user && !error)) {
    return (
      <AppShell title={content.title} role={expectedRole}>
        <p role="status" className="py-10 text-center text-xs text-app-text-muted">
          Checking your account…
        </p>
      </AppShell>
    );
  }

  if (error || !user) {
    return (
      <AppShell title={content.title} role={expectedRole}>
        <p
          role="alert"
          className="rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
        >
          Could not load your workspace: {error || "Account unavailable."}
        </p>
      </AppShell>
    );
  }

  return (
    <AppShell title={content.title} role={expectedRole}>
      <div className="space-y-5">
        <section className="rounded-2xl border border-app-border bg-gradient-to-br from-app-surface to-app-accent-soft p-5 sm:p-7">
          <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-app-accent">
            Your lab workspace
          </p>
          <h2 className="mt-2 text-xl font-semibold">
            Welcome, {user.userId}
          </h2>
          <p className="mt-2 max-w-2xl text-xs leading-5 text-app-text-muted">
            {content.description}
          </p>
        </section>

        {dashboardError && (
          <p
            role="alert"
            className="rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          >
            Could not load dashboard data: {dashboardError}
          </p>
        )}

        <section className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-app-border bg-app-surface p-4">
            <p className="text-[10px] text-app-text-muted">Chemical records</p>
            <p className="mt-2 text-2xl font-semibold">
              {chemicalCount ?? "—"}
            </p>
          </div>
          <div className="rounded-xl border border-app-border bg-app-surface p-4">
            <p className="text-[10px] text-app-text-muted">Workspace role</p>
            <p className="mt-2 text-sm font-semibold">
              {user.role.replaceAll("_", " ")}
            </p>
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold">Quick actions</h2>
          <Link
            href="/chemicals"
            className="inline-flex rounded-md bg-app-accent px-3 py-2 text-[11px] font-semibold text-white hover:bg-app-accent-hover"
          >
            Open chemical catalog
          </Link>
        </section>
      </div>
    </AppShell>
  );
}
