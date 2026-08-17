import { describe, expect, it } from "vitest";
import { normalizePaymentModules } from "./routers";

describe("documento Preencher os Dados do Cartão Amarelo", () => {
  it("preserva o PDF de preenchimento por banco", () => {
    const fillDataDocument = "/manus-storage/cartao-amarelo-preencher.pdf";
    const result = normalizePaymentModules({
      cartao: {
        banks: {
          Santander: {
            providers: [{
              id: "cartao-01",
              name: "CARTÃO AMARELO",
              pdf: { fillDataDocumentName: fillDataDocument },
            }],
          },
        },
      },
    });

    expect(result.cartao.banks.Santander.providers[0].pdf.fillDataDocumentName).toBe(fillDataDocument);
  });
});
