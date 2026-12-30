"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import api, { errorMessages } from "@/lib/api";
import type { Chemical } from "@/types/chemical";
import ChemicalCard from "./ChemicalCard";
import ChemicalGridSkeleton from "./ChemicalGridSkeleton";

type ChemicalsResponse = Chemical[] | { data?: Chemical[] };

function responseItems(response: ChemicalsResponse): Chemical[] {
  if (Array.isArray(response)) return response;
  return Array.isArray(response.data) ? response.data : [];
}

export default function ChemicalList() {
  const router = useRouter();
  const [chemicals, setChemicals] = useState<Chemical[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadChemicals() {
      try {
        // Browser attaches the HttpOnly access_token cookie via api's withCredentials
        const response = await api.get<ChemicalsResponse>("/chemicals/all");
        if (!cancelled) {
          setError("");
          setChemicals(responseItems(response.data));
        }
      } catch (reason) {
        if (cancelled) return;

        // Redirect expired or missing cookie sessions back to login
        if (axios.isAxiosError(reason) && reason.response?.status === 401) {
          router.replace("/login");
          router.refresh();
          return;
        }

        const messages = errorMessages(reason);
        setError(messages.join(" "));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadChemicals();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const filteredChemicals = useMemo(() => {
    const query = keyword.trim().toLocaleLowerCase();
    if (!query) return chemicals;

    return chemicals.filter((chemical) => {
      const values = [
        chemical.name,
        chemical.casNumber,
        chemical.chemicalFormula,
        chemical.concentration,
        chemical.storageCategory,
        ...chemical.synonyms,
        ...chemical.hazardTags.map(({ hazardTag }) => hazardTag.name),
        ...chemical.hazardTags.map(({ hazardTag }) => hazardTag.code),
      ];

      return values.some((value) => value.toLocaleLowerCase().includes(query));
    });
  }, [chemicals, keyword]);

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Chemicals</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {chemicals.length} chemical{chemicals.length === 1 ? "" : "s"} in the inventory
        </p>
      </div>

      <label htmlFor="chemical-search" className="sr-only">
        Search chemicals
      </label>
      <input
        id="chemical-search"
        type="search"
        value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
        placeholder="Search by name, CAS number, formula, or hazard..."
        className="h-11 w-full max-w-xl rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      />

      {loading && <ChemicalGridSkeleton />}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
        >
          Could not load chemicals: {error}
        </div>
      )}

      {!loading && !error && filteredChemicals.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          {chemicals.length === 0 ? "No chemicals found." : "No matching chemicals."}
        </p>
      )}

      {!loading && !error && filteredChemicals.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredChemicals.map((chemical) => (
            <ChemicalCard key={chemical.id} chemical={chemical} />
          ))}
        </div>
      )}
    </section>
  );
}