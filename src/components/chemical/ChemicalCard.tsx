import Link from "next/link";
import type { Chemical } from "@/types/chemical";

export default function ChemicalCard({ chemical }: { chemical: Chemical }) {
  const hazardous = chemical.hazardTags.length > 0;

  return (
    <article className="flex h-full flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{chemical.name}</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {chemical.id} · CAS {chemical.casNumber}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${
            hazardous
              ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200"
              : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
          }`}
        >
          {hazardous ? "Hazardous" : "No hazard tags"}
        </span>
      </div>

      <p className="text-sm text-slate-600 dark:text-slate-300">
        {chemical.chemicalFormula} · {chemical.concentration}
      </p>

      <div className="flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
          {chemical.physicalState}
        </span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
          {chemical.storageCategory}
        </span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
          Stock: {chemical.stockStatus.replaceAll("_", " ")}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-3 text-xs dark:border-slate-700">
        <p>
          <span className="block text-slate-500 dark:text-slate-400">Total stock</span>
          <span className="mt-1 block font-semibold">
            {chemical.totalStockVolume} {chemical.unit}
          </span>
        </p>
        <p>
          <span className="block text-slate-500 dark:text-slate-400">Storage range</span>
          <span className="mt-1 block font-semibold">
            {chemical.minTempReq}–{chemical.maxTempReq} °C
          </span>
        </p>
      </div>

      {!chemical.hazardDataVerified && (
        <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
          Hazard data not verified
        </p>
      )}

      <Link
        href={`/admin/chemicals/${encodeURIComponent(chemical.id)}`}
        className="mt-auto pt-1 text-sm font-semibold text-blue-700 underline-offset-4 hover:underline dark:text-blue-300"
      >
        View details
      </Link>
    </article>
  );
}
