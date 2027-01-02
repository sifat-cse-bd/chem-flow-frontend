"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { ArrowUpRight, RefreshCw } from "lucide-react";
import api, { errorMessages } from "@/lib/api";
import { ADMIN_MENU_ITEMS } from "@/lib/admin-navigation";

type DashboardRow = Record<string, unknown>;
type DashboardKey =
  | "chemicals"
  | "equipment"
  | "containers"
  | "bookings"
  | "verification"
  | "users"
  | "slots"
  | "safety"
  | "audit";

type DashboardData = Record<DashboardKey, DashboardRow[]>;

const emptyData: DashboardData = {
  chemicals: [],
  equipment: [],
  containers: [],
  bookings: [],
  verification: [],
  users: [],
  slots: [],
  safety: [],
  audit: [],
};

const sources: { key: DashboardKey; label: string; request: () => Promise<{ data: unknown }> }[] = [
  { key: "chemicals", label: "chemicals", request: () => api.get("/chemicals/all") },
  { key: "equipment", label: "equipment", request: () => api.get("/equipments") },
  { key: "containers", label: "chemical containers", request: () => api.get("/inventory/containers") },
  { key: "bookings", label: "bookings", request: () => api.get("/bookings") },
  { key: "verification", label: "verification queue", request: () => api.get("/verification/queue") },
  { key: "users", label: "user accounts", request: () => api.get("/users") },
  { key: "slots", label: "lab slots", request: () => api.get("/slots") },
  { key: "safety", label: "safety warnings", request: () => api.get("/safety/warnings", { params: { page: 1, limit: 5 } }) },
  { key: "audit", label: "audit activity", request: () => api.get("/audit", { params: { page: 1, limit: 5 } }) },
];

