import { describe, expect, it } from "vitest";
import { normalizePaymentModules } from "./routers";

describe("documento Autenticação do Cartão Amarelo", () => {
  it("preserva o PDF de autenticação por banco sem alterar as etapas existentes", () => {
    const authenticationDocument = "/manus-storage/cartao-amarelo-autenticacao.pdf";
    const result = normalizePaymentModules({
      cartao: {
        banks: {
          Itaú: {
            providers: [{
              id: "cartao-01",
              name: "CARTÃO AMARELO",
              pdf: { authenticationDocumentName: authenticationDocument, travelNoticeDocumentName: "/manus-storage/aviso.pdf" },
            }],
          },
        },
      },
    });

    const pdf = result.cartao.banks.Itaú.providers[0].pdf;
    expect(pdf.authenticationDocumentName).toBe(authenticationDocument);
    expect(pdf.travelNoticeDocumentName).toBe("/manus-storage/aviso.pdf");
    expect(pdf.virtualDocumentName).toBe("");
  });
});
