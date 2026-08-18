import mysql from "mysql2/promise";

const documents = {
  "Banco do Brasil": { url: "/manus-storage/AVISO_VIAGEM_BANCO_DO_BRASIL_995b5bf6.pdf", fileName: "AVISO_VIAGEM_BANCO_DO_BRASIL.pdf", assetKey: "cartao-amarelo-aviso-banco-do-brasil-995b5bf6" },
  Bradesco: { url: "/manus-storage/AVISO_VIAGEM_BRADESCO_10e0ddc5.pdf", fileName: "AVISO_VIAGEM_BRADESCO.pdf", assetKey: "cartao-amarelo-aviso-bradesco-10e0ddc5" },
  Caixa: { url: "/manus-storage/AVISO_VIAGEM_CAIXA_e7295e77.pdf", fileName: "AVISO_VIAGEM_CAIXA.pdf", assetKey: "cartao-amarelo-aviso-caixa-e7295e77" },
  Nubank: { url: "/manus-storage/AVISO_VIAGEM_NUBANK_e46a1573.pdf", fileName: "AVISO_VIAGEM_NUBANK.pdf", assetKey: "cartao-amarelo-aviso-nubank-e46a1573" },
};

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;
try {
  await connection.beginTransaction();
  const [rows] = await connection.execute("SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1");
  const paymentModules = JSON.parse(rows[0]?.settingValue ?? "{}");
  const banks = paymentModules?.cartao?.banks ?? {};
  let associations = 0;

  for (const [bankName, document] of Object.entries(documents)) {
    const bank = banks[bankName];
    if (!bank) throw new Error(`Banco Cartão não encontrado: ${bankName}.`);
    const provider = (bank.providers ?? []).find((item) => String(item?.name ?? "").trim().toUpperCase() === "CARTÃO AMARELO");
    if (!provider) throw new Error(`CARTÃO AMARELO não encontrado em ${bankName}.`);

    provider.pdf = {
      ...(provider.pdf ?? {}),
      bank: bankName,
      provider: "CARTÃO AMARELO",
      travelNoticeDocumentName: document.url,
    };
    associations += 1;

    await connection.execute(
      `INSERT INTO mediaAssets (assetKey, storageKey, url, fileName, mimeType, createdBy)
       VALUES (?, ?, ?, ?, 'application/pdf', 1)
       ON DUPLICATE KEY UPDATE storageKey=VALUES(storageKey), url=VALUES(url), fileName=VALUES(fileName), mimeType=VALUES(mimeType), createdBy=VALUES(createdBy)`,
      [document.assetKey, `webdev/${document.fileName}`, document.url, document.fileName]
    );
  }

  await connection.execute(
    "UPDATE siteSettings SET settingValue = ?, updatedBy = 1, updatedAt = NOW() WHERE settingKey = 'paymentModules'",
    [JSON.stringify(paymentModules)]
  );
  await connection.commit();
  console.log(JSON.stringify({ updatedBanks: Object.keys(documents), associations, documents }, null, 2));
} catch (error) {
  await connection.rollback();
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}
process.exit(exitCode);
