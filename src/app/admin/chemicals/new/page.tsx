"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import ChemicalForm from "@/components/forms/ChemicalForm";
import type { Chemical } from "@/types/chemical";

export default function NewAdminChemicalPage() {
  const router = useRouter();

  function handleSuccess(chemical: Chemical) {
    router.push(`/admin/chemicals/${encodeURIComponent(chemical.id)}`);
  }

  return (
    <section className="mx-auto max-w-5xl">
      <Link
        href="/admin?section=chemicals"
        className="mb-3 inline-block text-[11px] font-medium text-blue-700 hover:underline dark:text-blue-300"
      >
        Back to chemical management
      </Link>
      <h1 className="text-xl font-semibold tracking-tight">Register chemical</h1>
      <p className="mb-4 mt-1 max-w-3xl text-[11px] text-slate-500 dark:text-slate-400">
        Add catalog, storage, and safety details. Required fields follow the chemical registration API.
      </p>
      <ChemicalForm onSuccess={handleSuccess} />
    </section>
  );
}
