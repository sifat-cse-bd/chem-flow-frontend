"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import ChemicalForm from "@/components/forms/ChemicalForm";
import api, { errorMessages } from "@/lib/api";
import type { Chemical } from "@/types/chemical";

export default function EditChemicalForm({
  chemicalId,
  adminMode = false,
}: {
  chemicalId: string;
  adminMode?: boolean;
}) {
  const router = useRouter();
  const [chemical, setChemical] = useState<Chemical | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadChemical() {
      try {
        const response = await api.get<Chemical>(
          `/chemicals/get/${encodeURIComponent(chemicalId)}`,
        );
        if (!cancelled) {
          setChemical(response.data);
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

    void loadChemical();
    return () => {
      cancelled = true;
    };
  }, [chemicalId, router]);

  if (loading) {
    return (
      <p role="status" className="py-12 text-center text-xs text-app-text-muted">
        Loading chemical details…
      </p>
    );
  }

  if (!chemical) {
    return (
      <p
        role="alert"
        className="rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
      >
        Could not load chemical for editing: {error || "Record not found."}
      </p>
    );
  }

  return (
    <ChemicalForm
      chemical={chemical}
      onSuccess={(updated) =>
        router.push(
          adminMode
            ? `/admin/chemicals/${encodeURIComponent(updated.id)}`
            : `/chemicals/${encodeURIComponent(updated.id)}`,
        )
      }
    />
  );
}
