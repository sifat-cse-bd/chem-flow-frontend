"use client";

import Reveal from "@/components/animations/Reveal";

const modules = [
  {
    metric: "4 Roles",
    title: "Role-Based Access",
    desc: "Admin, Manager, Lab Assistant & Student workflows.",
  },
  {
    metric: "100% Atomic",
    title: "Storage Transactions",
    desc: "Transactional stock updates with compatibility checks.",
  },
  {
    metric: "API + UI",
    title: "Member verification",
    desc: "Private document submission, signed staff review links, and member approval status.",
  },
];

export default function ModuleShowcase() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-20">
      <Reveal className="mb-10 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-app-text sm:text-4xl">
          Included in ChemFlow
        </h2>
        <p className="mt-2 text-sm text-app-text-muted">
          Catalog, safety, inventory, verification, and booking workflows in one lab workspace.
        </p>
      </Reveal>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {modules.map((m, idx) => (
          <Reveal key={m.title} delay={idx * 0.08}>
            <div className="h-full rounded-2xl border border-app-border bg-app-surface/70 p-6 transition hover:border-app-accent/40">
              <p className="text-2xl font-bold text-app-text">{m.metric}</p>
              <h3 className="mt-2 text-sm font-semibold text-app-accent-hover">
                {m.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-app-text-muted">
                {m.desc}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
