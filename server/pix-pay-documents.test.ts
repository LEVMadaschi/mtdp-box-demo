import { describe, expect, it } from "vitest";
import { assignPixPayDocuments } from "./pix-pay-documents";

const banks = ["Banco do Brasil", "Bradesco", "C6 Bank", "Caixa", "Inter", "Itaú", "Mercado Pago", "Neon", "Nubank", "PagBank", "Sicoob", "XP"];
const providerNames = ["PAYPROS", "LOCAL PAYMENT SOLUTIONS", "LUXTAK", "RAPYD", "SAFETYPAY"];

function buildCatalog() {
  return Object.fromEntries(
    banks.map((bank) => [
      bank,
      {
        providers: providerNames.map((name) => ({
          name,
          pdf: { generateDocumentName: `/manus-storage/gerar-${name}.pdf`, payDocumentName: "" },
        })),
      },
    ])
  );
}

describe("assignPixPayDocuments", () => {
  it("substitui Como Pagar nos 60 provedores e preserva Como Gerar", () => {
    const documents = Object.fromEntries(banks.map((bank) => [bank, `/manus-storage/pagar-${bank}.pdf`]));
    const updated = assignPixPayDocuments(buildCatalog(), documents);

    const providers = Object.entries(updated).flatMap(([bank, config]) =>
      (config.providers ?? []).map((provider) => ({ bank, provider }))
    );

    expect(providers).toHaveLength(60);
    for (const { bank, provider } of providers) {
      expect(provider.pdf?.payDocumentName).toBe(documents[bank]);
      expect(provider.pdf?.generateDocumentName).toBe(`/manus-storage/gerar-${provider.name}.pdf`);
      expect(provider.pdf?.bank).toBe(bank);
      expect(provider.pdf?.provider).toBe(provider.name);
    }
  });

  it("interrompe a atualização se um banco não possuir os cinco provedores esperados", () => {
    const catalog = buildCatalog();
    catalog.Caixa.providers = catalog.Caixa.providers?.slice(0, 4);

    expect(() => assignPixPayDocuments(catalog, { Caixa: "/manus-storage/caixa.pdf" })).toThrow(
      "Quantidade inesperada de provedores"
    );
  });
});
