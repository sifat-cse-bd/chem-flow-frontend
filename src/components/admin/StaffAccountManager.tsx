"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import api, { errorMessages } from "@/lib/api";

type StaffRole = "MANAGER" | "LAB_ASSISTANT";

type StaffAccount = {
  userId: string;
  name: string;
  email: string;
  role: StaffRole;
  isActive: boolean;
  createdAt: string;
};

type StaffListResponse = {
  data: StaffAccount[];
};

type StaffCreateResponse = {
  message: string;
  data: StaffAccount;
};

const fieldClass =
  "mt-1 h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950";

export default function StaffAccountManager() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<StaffAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [success, setSuccess] = useState<StaffAccount | null>(null);
  const [createdPassword, setCreatedPassword] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadStaff() {
      try {
        const response = await api.get<StaffListResponse>("/users");
        if (!cancelled) {
          setAccounts(
            response.data.data.filter(
              (account) =>
                account.role === "MANAGER" ||
                account.role === "LAB_ASSISTANT",
            ),
          );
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

    void loadStaff();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function createStaffAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const email = String(values.get("email") ?? "").trim();
    const password = String(values.get("password") ?? "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address, such as name@example.com.");
      return;
    }
    if (
      password.length < 6 ||
      password.length > 64 ||
      !/(?=.*[a-z])(?=.*[A-Z])(?=.*(?:\d|[^a-zA-Z0-9]))/.test(password)
    ) {
      setError(
        "Password must be 6–64 characters and include uppercase, lowercase, and a number or symbol.",
      );
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess(null);
    setCreatedPassword("");
    try {
      const response = await api.post<StaffCreateResponse>("/users/staff", {
        name: String(values.get("name") ?? "").trim(),
        email,
        password,
        role: String(values.get("role") ?? "LAB_ASSISTANT"),
      });
      setSuccess(response.data.data);
      setCreatedPassword(password);
      setAccounts((current) => [response.data.data, ...current]);
      form.reset();
    } catch (reason) {
      setError(errorMessages(reason).join(" "));
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleStaffStatus(account: StaffAccount) {
    const nextIsActive = !account.isActive;
    if (
      account.isActive &&
      !window.confirm(
        `Deactivate ${account.name}'s account? They will not be able to sign in.`,
      )
    ) {
      return;
    }

    setUpdatingUserId(account.userId);
    setError("");
    setNotice("");
    try {
      const response = await api.patch<StaffCreateResponse>(
        `/users/admin/${encodeURIComponent(account.userId)}`,
        { isActive: nextIsActive },
      );
      setAccounts((current) =>
        current.map((user) =>
          user.userId === account.userId ? response.data.data : user,
        ),
      );
      setNotice(
        `${account.name}'s account is now ${
          response.data.data.isActive ? "active" : "inactive"
        }.`,
      );
    } catch (reason) {
      setError(errorMessages(reason).join(" "));
    } finally {
      setUpdatingUserId("");
    }
  }

  return (
    <section className="space-y-5 text-xs text-slate-800 dark:text-slate-100">
      <header>
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-700 dark:text-blue-300">
          Account administration
        </p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight">
          Staff accounts
        </h1>
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          Only administrators can create manager and lab assistant accounts.
          Members register themselves from the public landing page.
        </p>
      </header>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          {notice}
        </p>
      )}

      <div className="grid gap-4 xl:grid-cols-[minmax(300px,380px)_1fr]">
        <form
          onSubmit={createStaffAccount}
          className="h-fit space-y-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900"
        >
          <h2 className="text-xs font-semibold">Create staff account</h2>
          <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Full name
            <input
              className={fieldClass}
              name="name"
              required
              maxLength={100}
              autoComplete="name"
            />
          </label>
          <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Email
            <input
              className={fieldClass}
              name="email"
              type="email"
              required
              maxLength={150}
              autoComplete="email"
              placeholder="name@example.com"
            />
          </label>
          <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Staff role
            <select className={fieldClass} name="role" defaultValue="LAB_ASSISTANT">
              <option value="LAB_ASSISTANT">Lab assistant</option>
              <option value="MANAGER">Manager</option>
            </select>
          </label>
          <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Initial password
            <input
              className={fieldClass}
              name="password"
              type="password"
              required
              minLength={6}
              maxLength={64}
              autoComplete="new-password"
            />
            <span className="mt-1 block text-[10px] font-normal text-slate-500">
              6–64 characters; uppercase, lowercase and a number or symbol.
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting || Boolean(updatingUserId)}
            className="h-9 w-full rounded-md bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? "Creating account…" : "Create staff account"}
          </button>
        </form>

        <div className="space-y-3">
          {success && (
            <div
              role="status"
              className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-[11px] text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <p className="font-semibold">Staff account created</p>
              <p className="mt-1">
                Give the staff member this user ID and the initial password
                securely.
              </p>
              <p className="mt-2 font-mono text-sm font-semibold">
                {success.userId}
              </p>
              <p className="mt-2 text-[10px]">
                Initial password (share securely):{" "}
                <span className="font-mono font-semibold">
                  {createdPassword}
                </span>
              </p>
              <p className="mt-1">
                {success.name} · {success.role.replaceAll("_", " ")} ·{" "}
                {success.email}
              </p>
            </div>
          )}

          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
            <table className="w-full min-w-[620px] border-collapse text-left">
              <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2.5">Staff member</th>
                  <th className="px-3 py-2.5">User ID</th>
                  <th className="px-3 py-2.5">Role</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {loading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-3 py-8 text-center text-[11px] text-slate-500"
                    >
                      Loading staff accounts…
                    </td>
                  </tr>
                ) : accounts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-3 py-8 text-center text-[11px] text-slate-500"
                    >
                      No staff accounts have been created.
                    </td>
                  </tr>
                ) : (
                  accounts.map((account) => (
                    <tr key={account.userId}>
                      <td className="px-3 py-2.5">
                        <span className="block font-medium">{account.name}</span>
                        <span className="text-[10px] text-slate-500">
                          {account.email}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[10px]">
                        {account.userId}
                      </td>
                      <td className="px-3 py-2.5 text-[10px]">
                        {account.role.replaceAll("_", " ")}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9px] font-semibold ${
                            account.isActive
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                              : "bg-slate-100 text-slate-500 dark:bg-slate-800"
                          }`}
                        >
                          {account.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => void toggleStaffStatus(account)}
                          disabled={Boolean(updatingUserId) || submitting}
                          className={`text-[10px] font-semibold hover:underline disabled:opacity-50 ${
                            account.isActive
                              ? "text-amber-700 dark:text-amber-300"
                              : "text-emerald-700 dark:text-emerald-300"
                          }`}
                        >
                          {updatingUserId === account.userId
                            ? "Updating…"
                            : account.isActive
                              ? "Deactivate"
                              : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
