// lib/types.ts (recomendado)
export type IncidentType = "fire" | "flood";

export type AlertData = {
  incidentType: IncidentType;
  severity: "low" | "medium" | "high" | null;
  notes?: string;
  location?: { lat: number; lng: number; reference?: string };
  images?: string[]; // <<--- IMPORTANTE
};