function isRecord(value: unknown): value is DashboardRow {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function rowsFrom(value: unknown): DashboardRow[] {
  if (Array.isArray(value)) return value.filter(isRecord);
  if (!isRecord(value)) return [];

  for (const candidate of [value.data, value.items, value.results]) {
    if (Array.isArray(candidate)) return candidate.filter(isRecord);
    if (isRecord(candidate)) {
      const nestedRows = rowsFrom(candidate);
      if (nestedRows.length > 0) return nestedRows;
    }
  }
  return [];
}

function fieldText(row: DashboardRow, ...keys: string[]): string {
  for (const key of keys) {
    const value = row[key];
    if (typeof value === "string" || typeof value === "number") {
      return String(value);
    }
  }
  return "";
}

function groupByStatus(rows: DashboardRow[]): { label: string; value: number }[] {
  const counts = new Map<string, number>();
  rows.forEach((row) => {
    const status = fieldText(row, "status", "availability", "verificationStatus");
    const label = status ? status.replaceAll("_", " ") : "Unspecified";
    counts.set(label, (counts.get(label) ?? 0) + 1);
  });
  return [...counts.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((left, right) => right.value - left.value)
    .slice(0, 6);
}

export default function AdminDashboard() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData>(emptyData);
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      const results = await Promise.allSettled(
        sources.map((source) => source.request()),
      );
      const nextData: DashboardData = { ...emptyData };
      const nextErrors: string[] = [];
      let unauthorized = false;

      results.forEach((result, index) => {
        const source = sources[index];
        if (result.status === "fulfilled") {
          nextData[source.key] = rowsFrom(result.value.data);
          return;
        }

        if (
          axios.isAxiosError(result.reason) &&
          result.reason.response?.status === 401
        ) {
          unauthorized = true;
        }
        nextErrors.push(
          `${source.label}: ${errorMessages(result.reason).join(" ")}`,
        );
      });

      if (cancelled) return;
      if (unauthorized) {
        router.replace("/login");
        router.refresh();
      }
      setData(nextData);
      setErrors(nextErrors);
      setLoading(false);
    }

    void loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, router]);

  const bookingsByStatus = useMemo(() => groupByStatus(data.bookings), [data.bookings]);
  const slotsByStatus = useMemo(() => groupByStatus(data.slots), [data.slots]);
  const members = data.users.filter((user) => user.role === "MEMBER");
  const activeMembers = members.filter((user) => user.isActive === true).length;
  const lowStock = data.chemicals.filter((chemical) => chemical.stockStatus === "LOW_STOCK").length;
  const needsSafetyReview = data.chemicals.filter((chemical) => chemical.hazardDataVerified === false).length;

  const metrics = [
    { label: "Chemical records", value: data.chemicals.length, href: "/admin?section=chemicals", tone: "blue" },
    { label: "Equipment records", value: data.equipment.length, href: "/admin?section=equipment", tone: "slate" },
    { label: "Stock containers", value: data.containers.length, href: "/admin?section=inventory", tone: "green" },
    { label: "Booking requests", value: data.bookings.length, href: "/admin?section=bookings", tone: "violet" },
    { label: "Pending verification", value: data.verification.length, href: "/admin?section=verification", tone: "amber" },
    { label: "Active consumers", value: activeMembers, href: "/admin?section=consumers", tone: "cyan" },
  ] as const;

  const recentBookings = [...data.bookings]
    .sort((left, right) =>
      fieldText(right, "createdAt", "updatedAt").localeCompare(
        fieldText(left, "createdAt", "updatedAt"),
      ),
    )
    .slice(0, 5);

  return (
    <div className="space-y-5 text-xs">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-700 dark:text-blue-300">
            Lab operations
          </p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight">Admin dashboard</h1>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Live snapshot of chemicals, stock, bookings, equipment, and member operations.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setReloadKey((current) => current + 1);
          }}
          disabled={loading}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 text-[11px] font-medium hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          Refresh data
        </button>
      </header>

      {errors.length > 0 && (
        <div
          role="alert"
          className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300"
        >
          <p className="font-semibold">Some dashboard data could not be loaded.</p>
          <ul className="mt-1 list-inside list-disc space-y-0.5">
            {errors.map((error) => <li key={error}>{error}</li>)}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {metrics.map((metric) => (
          <Link
            key={metric.label}
            href={metric.href}
            className="rounded-lg border border-slate-200 bg-white px-3 py-3 transition hover:border-blue-300 hover:shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-700"
          >
            <p className="text-[10px] text-slate-500 dark:text-slate-400">{metric.label}</p>
            <p className={`mt-1 text-xl font-semibold tabular-nums ${metricTone[metric.tone]}`}>
              {loading ? "…" : metric.value}
            </p>
            <span className="mt-1 inline-flex items-center gap-1 text-[9px] font-medium text-blue-700 dark:text-blue-300">
              Open section <ArrowUpRight size={10} />
            </span>
          </Link>
        ))}
      </div>

      <div className="grid gap-3 xl:grid-cols-[1.4fr_1fr]">
        <section className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xs font-semibold">Booking requests by status</h2>
              <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                Current distribution from the booking register
              </p>
            </div>
            <Link href="/admin?section=bookings" className="text-[10px] font-semibold text-blue-700 hover:underline dark:text-blue-300">
              View bookings
            </Link>
          </div>
          <StatusChart items={bookingsByStatus} loading={loading} />
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xs font-semibold">Lab slots by status</h2>
              <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                Schedule capacity at a glance
              </p>
            </div>
            <Link href="/admin?section=schedule" className="text-[10px] font-semibold text-blue-700 hover:underline dark:text-blue-300">
              Manage slots
            </Link>
          </div>
          <StatusChart items={slotsByStatus} loading={loading} />
        </section>
      </div>

      <div className="grid gap-3 xl:grid-cols-[1.4fr_1fr]">
        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2.5 dark:border-slate-800">
            <div>
              <h2 className="text-xs font-semibold">Recent bookings</h2>
              <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                Latest booking requests
              </p>
            </div>
            <Link href="/admin?section=bookings" className="text-[10px] font-semibold text-blue-700 hover:underline dark:text-blue-300">
              See all
            </Link>
          </div>
          {recentBookings.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentBookings.map((booking, index) => {
                const bookingId = fieldText(booking, "bookingId", "id");
                return (
                  <div key={bookingId || index} className="flex items-center justify-between gap-3 px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-medium">
                        {fieldText(booking, "title") || `Booking ${bookingId || index + 1}`}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] text-slate-500">
                        {fieldText(booking, "groupName", "leadUserId", "createdAt") || "Lab booking"}
                      </p>
                    </div>
                    <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {fieldText(booking, "status").replaceAll("_", " ") || "Unknown"}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="px-3 py-8 text-center text-[10px] text-slate-500">
              {loading ? "Loading bookings…" : "No booking requests found."}
            </p>
          )}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-xs font-semibold">Needs attention</h2>
          <div className="mt-3 space-y-2">
            <AttentionLink
              href="/admin?section=verification"
              label="Member verification queue"
              value={loading ? "…" : data.verification.length}
            />
            <AttentionLink
              href="/admin?section=chemicals"
              label="Chemicals with low stock"
              value={loading ? "…" : lowStock}
            />
            <AttentionLink
              href="/admin?section=safety"
              label="Chemicals needing safety review"
              value={loading ? "…" : needsSafetyReview}
            />
            <AttentionLink
              href="/admin?section=safety"
              label="Open safety warnings"
              value={loading ? "…" : data.safety.length}
            />
          </div>
          <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
            <p className="text-[10px] font-semibold text-slate-600 dark:text-slate-300">
              Consumers
            </p>
            <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
              {loading ? "Loading…" : `${members.length} total · ${activeMembers} active`}
            </p>
          </div>
        </section>
      </div>

      <section>
        <div className="mb-2 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-semibold">Workspace navigation</h2>
            <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
              Go directly to an admin task from this dashboard.
            </p>
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {ADMIN_MENU_ITEMS.filter((item) => item.section !== "dashboard").map((item) => (
            <Link
              key={item.section}
              href={`/admin?section=${item.section}`}
              className="group flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-white px-3 py-2.5 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-700"
            >
              <span>
                <span className="block text-[11px] font-medium">{item.label}</span>
                <span className="mt-0.5 block text-[9px] text-slate-500 dark:text-slate-400">
                  {item.status === "ready" ? "Open workspace" : "Frontend pending"}
                </span>
              </span>
              <ArrowUpRight size={13} className="shrink-0 text-slate-400 group-hover:text-blue-600" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

const metricTone = {
  blue: "text-blue-700 dark:text-blue-300",
  slate: "text-slate-900 dark:text-slate-100",
  green: "text-emerald-700 dark:text-emerald-300",
  violet: "text-violet-700 dark:text-violet-300",
  amber: "text-amber-700 dark:text-amber-300",
  cyan: "text-cyan-700 dark:text-cyan-300",
};

function StatusChart({
  items,
  loading,
}: {
  items: { label: string; value: number }[];
  loading: boolean;
}) {
  const maximum = Math.max(1, ...items.map(({ value }) => value));

  if (loading) {
    return <div role="status" className="mt-5 h-32 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />;
  }
  if (items.length === 0) {
    return (
      <p className="mt-5 flex h-32 items-center justify-center text-[10px] text-slate-500">
        No data available for this chart.
      </p>
    );
  }

  return (
    <div
      role="img"
      aria-label={items.map(({ label, value }) => `${label}: ${value}`).join(", ")}
      className="mt-4 flex h-36 items-end gap-3 border-b border-slate-200 pb-1 dark:border-slate-700"
    >
      {items.map((item) => (
        <div key={item.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
          <span className="text-[9px] tabular-nums text-slate-500">{item.value}</span>
          <div
            className="min-h-1 w-full max-w-12 rounded-t bg-gradient-to-t from-blue-700 to-cyan-400"
            style={{ height: `${Math.max(6, (item.value / maximum) * 76)}%` }}
          />
          <span className="w-full truncate text-center text-[8px] capitalize text-slate-500" title={item.label}>
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}

function AttentionLink({
  href,
  label,
  value,
}: {
  href: string;
  label: string;
  value: number | string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-2 rounded-md bg-slate-50 px-2.5 py-2 hover:bg-blue-50 dark:bg-slate-800/60 dark:hover:bg-slate-800"
    >
      <span className="text-[10px] text-slate-600 dark:text-slate-300">{label}</span>
      <span className="text-xs font-semibold tabular-nums">{value}</span>
    </Link>
  );
}
