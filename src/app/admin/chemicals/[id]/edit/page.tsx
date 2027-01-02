import Link from "next/link";
import EditChemicalForm from "@/components/forms/EditChemicalForm";

export const instant = false;

export default async function EditAdminChemicalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <section className="mx-auto max-w-5xl">
      <Link
        href={`/admin/chemicals/${encodeURIComponent(id)}`}
        className="mb-3 inline-block text-[11px] font-medium text-blue-700 hover:underline dark:text-blue-300"
      >
        Back to chemical record
      </Link>
      <h1 className="mb-4 text-xl font-semibold tracking-tight">Edit chemical</h1>
      <EditChemicalForm chemicalId={id} adminMode />
    </section>
  );
}
