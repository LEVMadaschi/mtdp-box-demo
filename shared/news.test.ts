import { describe, expect, it } from "vitest";
import { normalizeNewsItems } from "./news";

describe("news helpers", () => {
  it("normalizes, filters invalid items and sorts newest first", () => {
    const items = normalizeNewsItems([
      { id: "old", title: "Antiga", body: "Mensagem antiga", createdAt: "2026-01-01T10:00:00.000Z" },
      { id: "new", title: "Nova", body: "Mensagem nova", kind: "provider-offline", provider: "PAYPROS", module: "pix", createdAt: "2026-08-15T10:00:00.000Z" },
      { id: "invalid", title: "", body: "sem título" },
    ]);
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({ id: "new", kind: "provider-offline", provider: "PAYPROS", module: "pix" });
    expect(items[1].id).toBe("old");
  });

  it("uses announcement as the safe default kind", () => {
    const [item] = normalizeNewsItems([{ id: "notice", title: "Aviso", body: "Conteúdo", kind: "unknown" }]);
    expect(item.kind).toBe("announcement");
  });
});
