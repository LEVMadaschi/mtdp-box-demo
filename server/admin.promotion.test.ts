import { describe, it, expect } from "vitest";
import { upsertUser, getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Admin access rules", () => {
  it("does not automatically promote the revoked email to admin", async () => {
    const email = "Yesseniaalejandraayalacoronel@gmail.com";
    const openId = `test-openid-yessenia-revoked-${Date.now()}`;
    
    await upsertUser({
      openId,
      email,
      name: "Yessenia Ayala",
      loginMethod: "google"
    });
    
    const db = await getDb();
    if (!db) throw new Error("DB not available");
    
    const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
    expect(result[0]).toBeDefined();
    expect(result[0]?.role).toBe("user");
    expect(result[0]?.email).toBe(email);
  });
});
