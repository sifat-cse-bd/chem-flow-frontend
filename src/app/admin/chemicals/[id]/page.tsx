import ChemicalRecord from "@/components/chemical/ChemicalRecord";

export const instant = false;

export default async function ChemicalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <section className="mx-auto max-w-5xl">
      <h1 className="mb-4 text-xl font-semibold tracking-tight">Chemical record</h1>
      <ChemicalRecord chemicalId={id} canManage />
    </section>
  );
}
