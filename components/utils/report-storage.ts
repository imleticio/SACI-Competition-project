// components/utils/report-storage.ts
// Almacenamiento idempotente en localStorage basado en una Idempotency-Key

export const REPORTS_INDEX_KEY = "reports:index";   // array de ids (para listar)
export const REPORTS_ITEMS_KEY = "reports:items";   // map id -> item

export type IncidentKind = "fire" | "flood";
export type Severity = "low" | "medium" | "high";

export type CommentItem = {
  id: string;
  userId: string;
  userName: string;
  text: string;
  timestamp: number; // epoch ms
};

export type ReportPayload = {
  idempotencyKey: string; // ← usamos la idempotencyKey como id del reporte
  type: IncidentKind;
  severity: Severity;
  notes: string;
  images?: string[]; // ⬅️ dataURL JPEG
  createdAt?: number;

  // opcionales (puede que los completes desde otra capa)
  userId?: string;
  userName?: string;
  userRating?: number;
  ratingCount?: number;
  location?: { lat: number; lng: number; reference?: string };

  comments?: CommentItem[];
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
export function saveReportByKey(
  payload: Omit<ReportPayload, "createdAt" | "comments">
): { saved: boolean; id: string } {
  const items = readItems();
  const id = payload.idempotencyKey;

  if (items[id]) {
    // Ya existe: no crear otro
    return { saved: false, id };
  }

  const now = Date.now();
  items[id] = {
    ...payload,
    createdAt: now,
    images: Array.isArray(payload.images) ? payload.images : [], // ⬅️ garantizamos arreglo
    comments: [], // ⬅️ inicializamos comentarios
  };
  writeItems(items);

  // Mantener índice (último arriba)
  const idx = readIndex().filter((x) => x !== id);
  idx.push(id);
  writeIndex(idx);

  return { saved: true, id };
}

// Lista del más nuevo al más viejo
export function getReports(): ReportPayload[] {
  const idx = readIndex();
  const items = readItems();
  return [...idx].reverse().map((id) => items[id]).filter(Boolean);
}

export function clearReports() {
  localStorage.removeItem(REPORTS_INDEX_KEY);
  localStorage.removeItem(REPORTS_ITEMS_KEY);
}

export function newIdempotencyKey() {
  return uuid();
}

// ⬇️ NUEVO: helpers para lectura/actualización puntual

export function getReportByIdStorage(id: string): ReportPayload | null {
  const items = readItems();
  return items[id] ?? null;
}

export function updateReportStorage(
  id: string,
  updater: (prev: ReportPayload) => ReportPayload
): boolean {
  const items = readItems();
  const prev = items[id];
  if (!prev) return false;
  items[id] = updater(prev);
  writeItems(items);
  return true;
}

export function addCommentStorage(
  reportId: string,
  userId: string,
  userName: string,
  text: string
): boolean {
  return updateReportStorage(reportId, (prev) => {
    const comments = Array.isArray(prev.comments) ? prev.comments.slice() : [];
    comments.push({
      id: uuid(),
      userId,
      userName,
      text,
      timestamp: Date.now(),
    });
    return { ...prev, comments };
  });
}
