import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

const context: TrpcContext = {
  user: null,
  req: { protocol: "https", headers: {} } as TrpcContext["req"],
  res: { clearCookie: () => undefined } as TrpcContext["res"],
};

describe("content.bootstrap", () => {
  it("exposes the operational PIX catalog", async () => {
    const result = await appRouter.createCaller(context).content.bootstrap();
    expect(result.catalogs.banks).toContain("Itaú");
    expect(result.catalogs.providers.length).toBeGreaterThanOrEqual(3);
    expect(result.catalogs.providers[0]).toMatchObject({ id: expect.any(String), name: expect.any(String), transaction: expect.any(String), day: expect.any(String), featured: expect.any(Boolean) });
    for (const bank of result.catalogs.banks) {
      expect(result.pixByBank[bank]).toBeDefined();
      expect(result.pixByBank[bank].providers.length).toBeGreaterThanOrEqual(3);
      const routes = result.pixByBank[bank].providers.map((provider: any) => provider.route);
      expect(new Set(routes).size).toBe(routes.length);
      expect(result.pixByBank[bank].providers[0]).toMatchObject({ route: expect.any(String), pdf: { title: expect.any(String), subtitle: expect.any(String), documentName: expect.any(String) } });
    }
  });
});
