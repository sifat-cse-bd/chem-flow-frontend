"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { Plus, RefreshCw, Search } from "lucide-react";
import api, { errorMessages } from "@/lib/api";
import type { Chemical } from "@/types/chemical";

type ChemicalListProps = {
  canManage?: boolean;
};

type ChemicalsResponse = Chemical[] | { data?: Chemical[] };
type StockFilter = "ALL" | Chemical["stockStatus"];

function responseItems(response: ChemicalsResponse): Chemical[] {
  if (Array.isArray(response)) return response;
  return Array.isArray(response.data) ? response.data : [];
}

function statusClass(status: string) {
  switch (status) {
    case "AVAILABLE":
      return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300";
    case "LOW_STOCK":
      return "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300";
    default:
      return "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
  }
}

function displayNumber(value: number | string | null | undefined) {
  return value == null || value === "" ? "—" : String(value);
}

export default function ChemicalList({ canManage }: ChemicalListProps) {
  const router = useRouter();
  const [chemicals, setChemicals] = useState<Chemical[]>([]);
  const [mayManage, setMayManage] = useState(canManage ?? false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [keyword, setKeyword] = useState("");
  const [stockFilter, setStockFilter] = useState<StockFilter>("ALL");
  const [reloadKey, setReloadKey] = useState(0);
  const [deletingId, setDeletingId] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadChemicals() {
      setLoading(true);
      try {
        const response = await api.get<ChemicalsResponse>("/chemicals/all");
        const userResponse =
          canManage === undefined
            ? await api.get<{ role: string }>("/auth/me")
            : undefined;
        if (!cancelled) {
          setChemicals(responseItems(response.data));
          setMayManage(
            canManage ??
              (userResponse?.data.role === "ADMIN" ||
                userResponse?.data.role === "MANAGER"),
          );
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
        if (!cancelled) setLoading(false);
      }
    }

    void loadChemicals();
    return () => {
      cancelled = true;
    };
  }, [canManage, reloadKey, router]);

  const filteredChemicals = useMemo(() => {
    const query = keyword.trim().toLocaleLowerCase();
    return chemicals.filter((chemical) => {
      const matchesStock =
        stockFilter === "ALL" || chemical.stockStatus === stockFilter;
      if (!matchesStock) return false;
      if (!query) return true;

      const values = [
        chemical.id,
        chemical.name,
        chemical.casNumber ?? "",
        chemical.chemicalFormula ?? "",
        chemical.concentration ?? "",
        chemical.storageCategory,
        ...chemical.synonyms,
        ...chemical.hazardTags.flatMap(({ hazardTag }) => [
          hazardTag.name,
          hazardTag.code,
        ]),
      ];
      return values.some((value) => value.toLocaleLowerCase().includes(query));
    });
  }, [chemicals, keyword, stockFilter]);

  async function deleteChemical(chemical: Chemical) {
    const confirmed = window.confirm(
      `Remove ${chemical.name} (${chemical.id}) from the chemical catalog?`,
    );
    if (!confirmed) return;

    setDeletingId(chemical.id);
    setNotice("");
    try {
      await api.delete(`/chemicals/delete/${encodeURIComponent(chemical.id)}`);
      setNotice(`${chemical.name} was removed from the catalog.`);
      setReloadKey((value) => value + 1);
    } catch (reason) {
      setError(errorMessages(reason).join(" "));
    } finally {
      setDeletingId("");
    }
  }

  const availableCount = chemicals.filter(
    (chemical) => chemical.stockStatus === "AVAILABLE",
  ).length;
  const lowStockCount = chemicals.filter(
    (chemical) => chemical.stockStatus === "LOW_STOCK",
  ).length;
  const unverifiedCount = chemicals.filter(
    (chemical) => !chemical.hazardDataVerified,
  ).length;

  return (
    <section className="space-y-4 text-xs text-slate-800 dark:text-slate-100">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-700 dark:text-blue-300">
            Inventory registry
          </p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight">Chemicals</h1>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Browse stock, classifications and safety data in one place.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReloadKey((value) => value + 1)}
            disabled={loading}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-300 px-2.5 text-[11px] font-medium hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          {mayManage && (
            <Link
              href={canManage ? "/admin/chemicals/new" : "/chemicals/new"}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-blue-600 px-3 text-[11px] font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={14} />
              Add chemical
            </Link>
          )}
        </div>
      </header>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Metric label="Registered" value={chemicals.length} />
        <Metric label="Available" value={availableCount} tone="green" />
        <Metric label="Low stock" value={lowStockCount} tone="amber" />
        <Metric label="Safety review" value={unverifiedCount} tone="blue" />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-56 flex-1">
          <span className="sr-only">Search chemicals</span>
          <Search
            size={14}
            aria-hidden="true"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Search name, CAS, formula or hazard…"
            className="h-8 w-full rounded-md border border-slate-300 bg-white pl-8 pr-3 text-[11px] outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
          />
        </label>
        <label>
          <span className="sr-only">Filter by stock status</span>
          <select
            value={stockFilter}
            onChange={(event) =>
              setStockFilter(event.target.value as StockFilter)
            }
            className="h-8 rounded-md border border-slate-300 bg-white px-2 text-[11px] dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="ALL">All stock statuses</option>
            <option value="AVAILABLE">Available</option>
            <option value="LOW_STOCK">Low stock</option>
            <option value="OUT_OF_STOCK">Out of stock</option>
          </select>
        </label>
        <span className="text-[10px] text-slate-500 dark:text-slate-400">
          {filteredChemicals.length} of {chemicals.length}
        </span>
      </div>

      {notice && (
        <p
          role="status"
          className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          {notice}
        </p>
      )}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
        >
          <span>Could not load or update chemicals: {error}</span>
          <button
            type="button"
            onClick={() => {
              setError("");
              setReloadKey((value) => value + 1);
            }}
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        <table className="w-full min-w-[900px] border-collapse text-left">
          <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
            <tr>
              <th scope="col" className="px-3 py-2.5">Chemical</th>
              <th scope="col" className="px-3 py-2.5">CAS / formula</th>
              <th scope="col" className="px-3 py-2.5">Classification</th>
              <th scope="col" className="px-3 py-2.5">Available stock</th>
              <th scope="col" className="px-3 py-2.5">Safety</th>
              <th scope="col" className="px-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-3 py-12 text-center text-[11px] text-slate-500"
                >
                  Loading chemical registry…
                </td>
              </tr>
            ) : !error && filteredChemicals.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-3 py-12 text-center text-[11px] text-slate-500"
                >
                  {chemicals.length === 0
                    ? "No chemicals have been registered yet."
                    : "No chemicals match your search or filters."}
                </td>
              </tr>
            ) : (
              filteredChemicals.map((chemical) => {
                const detailHref = canManage
                  ? `/admin/chemicals/${encodeURIComponent(chemical.id)}`
                  : `/chemicals/${encodeURIComponent(chemical.id)}`;
                return (
                  <tr
                    key={chemical.id}
                    className="align-top hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-3 py-2.5">
                      <Link
                        href={detailHref}
                        className="font-semibold text-slate-800 hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-300"
                      >
                        {chemical.name}
                      </Link>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                        {chemical.id}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 text-[11px]">
                      <span className="block">{chemical.casNumber ?? "—"}</span>
                      <span className="mt-0.5 block text-[10px] text-slate-500">
                        {chemical.chemicalFormula ?? "No formula"}
                        {chemical.concentration
                          ? ` · ${chemical.concentration}`
                          : ""}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="inline-flex rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {chemical.storageCategory.replaceAll("_", " ")}
                      </span>
                      <p className="mt-1 text-[10px] text-slate-500">
                        {chemical.physicalState.toLowerCase()} ·{" "}
                        {chemical.hazardTags.length} hazard tag
                        {chemical.hazardTags.length === 1 ? "" : "s"}
                      </p>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="font-medium">
                        {displayNumber(chemical.totalStockVolume)} {chemical.unit}
                      </span>
                      <span
                        className={`ml-2 inline-flex rounded px-1.5 py-0.5 text-[9px] font-semibold ${statusClass(chemical.stockStatus)}`}
                      >
                        {chemical.stockStatus.replaceAll("_", " ")}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      {chemical.hazardDataVerified ? (
                        <span className="text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                          Verified
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-amber-700 dark:text-amber-300">
                          Review required
                        </span>
                      )}
                      {chemical.lightSensitive && (
                        <p className="mt-1 text-[9px] text-slate-500">
                          Light-sensitive
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="inline-flex items-center gap-2 whitespace-nowrap">
                        <Link
                          href={detailHref}
                          className="text-[10px] font-semibold text-blue-700 hover:underline dark:text-blue-300"
                        >
                          View
                        </Link>
                        {mayManage && (
                          <>
                            <Link
                              href={
                                canManage
                                  ? `/admin/chemicals/${encodeURIComponent(chemical.id)}/edit`
                                  : `/chemicals/${encodeURIComponent(chemical.id)}/edit`
                              }
                              className="text-[10px] font-semibold text-slate-600 hover:underline dark:text-slate-300"
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => void deleteChemical(chemical)}
                              disabled={deletingId === chemical.id}
                              className="text-[10px] font-semibold text-red-600 hover:underline disabled:opacity-50 dark:text-red-400"
                            >
                              {deletingId === chemical.id ? "Removing…" : "Remove"}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Metric({
  label,
  value,
  tone = "slate",
}: {
  label: string;
  value: number;
  tone?: "slate" | "green" | "amber" | "blue";
}) {
  const valueClass = {
    slate: "text-slate-900 dark:text-slate-100",
    green: "text-emerald-700 dark:text-emerald-300",
    amber: "text-amber-700 dark:text-amber-300",
    blue: "text-blue-700 dark:text-blue-300",
  }[tone];

  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
      <p className="text-[10px] text-slate-500 dark:text-slate-400">{label}</p>
      <p className={`mt-0.5 text-base font-semibold tabular-nums ${valueClass}`}>
        {value}
      </p>
    </div>
  );
}
