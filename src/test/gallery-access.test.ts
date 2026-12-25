import { describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  query: { select: vi.fn(), order: vi.fn(), limit: vi.fn(), or: vi.fn() },
}));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({ inputValidator: () => ({ handler: (handler: unknown) => handler }) }),
}));
vi.mock("@tanstack/react-start/server", () => ({ setResponseHeader: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.createClient }));
import { getGallery } from "@/lib/gallery.functions";
describe("Public gallery viewing", () => {
  it("opens the gallery without any signed-in context and omits owner identity", async () => {
    const result = { data: [], error: null, count: 0 };
    mocks.query.select.mockReturnValue(mocks.query);
    mocks.query.order.mockReturnValue(mocks.query);
    mocks.query.limit.mockResolvedValue(result);
    const from = vi.fn().mockReturnValue(mocks.query);
    mocks.createClient.mockReturnValue({ from });
    const handler = getGallery as unknown as (input: {
      data: { cursor: null };
    }) => Promise<{ items: unknown[]; next: unknown }>;
    expect(await handler({ data: { cursor: null } })).toEqual({ items: [], next: null });
    expect(from).toHaveBeenCalledWith("gallery_items");
    expect(mocks.query.select).toHaveBeenCalledWith(
      "id,storage_path,filename,caption,mime_type,byte_size,created_at",
      { count: "exact" },
    );
  });
});
