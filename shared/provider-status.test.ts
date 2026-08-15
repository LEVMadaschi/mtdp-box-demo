import { describe, expect, it } from "vitest";
import { updateModuleProviderStatusAcrossBanks, updateProviderStatusAcrossBanks } from "./provider-status";

describe("provider status helpers", () => {
  it("updates the selected provider across every PIX bank", () => {
    const catalog = {
      Itaú: { providers: [{ id: "01", status: "active" }, { id: "02", status: "active" }] },
      Bradesco: { providers: [{ id: "01", status: "active" }, { id: "02", status: "active" }] },
    };
    const updated = updateProviderStatusAcrossBanks(catalog, "01", "offline");
    expect(updated.Itaú.providers?.[0].status).toBe("offline");
    expect(updated.Bradesco.providers?.[0].status).toBe("offline");
    expect(updated.Itaú.providers?.[1].status).toBe("active");
  });

  it("updates a module provider across all module banks", () => {
    const module = {
      title: "Boleto",
      banks: {
        Itaú: { providers: [{ id: "boleto-01", status: "active" }] },
        Santander: { providers: [{ id: "boleto-01", status: "active" }] },
      },
    };
    const updated = updateModuleProviderStatusAcrossBanks(module, "boleto-01", "offline");
    expect(updated.banks?.Itaú.providers?.[0].status).toBe("offline");
    expect(updated.banks?.Santander.providers?.[0].status).toBe("offline");
  });
});
