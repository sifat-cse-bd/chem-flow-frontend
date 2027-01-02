import AppShell from "@/components/AppShell";
import ChemicalList from "@/components/chemical/ChemicalList";

export default function ChemicalsPage() {
  return (
    <AppShell title="Chemical catalog">
      <ChemicalList />
    </AppShell>
  );
}
