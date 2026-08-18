import { describe, expect, it } from "vitest";
import { normalizePaymentModules } from "./routers";

describe("documento Gerar Virtual do Cartão Amarelo", () => {
  it("preserva o PDF de Gerar Virtual por banco sem alterar as demais etapas", () => {
    const virtualDocument = "/manus-storage/cartao-amarelo-virtual.pdf";
    const fillDataDocument = "/manus-storage/cartao-amarelo-preencher.pdf";
    const result = normalizePaymentModules({
      cartao: {
        banks: {
          Nubank: {
            providers: [{
              id: "cartao-01",
              name: "CARTÃO AMARELO",
              pdf: { fillDataDocumentName: fillDataDocument, virtualDocumentName: virtualDocument },
            }],
          },
        },
      },
    });

    const pdf = result.cartao.banks.Nubank.providers[0].pdf;
    expect(pdf.virtualDocumentName).toBe(virtualDocument);
    expect(pdf.virtualDocumentName).not.toMatch(/\s/);
    expect(pdf.fillDataDocumentName).toBe(fillDataDocument);
    expect(pdf.travelNoticeDocumentName).toBe("");
  });
});
