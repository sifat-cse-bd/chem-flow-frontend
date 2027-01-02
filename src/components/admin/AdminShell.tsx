"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Menu } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import MenuBar from "@/components/menubar/Menubar";

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedSection = searchParams.get("section");
  const routeKey = `${pathname}?${searchParams.toString()}`;
  const [menuState, setMenuState] = useState({ open: false, routeKey: "" });
  const menuOpen = menuState.open && menuState.routeKey === routeKey;

  const activeSection = pathname.startsWith("/admin/chemicals")
    ? "chemicals"
    : requestedSection ?? "dashboard";

  function openMenu() {
    setMenuState({ open: true, routeKey });
  }

  function closeMenu() {
    setMenuState({ open: false, routeKey });
  }

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuState({ open: false, routeKey });
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen, routeKey]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
        <button
          type="button"
          aria-label="Open admin navigation"
          aria-controls="admin-navigation"
          aria-expanded={menuOpen}
          onClick={openMenu}
          className="inline-flex size-9 items-center justify-center rounded-full hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-slate-800"
        >
          <Menu size={19} aria-hidden="true" />
        </button>
        <span className="text-sm font-semibold tracking-tight">ChemFlow</span>
        <span className="text-[10px] text-slate-500 dark:text-slate-400">
          Admin workspace
        </span>
      </header>

      {menuOpen && (
        <button
          type="button"
          aria-label="Close admin navigation"
          onClick={closeMenu}
          className="fixed inset-0 z-40 cursor-default bg-slate-950/45"
        />
      )}
      <MenuBar
        activeSection={activeSection}
        isOpen={menuOpen}
        onClose={closeMenu}
      />

      <main className="mx-auto min-h-[calc(100vh-3.5rem)] w-full max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
