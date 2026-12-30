import Link from "next/link";

const menuItems = [
  { section: "dashboard", label: "Dashboard" },
  { section: "chemicals", label: "Chemicals" },
  { section: "equipment", label: "Equipment" },
  { section: "users", label: "Users" },
  { section: "settings", label: "Settings" },
];

export default function MenuBar({ activeSection }: { activeSection: string }) {
  return (
    <aside className="w-full shrink-0 border-b border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
      <Link
        href="/admin?section=dashboard"
        className="mb-6 block px-3 text-lg font-bold text-slate-900 dark:text-white"
      >
        ChemFlow Admin
      </Link>
      <nav aria-label="Admin menu" className="flex flex-col gap-1">
        {menuItems.map((item) => {
          const isActive = activeSection === item.section;

          return (
            <Link
              key={item.section}
              href={`/admin?section=${item.section}`}
              aria-current={isActive ? "page" : undefined}
              className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
