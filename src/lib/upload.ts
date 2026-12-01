import { business } from "@/config/business";

export type UploadError = "type" | "size";

const EXT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
};

/** Resolves the MIME type, falling back to the extension when the browser reports none (common for HEIC). */
export function resolveImageType(file: { name: string; type: string }): string {
  if (file.type) return file.type.toLowerCase();
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return EXT_TYPES[ext] ?? "";
}

export function validateScreenshot(
  file: { name: string; type: string; size: number },
  rules: { maxBytes: number; acceptedTypes: readonly string[] } = business.upload,
): UploadError | undefined {
  const type = resolveImageType(file);
  if (!rules.acceptedTypes.includes(type)) return "type";
  if (file.size <= 0 || file.size > rules.maxBytes) return "size";
  return undefined;
}

export function canPreview(type: string): boolean {
  return type !== "image/heic" && type !== "image/heif";
}
