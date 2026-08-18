import { describe, expect, it } from "vitest";
import { normalizePaymentModules } from "./routers";

describe("documento Aviso Viagem ou de Compra do Cartão Amarelo", () => {
  it("preserva o PDF de aviso por banco sem alterar as outras etapas", () => {
    const travelNoticeDocument = "/manus-storage/cartao-amarelo-aviso.pdf";
    const virtualDocument = "/manus-storage/cartao-amarelo-virtual.pdf";
    const result = normalizePaymentModules({
      cartao: {
        banks: {
          Bradesco: {
            providers: [{
              id: "cartao-01",
              name: "CARTÃO AMARELO",
              pdf: { virtualDocumentName: virtualDocument, travelNoticeDocumentName: travelNoticeDocument },
            }],
          },
        },
      },
    });

    const pdf = result.cartao.banks.Bradesco.providers[0].pdf;
    expect(pdf.travelNoticeDocumentName).toBe(travelNoticeDocument);
    expect(pdf.virtualDocumentName).toBe(virtualDocument);
    expect(pdf.fillDataDocumentName).toBe("");
  });
});
