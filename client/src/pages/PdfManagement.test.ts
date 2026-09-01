import { describe, expect, it } from "vitest";
import { countPdfAssociations } from "./Home";

describe("Gerenciamento PDF", () => {
  it("conta cada rota vinculada ao PDF apenas uma vez", () => {
    const url = "/manus-storage/tutorial.pdf";
    const pixConfigs = {
      Itaú: { providers: [{ pdf: { documentName: url, generateDocumentName: url } }] },
      Nubank: { providers: [{ pdf: { payDocumentName: url } }, { pdf: { payDocumentName: "" } }] },
    };
    const paymentModules = {
      boleto: { banks: { Itaú: { providers: [{ pdf: { payDocumentName: url } }] } } },
      ted: { banks: {} },
    };

    expect(countPdfAssociations(url, pixConfigs, paymentModules)).toBe(3);
  });
});
