import { describe, expect, it } from "vitest";
import { validateDetails } from "@/lib/validation";
import { validateScreenshot, resolveImageType } from "@/lib/upload";

describe("details validation", () => {
  it("passes complete details", () => {
    expect(validateDetails({ name: "سارة محمود", phone: "01012345678", address: "مدينة نصر، شارع مكرم عبيد", notes: "" })).toEqual({});
  });
  it("flags missing and invalid fields", () => {
    expect(validateDetails({ name: "", phone: "", address: "", notes: "" })).toEqual({
      name: "nameRequired", phone: "phoneRequired", address: "addressRequired",
    });
    expect(validateDetails({ name: "سارة", phone: "01312345678", address: "مصر", notes: "" })).toEqual({
      name: "nameShort", phone: "phoneInvalidPrefix", address: "addressShort",
    });
  });
});

describe("screenshot validation", () => {
  const MB = 1024 * 1024;
  it("accepts common screenshot formats", () => {
    for (const [name, type] of [["a.jpg", "image/jpeg"], ["a.png", "image/png"], ["a.webp", "image/webp"], ["a.HEIC", ""]]) {
      expect(validateScreenshot({ name, type, size: 2 * MB })).toBeUndefined();
    }
  });
  it("rejects other files and large or empty files", () => {
    expect(validateScreenshot({ name: "a.pdf", type: "application/pdf", size: MB })).toBe("type");
    expect(validateScreenshot({ name: "a.gif", type: "image/gif", size: MB })).toBe("type");
    expect(validateScreenshot({ name: "a.png", type: "image/png", size: 11 * MB })).toBe("size");
    expect(validateScreenshot({ name: "a.png", type: "image/png", size: 0 })).toBe("size");
  });
  it("infers HEIC type from the extension", () => {
    expect(resolveImageType({ name: "IMG_0001.heic", type: "" })).toBe("image/heic");
  });
});
