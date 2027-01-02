export type HazardTag = {
  id: string;
  code: string;
  name: string;
  description: string;
};

export type ChemicalHazardTag = {
  chemicalId: string;
  hazardTagId: string;
  hazardTag: HazardTag;
};

export type Chemical = {
  id: string;
  name: string;
  synonyms: string[];
  casNumber: string | null;
  chemicalFormula: string | null;
  concentration: string | null;
  sdsSummary: string | null;
  hazardDataVerified: boolean;
  physicalState: string;
  storageCategory: string;
  lightSensitive: boolean;
  minTempReq: number | string | null;
  maxTempReq: number | string | null;
  unit: string;
  minThreshold: number | string;
  bookingQuantityLimit: number | string | null;
  totalStockVolume: number | string;
  stockStatus: string;
  description: string | null;
  hazardTags: ChemicalHazardTag[];
};

export type ChemicalCreationResult = Chemical & {
  qrUrl: string;
  qrImageUrl: string;
};

export type CatalogImage = {
  id: string;
  url: string;
  originalName: string;
  isCover: boolean;
  sortOrder: number;
  mimeType: string;
};
