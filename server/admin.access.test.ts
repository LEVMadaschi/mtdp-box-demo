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

describe("content.adminData", () => {
  it("rejects authenticated users without admin role", async () => {
    const caller = appRouter.createCaller(contextFor("user"));
    await expect(caller.content.adminData()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});
