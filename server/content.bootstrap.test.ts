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
    expect(result.catalogs.providers).toHaveLength(3);
    expect(result.catalogs.providers[0]).toMatchObject({ name: "Provedor 01", transaction: "R$ 10.000", day: "Ilimitado", featured: true });
  });
});
