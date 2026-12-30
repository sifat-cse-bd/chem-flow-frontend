"use client";

import React, { useState } from "react";
import axios from "axios";

export const PHYSICAL_STATES = ["SOLID", "LIQUID", "GAS"] as const;
export type PhysicalState = (typeof PHYSICAL_STATES)[number];

export const STORAGE_CATEGORIES = [
  "ACID",
  "BASE",
  "FLAMMABLE",
  "OXIDIZER",
  "SOLVENT",
  "CORROSIVE",
  "GENERAL",
] as const;
export type StorageCategory = (typeof STORAGE_CATEGORIES)[number];

export const HAZARD_TAG_CODES = [
  "INORGANIC_ACID",
  "ORGANIC_ACID",
  "STRONG_BASE",
  "FLAMMABLE_LIQUID",
  "OXIDIZER",
  "TOXIC",
  "CORROSIVE",
  "REACTIVE",
] as const;
export type HazardTagCode = (typeof HAZARD_TAG_CODES)[number];

export const MEASURING_UNITS = ["ML", "L", "G", "KG", "MG"] as const;
export type MeasuringUnit = (typeof MEASURING_UNITS)[number];

export interface CreateChemicalPayload {
  name: string;
  casNumber: string;
  synonyms?: string[];
  chemicalFormula?: string;
  concentration?: string;
  physicalState: PhysicalState;
  storageCategory: StorageCategory;
  hazardTagCodes: HazardTagCode[];
  unit?: MeasuringUnit;
  lightSensitive?: boolean;
  minTempReq?: number;
  maxTempReq?: number;
  sdsSummary?: string;
  description?: string;
  minThreshold?: number;
}

interface CreateChemicalFormProps {
  apiUrl?: string;
  onSuccess?: (data: unknown) => void;
}

const CAS_REGEX = /^\d{2,7}-\d{2}-\d$/;

function parseUniqueCommaList(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    )
  );
}

