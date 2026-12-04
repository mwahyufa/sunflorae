import { describe, expect, it } from "vitest";
import { validatePhoto } from "@/lib/scrapbook";
describe("Scrapbook photo rules", () => {
  it("accepts the requested photograph formats", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"])
      expect(validatePhoto({ type, size: 100 })).toBeNull();
  });
  it("rejects files other than photographs", () => {
    expect(validatePhoto({ type: "image/svg+xml", size: 100 })).not.toBeNull();
    expect(validatePhoto({ type: "application/pdf", size: 100 })).not.toBeNull();
  });
  it("limits photographs to 5 MB", () => {
    expect(validatePhoto({ type: "image/jpeg", size: 5 * 1024 * 1024 })).toBeNull();
    expect(validatePhoto({ type: "image/jpeg", size: 5 * 1024 * 1024 + 1 })).not.toBeNull();
  });
});
