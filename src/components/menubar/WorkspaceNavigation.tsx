"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import axios from "axios";
import { Menu, X } from "lucide-react";
import LogoutButton from "@/components/auth/LogoutButton";
import api, { errorMessages } from "@/lib/api";
import { getNavForRole } from "@/lib/navigation";
import type { AppRole, AuthUser } from "@/lib/auth";

export default function WorkspaceNavigation({
  initialRole,
}: {
  initialRole?: AppRole;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [fetchedRole, setFetchedRole] = useState<AppRole | null>(null);
  const [menuState, setMenuState] = useState({ open: false, pathname: "" });
  const [requestPending, setRequestPending] = useState(!initialRole);
  const [error, setError] = useState("");
  const role = initialRole ?? fetchedRole;
  const loading = !role && requestPending;
  const menuOpen = menuState.open && menuState.pathname === pathname;

  useEffect(() => {
    if (initialRole) return;

    let cancelled = false;

    async function loadRole() {
      try {
        const response = await api.get<AuthUser>("/auth/me");
        if (
          response.data.role === "MEMBER" &&
          response.data.profileComplete === false
        ) {
          router.replace("/register/complete");
          return;
        }
        if (!cancelled) {
          setFetchedRole(response.data.role);
          setError("");
        }
      } catch (reason) {
        if (cancelled) return;
        if (axios.isAxiosError(reason) && reason.response?.status === 401) {
          router.replace("/login");
          router.refresh();
          return;
        }
        setError(errorMessages(reason).join(" "));
      } finally {
        if (!cancelled) setRequestPending(false);
      }
    }

    void loadRole();
    return () => {
      cancelled = true;
    };
  }, [initialRole, router]);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuState({ open: false, pathname });
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen, pathname]);

  const items = role ? getNavForRole(role) : [];

  function openMenu() {
    setMenuState({ open: true, pathname });
  }

  function closeMenu() {
    setMenuState({ open: false, pathname });
  }

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-app-border bg-app-surface/95 px-4 backdrop-blur">
        <button
          type="button"
          aria-label="Open navigation"
          aria-controls="workspace-navigation"
          aria-expanded={menuOpen}
          onClick={openMenu}
          className="inline-flex size-9 items-center justify-center rounded-full hover:bg-app-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-accent"
        >
          <Menu size={19} aria-hidden="true" />
        </button>
        <Link
          href={role ? getNavForRole(role)[0]?.href ?? "/" : "/"}
          className="text-sm font-semibold tracking-tight"
        >
          ChemFlow
        </Link>
        <span className="text-[10px] text-app-text-muted">
          {role ? `${role.replaceAll("_", " ")} workspace` : "Workspace"}
        </span>
      </header>

      {menuOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={closeMenu}
          className="fixed inset-0 z-40 cursor-default bg-slate-950/45"
        />
      )}
      <aside
        id="workspace-navigation"
        aria-label="Workspace navigation"
        aria-hidden={!menuOpen}
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(20rem,86vw)] flex-col border-r border-app-border bg-app-surface p-4 shadow-2xl transition-transform duration-200 ease-out ${
          menuOpen ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="mb-5 flex items-center justify-between px-2">
          <span className="text-base font-bold">ChemFlow</span>
          <button
            type="button"
            onClick={closeMenu}
            aria-label="Close navigation"
            tabIndex={menuOpen ? 0 : -1}
            className="inline-flex size-8 items-center justify-center rounded-full hover:bg-app-background"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>
        <nav
          aria-label="Workspace menu"
          className="flex flex-1 flex-col gap-1"
        >
          {items.map((item) => {
            const active =
              item.label === "Chemical catalog"
                ? pathname.startsWith("/chemicals")
                : pathname === item.href;

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={closeMenu}
                tabIndex={menuOpen ? 0 : -1}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3 py-2.5 text-xs font-medium transition ${
                  active
                    ? "bg-app-accent text-white"
                    : "text-app-text-secondary hover:bg-app-background"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {loading && (
            <p role="status" className="px-3 py-2 text-[11px] text-app-text-muted">
              Loading navigation…
            </p>
          )}
          {error && (
            <p role="alert" className="px-3 py-2 text-[11px] text-red-600">
              Could not load navigation: {error}
            </p>
          )}
        </nav>
        <div className="mt-4 border-t border-app-border pt-4">
          <LogoutButton />
        </div>
      </aside>
    </>
  );
}
