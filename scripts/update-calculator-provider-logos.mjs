import mysql from "mysql2/promise";

const images = {
  cc: { url: "/manus-storage/CARTAO_AMARELO_4afdd579.png", fileName: "CARTAO_AMARELO.png", assetKey: "calculator-logo-cartao-amarelo-4afdd579" },
  safetypay: { url: "/manus-storage/SAFETYPAY_6f488fe9.png", fileName: "SAFETYPAY.png", assetKey: "calculator-logo-safetypay-6f488fe9" },
  paypros: { url: "/manus-storage/PAYPROS_9b57dee4.png", fileName: "PAYPROS.png", assetKey: "calculator-logo-paypros-9b57dee4" },
  luxtak: { url: "/manus-storage/LUXTAK_20c822aa.png", fileName: "LUXTAK.png", assetKey: "calculator-logo-luxtak-20c822aa" },
};

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;
try {
  await connection.beginTransaction();
  const [rows] = await connection.execute("SELECT settingValue FROM siteSettings WHERE settingKey = 'calculatorConfig' LIMIT 1");
  const config = JSON.parse(rows[0]?.settingValue ?? "{}");
  let updated = 0;
  config.providers = (config.providers ?? []).map((provider) => {
    const image = images[provider.id];
    if (!image) return provider;
    updated += 1;
    return { ...provider, image: image.url };
  });
  if (updated !== 4) throw new Error(`Foram atualizadas ${updated} logos; esperadas 4.`);
  for (const image of Object.values(images)) {
    await connection.execute(
      `INSERT INTO mediaAssets (assetKey, storageKey, url, fileName, mimeType, createdBy)
       VALUES (?, ?, ?, ?, 'image/png', 1)
       ON DUPLICATE KEY UPDATE storageKey=VALUES(storageKey), url=VALUES(url), fileName=VALUES(fileName), mimeType=VALUES(mimeType), createdBy=VALUES(createdBy)`,
      [image.assetKey, `webdev/${image.fileName}`, image.url, image.fileName]
    );
  }
  await connection.execute("UPDATE siteSettings SET settingValue = ?, updatedBy = 1, updatedAt = NOW() WHERE settingKey = 'calculatorConfig'", [JSON.stringify(config)]);
  await connection.commit();
  console.log(JSON.stringify({ updated, images }, null, 2));
} catch (error) {
  await connection.rollback();
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}
process.exit(exitCode);
