import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { buildPixCatalog } from "@shared/pix-routing";
import type { TrpcContext } from "./_core/context";

const context: TrpcContext = {
  user: null,
  req: { protocol: "https", headers: {} } as TrpcContext["req"],
  res: { clearCookie: () => undefined } as TrpcContext["res"],
};


describe("content.bootstrap", () => {
  it("exposes the operational PIX catalog", async () => {
    const result = await appRouter.createCaller(context).content.bootstrap();
    expect(result.settings).toMatchObject({ brandName: expect.any(String) });
    expect(result.catalogs.banks).toContain("Itaú");
    expect(result.navigation.slice(0, 2).map((item: any) => item.route)).toEqual(["painel", "pix"]);
    expect(result.catalogs.providers.length).toBeGreaterThanOrEqual(3);
    expect(result.catalogs.providers.some((provider: any) => provider.name === "SAFETYPAY")).toBe(false);
    expect(result.calculatorConfig.baseUsd).toBe(10000);
    expect(result.calculatorConfig.baseBrl).toBe(9000);
    expect(result.calculatorConfig.amounts).toEqual([100, 200, 500, 1000]);
    expect(result.calculatorConfig.providers.length).toBeGreaterThanOrEqual(1);
    expect(result.catalogs.providers[0]).toMatchObject({ id: expect.any(String), name: expect.any(String), transaction: expect.any(String), day: expect.any(String), featured: expect.any(Boolean) });
    for (const bank of result.catalogs.banks) {
      expect(result.pixByBank[bank]).toBeDefined();
      expect(result.pixByBank[bank].providers.length).toBeGreaterThanOrEqual(1);
      expect(result.pixByBank[bank].providers.some((provider: any) => provider.name === "SAFETYPAY")).toBe(false);
      const routes = result.pixByBank[bank].providers.map((provider: any) => provider.route);
      expect(new Set(routes).size).toBe(routes.length);
      expect(result.pixByBank[bank].providers[0]).toMatchObject({ route: expect.any(String), pdf: { title: expect.any(String), subtitle: expect.any(String), documentName: expect.any(String) } });
    }
    for (const bank of Object.values((result.paymentModules as any).boleto?.banks ?? {})) {
      expect((bank as any).providers?.some((provider: any) => provider.name === "SAFETYPAY")).toBe(false);
    }
  });

  it("builds the synchronized public catalog after adding and removing a bank", async () => {
    const before = await appRouter.createCaller(context).content.bootstrap();
    const bankName = "Banco QA Sync";
    const added = buildPixCatalog({ ...before.pixByBank, [bankName]: before.pixByBank["Itaú"] });
    expect(added.banks).toContain(bankName);
    expect(added.banks).toEqual([...added.banks].sort((a, b) => a.localeCompare(b, "pt-BR", { numeric: true, sensitivity: "base" })));
    const removed = buildPixCatalog(Object.fromEntries(Object.entries(added.pixByBank).filter(([name]) => name !== bankName)));
    expect(removed.banks).not.toContain(bankName);
    expect(removed.pixByBank[bankName]).toBeUndefined();
  });
});
