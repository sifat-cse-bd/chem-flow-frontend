import AppShell from "@/components/AppShell";
import ChemicalRecord from "@/components/chemical/ChemicalRecord";

export const instant = false;

export default async function ChemicalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <AppShell title="Chemical record">
      <ChemicalRecord chemicalId={id} canManage />
    </AppShell>
  );
}
