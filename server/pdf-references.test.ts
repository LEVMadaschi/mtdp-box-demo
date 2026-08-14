import { describe, expect, it } from "vitest";
import { clearCatalogPdfReference, clearPdfReferences } from "./pdf-references";

describe("PDF reference cleanup", () => {
  it("clears provider associations while preserving unrelated providers", () => {
    const result = clearPdfReferences({
      Itaú: { providers: [{ id: "01", pdf: { documentName: "/pdf/old.pdf" } }, { id: "02", pdf: { documentName: "/pdf/keep.pdf" } }] },
    }, "/pdf/old.pdf");
    expect(result.clearedCount).toBe(1);
    expect(result.pixByBank.Itaú.providers[0].pdf.documentName).toBe("");
    expect(result.pixByBank.Itaú.providers[1].pdf.documentName).toBe("/pdf/keep.pdf");
  });

  it("clears the catalog reference when it points to the deleted asset", () => {
    expect(clearCatalogPdfReference({ title: "PDF", documentName: "/pdf/old.pdf" }, "/pdf/old.pdf").documentName).toBe("");
  });
});
