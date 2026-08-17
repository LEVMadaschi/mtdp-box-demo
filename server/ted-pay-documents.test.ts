import { describe, expect, it } from "vitest";
import { normalizePaymentModules } from "./routers";

describe("documento Como Pagar do TED", () => {
  it("preserva um PDF Como Pagar específico para o banco e provedor", () => {
    const payDocument = "/manus-storage/ted-banco-do-brasil.pdf";
    const result = normalizePaymentModules({
      ted: { banks: { "Banco do Brasil": { providers: [{ id: "ted-01", name: "PAYPROS", pdf: { payDocumentName: payDocument } }] } } },
    });
    expect(result.ted.banks["Banco do Brasil"].providers[0].pdf.payDocumentName).toBe(payDocument);
  });
});
