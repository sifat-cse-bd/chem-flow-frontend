export type ChemicalHazardTag = {
  chemicalId: string;
  hazardTagId: string;
  hazardTag: {
    id: string;
    code: string;
    name: string;
    description: string;
  };
};

export type Chemical = {
  id: string;
  name: string;
  synonyms: string[];
  casNumber: string;
  chemicalFormula: string;
  concentration: string;
  sdsSummary: string;
  hazardDataVerified: boolean;
  physicalState: string;
  storageCategory: string;
  lightSensitive: boolean;
  minTempReq: string;
  maxTempReq: string;
  unit: string;
  minThreshold: string;
  totalStockVolume: string;
  stockStatus: string;
  description: string;
  hazardTags: ChemicalHazardTag[];
};
