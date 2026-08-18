import mysql from "mysql2/promise";

const documentFields = new Set(["documentName", "generateDocumentName", "payDocumentName", "fillDataDocumentName", "virtualDocumentName", "travelNoticeDocumentName", "authenticationDocumentName"]);
const collectUrls = (value, urls = new Set()) => {
  if (Array.isArray(value)) { value.forEach((item) => collectUrls(item, urls)); return urls; }
  if (!value || typeof value !== "object") return urls;
  for (const [key, item] of Object.entries(value)) {
    if (documentFields.has(key) && typeof item === "string" && item) urls.add(item);
    else collectUrls(item, urls);
  }
  return urls;
};

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;
try {
  await connection.beginTransaction();
  const [settings] = await connection.execute("SELECT settingKey, settingValue FROM siteSettings WHERE settingKey IN ('pixByBank', 'paymentModules')");
  const referencedUrls = new Set();
  for (const setting of settings) collectUrls(JSON.parse(setting.settingValue ?? "{}"), referencedUrls);
  const [assets] = await connection.execute("SELECT assetKey, url FROM mediaAssets WHERE url REGEXP '[[:space:]]|%20'");
  const removable = assets.filter((asset) => !referencedUrls.has(asset.url));
  const blocked = assets.filter((asset) => referencedUrls.has(asset.url));
  if (blocked.length) throw new Error(`Foram encontradas URLs inseguras ainda vinculadas: ${blocked.map((asset) => asset.assetKey).join(', ')}`);
  for (const asset of removable) await connection.execute("DELETE FROM mediaAssets WHERE assetKey = ?", [asset.assetKey]);
  await connection.commit();
  console.log(JSON.stringify({ removed: removable, blocked }, null, 2));
} catch (error) {
  await connection.rollback();
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}
process.exit(exitCode);
