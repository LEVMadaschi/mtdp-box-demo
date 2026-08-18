import mysql from "mysql2/promise";

const documents = {
  "Banco do Brasil": { url: "/manus-storage/AUTENTICACAO_BANCO_DO_BRASIL_b355d972.pdf", fileName: "AUTENTICACAO_BANCO_DO_BRASIL.pdf", assetKey: "cartao-amarelo-autenticacao-banco-do-brasil-b355d972" },
  Bradesco: { url: "/manus-storage/AUTENTICACAO_BRADESCO_1639c9fe.pdf", fileName: "AUTENTICACAO_BRADESCO.pdf", assetKey: "cartao-amarelo-autenticacao-bradesco-1639c9fe" },
  Caixa: { url: "/manus-storage/AUTENTICACAO_CAIXA_4b47c544.pdf", fileName: "AUTENTICACAO_CAIXA.pdf", assetKey: "cartao-amarelo-autenticacao-caixa-4b47c544" },
  Itaú: { url: "/manus-storage/AUTENTICACAO_ITAU_edee578f.pdf", fileName: "AUTENTICACAO_ITAU.pdf", assetKey: "cartao-amarelo-autenticacao-itau-edee578f" },
  "Mercado Pago": { url: "/manus-storage/AUTENTICACAO_MERCADO_PAGO_311313ef.pdf", fileName: "AUTENTICACAO_MERCADO_PAGO.pdf", assetKey: "cartao-amarelo-autenticacao-mercado-pago-311313ef" },
  Nubank: { url: "/manus-storage/AUTENTICACAO_NUBANK_d07c7c98.pdf", fileName: "AUTENTICACAO_NUBANK.pdf", assetKey: "cartao-amarelo-autenticacao-nubank-d07c7c98" },
  PicPay: { url: "/manus-storage/AUTENTICACAO_PICPAY_c039fc18.pdf", fileName: "AUTENTICACAO_PICPAY.pdf", assetKey: "cartao-amarelo-autenticacao-picpay-c039fc18" },
  Santander: { url: "/manus-storage/AUTENTICACAO_SANTANDER_c8ae1b4d.pdf", fileName: "AUTENTICACAO_SANTANDER.pdf", assetKey: "cartao-amarelo-autenticacao-santander-c8ae1b4d" },
  Sicoob: { url: "/manus-storage/AUTENTICACAO_SICOOB_8d8d4093.pdf", fileName: "AUTENTICACAO_SICOOB.pdf", assetKey: "cartao-amarelo-autenticacao-sicoob-8d8d4093" },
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
    provider.pdf = { ...(provider.pdf ?? {}), bank: bankName, provider: "CARTÃO AMARELO", authenticationDocumentName: document.url };
    associations += 1;
    await connection.execute(
      `INSERT INTO mediaAssets (assetKey, storageKey, url, fileName, mimeType, createdBy)
       VALUES (?, ?, ?, ?, 'application/pdf', 1)
       ON DUPLICATE KEY UPDATE storageKey=VALUES(storageKey), url=VALUES(url), fileName=VALUES(fileName), mimeType=VALUES(mimeType), createdBy=VALUES(createdBy)`,
      [document.assetKey, `webdev/${document.fileName}`, document.url, document.fileName]
    );
  }

  await connection.execute("UPDATE siteSettings SET settingValue = ?, updatedBy = 1, updatedAt = NOW() WHERE settingKey = 'paymentModules'", [JSON.stringify(paymentModules)]);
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