export default function CreateChemicalForm({
  apiUrl = "/api/chemicals",
  onSuccess,
}: CreateChemicalFormProps) {
  const [name, setName] = useState("");
  const [casNumber, setCasNumber] = useState("");
  const [synonymsInput, setSynonymsInput] = useState("");
  const [chemicalFormula, setChemicalFormula] = useState("");
  const [concentration, setConcentration] = useState("");
  const [physicalState, setPhysicalState] = useState<PhysicalState>("LIQUID");
  const [storageCategory, setStorageCategory] =
    useState<StorageCategory>("ACID");
  const [hazardTagCodes, setHazardTagCodes] = useState<HazardTagCode[]>([
    "INORGANIC_ACID",
  ]);
  const [unit, setUnit] = useState<MeasuringUnit | "">("ML");
  const [lightSensitive, setLightSensitive] = useState(false);
  const [minTempReq, setMinTempReq] = useState("");
  const [maxTempReq, setMaxTempReq] = useState("");
  const [sdsSummary, setSdsSummary] = useState("");
  const [description, setDescription] = useState("");
  const [minThreshold, setMinThreshold] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const toggleHazardTag = (tag: HazardTagCode) => {
    setHazardTagCodes((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedName = name.trim();
    const trimmedCas = casNumber.trim();

    if (!trimmedName) {
      setErrorMsg("Chemical name is required.");
      return;
    }
    if (trimmedName.length > 255) {
      setErrorMsg("Chemical name must be at most 255 characters.");
      return;
    }
    if (!CAS_REGEX.test(trimmedCas)) {
      setErrorMsg("casNumber must use the standard NNNNNN-NN-N CAS format.");
      return;
    }
    if (hazardTagCodes.length === 0) {
      setErrorMsg("Select at least one hazard tag.");
      return;
    }

    const parsedMinTemp =
      minTempReq.trim() !== "" ? Number(minTempReq) : undefined;
    const parsedMaxTemp =
      maxTempReq.trim() !== "" ? Number(maxTempReq) : undefined;
    const parsedMinThreshold =
      minThreshold.trim() !== "" ? Number(minThreshold) : undefined;

    if (
      (parsedMinTemp !== undefined && Number.isNaN(parsedMinTemp)) ||
      (parsedMaxTemp !== undefined && Number.isNaN(parsedMaxTemp))
    ) {
      setErrorMsg("Temperature values must be valid numbers.");
      return;
    }
    if (
      parsedMinTemp !== undefined &&
      parsedMaxTemp !== undefined &&
      parsedMinTemp > parsedMaxTemp
    ) {
      setErrorMsg("Minimum temperature cannot be greater than maximum temperature.");
      return;
    }
    if (
      parsedMinThreshold !== undefined &&
      (Number.isNaN(parsedMinThreshold) || parsedMinThreshold < 0)
    ) {
      setErrorMsg("Minimum threshold must be 0 or greater.");
      return;
    }

    const synonyms = parseUniqueCommaList(synonymsInput);

    const payload: CreateChemicalPayload = {
      name: trimmedName,
      casNumber: trimmedCas,
      physicalState,
      storageCategory,
      hazardTagCodes,
      lightSensitive,
      ...(synonyms.length > 0 ? { synonyms } : {}),
      ...(chemicalFormula.trim() ? { chemicalFormula: chemicalFormula.trim() } : {}),
      ...(concentration.trim() ? { concentration: concentration.trim() } : {}),
      ...(unit ? { unit } : {}),
      ...(parsedMinTemp !== undefined ? { minTempReq: parsedMinTemp } : {}),
      ...(parsedMaxTemp !== undefined ? { maxTempReq: parsedMaxTemp } : {}),
      ...(sdsSummary.trim() ? { sdsSummary: sdsSummary.trim() } : {}),
      ...(description.trim() ? { description: description.trim() } : {}),
      ...(parsedMinThreshold !== undefined
        ? { minThreshold: parsedMinThreshold }
        : {}),
    };

    try {
      setSubmitting(true);
      const { data } = await axios.post(apiUrl, payload);
      setSuccessMsg("Chemical created successfully.");
      onSuccess?.(data);

      // Reset form
      setName("");
      setCasNumber("");
      setSynonymsInput("");
      setChemicalFormula("");
      setConcentration("");
      setPhysicalState("LIQUID");
      setStorageCategory("ACID");
      setHazardTagCodes(["INORGANIC_ACID"]);
      setUnit("ML");
      setLightSensitive(false);
      setMinTempReq("");
      setMaxTempReq("");
      setSdsSummary("");
      setDescription("");
      setMinThreshold("");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const backendMessage = err.response?.data?.message;
        if (Array.isArray(backendMessage)) {
          setErrorMsg(backendMessage.join(", "));
        } else if (typeof backendMessage === "string") {
          setErrorMsg(backendMessage);
        } else {
          setErrorMsg(err.message || "Failed to create chemical.");
        }
      } else {
        setErrorMsg("Unexpected error occurred.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-3xl space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900"
    >
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          Create Chemical
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Fill in the chemical properties and storage requirements.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
        >
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
        >
          {successMsg}
        </div>
      )}

      {/* Basic Info */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Name *
          </label>
          <input
            type="text"
            required
            maxLength={255}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Hydrochloric acid"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            CAS Number *
          </label>
          <input
            type="text"
            required
            value={casNumber}
            onChange={(e) => setCasNumber(e.target.value)}
            placeholder="7647-01-0"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Chemical Formula
          </label>
          <input
            type="text"
            value={chemicalFormula}
            onChange={(e) => setChemicalFormula(e.target.value)}
            placeholder="HCl"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Concentration
          </label>
          <input
            type="text"
            value={concentration}
            onChange={(e) => setConcentration(e.target.value)}
            placeholder="37%"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>

      {/* Synonyms */}
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
          Synonyms (comma-separated, unique)
        </label>
        <input
          type="text"
          value={synonymsInput}
          onChange={(e) => setSynonymsInput(e.target.value)}
          placeholder="muriatic acid, spirits of salt"
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
      </div>

      {/* Enums */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Physical State *
          </label>
          <select
            value={physicalState}
            onChange={(e) => setPhysicalState(e.target.value as PhysicalState)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {PHYSICAL_STATES.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Storage Category *
          </label>
          <select
            value={storageCategory}
            onChange={(e) =>
              setStorageCategory(e.target.value as StorageCategory)
            }
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {STORAGE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Measuring Unit
          </label>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as MeasuringUnit | "")}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="">None</option>
            {MEASURING_UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Hazard Tag Codes */}
      <div>
        <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
          Hazard Tags *
        </span>
        <div className="flex flex-wrap gap-2">
          {HAZARD_TAG_CODES.map((tag) => {
            const active = hazardTagCodes.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleHazardTag(tag)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* Temp & Threshold */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Min Temp (°C)
          </label>
          <input
            type="number"
            step="any"
            value={minTempReq}
            onChange={(e) => setMinTempReq(e.target.value)}
            placeholder="5"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Max Temp (°C)
          </label>
          <input
            type="number"
            step="any"
            value={maxTempReq}
            onChange={(e) => setMaxTempReq(e.target.value)}
            placeholder="25"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Min Threshold
          </label>
          <input
            type="number"
            step="any"
            min={0}
            value={minThreshold}
            onChange={(e) => setMinThreshold(e.target.value)}
            placeholder="0.5"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>

      {/* Light Sensitive */}
      <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
        <input
          type="checkbox"
          checked={lightSensitive}
          onChange={(e) => setLightSensitive(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300"
        />
        Light sensitive
      </label>

      {/* SDS & Description */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            SDS Summary
          </label>
          <textarea
            rows={3}
            value={sdsSummary}
            onChange={(e) => setSdsSummary(e.target.value)}
            placeholder="Causes severe skin burns and eye damage."
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Store in original compatible container."
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? "Saving..." : "Create Chemical"}
        </button>
      </div>
    </form>
  );
}