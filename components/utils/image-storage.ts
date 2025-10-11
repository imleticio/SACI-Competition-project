// Clave base en localStorage
const KEY = "saci_images";

// Convierte File -> DataURL JPEG comprimido (≈900px ancho, quality 0.75)
export async function fileToDataURLCompressed(
  file: File,
  maxW = 900,
  quality = 0.75
): Promise<string> {
  // Carga imagen
  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = URL.createObjectURL(file);
  });

  // Escalado
  const scale = Math.min(1, maxW / img.width);
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);

  // Dibuja en canvas y exporta JPEG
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

// Sobrescribe el array completo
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
