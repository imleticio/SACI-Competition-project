// components/utils/report-storage.ts
const REPORTS_KEY = "saci_reports";
const IDEM_KEY = "saci_idem";

export type Severity = "low" | "medium" | "high";
export type IncidentKind = "fire" | "flood";

export interface StoredReport {
  id: string;
  idempotencyKey: string;
  type: IncidentKind;
  severity: Severity;
  notes: string;
  images: string[]; // ⬅️ importante
  timestamp: string;

  // Datos de usuario / rating opcionales (ajusta a tu app)
  userId?: string;
  userName?: string;
  userRating?: number;
  ratingCount?: number;

  location?: { lat: number; lng: number; reference?: string };

  comments: Array<{
    id: string;
    userId: string;
    userName: string;
    text: string;
    timestamp: string;
  }>;
}

function getReports(): StoredReport[] {
  try {
    return JSON.parse(localStorage.getItem(REPORTS_KEY) || "[]");
  } catch {
    return [];
  }
}

function setReports(list: StoredReport[]) {
  localStorage.setItem(REPORTS_KEY, JSON.stringify(list));
}

function getIdemMap(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(IDEM_KEY) || "{}");
  } catch {
    return {};
  }
}

function setIdemMap(map: Record<string, string>) {
  localStorage.setItem(IDEM_KEY, JSON.stringify(map));
}

export function newIdempotencyKey(): string {
  return crypto.randomUUID();
}

/**
 * Crea un reporte si la idempotencyKey no fue usada.
 * Devuelve { saved: boolean, id?: string }
 */
export function saveReportByKey(input: {
  idempotencyKey: string;
  type: IncidentKind;
  severity: Severity;
  notes: string;
  images: string[];
  // opcional: user info y ubicación si corresponde
  userId?: string;
  userName?: string;
  location?: { lat: number; lng: number; reference?: string };
}): { saved: boolean; id?: string } {
  const idem = getIdemMap();

  // Ya usado → no volver a guardar
  if (idem[input.idempotencyKey]) {
    return { saved: false, id: idem[input.idempotencyKey] };
  }

  const list = getReports();
  const id = crypto.randomUUID();

  const report: StoredReport = {
    id,
    idempotencyKey: input.idempotencyKey,
    type: input.type,
    severity: input.severity,
    notes: (input.notes || "").trim(),
    images: Array.isArray(input.images) ? input.images : [], // ⬅️ se persisten las fotos
    timestamp: new Date().toISOString(),

    userId: input.userId,
    userName: input.userName,
    userRating: 5.0, // default demo
    ratingCount: 0,
    location: input.location,
    comments: [],
  };

  list.unshift(report);
  setReports(list);

  idem[input.idempotencyKey] = id;
  setIdemMap(idem);

  return { saved: true, id };
}

// Utilidades para otras vistas que lean la misma store
export function getReportById_local(id: string): StoredReport | null {
  return getReports().find(r => r.id === id) ?? null;
}

export function addComment_local(reportId: string, userId: string, userName: string, text: string) {
  const list = getReports();
  const idx = list.findIndex(r => r.id === reportId);
  if (idx === -1) return false;

  const comment = {
    id: crypto.randomUUID(),
    userId,
    userName,
    text,
    timestamp: new Date().toISOString(),
  };
  list[idx].comments.push(comment);
  setReports(list);
  return true;
}

// components/utils/image-storage.ts

// Clave base en localStorage
const KEY = "saci_images";

// Convierte File -> DataURL JPEG comprimido (≈900px ancho, quality 0.75)
export async function fileToDataURLCompressed(
  file: File,
  maxW = 900,
  quality = 0.75
): Promise<string> {
  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = URL.createObjectURL(file);
  });

  const scale = Math.min(1, maxW / img.width);
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, w, h);

  const dataUrl = canvas.toDataURL("image/jpeg", quality);
  URL.revokeObjectURL(img.src);
  return dataUrl;
}

// Lee todas las imágenes guardadas (array de dataURL)
export function getImages(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

// Sobrescribe el array completo (privada)
function setImages(arr: string[]) {
  localStorage.setItem(KEY, JSON.stringify(arr));
}

// Agrega una imagen
export function saveImage(dataUrl: string) {
  const arr = getImages();
  arr.push(dataUrl);
  setImages(arr);
}

// Elimina por índice
export function removeImageAt(index: number) {
  const arr = getImages();
  arr.splice(index, 1);
  setImages(arr);
}

// Limpia todas
export function clearImages() {
  localStorage.removeItem(KEY);
}
