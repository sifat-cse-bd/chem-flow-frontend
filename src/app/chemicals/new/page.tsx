"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import ChemicalForm from "@/components/forms/ChemicalForm";
import type { Chemical } from "@/types/chemical";

export default function NewChemicalPage() {
  const router = useRouter();

  function handleSuccess(chemical: Chemical) {
    router.push(`/chemicals/${encodeURIComponent(chemical.id)}`);
  }

  return (
    <AppShell title="Register chemical">
      <Link
        href="/chemicals"
        className="mb-3 inline-block text-[11px] font-medium text-app-accent hover:underline"
      >
        ← Back to chemicals
      </Link>
      <p className="mb-4 max-w-3xl text-[11px] text-app-text-muted">
        Add catalog, storage and safety details. Required fields follow the
        chemical registration API.
      </p>
      <ChemicalForm onSuccess={handleSuccess} />
    </AppShell>
  );
}
