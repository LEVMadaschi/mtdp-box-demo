import { describe, expect, it } from "vitest";
import { normalizePaymentModules } from "./routers";

describe("documentos Como Gerar de BOLETO", () => {
  it("preserva os documentos independentes de PAYPROS e SAFETYPAY por banco", () => {
    const payprosDocument = "/manus-storage/paypros-boleto.pdf";
    const safetypayDocument = "/manus-storage/safetypay-boleto.pdf";

    const result = normalizePaymentModules({
      boleto: {
        banks: {
          "Banco Exemplo": {
            providers: [
              { id: "boleto-01", name: "PAYPROS", pdf: { generateDocumentName: payprosDocument } },
              { id: "boleto-02", name: "SAFETYPAY", pdf: { generateDocumentName: safetypayDocument } },
            ],
          },
        },
      },
    });

    const providers = result.boleto.banks["Banco Exemplo"].providers;
    expect(providers[0].pdf.generateDocumentName).toBe(payprosDocument);
    expect(providers[1].pdf.generateDocumentName).toBe(safetypayDocument);
  });
});
