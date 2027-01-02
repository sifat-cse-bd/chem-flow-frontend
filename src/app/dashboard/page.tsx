"use client";

import AppShell from "@/components/AppShell";
import { api, errorMessages } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useEffect, useState } from "react";
import { Beaker, CalendarDays, ShieldCheck, Sparkles } from "lucide-react";
import { getPostAuthRoute, type AuthUser } from "@/lib/auth";

type Booking = {
  id?: string | number;
  bookingId?: string | number;
  title?: string;
  groupName?: string;
  status?: string;
};

type Verification = {
  status?: string;
  verificationStatus?: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [verification, setVerification] = useState<Verification | null>(null);
  const [error, setError] = useState("");
  const [dashboardDataError, setDashboardDataError] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);
  const [sessionAllowed, setSessionAllowed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function checkMemberSession() {
      try {
        const response = await api.get<AuthUser>("/auth/me");
        if (
          !cancelled &&
          (response.data.role !== "MEMBER" ||
            response.data.profileComplete === false)
        ) {
          router.replace(getPostAuthRoute(response.data));
          return;
        }
        if (!cancelled) setSessionAllowed(true);
      } catch (reason) {
        if (cancelled) return;
        if (axios.isAxiosError(reason) && reason.response?.status === 401) {
          router.replace("/login");
          router.refresh();
        } else {
          setError(
            reason instanceof Error
              ? reason.message
              : "Could not verify your account.",
          );
        }
      } finally {
        if (!cancelled) setCheckingSession(false);
      }
    }

    void checkMemberSession();
    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    if (!sessionAllowed) return;
    let cancelled = false;

    async function loadDashboardData() {
      const results = await Promise.allSettled([
        api.get<{ data?: Booking[] } | Booking[]>("/bookings"),
        api.get<Verification>("/verification/me"),
      ]);
      if (cancelled) return;

      const errors: string[] = [];
      let unauthorized = false;

      const bookingsResult = results[0];
      if (bookingsResult.status === "fulfilled") {
        const data = bookingsResult.value.data;
        setBookings(Array.isArray(data) ? data : data.data ?? []);
      } else {
        unauthorized =
          axios.isAxiosError(bookingsResult.reason) &&
          bookingsResult.reason.response?.status === 401;
        errors.push(
          `Bookings: ${errorMessages(bookingsResult.reason).join(" ")}`,
        );
      }

      const verificationResult = results[1];
      if (verificationResult.status === "fulfilled") {
        setVerification(verificationResult.value.data);
      } else {
        unauthorized =
          unauthorized ||
          (axios.isAxiosError(verificationResult.reason) &&
            verificationResult.reason.response?.status === 401);
        errors.push(
          `Verification: ${errorMessages(verificationResult.reason).join(" ")}`,
        );
      }

      if (unauthorized) {
        router.replace("/login");
        router.refresh();
        return;
      }
      setDashboardDataError(errors.join(" "));
    }

    void loadDashboardData();
    return () => {
      cancelled = true;
    };
  }, [router, sessionAllowed]);

  const status = verification?.status ?? verification?.verificationStatus ?? "UNVERIFIED";

  if (checkingSession) {
    return (
      <AppShell title="Member dashboard" role="MEMBER">
        <p role="status" className="py-10 text-center text-xs text-app-text-muted">
          Checking your account…
        </p>
      </AppShell>
    );
  }

  return (
    <AppShell title="Member dashboard" role="MEMBER">
      <div className="mb-7 rounded-3xl border border-app-border bg-gradient-to-br from-app-surface to-app-accent-soft p-6 md:p-9">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.16em] text-app-accent">
          <Sparkles size={14} /> Your lab workspace
        </p>
        <h2 className="mt-3 max-w-2xl text-3xl font-bold leading-tight md:text-4xl">
          Good science starts with a safe, ready lab.
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-app-text-muted">
          Check your current workspace status and review recent lab bookings.
        </p>
        <Link
          href="/chemicals"
          className="mt-6 inline-flex rounded-lg bg-app-accent px-4 py-2.5 text-xs font-bold text-white"
        >
          Browse chemicals
        </Link>
      </div>

      {error && <p role="alert" className="mb-4 text-xs text-red-300">{error}</p>}
      {dashboardDataError && (
        <p role="alert" className="mb-4 text-xs text-red-300">
          Could not load dashboard data: {dashboardDataError}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Metric icon={<CalendarDays />} label="Bookings" value={bookings.length} />
        <Metric icon={<ShieldCheck />} label="Member status" value={status.replaceAll("_", " ")} />
        <Metric icon={<Beaker />} label="Chemicals" value="Open catalog" />
      </div>

      <section className="mt-8">
        <h3 className="mb-3 font-bold">Recent bookings</h3>
        {bookings.slice(0, 4).map((booking, index) => (
          <div
            key={booking.bookingId ?? booking.id ?? index}
            className="mb-2 flex items-center justify-between rounded-xl border border-app-border bg-app-surface p-4"
          >
            <div>
              <p className="text-sm font-semibold">
                {booking.title ?? `Booking ${booking.bookingId ?? ""}`}
              </p>
              <p className="mt-1 text-xs text-app-text-muted">
                {booking.groupName ?? "Lab group"}
              </p>
            </div>
            <span className="rounded-full border border-app-border px-2.5 py-1 text-[10px] uppercase">
              {(booking.status ?? "SUBMITTED").replaceAll("_", " ")}
            </span>
          </div>
        ))}
        {bookings.length === 0 && (
          <p className="rounded-xl border border-dashed border-app-border p-6 text-center text-sm text-app-text-muted">
            No lab bookings yet.
          </p>
        )}
      </section>
    </AppShell>
  );
}

function Metric({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl border border-app-border bg-app-surface p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-app-text-muted">{label}</span>
        <span className="text-app-accent">{icon}</span>
      </div>
      <p className="mt-3 text-xl font-bold">{value}</p>
    </div>
  );
}
