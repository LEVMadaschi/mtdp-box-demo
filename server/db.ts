import { asc, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { createPool, type Pool } from "mysql2/promise";
import { InsertUser, NavigationItem, mediaAssets, navigationItems, siteSettings, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;
let _pool: Pool | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _pool = createPool({
        uri: process.env.DATABASE_URL,
        waitForConnections: true,
        connectionLimit: 5,
        enableKeepAlive: true,
        keepAliveInitialDelay: 0,
      });
      _db = drizzle(_pool as any) as ReturnType<typeof drizzle>;
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _pool = null;
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;
  for (const field of textFields) { if (user[field] !== undefined) { values[field] = user[field] ?? null; updateSet[field] = user[field] ?? null; } }
  if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
  if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
  else if (user.openId === ENV.ownerOpenId || user.email?.toLowerCase() === "yesseniaalejandraayalacoronel@gmail.com") { values.role = "admin"; updateSet.role = "admin"; }
  values.lastSignedIn ??= new Date();
  updateSet.lastSignedIn ??= new Date();
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb(); if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function listSettings() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(siteSettings);
}

export async function saveSetting(settingKey: string, settingValue: string, updatedBy: number) {
  const db = await getDb(); if (!db) throw new Error("Database unavailable");
  await db.insert(siteSettings).values({ settingKey, settingValue, updatedBy }).onDuplicateKeyUpdate({ set: { settingValue, updatedBy, updatedAt: new Date() } });
}

export async function listNavigation() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(navigationItems).orderBy(asc(navigationItems.displayOrder));
}

export async function saveNavigation(items: Array<Pick<NavigationItem, "itemKey" | "label" | "icon" | "route" | "displayOrder" | "visible">>, updatedBy: number) {
  const db = await getDb(); if (!db) throw new Error("Database unavailable");
  for (const item of items) {
    await db.insert(navigationItems).values({ ...item, updatedBy }).onDuplicateKeyUpdate({ set: { ...item, updatedBy, updatedAt: new Date() } });
  }
}

export async function saveMediaAsset(asset: { assetKey: string; storageKey: string; url: string; fileName: string; mimeType: string; createdBy: number }) {
  const db = await getDb(); if (!db) throw new Error("Database unavailable");
  await db.insert(mediaAssets).values(asset).onDuplicateKeyUpdate({ set: { ...asset } });
  return asset;
}

export async function listMediaAssets() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt));
}

export async function getMediaAssetById(id: number) {
  const db = await getDb(); if (!db) return undefined;
  const result = await db.select().from(mediaAssets).where(eq(mediaAssets.id, id)).limit(1);
  return result[0];
}

export async function deleteMediaAssetById(id: number) {
  const db = await getDb(); if (!db) throw new Error("Database unavailable");
  await db.delete(mediaAssets).where(eq(mediaAssets.id, id));
}
