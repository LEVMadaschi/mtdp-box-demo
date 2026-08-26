import { describe, expect, it } from "vitest";
import { parseRoute } from "./App";

const data = {
  pixByBank: {
    Itaú: { providers: [{ id: "01", route: "provedor-01" }] },
  },
  paymentModules: {
    boleto: { banks: { Itaú: { providers: [{ id: "boleto-01", route: "boleto-padrao" }] } } },
    ted: { banks: { Itaú: { providers: [{ id: "ted-01", route: "ted-principal" }] } } },
    cartao: { banks: { Itaú: { providers: [{ id: "cartao-01", route: "cartao-principal" }] } } },
  },
};

describe("parseRoute", () => {
  it.each([
    ["/", "painel"],
    ["/painel", "painel"],
    ["/admin", "admin"],
    ["/calculadora", "calculadora"],
    ["/bin", "bin"],
    ["/noticias", "noticias"],
    ["/pix", "pix"],
  ])("restaura %s como %s", (path, view) => {
    expect(parseRoute(path, data).view).toBe(view);
  });

  it("restaura uma rota PIX profunda", () => {
    expect(parseRoute("/pix/Ita%C3%BA/provedor-01", data)).toMatchObject({
      view: "pix-pdf",
      selectedBank: "Itaú",
      selectedProviderId: "01",
      selectedProviderRoute: "provedor-01",
    });
  });

  it("restaura banco, provedor e PDF dos módulos", () => {
    expect(parseRoute("/boleto/Ita%C3%BA", data)).toMatchObject({ view: "boleto-providers", selectedModuleKey: "boleto", selectedBank: "Itaú" });
    expect(parseRoute("/ted/Ita%C3%BA/ted-principal", data)).toMatchObject({ view: "module-pdf", selectedModuleKey: "ted", selectedBank: "Itaú", selectedModuleOptionId: "ted-01", selectedModuleRoute: "ted-principal" });
    expect(parseRoute("/cartao", data)).toMatchObject({ view: "cartao-banks", selectedModuleKey: "cartao" });
  });
});
