/**
 * Egyptian mobile number validation and normalization.
 *
 * Accepts 010, 011, 012 and 015 numbers written as:
 *   01012345678 · 010 1234 5678 · 010-1234-5678
 *   +201012345678 · 00201012345678 · 201012345678 · 1012345678
 * Arabic-Indic digits (٠١٢٣٤٥٦٧٨٩) and Persian digits are converted first.
 */

export type PhoneError = "required" | "invalidChars" | "invalidPrefix" | "invalidLength";

export type PhoneResult =
  | { valid: true; local: string; e164: string }
  | { valid: false; error: PhoneError };

const EASTERN = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN = "۰۱۲۳۴۵۶۷۸۹";

export function toWesternDigits(input: string): string {
  return input.replace(/[٠-٩۰-۹]/g, (d) => {
    const i = EASTERN.indexOf(d);
    return String(i >= 0 ? i : PERSIAN.indexOf(d));
  });
}

export function validateEgyptianMobile(raw: string): PhoneResult {
  const trimmed = toWesternDigits(raw ?? "").trim();
  if (!trimmed) return { valid: false, error: "required" };

  // Allow spaces, dashes, dots and brackets as separators, plus one leading "+"
  const compact = trimmed.replace(/[\s\-.()‎‏]/g, "");
  if (!/^\+?\d+$/.test(compact)) return { valid: false, error: "invalidChars" };

  let national = compact;
  if (national.startsWith("+20")) national = national.slice(3);
  else if (national.startsWith("0020")) national = national.slice(4);
  else if (national.startsWith("20") && national.length === 12) national = national.slice(2);
  else if (national.startsWith("+")) return { valid: false, error: "invalidPrefix" };

  if (!national.startsWith("0")) national = "0" + national;

  if (!/^01/.test(national)) return { valid: false, error: "invalidPrefix" };
  if (national.length >= 3 && !/^01[0125]/.test(national)) return { valid: false, error: "invalidPrefix" };
  if (national.length !== 11) return { valid: false, error: "invalidLength" };

  return { valid: true, local: national, e164: "+20" + national.slice(1) };
}

/** "+201012345678" → "+20 101 234 5678" for display. */
export function formatE164(e164: string): string {
  const m = /^\+20(\d{3})(\d{3})(\d{4})$/.exec(e164);
  return m ? `+20 ${m[1]} ${m[2]} ${m[3]}` : e164;
}

/** "01012345678" → "010 1234 5678" for display. */
export function formatLocal(local: string): string {
  const m = /^(\d{3})(\d{4})(\d{4})$/.exec(local);
  return m ? `${m[1]} ${m[2]} ${m[3]}` : local;
}
