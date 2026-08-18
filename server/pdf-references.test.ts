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
    const reread = JSON.parse(JSON.stringify(result.pixByBank));
    expect(reread.Itaú.providers[0].pdf.documentName).toBe("");
  });

  it("clears the catalog reference when it points to the deleted asset", () => {
    const cleared = clearCatalogPdfReference({ title: "PDF", documentName: "/pdf/old.pdf" }, "/pdf/old.pdf");
    const rereadCatalog = JSON.parse(JSON.stringify(cleared));
    expect(rereadCatalog.documentName).toBe("");
  });

  it("clears the Authentication document without changing the other Card steps", () => {
    const result = clearPdfReferences({
      Nubank: {
        providers: [{
          id: "cartao-01",
          pdf: {
            fillDataDocumentName: "/pdf/preencher.pdf",
            virtualDocumentName: "/pdf/virtual.pdf",
            travelNoticeDocumentName: "/pdf/aviso.pdf",
            authenticationDocumentName: "/pdf/autenticacao.pdf",
          },
        }],
      },
    }, "/pdf/autenticacao.pdf");

    const pdf = result.pixByBank.Nubank.providers[0].pdf;
    expect(result.clearedCount).toBe(1);
    expect(pdf.authenticationDocumentName).toBe("");
    expect(pdf.fillDataDocumentName).toBe("/pdf/preencher.pdf");
    expect(pdf.virtualDocumentName).toBe("/pdf/virtual.pdf");
    expect(pdf.travelNoticeDocumentName).toBe("/pdf/aviso.pdf");
  });
});
