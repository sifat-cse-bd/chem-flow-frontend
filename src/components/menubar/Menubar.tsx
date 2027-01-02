import Link from "next/link";
import LogoutButton from "@/components/auth/LogoutButton";
import { ADMIN_MENU_ITEMS } from "@/lib/admin-navigation";
import { X } from "lucide-react";

export default function MenuBar({
  activeSection,
  isOpen,
  onClose,
}: {
  activeSection: string;
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <aside
      id="admin-navigation"
      aria-label="Admin navigation"
      aria-hidden={!isOpen}
      className={`fixed inset-y-0 left-0 z-50 flex w-[min(20rem,86vw)] flex-col border-r border-slate-200 bg-white p-4 shadow-2xl transition-transform duration-200 ease-out dark:border-slate-700 dark:bg-slate-900 ${
        isOpen ? "visible translate-x-0" : "invisible -translate-x-full"
      }`}
    >
      <div className="mb-5 flex items-center justify-between px-2">
        <Link
          href="/admin?section=dashboard"
          onClick={onClose}
          className="text-base font-bold text-slate-900 dark:text-white"
        >
          ChemFlow Admin
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close admin navigation"
          tabIndex={isOpen ? 0 : -1}
          className="inline-flex size-8 items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X size={17} aria-hidden="true" />
        </button>
      </div>
      <nav aria-label="Admin menu" className="flex flex-1 flex-col gap-1 overflow-y-auto">
        {ADMIN_MENU_ITEMS.map((item) => {
          const isActive = activeSection === item.section;

          return (
            <Link
              key={item.section}
              href={`/admin?section=${item.section}`}
              onClick={onClose}
              tabIndex={isOpen ? 0 : -1}
              aria-current={isActive ? "page" : undefined}
              className={`rounded-lg px-3 py-2.5 text-xs font-medium transition ${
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
      <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-700">
        <LogoutButton />
      </div>
    </aside>
  );
}
