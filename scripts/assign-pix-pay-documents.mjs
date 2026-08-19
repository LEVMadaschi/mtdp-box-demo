import mysql from "mysql2/promise";

const documents = {
  "Banco do Brasil": { url: "/manus-storage/PIX_COMO_PAGAR_BANCO_DO_BRASIL_a5c79e07.pdf", fileName: "PIX_COMO_PAGAR_BANCO_DO_BRASIL.pdf", assetKey: "pix-como-pagar-banco-do-brasil-a5c79e07" },
  Bradesco: { url: "/manus-storage/PIX_COMO_PAGAR_BRADESCO_e5d2d4b5.pdf", fileName: "PIX_COMO_PAGAR_BRADESCO.pdf", assetKey: "pix-como-pagar-bradesco-e5d2d4b5" },
  "C6 Bank": { url: "/manus-storage/PIX_COMO_PAGAR_C6_BANK_23dd927b.pdf", fileName: "PIX_COMO_PAGAR_C6_BANK.pdf", assetKey: "pix-como-pagar-c6-bank-23dd927b" },
  Caixa: { url: "/manus-storage/PIX_COMO_PAGAR_CAIXA_a43ef77f.pdf", fileName: "PIX_COMO_PAGAR_CAIXA.pdf", assetKey: "pix-como-pagar-caixa-a43ef77f" },
  Inter: { url: "/manus-storage/PIX_COMO_PAGAR_INTER_89fb3cee.pdf", fileName: "PIX_COMO_PAGAR_INTER.pdf", assetKey: "pix-como-pagar-inter-89fb3cee" },
  "Itaú": { url: "/manus-storage/PIX_COMO_PAGAR_ITAU_68aaaa62.pdf", fileName: "PIX_COMO_PAGAR_ITAU.pdf", assetKey: "pix-como-pagar-itau-68aaaa62" },
  "Mercado Pago": { url: "/manus-storage/PIX_COMO_PAGAR_MERCADO_PAGO_7ae70c29.pdf", fileName: "PIX_COMO_PAGAR_MERCADO_PAGO.pdf", assetKey: "pix-como-pagar-mercado-pago-7ae70c29" },
  Neon: { url: "/manus-storage/PIX_COMO_PAGAR_NEON_cb341c8b.pdf", fileName: "PIX_COMO_PAGAR_NEON.pdf", assetKey: "pix-como-pagar-neon-cb341c8b" },
  Nubank: { url: "/manus-storage/PIX_COMO_PAGAR_NUBANK_bd5b1fe4.pdf", fileName: "PIX_COMO_PAGAR_NUBANK.pdf", assetKey: "pix-como-pagar-nubank-bd5b1fe4" },
  PagBank: { url: "/manus-storage/PIX_COMO_PAGAR_PAGBANK_6745f025.pdf", fileName: "PIX_COMO_PAGAR_PAGBANK.pdf", assetKey: "pix-como-pagar-pagbank-6745f025" },
  Sicoob: { url: "/manus-storage/PIX_COMO_PAGAR_SICOOB_06f340ae.pdf", fileName: "PIX_COMO_PAGAR_SICOOB.pdf", assetKey: "pix-como-pagar-sicoob-06f340ae" },
  XP: { url: "/manus-storage/PIX_COMO_PAGAR_XP_10c97d60.pdf", fileName: "PIX_COMO_PAGAR_XP.pdf", assetKey: "pix-como-pagar-xp-10c97d60" },
};

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;
try {
  await connection.beginTransaction();
  const [rows] = await connection.execute("SELECT settingValue FROM siteSettings WHERE settingKey = 'pixByBank' LIMIT 1");
  const pixByBank = JSON.parse(rows[0]?.settingValue ?? "{}");
  let updatedProviders = 0;

  for (const [bankName, document] of Object.entries(documents)) {
    const bank = pixByBank[bankName];
    const providers = bank?.providers ?? [];
    if (!bank) throw new Error(`Banco PIX não encontrado: ${bankName}.`);
    if (providers.length !== 5) throw new Error(`Quantidade inesperada de provedores em ${bankName}: ${providers.length}.`);

    bank.providers = providers.map((provider) => {
      updatedProviders += 1;
      return {
        ...provider,
        pdf: { ...(provider.pdf ?? {}), bank: bankName, provider: String(provider.name ?? ""), payDocumentName: document.url },
      };
    });

    await connection.execute(
      `INSERT INTO mediaAssets (assetKey, storageKey, url, fileName, mimeType, createdBy)
       VALUES (?, ?, ?, ?, 'application/pdf', 1)
       ON DUPLICATE KEY UPDATE storageKey=VALUES(storageKey), url=VALUES(url), fileName=VALUES(fileName), mimeType=VALUES(mimeType), createdBy=VALUES(createdBy)`,
      [document.assetKey, `webdev/${document.fileName}`, document.url, document.fileName]
    );
  }

  await connection.execute(
    "UPDATE siteSettings SET settingValue = ?, updatedBy = 1, updatedAt = NOW() WHERE settingKey = 'pixByBank'",
    [JSON.stringify(pixByBank)]
  );
  await connection.commit();
  console.log(JSON.stringify({ updatedBanks: Object.keys(documents), updatedProviders, documents }, null, 2));
} catch (error) {
  await connection.rollback();
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}
process.exit(exitCode);
