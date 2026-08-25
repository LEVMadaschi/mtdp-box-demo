import { describe, expect, it } from "vitest";
import { isRecentlyAddedBank, resolvePixDocumentName, resolvePixProvider } from "@shared/pix-routing";

describe("PIX provider routing", () => {
  const pixByBank = {
    Itaú: {
      providers: [
        { id: "01", route: "provedor-01", pdf: { documentName: "/manus-storage/updated.pdf" } },
        { id: "02", route: "provedor-02", pdf: { documentName: "/manus-storage/other.pdf" } },
        { id: "06", name: "PAGTREE", route: "pagtree", pdf: { documentName: "/manus-storage/PAGTREE_Como_Gerar_PIX_da160386.pdf", generateDocumentName: "/manus-storage/PAGTREE_Como_Gerar_PIX_da160386.pdf", payDocumentName: "/manus-storage/itau-como-pagar.pdf" } },
      ],
    },
  };

  it("resolves the provider selected by the public route", () => {
    expect(resolvePixProvider(pixByBank, "Itaú", "provedor-01")).toMatchObject({ id: "01", route: "provedor-01" });
  });

  it("returns the updated document associated with that provider", () => {
    expect(resolvePixDocumentName(pixByBank, "Itaú", "provedor-01")).toBe("/manus-storage/updated.pdf");
  });

  it("resolves the PAGTREE route and its generate document", () => {
    expect(resolvePixProvider(pixByBank, "Itaú", "pagtree")).toMatchObject({ id: "06", name: "PAGTREE", route: "pagtree" });
    expect(resolvePixDocumentName(pixByBank, "Itaú", "pagtree")).toBe("/manus-storage/PAGTREE_Como_Gerar_PIX_da160386.pdf");
  });

  it("marks only recent persisted bank timestamps as new", () => {
    const now = Date.parse("2026-08-14T12:00:00.000Z");
    expect(isRecentlyAddedBank("2026-08-10T12:00:00.000Z", now)).toBe(true);
    expect(isRecentlyAddedBank("2026-07-01T12:00:00.000Z", now)).toBe(false);
    expect(isRecentlyAddedBank("2026-08-15T12:00:00.000Z", now)).toBe(false);
    expect(isRecentlyAddedBank(undefined, now)).toBe(false);
    const persisted = JSON.parse(JSON.stringify({ createdAt: "2026-08-14T11:00:00.000Z" }));
    expect(isRecentlyAddedBank(persisted.createdAt, now)).toBe(true);
  });
});
