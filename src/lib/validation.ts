import { validateEgyptianMobile, type PhoneError } from "./phone";

export type DetailsInput = { name: string; phone: string; address: string; notes: string };

export type DetailsErrorKey =
  | "nameRequired"
  | "nameShort"
  | "phoneRequired"
  | "phoneInvalidChars"
  | "phoneInvalidPrefix"
  | "phoneInvalidLength"
  | "addressRequired"
  | "addressShort";

export type DetailsErrors = Partial<Record<"name" | "phone" | "address", DetailsErrorKey>>;

const phoneErrorKey: Record<PhoneError, DetailsErrorKey> = {
  required: "phoneRequired",
  invalidChars: "phoneInvalidChars",
  invalidPrefix: "phoneInvalidPrefix",
  invalidLength: "phoneInvalidLength",
};

export function validateName(name: string): DetailsErrorKey | undefined {
  const v = name.trim().replace(/\s+/g, " ");
  if (!v) return "nameRequired";
  const words = v.split(" ").filter((w) => w.length >= 2);
  if (words.length < 2) return "nameShort";
  return undefined;
}

export function validateAddress(address: string): DetailsErrorKey | undefined {
  const v = address.trim();
  if (!v) return "addressRequired";
  if (v.length < 10) return "addressShort";
  return undefined;
}

export function validatePhone(phone: string): DetailsErrorKey | undefined {
  const r = validateEgyptianMobile(phone);
  return r.valid ? undefined : phoneErrorKey[r.error];
}

export function validateDetails(d: DetailsInput): DetailsErrors {
  const errors: DetailsErrors = {};
  const n = validateName(d.name);
  const p = validatePhone(d.phone);
  const a = validateAddress(d.address);
  if (n) errors.name = n;
  if (p) errors.phone = p;
  if (a) errors.address = a;
  return errors;
}
