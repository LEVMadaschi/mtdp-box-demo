import { describe, expect, it } from "vitest";
import { normalizePaymentModules } from "./routers";

describe("normalização dos documentos de pagamento", () => {
  it("preserva documentos existentes e completa os campos duplos em BOLETO e TED", () => {
    const normalized = normalizePaymentModules({
      boleto: {
        banks: {
          Itaú: { providers: [{ id: "boleto-1", name: "PAYPROS", pdf: { documentName: "/docs/gerar.pdf", payDocumentName: "/docs/pagar.pdf" } }] },
        },
      },
      ted: {
        banks: {
          Santander: { providers: [{ id: "ted-1", name: "PAYPROS", pdf: { documentName: "/docs/ted-gerar.pdf" } }] },
        },
      },
    });

    const boletoPdf = (normalized.boleto as any).banks.Itaú.providers[0].pdf;
    const tedPdf = (normalized.ted as any).banks.Santander.providers[0].pdf;

    expect(boletoPdf.generateDocumentName).toBe("/docs/gerar.pdf");
    expect(boletoPdf.payDocumentName).toBe("/docs/pagar.pdf");
    expect(tedPdf.generateDocumentName).toBe("/docs/ted-gerar.pdf");
    expect(tedPdf.payDocumentName).toBe("");
  });

  it("mantém as quatro etapas especiais do Cartão Amarelo", () => {
    const normalized = normalizePaymentModules({
      cartao: {
        banks: {
          "Banco do Brasil": {
            providers: [{
              id: "cartao-1",
              name: "CARTÃO AMARELO",
              pdf: {
                fillDataDocumentName: "/docs/preencher.pdf",
                virtualDocumentName: "/docs/virtual.pdf",
                travelNoticeDocumentName: "/docs/aviso.pdf",
                authenticationDocumentName: "/docs/autenticacao.pdf",
              },
            }],
          },
        },
      },
    });

    const pdf = (normalized.cartao as any).banks["Banco do Brasil"].providers[0].pdf;
    expect(pdf.fillDataDocumentName).toBe("/docs/preencher.pdf");
    expect(pdf.virtualDocumentName).toBe("/docs/virtual.pdf");
    expect(pdf.travelNoticeDocumentName).toBe("/docs/aviso.pdf");
    expect(pdf.authenticationDocumentName).toBe("/docs/autenticacao.pdf");
  });
});
