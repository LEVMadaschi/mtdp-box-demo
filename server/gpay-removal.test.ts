import { describe, expect, it } from "vitest";
import { normalizePaymentModules } from "./routers";

describe("catálogo de cartões sem GPAY / APPLE PAY", () => {
  it("mantém os provedores não relacionados ao GPAY após normalização", () => {
    const result = normalizePaymentModules({
      cartao: { banks: { Santander: { providers: [{ id: "cartao-01", name: "CARTÃO AMARELO" }] } } },
    });

    expect(result.cartao.banks.Santander.providers.map((provider) => provider.name)).toEqual(["CARTÃO AMARELO"]);
  });
});
