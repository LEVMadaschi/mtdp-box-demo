import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function contextFor(role: "admin" | "user"): TrpcContext {
  const now = new Date();
  return {
    user: { id: 7, openId: `test-${role}`, name: role, email: `${role}@example.com`, loginMethod: "test", role, createdAt: now, updatedAt: now, lastSignedIn: now },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => undefined } as TrpcContext["res"],
  };
}

describe("content admin authorization", () => {
  it("rejects authenticated users without admin role", async () => {
    const caller = appRouter.createCaller(contextFor("user"));
    await expect(caller.content.adminData()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.content.updateSetting({ key: "panelTitle", value: "Escolha uma rota." })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.content.uploadAsset({ assetKey: "site-upload", fileName: "x.txt", mimeType: "text/plain", base64: "eA==" })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("allows an administrator to persist the current operational configuration", async () => {
    const caller = appRouter.createCaller(contextFor("admin"));
    const current = await caller.content.adminData();
    const setting = await caller.content.updateSetting({ key: "panelTitle", value: current.settings.panelTitle });
    expect(setting.success).toBe(true);
    const pixSetting = await caller.content.updateSetting({ key: "pixByBank", value: JSON.stringify(current.pixByBank) });
    expect(pixSetting.success).toBe(true);
    const reread = await caller.content.adminData();
    expect(reread.pixByBank["Itaú"]).toBeDefined();
    expect(reread.pixByBank["Itaú"].providers).toHaveLength(3);
    const navigation = await caller.content.updateNavigation({ items: current.navigation.map(({ itemKey, label, icon, route, displayOrder, visible }) => ({ itemKey, label, icon, route, displayOrder, visible })) });
    expect(navigation.success).toBe(true);
  });
});
