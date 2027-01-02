"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import api, { errorMessages } from "@/lib/api";

export default function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    setBusy(true);
    setError("");
    try {
      await api.post("/auth/logout");
      router.replace("/");
      router.refresh();
    } catch (reason) {
      setError(errorMessages(reason).join(" "));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={() => void logout()}
        disabled={busy}
        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-app-border px-2.5 text-[11px] font-medium text-app-text-secondary transition hover:border-red-500/50 hover:text-red-500 disabled:cursor-wait disabled:opacity-50"
      >
        <LogOut size={13} />
        {busy ? "Signing out…" : "Sign out"}
      </button>
      {error && (
        <p
          role="alert"
          className="max-w-52 text-right text-[10px] text-red-600 dark:text-red-400"
        >
          Could not sign out: {error}
        </p>
      )}
    </div>
  );
}
