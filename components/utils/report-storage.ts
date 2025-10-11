// components/utils/report-storage.ts
// Almacenamiento idempotente en localStorage basado en una Idempotency-Key

export const REPORTS_INDEX_KEY = "reports:index";   // array de ids (para listar)
export const REPORTS_ITEMS_KEY = "reports:items";   // map id -> item

export type IncidentKind = "fire" | "flood";
export type Severity = "low" | "medium" | "high";

export type ReportPayload = {
  idempotencyKey: string; // ← CLAVE ÚNICA POR INTENTO (obligatoria)
  type: IncidentKind;
  severity: Severity;
  notes: string;
  images?: string[];
  // metadata opcional
  createdAt?: number;
};

function uuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function readIndex(): string[] {
  try {
    return JSON.parse(localStorage.getItem(REPORTS_INDEX_KEY) ?? "[]");
  } catch {
    return [];
  }
}
function writeIndex(ids: string[]) {
  localStorage.setItem(REPORTS_INDEX_KEY, JSON.stringify(ids));
}

function readItems(): Record<string, ReportPayload> {
  try {
    return JSON.parse(localStorage.getItem(REPORTS_ITEMS_KEY) ?? "{}");
  } catch {
    return {};
  }
}
function writeItems(map: Record<string, ReportPayload>) {
  localStorage.setItem(REPORTS_ITEMS_KEY, JSON.stringify(map));
}

/**
 * Guarda el reporte solo si la idempotencyKey NO existe.
 * Retorna { saved: true, id } si insertó; { saved: false, id } si ya existía.
 */
export function saveReportByKey(payload: Omit<ReportPayload, "createdAt">): { saved: boolean; id: string } {
  const items = readItems();
  const id = payload.idempotencyKey;

  if (items[id]) {
    // Ya existe: no crear otro
    return { saved: false, id };
  }

  // Insertar
  const now = Date.now();
  items[id] = { ...payload, createdAt: now };
  writeItems(items);

  // Mantener índice (orden por fecha, último arriba)
  const idx = readIndex();
  // Si por alguna razón ya estaba, lo muevo al final; si no, lo agrego
  const filtered = idx.filter((x) => x !== id);
  filtered.push(id);
  writeIndex(filtered);

  return { saved: true, id };
}

export function getReports(): ReportPayload[] {
  const idx = readIndex();
  const items = readItems();
  // del más nuevo al más viejo
  return [...idx].reverse().map((id) => items[id]).filter(Boolean);
}

export function clearReports() {
  localStorage.removeItem(REPORTS_INDEX_KEY);
  localStorage.removeItem(REPORTS_ITEMS_KEY);
}

export function newIdempotencyKey() {
  return uuid();
}
