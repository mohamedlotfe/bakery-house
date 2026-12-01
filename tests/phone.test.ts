import { describe, expect, it } from "vitest";
import { formatE164, validateEgyptianMobile } from "@/lib/phone";

describe("validateEgyptianMobile", () => {
  it.each([
    ["01012345678", "+201012345678"],
    ["01112345678", "+201112345678"],
    ["01212345678", "+201212345678"],
    ["01512345678", "+201512345678"],
    ["010 1234 5678", "+201012345678"],
    ["010-1234-5678", "+201012345678"],
    ["+201012345678", "+201012345678"],
    ["+20 101 234 5678", "+201012345678"],
    ["00201012345678", "+201012345678"],
    ["201012345678", "+201012345678"],
    ["1012345678", "+201012345678"],
    ["٠١٠١٢٣٤٥٦٧٨", "+201012345678"],
    ["۰۱۵۱۲۳۴۵۶۷۸", "+201512345678"],
  ])("accepts %s", (input, e164) => {
    const r = validateEgyptianMobile(input);
    expect(r.valid).toBe(true);
    if (r.valid) expect(r.e164).toBe(e164);
  });

  it.each([
    ["", "required"],
    ["   ", "required"],
    ["01312345678", "invalidPrefix"],
    ["01412345678", "invalidPrefix"],
    ["0221234567", "invalidPrefix"],
    ["+9661012345678", "invalidPrefix"],
    ["0101234567", "invalidLength"],
    ["010123456789", "invalidLength"],
    ["0101234abcd", "invalidChars"],
  ])("rejects %s with %s", (input, error) => {
    const r = validateEgyptianMobile(input);
    expect(r.valid).toBe(false);
    if (!r.valid) expect(r.error).toBe(error);
  });

  it("formats for display", () => {
    expect(formatE164("+201012345678")).toBe("+20 101 234 5678");
  });
});
