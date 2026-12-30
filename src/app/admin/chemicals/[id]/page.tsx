import AppShell from "@/components/AppShell";
import ChemicalDetails from "@/components/chemical/ChemicalDetails";
import api from "@/lib/api";
import type { Chemical } from "@/types/chemical";
import Link from "next/link";
import { notFound } from "next/navigation";

type ChemicalsResponse = Chemical[] | { data?: Chemical[] };

export default async function ChemicalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const response = await api.get<ChemicalsResponse>("/chemicals/all");
  const payload = response.data;
  const chemicals = Array.isArray(payload) ? payload : payload.data ?? [];
  const chemical = chemicals.find((item) => item.id === id);

  if (!chemical) notFound();

  return (
    <AppShell title="Chemical details">
      <Link
        href="/admin?section=chemicals"
        className="mb-5 inline-block text-xs text-app-accent"
      >
        Back to chemicals
      </Link>
      <ChemicalDetails chemical={chemical} />
    </AppShell>
  );
}
