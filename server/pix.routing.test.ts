import { describe, expect, it } from "vitest";
import { resolvePixDocumentName, resolvePixProvider } from "@shared/pix-routing";

describe("PIX provider routing", () => {
  const pixByBank = {
    Itaú: {
      providers: [
        { id: "01", route: "provedor-01", pdf: { documentName: "/manus-storage/updated.pdf" } },
        { id: "02", route: "provedor-02", pdf: { documentName: "/manus-storage/other.pdf" } },
      ],
    },
  };

  it("resolves the provider selected by the public route", () => {
    expect(resolvePixProvider(pixByBank, "Itaú", "provedor-01")).toMatchObject({ id: "01", route: "provedor-01" });
  });

  it("returns the updated document associated with that provider", () => {
    expect(resolvePixDocumentName(pixByBank, "Itaú", "provedor-01")).toBe("/manus-storage/updated.pdf");
  });
});
