import { describe, expect, it } from "vitest";
import {
  galleryMime,
  galleryMimeTypes,
  galleryPath,
  GALLERY_MAX_BYTES,
  validateGalleryFile,
} from "@/lib/gallery";
describe("Original-quality gallery uploads", () => {
  it("accepts all supported photos and videos regardless of dimensions or resolution", () => {
    for (const type of galleryMimeTypes)
      expect(validateGalleryFile({ name: "original", type, size: 100 })).toBeNull();
  });
  it("accepts originals up to the 2 GB storage limit", () => {
    expect(
      validateGalleryFile({ name: "movie.mov", type: "video/quicktime", size: GALLERY_MAX_BYTES }),
    ).toBeNull();
    expect(
      validateGalleryFile({
        name: "movie.mov",
        type: "video/quicktime",
        size: GALLERY_MAX_BYTES + 1,
      }),
    ).toBe("Please choose a file of 2 GB or smaller.");
  });
  it("identifies phone and camera formats when the device omits the MIME type", () => {
    expect(galleryMime({ name: "Rae.HEIC", type: "" })).toBe("image/heic");
    expect(galleryMime({ name: "Rae.MOV", type: "application/octet-stream" })).toBe(
      "video/quicktime",
    );
  });
  it("rejects empty files and non-media uploads", () => {
    expect(validateGalleryFile({ name: "photo.jpg", type: "image/jpeg", size: 0 })).not.toBeNull();
    expect(validateGalleryFile({ name: "page.html", type: "text/html", size: 100 })).not.toBeNull();
    expect(
      validateGalleryFile({ name: "photo.svg", type: "image/svg+xml", size: 100 }),
    ).not.toBeNull();
  });
  it("places each original in a separate owner-scoped path", () => {
    expect(galleryPath("owner", "item-a")).toBe("owner/item-a/original");
    expect(galleryPath("owner", "item-b")).not.toBe(galleryPath("owner", "item-a"));
  });
});
