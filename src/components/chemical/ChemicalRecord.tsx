"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Download, ImagePlus, QrCode, Star, Trash2 } from "lucide-react";
import api, { errorMessages } from "@/lib/api";
import type { CatalogImage, Chemical } from "@/types/chemical";
import ChemicalDetails from "./ChemicalDetails";

type ChemicalsResponse = Chemical[] | { data?: Chemical[] };

function itemsFrom(response: ChemicalsResponse): Chemical[] {
  if (Array.isArray(response)) return response;
  return Array.isArray(response.data) ? response.data : [];
}

export default function ChemicalRecord({
  chemicalId,
  canManage = false,
}: {
  chemicalId: string;
  canManage?: boolean;
}) {
  const router = useRouter();
  const [chemical, setChemical] = useState<Chemical | null>(null);
  const [images, setImages] = useState<CatalogImage[]>([]);
  const [mayManage, setMayManage] = useState(canManage);
  const [qrImageUrl, setQrImageUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageError, setImageError] = useState("");
  const [qrError, setQrError] = useState("");
  const [busyImageId, setBusyImageId] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let objectUrl = "";

    async function loadRecord() {
      setLoading(true);
      setError("");
      try {
        const response = await api.get<ChemicalsResponse>("/chemicals/all");
        const record = itemsFrom(response.data).find(
          (item) => item.id === chemicalId,
        );
        if (!record) {
          setError("This chemical could not be found in the catalog.");
          return;
        }
        if (canManage === undefined) {
          const userResponse = await api.get<{ role: string }>("/auth/me");
          if (!cancelled) {
            setMayManage(
              userResponse.data.role === "ADMIN" ||
                userResponse.data.role === "MANAGER",
            );
          }
        }
        if (!cancelled) setChemical(record);

        const [imageResult, qrResult] = await Promise.allSettled([
          api.get<CatalogImage[]>(
            `/catalog-images/chemical/${encodeURIComponent(chemicalId)}`,
          ),
          api.get<Blob>(
            `/chemicals/${encodeURIComponent(chemicalId)}/qr.svg`,
            { responseType: "blob" },
          ),
        ]);

        if (cancelled) return;
        if (imageResult.status === "fulfilled") {
          setImages(imageResult.value.data);
          setImageError("");
        } else {
          setImageError(errorMessages(imageResult.reason).join(" "));
        }

        if (qrResult.status === "fulfilled") {
          objectUrl = URL.createObjectURL(qrResult.value.data);
          setQrImageUrl(objectUrl);
          setQrError("");
        } else {
          setQrError(errorMessages(qrResult.reason).join(" "));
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

    void loadRecord();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [canManage, chemicalId, router]);

  async function refreshImages() {
    const response = await api.get<CatalogImage[]>(
      `/catalog-images/chemical/${encodeURIComponent(chemicalId)}`,
    );
    setImages(response.data);
    setImageError("");
  }

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setImageError("Image files must not exceed 5 MB.");
      return;
    }

    setUploading(true);
    setImageError("");
    try {
      const body = new FormData();
      body.append("file", file);
      await api.post(
        `/catalog-images/chemical/${encodeURIComponent(chemicalId)}`,
        body,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
      await refreshImages();
    } catch (reason) {
      setImageError(errorMessages(reason).join(" "));
    } finally {
      setUploading(false);
    }
  }

  async function setCover(image: CatalogImage) {
    setBusyImageId(image.id);
    setImageError("");
    try {
      await api.patch(`/catalog-images/${encodeURIComponent(image.id)}/cover`);
      await refreshImages();
    } catch (reason) {
      setImageError(errorMessages(reason).join(" "));
    } finally {
      setBusyImageId("");
    }
  }

  async function removeImage(image: CatalogImage) {
    if (!window.confirm(`Delete image "${image.originalName}"?`)) return;
    setBusyImageId(image.id);
    setImageError("");
    try {
      await api.delete(`/catalog-images/${encodeURIComponent(image.id)}`);
      await refreshImages();
    } catch (reason) {
      setImageError(errorMessages(reason).join(" "));
    } finally {
      setBusyImageId("");
    }
  }

  if (loading) {
    return (
      <p role="status" className="py-12 text-center text-xs text-app-text-muted">
        Loading chemical record…
      </p>
    );
  }

  if (error || !chemical) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-300 bg-red-50 p-4 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
      >
        {error || "Chemical record unavailable."}
      </div>
    );
  }

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href={canManage ? "/admin?section=chemicals" : "/chemicals"}
          className="text-[11px] font-medium text-app-accent hover:underline"
        >
          ← Back to chemicals
        </Link>
        {mayManage && (
          <Link
            href={
              canManage
                ? `/admin/chemicals/${encodeURIComponent(chemical.id)}/edit`
                : `/chemicals/${encodeURIComponent(chemical.id)}/edit`
            }
            className="rounded-md border border-app-border px-2.5 py-1.5 text-[10px] font-semibold hover:bg-app-surface-strong"
          >
            Edit chemical
          </Link>
        )}
      </div>

      <ChemicalDetails chemical={chemical} />

      <section className="rounded-xl border border-app-border bg-app-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-1.5 text-sm font-semibold">
              <QrCode size={15} />
              Chemical QR label
            </h2>
            <p className="mt-1 text-[10px] text-app-text-muted">
              Print or attach this label to identify the chemical.
            </p>
          </div>
          {qrImageUrl && (
            <a
              href={qrImageUrl}
              download={`${chemical.id}-qr.svg`}
              className="inline-flex items-center gap-1.5 rounded-md border border-app-border px-2.5 py-1.5 text-[10px] font-semibold hover:bg-app-surface-strong"
            >
              <Download size={12} />
              Download SVG
            </a>
          )}
        </div>
        {qrImageUrl ? (
          <Image
            src={qrImageUrl}
            alt={`QR label for ${chemical.name}`}
            width={160}
            height={160}
            unoptimized
            className="mt-3 rounded-md bg-white p-2"
          />
        ) : (
          <p role={qrError ? "alert" : "status"} className="mt-3 text-[10px] text-amber-700 dark:text-amber-300">
            {qrError ? `Could not load QR label: ${qrError}` : "Loading QR label…"}
          </p>
        )}
      </section>

      <section className="rounded-xl border border-app-border bg-app-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">Catalog images</h2>
            <p className="mt-1 text-[10px] text-app-text-muted">
              {images.length} of 5 images · JPG, PNG or WebP · maximum 5 MB each
            </p>
          </div>
          {mayManage && (
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-app-border px-2.5 py-1.5 text-[10px] font-semibold hover:bg-app-surface-strong">
              <ImagePlus size={13} />
              {uploading ? "Uploading…" : "Upload image"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploading || images.length >= 5}
                onChange={(event) => void uploadImage(event)}
                className="sr-only"
              />
            </label>
          )}
        </div>

        {imageError && (
          <p role="alert" className="mt-3 text-[10px] text-red-600 dark:text-red-400">
            Could not update catalog images: {imageError}
          </p>
        )}

        {images.length > 0 ? (
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {images.map((image) => (
              <article
                key={image.id}
                className="overflow-hidden rounded-md border border-app-border"
              >
                <Image
                  src={image.url}
                  alt={image.originalName}
                  width={480}
                  height={320}
                  unoptimized
                  className="h-28 w-full bg-app-background object-cover"
                />
                <div className="p-2">
                  <p className="truncate text-[10px]" title={image.originalName}>
                    {image.originalName}
                  </p>
                  <p className="mt-1 text-[9px] text-app-text-muted">
                    {image.isCover ? "Cover image" : `Image ${image.sortOrder + 1}`}
                  </p>
                  {mayManage && (
                    <div className="mt-2 flex items-center gap-2">
                      {!image.isCover && (
                        <button
                          type="button"
                          onClick={() => void setCover(image)}
                          disabled={Boolean(busyImageId)}
                          aria-label={`Set ${image.originalName} as cover`}
                          title="Set as cover"
                          className="text-amber-700 hover:text-amber-900 disabled:opacity-50 dark:text-amber-300"
                        >
                          <Star size={13} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void removeImage(image)}
                        disabled={Boolean(busyImageId)}
                        aria-label={`Delete ${image.originalName}`}
                        title="Delete image"
                        className="text-red-600 hover:text-red-800 disabled:opacity-50 dark:text-red-400"
                      >
                        {busyImageId === image.id ? (
                          <span className="text-[9px]">Saving…</span>
                        ) : (
                          <Trash2 size={13} />
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-3 rounded-md border border-dashed border-app-border px-3 py-5 text-center text-[10px] text-app-text-muted">
            No catalog images uploaded.
          </p>
        )}
      </section>
    </div>
  );
}
