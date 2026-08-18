import mysql from "mysql2/promise";

const looksUnsafe = (value) => typeof value === "string" && (/\s/.test(value) || /%20/i.test(value));
const documentFields = new Set([
  "documentName",
  "generateDocumentName",
  "payDocumentName",
  "fillDataDocumentName",
  "virtualDocumentName",
  "travelNoticeDocumentName",
  "authenticationDocumentName",
]);

const inspectProviders = (source, moduleName, banks) => {
  const findings = [];
  for (const [bankName, bank] of Object.entries(banks ?? {})) {
    for (const provider of bank?.providers ?? []) {
      for (const [field, url] of Object.entries(provider?.pdf ?? {})) {
        if (documentFields.has(field) && looksUnsafe(url)) findings.push({ source, module: moduleName, bank: bankName, provider: provider?.name ?? provider?.id ?? "Sem nome", field, url });
      }
    }
  }
  return findings;
};

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");
const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;
try {
  const [settings] = await connection.execute("SELECT settingKey, settingValue FROM siteSettings WHERE settingKey IN ('pixByBank', 'paymentModules')");
  const values = Object.fromEntries(settings.map((item) => [item.settingKey, JSON.parse(item.settingValue ?? "{}")]));
  const findings = [
    ...inspectProviders("pixByBank", "PIX", values.pixByBank ?? {}),
    ...Object.entries(values.paymentModules ?? {}).flatMap(([moduleName, moduleConfig]) => inspectProviders("paymentModules", moduleName.toUpperCase(), moduleConfig?.banks ?? {})),
  ];
  const [assets] = await connection.execute("SELECT assetKey, url, fileName FROM mediaAssets");
  const unsafeAssets = assets.filter((asset) => looksUnsafe(asset.url));
  console.log(JSON.stringify({ unsafeReferences: findings, unsafeAssets, unsafeReferenceCount: findings.length, unsafeAssetCount: unsafeAssets.length }, null, 2));
  if (findings.length || unsafeAssets.length) exitCode = 2;
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}
process.exit(exitCode);
