"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import axios from "axios";
import api, { errorMessages } from "@/lib/api";
import type { Chemical, ChemicalCreationResult, HazardTag } from "@/types/chemical";
import {
  MeasuringUnit,
  PhysicalState,
  StorageCategory,
} from "@/enums/chemical.enum";

type ChemicalFormProps = {
  chemical?: Chemical;
  onSuccess: (chemical: Chemical) => void;
};

const fieldClass =
  "mt-1 h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";
const labelClass = "text-[11px] font-medium text-slate-600 dark:text-slate-300";
const sectionClass =
  "rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900";
const units = Object.values(MeasuringUnit);
const physicalStates = Object.values(PhysicalState);
const storageCategories = Object.values(StorageCategory);
const casPattern = /^\d{2,7}-\d{2}-\d$/;

function numberValue(value: number | string | null | undefined): string {
  return value == null ? "" : String(value);
}

export default function ChemicalForm({ chemical, onSuccess }: ChemicalFormProps) {
  const router = useRouter();
  const editing = Boolean(chemical);
  const [hazardTags, setHazardTags] = useState<HazardTag[]>([]);
  const [hazardTagsLoading, setHazardTagsLoading] = useState(true);
  const [hazardTagsError, setHazardTagsError] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>(
    chemical?.hazardTags.map(({ hazardTag }) => hazardTag.code) ?? [],
  );
  const [synonyms, setSynonyms] = useState<string[]>(
    chemical?.synonyms.length ? chemical.synonyms : [""],
  );
  const [images, setImages] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadHazardTags() {
      try {
        const response = await api.get<HazardTag[]>("/chemicals/hazard-tags");
        if (!cancelled) {
          setHazardTags(response.data);
          setHazardTagsError("");
        }
      } catch (reason) {
        if (cancelled) return;
        if (axios.isAxiosError(reason) && reason.response?.status === 401) {
          router.replace("/login");
          router.refresh();
          return;
        }
        setHazardTagsError(errorMessages(reason).join(" "));
      } finally {
        if (!cancelled) setHazardTagsLoading(false);
      }
    }

    void loadHazardTags();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const casNumber = String(form.get("casNumber") ?? "").trim();
    const minTempReq = String(form.get("minTempReq") ?? "").trim();
    const maxTempReq = String(form.get("maxTempReq") ?? "").trim();
    const minThreshold = String(form.get("minThreshold") ?? "").trim();
    const bookingQuantityLimit = String(form.get("bookingQuantityLimit") ?? "").trim();
    const synonymValues = form
      .getAll("synonyms")
      .map((value) => String(value).trim())
      .filter(Boolean);

    if (!name) {
      setError("Chemical name is required.");
      return;
    }
    if (synonymValues.some((synonym) => synonym.includes(","))) {
      setError("Enter one synonym per field. Commas are added automatically.");
      return;
    }
    if (!casPattern.test(casNumber)) {
      setError("Enter the CAS number in the standard NNNNNN-NN-N format.");
      return;
    }
    if (!editing && selectedTags.length === 0) {
      setError("Select at least one hazard tag.");
      return;
    }
    if (
      minTempReq !== "" &&
      maxTempReq !== "" &&
      Number(minTempReq) > Number(maxTempReq)
    ) {
      setError("Minimum temperature cannot exceed maximum temperature.");
      return;
    }
    if (minThreshold !== "" && Number(minThreshold) < 0) {
      setError("Minimum threshold must be zero or greater.");
      return;
    }
    if (bookingQuantityLimit !== "" && Number(bookingQuantityLimit) <= 0) {
      setError("Booking quantity limit must be greater than zero.");
      return;
    }

    const payload = {
      name,
      casNumber,
      chemicalFormula: String(form.get("chemicalFormula") ?? "").trim(),
      concentration: String(form.get("concentration") ?? "").trim(),
      synonyms: Array.from(
        new Map(
          synonymValues.map((synonym) => [
            synonym.toLocaleLowerCase(),
            synonym,
          ]),
        ).values(),
      ),
      physicalState: String(form.get("physicalState") ?? ""),
      storageCategory: String(form.get("storageCategory") ?? ""),
      hazardTagCodes: editing
        ? selectedTags.filter(
            (code) =>
              !chemical?.hazardTags.some(
                ({ hazardTag }) => hazardTag.code === code,
              ),
          )
        : selectedTags,
      unit: String(form.get("unit") ?? ""),
      lightSensitive: form.get("lightSensitive") === "on",
      minTempReq,
      maxTempReq,
      minThreshold,
      bookingQuantityLimit,
      sdsSummary: String(form.get("sdsSummary") ?? "").trim(),
      description: String(form.get("description") ?? "").trim(),
    };

    try {
      setSubmitting(true);
      let savedChemical: Chemical;

      if (chemical) {
        const updatePayload = {
          name: payload.name,
          casNumber: payload.casNumber,
          chemicalFormula: payload.chemicalFormula || null,
          concentration: payload.concentration || null,
          synonyms: payload.synonyms,
          physicalState: payload.physicalState,
          storageCategory: payload.storageCategory,
          hazardTagCodes:
            payload.hazardTagCodes.length > 0
              ? payload.hazardTagCodes
              : undefined,
          unit: payload.unit || undefined,
          lightSensitive: payload.lightSensitive,
          minTempReq: minTempReq === "" ? null : Number(minTempReq),
          maxTempReq: maxTempReq === "" ? null : Number(maxTempReq),
          minThreshold:
            minThreshold === "" ? undefined : Number(minThreshold),
          bookingQuantityLimit:
            bookingQuantityLimit === ""
              ? null
              : Number(bookingQuantityLimit),
          sdsSummary: payload.sdsSummary || null,
          description: payload.description || null,
        };
        const { data } = await api.patch<Chemical>(
          `/chemicals/update/${encodeURIComponent(chemical.id)}`,
          updatePayload,
        );
        savedChemical = data;
      } else {
        const multipart = new FormData();
        Object.entries(payload).forEach(([key, value]) => {
          if (value === "") return;
          multipart.append(
            key,
            Array.isArray(value) ? JSON.stringify(value) : String(value),
          );
        });
        images.forEach((image) => multipart.append("images", image));
        const { data } = await api.post<ChemicalCreationResult>(
          "/chemicals/create",
          multipart,
          { headers: { "Content-Type": "multipart/form-data" } },
        );
        savedChemical = data;
      }

      onSuccess(savedChemical);
    } catch (reason) {
      setError(errorMessages(reason).join(" "));
    } finally {
      setSubmitting(false);
    }
  }

  function toggleTag(code: string, isExisting: boolean) {
    if (isExisting && editing) return;
    setSelectedTags((current) =>
      current.includes(code)
        ? current.filter((item) => item !== code)
        : [...current, code],
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 text-xs">
      {error && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
        >
          {error}
        </p>
      )}

      <section className={sectionClass}>
        <h2 className="text-xs font-semibold text-slate-800 dark:text-slate-100">
          Identity
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className={labelClass}>
            Chemical name *
            <input
              className={fieldClass}
              name="name"
              required
              maxLength={255}
              defaultValue={chemical?.name ?? ""}
              placeholder="Hydrochloric acid"
            />
          </label>
          <label className={labelClass}>
            CAS number *
            <input
              className={fieldClass}
              name="casNumber"
              required
              defaultValue={chemical?.casNumber ?? ""}
              placeholder="7647-01-0"
            />
          </label>
          <label className={labelClass}>
            Formula
            <input
              className={fieldClass}
              name="chemicalFormula"
              defaultValue={chemical?.chemicalFormula ?? ""}
              placeholder="HCl"
            />
          </label>
          <label className={labelClass}>
            Concentration
            <input
              className={fieldClass}
              name="concentration"
              defaultValue={chemical?.concentration ?? ""}
              placeholder="37%"
            />
          </label>
          <div className={`${labelClass} sm:col-span-2 lg:col-span-4`}>
            <p>
              Synonyms{" "}
              <span className="font-normal text-slate-400">
                · add one synonym per field; saved comma-separated
              </span>
            </p>
            <div className="mt-2 space-y-2">
              {synonyms.map((synonym, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    className={`${fieldClass} mt-0`}
                    name="synonyms"
                    aria-label={`Synonym ${index + 1}`}
                    value={synonym}
                    onChange={(event) =>
                      setSynonyms((current) =>
                        current.map((value, itemIndex) =>
                          itemIndex === index ? event.target.value : value,
                        ),
                      )
                    }
                    placeholder={index === 0 ? "Muriatic acid" : "Synonym"}
                  />
                  {synonyms.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Remove synonym ${index + 1}`}
                      onClick={() =>
                        setSynonyms((current) =>
                          current.length > 1
                            ? current.filter((_, itemIndex) => itemIndex !== index)
                            : [""],
                        )
                      }
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-slate-300 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => setSynonyms((current) => [...current, ""])}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-dashed border-slate-300 px-2.5 text-[11px] font-medium text-slate-600 hover:border-blue-400 hover:text-blue-700 dark:border-slate-700 dark:text-slate-300 dark:hover:text-blue-300"
              >
                <Plus size={14} aria-hidden="true" />
                Add synonym
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className="text-xs font-semibold text-slate-800 dark:text-slate-100">
          Classification &amp; handling
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className={labelClass}>
            Physical state *
            <select
              className={fieldClass}
              name="physicalState"
              defaultValue={chemical?.physicalState ?? PhysicalState.LIQUID}
            >
              {physicalStates.map((state) => (
                <option key={state} value={state}>
                  {state.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            Storage category *
            <select
              className={fieldClass}
              name="storageCategory"
              defaultValue={chemical?.storageCategory ?? StorageCategory.GENERAL}
            >
              {storageCategories.map((category) => (
                <option key={category} value={category}>
                  {category.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            Measuring unit
            <select
              className={fieldClass}
              name="unit"
              defaultValue={chemical?.unit ?? ""}
            >
              {!chemical && <option value="">Automatic for physical state</option>}
              {units.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            Minimum stock threshold
            <input
              className={fieldClass}
              name="minThreshold"
              type="number"
              min="0"
              step="any"
              defaultValue={numberValue(chemical?.minThreshold)}
              placeholder="0"
            />
          </label>
          <label className={labelClass}>
            Minimum temperature (°C)
            <input
              className={fieldClass}
              name="minTempReq"
              type="number"
              step="any"
              defaultValue={numberValue(chemical?.minTempReq)}
              placeholder="Optional"
            />
          </label>
          <label className={labelClass}>
            Maximum temperature (°C)
            <input
              className={fieldClass}
              name="maxTempReq"
              type="number"
              step="any"
              defaultValue={numberValue(chemical?.maxTempReq)}
              placeholder="Optional"
            />
          </label>
          <label className={labelClass}>
            Booking quantity limit
            <input
              className={fieldClass}
              name="bookingQuantityLimit"
              type="number"
              min="0.001"
              step="0.001"
              defaultValue={numberValue(chemical?.bookingQuantityLimit)}
              placeholder="Optional"
            />
          </label>
          <label className="flex h-full items-center gap-2 self-end rounded-md border border-slate-200 px-3 py-2.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              name="lightSensitive"
              defaultChecked={chemical?.lightSensitive ?? false}
              className="accent-blue-600"
            />
            Light-sensitive material
          </label>
        </div>
      </section>

      <section className={sectionClass}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            Hazard classification {!editing && "*"}
          </h2>
          {editing && (
            <p className="text-[10px] text-amber-700 dark:text-amber-300">
              Existing tags are retained. Adding a tag requires SDS reverification.
            </p>
          )}
        </div>
        {hazardTagsLoading ? (
          <p className="mt-3 text-[11px] text-slate-500">Loading hazard tags…</p>
        ) : hazardTagsError ? (
          <p role="alert" className="mt-3 text-[11px] text-red-600">
            Could not load hazard tags: {hazardTagsError}
          </p>
        ) : (
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {hazardTags.map((tag) => {
              const isExisting =
                chemical?.hazardTags.some(
                  ({ hazardTag }) => hazardTag.code === tag.code,
                ) ?? false;
              return (
                <label
                  key={tag.id}
                  className="flex cursor-pointer items-start gap-2 rounded-md border border-slate-200 px-2.5 py-2 hover:border-blue-300 dark:border-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={selectedTags.includes(tag.code)}
                    disabled={isExisting}
                    onChange={() => toggleTag(tag.code, isExisting)}
                    className="mt-0.5 accent-blue-600"
                  />
                  <span>
                    <span className="block font-medium text-slate-700 dark:text-slate-200">
                      {tag.name}
                      <span className="ml-1 text-[9px] text-slate-400">
                        {tag.code}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[10px] leading-4 text-slate-500">
                      {tag.description}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </section>

      <section className={sectionClass}>
        <h2 className="text-xs font-semibold text-slate-800 dark:text-slate-100">
          Safety information
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className={labelClass}>
            SDS summary
            <textarea
              className={`${fieldClass} h-20 resize-y py-2`}
              name="sdsSummary"
              defaultValue={chemical?.sdsSummary ?? ""}
              placeholder="Summarize key safety information from the SDS."
            />
          </label>
          <label className={labelClass}>
            Storage &amp; handling notes
            <textarea
              className={`${fieldClass} h-20 resize-y py-2`}
              name="description"
              defaultValue={chemical?.description ?? ""}
              maxLength={500}
              placeholder="Compatible container, storage instructions…"
            />
          </label>
        </div>
      </section>

      {!editing && (
        <section className={sectionClass}>
          <label className={labelClass}>
            Catalog images <span className="font-normal text-slate-400">· up to 5 JPG, PNG, or WebP files; 5 MB each</span>
            <input
              className={`${fieldClass} h-auto py-2`}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(event) => {
                const selected = Array.from(event.target.files ?? []);
                if (selected.length > 5) {
                  setError("Choose no more than five images.");
                  event.target.value = "";
                  setImages([]);
                  return;
                }
                const oversized = selected.find((file) => file.size > 5 * 1024 * 1024);
                if (oversized) {
                  setError(`${oversized.name} exceeds the 5 MB limit.`);
                  event.target.value = "";
                  setImages([]);
                  return;
                }
                setError("");
                setImages(selected);
              }}
            />
          </label>
          {images.length > 0 && (
            <p className="mt-2 text-[10px] text-slate-500">
              {images.length} image{images.length === 1 ? "" : "s"} selected
            </p>
          )}
        </section>
      )}

      <div className="flex items-center justify-end gap-2 pb-2">
        <button
          type="submit"
          disabled={submitting || hazardTagsLoading || Boolean(hazardTagsError)}
          className="rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting
            ? editing
              ? "Saving…"
              : "Creating…"
            : editing
              ? "Save changes"
              : "Create chemical"}
        </button>
      </div>
    </form>
  );
}
