"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import api, { errorMessages } from "@/lib/api";

type ConsumerType = "STUDENT" | "RESEARCHER";

type ConsumerAccount = {
  userId: string;
  name: string;
  email: string;
  role: "MEMBER";
  consumerType: ConsumerType | null;
  isActive: boolean;
  createdAt: string;
};

type UsersResponse = {
  data: ConsumerAccount[];
};

type UpdateUserResponse = {
  message: string;
  data: ConsumerAccount;
};

export default function ConsumerManager() {
  const router = useRouter();
  const [consumers, setConsumers] = useState<ConsumerAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [keyword, setKeyword] = useState("");
  const [busyUserId, setBusyUserId] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadConsumers() {
      try {
        const response = await api.get<UsersResponse>("/users");
        if (!cancelled) {
          setConsumers(
            response.data.data.filter((user) => user.role === "MEMBER"),
          );
          setError("");
        }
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

    void loadConsumers();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const filteredConsumers = useMemo(() => {
    const query = keyword.trim().toLocaleLowerCase();
    if (!query) return consumers;
    return consumers.filter((user) =>
      [user.userId, user.name, user.email, user.consumerType ?? ""].some(
        (value) => value.toLocaleLowerCase().includes(query),
      ),
    );
  }, [consumers, keyword]);

  async function toggleActive(consumer: ConsumerAccount) {
    setBusyUserId(consumer.userId);
    setError("");
    setNotice("");
    try {
      const response = await api.patch<UpdateUserResponse>(
        `/users/admin/${encodeURIComponent(consumer.userId)}`,
        { isActive: !consumer.isActive },
      );
      setConsumers((current) =>
        current.map((user) =>
          user.userId === consumer.userId ? response.data.data : user,
        ),
      );
      setNotice(
        `${consumer.name}'s account is now ${
          response.data.data.isActive ? "active" : "inactive"
        }.`,
      );
    } catch (reason) {
      setError(errorMessages(reason).join(" "));
    } finally {
      setBusyUserId("");
    }
  }

  async function removeConsumer(consumer: ConsumerAccount) {
    if (
      !window.confirm(
        `Soft-delete ${consumer.name}'s member account? The account record will be preserved.`,
      )
    ) {
      return;
    }

    setBusyUserId(consumer.userId);
    setError("");
    setNotice("");
    try {
      await api.delete(`/users/${encodeURIComponent(consumer.userId)}`);
      setConsumers((current) =>
        current.filter((user) => user.userId !== consumer.userId),
      );
      setNotice(`${consumer.name}'s account was removed.`);
    } catch (reason) {
      setError(errorMessages(reason).join(" "));
    } finally {
      setBusyUserId("");
    }
  }

  const activeCount = consumers.filter((user) => user.isActive).length;
  const inactiveCount = consumers.length - activeCount;

  return (
    <section className="space-y-4 text-xs text-slate-800 dark:text-slate-100">
      <header>
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-700 dark:text-blue-300">
          Account administration
        </p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight">
          Consumer management
        </h1>
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          Review member accounts, control access, and preserve removed account
          records for auditing.
        </p>
      </header>

      <div className="grid grid-cols-3 gap-2">
        <Metric label="Consumers" value={consumers.length} />
        <Metric label="Active" value={activeCount} tone="green" />
        <Metric label="Inactive" value={inactiveCount} tone="amber" />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="min-w-56 flex-1">
          <span className="sr-only">Search consumers</span>
          <input
            type="search"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Search name, email, ID or member type…"
            className="h-8 w-full rounded-md border border-slate-300 bg-white px-3 text-[11px] outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
          />
        </label>
        <span className="text-[10px] text-slate-500 dark:text-slate-400">
          {filteredConsumers.length} of {consumers.length}
        </span>
      </div>

      {notice && (
        <p
          role="status"
          className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          {notice}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
        >
          Could not load or update consumers: {error}
        </p>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
            <tr>
              <th scope="col" className="px-3 py-2.5">Member</th>
              <th scope="col" className="px-3 py-2.5">User ID</th>
              <th scope="col" className="px-3 py-2.5">Member type</th>
              <th scope="col" className="px-3 py-2.5">Status</th>
              <th scope="col" className="px-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-3 py-10 text-center text-[11px] text-slate-500"
                >
                  Loading consumer accounts…
                </td>
              </tr>
            ) : filteredConsumers.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-3 py-10 text-center text-[11px] text-slate-500"
                >
                  {consumers.length === 0
                    ? "No member accounts have been registered."
                    : "No consumers match your search."}
                </td>
              </tr>
            ) : (
              filteredConsumers.map((consumer) => (
                <tr key={consumer.userId}>
                  <td className="px-3 py-2.5">
                    <span className="block font-medium">{consumer.name}</span>
                    <span className="text-[10px] text-slate-500">
                      {consumer.email}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[10px]">
                    {consumer.userId}
                  </td>
                  <td className="px-3 py-2.5 text-[10px]">
                    {consumer.consumerType?.replaceAll("_", " ") ?? "—"}
                  </td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[9px] font-semibold ${
                        consumer.isActive
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                      }`}
                    >
                      {consumer.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <div className="inline-flex items-center gap-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => void toggleActive(consumer)}
                        disabled={Boolean(busyUserId)}
                        className="text-[10px] font-semibold text-blue-700 hover:underline disabled:opacity-50 dark:text-blue-300"
                      >
                        {busyUserId === consumer.userId
                          ? "Saving…"
                          : consumer.isActive
                            ? "Deactivate"
                            : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void removeConsumer(consumer)}
                        disabled={Boolean(busyUserId)}
                        className="text-[10px] font-semibold text-red-600 hover:underline disabled:opacity-50 dark:text-red-400"
                      >
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Metric({
  label,
  value,
  tone = "slate",
}: {
  label: string;
  value: number;
  tone?: "slate" | "green" | "amber";
}) {
  const valueClass = {
    slate: "text-slate-900 dark:text-slate-100",
    green: "text-emerald-700 dark:text-emerald-300",
    amber: "text-amber-700 dark:text-amber-300",
  }[tone];

  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
      <p className="text-[10px] text-slate-500 dark:text-slate-400">{label}</p>
      <p className={`mt-0.5 text-base font-semibold tabular-nums ${valueClass}`}>
        {value}
      </p>
    </div>
  );
}
