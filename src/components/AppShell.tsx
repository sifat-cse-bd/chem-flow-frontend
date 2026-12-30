import type { ReactNode } from "react";

type AppShellProps = {
  title: string;
  children: ReactNode;
};

export default function AppShell({ title, children }: AppShellProps) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-5 py-8 text-app-text sm:px-8">
      <header className="mb-7 border-b border-app-border pb-5">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      </header>
      {children}
    </main>
  );
}
