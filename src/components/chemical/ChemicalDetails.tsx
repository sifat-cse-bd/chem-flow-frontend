import type { Chemical } from "@/types/chemical";

export default function ChemicalDetails({ chemical }: { chemical: Chemical }) {
  return (
    <article className="max-w-3xl rounded-2xl border border-app-border bg-app-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-app-text-muted">
            {chemical.id}
          </p>
          <h2 className="mt-1 text-2xl font-bold">{chemical.name}</h2>
          <p className="mt-1 text-sm text-app-text-muted">
            CAS {chemical.casNumber ?? "—"} · {chemical.chemicalFormula ?? "—"}
            {chemical.concentration ? ` · ${chemical.concentration}` : ""}
          </p>
        </div>
        <span className="rounded-full border border-app-border px-3 py-1 text-xs font-semibold">
          {chemical.stockStatus.replaceAll("_", " ")}
        </span>
      </div>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <Detail label="Synonyms" value={chemical.synonyms.filter(Boolean).join(", ") || "—"} />
        <Detail label="Physical state" value={chemical.physicalState} />
        <Detail label="Storage category" value={chemical.storageCategory} />
        <Detail label="Total stock" value={`${chemical.totalStockVolume} ${chemical.unit}`} />
        <Detail label="Minimum threshold" value={`${chemical.minThreshold} ${chemical.unit}`} />
        <Detail
          label="Storage temperature"
          value={
            chemical.minTempReq == null && chemical.maxTempReq == null
              ? "Not specified"
              : `${chemical.minTempReq ?? "—"}–${chemical.maxTempReq ?? "—"} °C`
          }
        />
        <Detail
          label="Booking quantity limit"
          value={
            chemical.bookingQuantityLimit == null
              ? "Staff review required"
              : `${chemical.bookingQuantityLimit} ${chemical.unit}`
          }
        />
        <Detail label="Light sensitive" value={chemical.lightSensitive ? "Yes" : "No"} />
        <Detail label="Hazard data verified" value={chemical.hazardDataVerified ? "Yes" : "No"} />
      </dl>

      {chemical.description && (
        <section className="mt-6">
          <h3 className="text-sm font-semibold">Storage and handling</h3>
          <p className="mt-2 text-sm leading-6 text-app-text-muted">{chemical.description}</p>
        </section>
      )}

      {chemical.sdsSummary && (
        <section className="mt-5">
          <h3 className="text-sm font-semibold">SDS summary</h3>
          <p className="mt-2 text-sm leading-6 text-app-text-muted">{chemical.sdsSummary}</p>
        </section>
      )}

      {chemical.hazardTags.length > 0 && (
        <section className="mt-6">
          <h3 className="text-sm font-semibold">Hazard tags</h3>
          <div className="mt-2 grid gap-2">
            {chemical.hazardTags.map(({ hazardTagId, hazardTag }) => (
              <div key={hazardTagId} className="rounded-xl border border-app-border p-3">
                <p className="text-sm font-semibold">{hazardTag.name}</p>
                <p className="mt-1 text-xs text-app-text-muted">{hazardTag.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-app-background p-3">
      <dt className="text-xs text-app-text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-medium">{value}</dd>
    </div>
  );
}
