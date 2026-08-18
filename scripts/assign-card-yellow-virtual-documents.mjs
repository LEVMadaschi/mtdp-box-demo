import mysql from "mysql2/promise";

const documents = {
  "Banco do Brasil": { url: "/manus-storage/CARTAO_VIRTUAL_BANCO_DO_BRASIL_04ff2aa3.pdf", fileName: "CARTAO_VIRTUAL_BANCO_DO_BRASIL.pdf", assetKey: "cartao-amarelo-virtual-banco-do-brasil-04ff2aa3" },
  Bradesco: { url: "/manus-storage/CARTAO_VIRTUAL_BRADESCO_9045262a.pdf", fileName: "CARTAO_VIRTUAL_BRADESCO.pdf", assetKey: "cartao-amarelo-virtual-bradesco-9045262a" },
  Caixa: { url: "/manus-storage/CARTAO_VIRTUAL_CAIXA_b14799a8.pdf", fileName: "CARTAO_VIRTUAL_CAIXA.pdf", assetKey: "cartao-amarelo-virtual-caixa-b14799a8" },
  Itaú: { url: "/manus-storage/CARTAO VIRTUAL ITAU_b79d85ad.pdf", fileName: "CARTAO_VIRTUAL_ITAU.pdf", assetKey: "cartao-amarelo-virtual-itau-b79d85ad" },
  "Mercado Pago": { url: "/manus-storage/CARTAO_VIRTUAL_MERCADO_PAGO_109578c1.pdf", fileName: "CARTAO_VIRTUAL_MERCADO_PAGO.pdf", assetKey: "cartao-amarelo-virtual-mercado-pago-109578c1" },
  Nubank: { url: "/manus-storage/CARTAO_VIRTUAL_NUBANK_ca62f0c3.pdf", fileName: "CARTAO_VIRTUAL_NUBANK.pdf", assetKey: "cartao-amarelo-virtual-nubank-ca62f0c3" },
  PicPay: { url: "/manus-storage/CARTAO_VIRTUAL_PICPAY_d1861882.pdf", fileName: "CARTAO_VIRTUAL_PICPAY.pdf", assetKey: "cartao-amarelo-virtual-picpay-d1861882" },
  Santander: { url: "/manus-storage/CARTAO_VIRTUAL_SANTANDER_331c060a.pdf", fileName: "CARTAO_VIRTUAL_SANTANDER.pdf", assetKey: "cartao-amarelo-virtual-santander-331c060a" },
  Sicoob: { url: "/manus-storage/CARTAO_VIRTUAL_SICOOB_f17dd981.pdf", fileName: "CARTAO_VIRTUAL_SICOOB.pdf", assetKey: "cartao-amarelo-virtual-sicoob-f17dd981" },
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
      virtualDocumentName: document.url,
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
