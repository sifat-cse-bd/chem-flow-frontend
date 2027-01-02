import ChemicalList from "@/components/chemical/ChemicalList";
import AdminDashboard from "@/components/admin/AdminDashboard";
import StaffAccountManager from "@/components/admin/StaffAccountManager";
import ConsumerManager from "@/components/admin/ConsumerManager";
import {
  ADMIN_MENU_ITEMS,
  type AdminSection,
} from "@/lib/admin-navigation";

export const instant = false;

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string | string[] }>;
}) {
  const params = await searchParams;
  const requestedSection = Array.isArray(params.section)
    ? params.section[0]
    : params.section;
  const activeSection =
    ADMIN_MENU_ITEMS.find((item) => item.section === requestedSection)
      ?.section ?? "dashboard";

  if (activeSection === "chemicals") return <ChemicalList canManage />;
  if (activeSection === "users") return <StaffAccountManager />;
  if (activeSection === "consumers") return <ConsumerManager />;
  if (activeSection === "dashboard") return <AdminDashboard />;
  return <AdminSectionContent section={activeSection} />;
}

function AdminSectionContent({ section }: { section: AdminSection }) {
  const item = ADMIN_MENU_ITEMS.find((entry) => entry.section === section);
  if (!item) return null;

  return (
    <section className="max-w-3xl">
      <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
        {item.label}
      </h1>
      <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
        {item.description}
      </p>
      {item.status === "pending" ? (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
          <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
            Management screen is not implemented yet
          </p>
          <p className="mt-1 text-[11px] leading-5 text-amber-800/80 dark:text-amber-300/80">
            This area is included because the backend supports this admin
            workflow. Its frontend controls will be added separately.
          </p>
        </div>
      ) : section === "settings" ? (
        <p className="mt-3 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
          Configure NEXT_PUBLIC_API_URL in the frontend environment to connect
          to the ChemFlow API.
        </p>
      ) : null}
    </section>
  );
}