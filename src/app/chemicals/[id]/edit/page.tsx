import Link from "next/link";
import AppShell from "@/components/AppShell";
import EditChemicalForm from "@/components/forms/EditChemicalForm";

export const instant = false;

export default async function EditChemicalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <AppShell title="Edit chemical">
      <Link
        href={`/chemicals/${encodeURIComponent(id)}`}
        className="mb-3 inline-block text-[11px] font-medium text-app-accent hover:underline"
      >
        ← Back to chemical record
      </Link>
      <EditChemicalForm chemicalId={id} />
    </AppShell>
  );
}
