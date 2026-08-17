import mysql from "mysql2/promise";

const documents = {
  "Banco do Brasil": "/manus-storage/TED_COMO_PAGAR_BANCO_DO_BRASIL_7d60b2d2.pdf",
  Bradesco: "/manus-storage/TED_COMO_PAGAR_BRADESCO_1393a93e.pdf",
  Santander: "/manus-storage/TED_COMO_PAGAR_SANTANDER_7ffa60e2.pdf",
};

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;

try {
  await connection.beginTransaction();
  const [rows] = await connection.execute(
    "SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1"
  );
  const paymentModules = JSON.parse(rows[0]?.settingValue ?? "{}");
  const banks = paymentModules?.ted?.banks ?? {};

  for (const [bankName, documentUrl] of Object.entries(documents)) {
    const provider = (banks[bankName]?.providers ?? []).find(
      (item) => String(item?.name ?? "").trim().toUpperCase() === "PAYPROS"
    );
    if (!provider) throw new Error(`PAYPROS não encontrado em ${bankName}.`);
    provider.pdf = { ...(provider.pdf ?? {}), bank: bankName, provider: "PAYPROS", payDocumentName: documentUrl };
  }

  const assets = [
    ["ted-como-pagar-banco-do-brasil-7d60b2d2", "TED_COMO_PAGAR_BANCO_DO_BRASIL_7d60b2d2.pdf", documents["Banco do Brasil"]],
    ["ted-como-pagar-bradesco-1393a93e", "TED_COMO_PAGAR_BRADESCO_1393a93e.pdf", documents.Bradesco],
    ["ted-como-pagar-santander-7ffa60e2", "TED_COMO_PAGAR_SANTANDER_7ffa60e2.pdf", documents.Santander],
  ];
  for (const [assetKey, fileName, url] of assets) {
    await connection.execute(
      `INSERT INTO mediaAssets (assetKey, storageKey, url, fileName, mimeType, createdBy)
       VALUES (?, ?, ?, ?, 'application/pdf', 1)
       ON DUPLICATE KEY UPDATE storageKey=VALUES(storageKey), url=VALUES(url), fileName=VALUES(fileName), mimeType=VALUES(mimeType), createdBy=VALUES(createdBy)`,
      [assetKey, `webdev/${fileName}`, url, fileName]
    );
  }
  await connection.execute(
    "UPDATE siteSettings SET settingValue = ?, updatedBy = 1, updatedAt = NOW() WHERE settingKey = 'paymentModules'",
    [JSON.stringify(paymentModules)]
  );
  await connection.commit();
  console.log(JSON.stringify({ updatedBanks: Object.keys(documents), documents }));
} catch (error) {
  await connection.rollback();
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}

process.exit(exitCode);
