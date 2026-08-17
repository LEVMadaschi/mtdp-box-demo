import { describe, expect, it } from "vitest";
import { normalizePaymentModules } from "./routers";

describe("documento Como Gerar de TED", () => {
  it("preserva o documento de geração da PAYPROS por banco", () => {
    const tedDocument = "/manus-storage/ted-paypros.pdf";
    const result = normalizePaymentModules({
      ted: {
        banks: {
          Santander: {
            providers: [{ id: "ted-01", name: "PAYPROS", pdf: { generateDocumentName: tedDocument } }],
          },
        },
      },
    });

    expect(result.ted.banks.Santander.providers[0].pdf.generateDocumentName).toBe(tedDocument);
  });
});
