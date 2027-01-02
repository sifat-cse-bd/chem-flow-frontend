import type { ReactNode } from "react";
import WorkspaceNavigation from "@/components/menubar/WorkspaceNavigation";
import type { AppRole } from "@/lib/auth";

type AppShellProps = {
  title: string;
  children: ReactNode;
  role?: AppRole;
};

export default function AppShell({ title, children, role }: AppShellProps) {
  return (
    <div className="min-h-screen text-app-text">
      <WorkspaceNavigation initialRole={role} />
      <main className="mx-auto min-h-[calc(100vh-3.5rem)] w-full max-w-7xl px-5 py-8 sm:px-8">
        <header className="mb-7 border-b border-app-border pb-5">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        </header>
        {children}
      </main>
    </div>
  );
}
