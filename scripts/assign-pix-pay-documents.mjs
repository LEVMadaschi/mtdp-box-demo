import mysql from "mysql2/promise";

const documents = {
  "Banco do Brasil": { url: "/manus-storage/Passo_a_passo___Banco_do_Brasil_f18bb508.pdf", fileName: "PIX_COMO_PAGAR_BANCO_DO_BRASIL.pdf", assetKey: "pix-como-pagar-banco-do-brasil-f18bb508" },
  Bradesco: { url: "/manus-storage/Passo_a_passo___Bradesco_39fa56ce.pdf", fileName: "PIX_COMO_PAGAR_BRADESCO.pdf", assetKey: "pix-como-pagar-bradesco-39fa56ce" },
  "C6 Bank": { url: "/manus-storage/Passo_a_passo___C6_Bank_f0df595c.pdf", fileName: "PIX_COMO_PAGAR_C6_BANK.pdf", assetKey: "pix-como-pagar-c6-bank-f0df595c" },
  Caixa: { url: "/manus-storage/Passo_a_passo___Caixa_295196a4.pdf", fileName: "PIX_COMO_PAGAR_CAIXA.pdf", assetKey: "pix-como-pagar-caixa-295196a4" },
  Inter: { url: "/manus-storage/Passo_a_passo___Inter_ac7746ed.pdf", fileName: "PIX_COMO_PAGAR_INTER.pdf", assetKey: "pix-como-pagar-inter-ac7746ed" },
  "Itaú": { url: "/manus-storage/Passo_a_passo___Ita_f12488f4.pdf", fileName: "PIX_COMO_PAGAR_ITAU.pdf", assetKey: "pix-como-pagar-itau-f12488f4" },
  "Mercado Pago": { url: "/manus-storage/Passo_a_passo___Mercado_Pago_5eea08cc.pdf", fileName: "PIX_COMO_PAGAR_MERCADO_PAGO.pdf", assetKey: "pix-como-pagar-mercado-pago-5eea08cc" },
  Neon: { url: "/manus-storage/Passo_a_passo___Neon_06090920.pdf", fileName: "PIX_COMO_PAGAR_NEON.pdf", assetKey: "pix-como-pagar-neon-06090920" },
  Nubank: { url: "/manus-storage/Passo_a_passo___Nubank_d7dab13a.pdf", fileName: "PIX_COMO_PAGAR_NUBANK.pdf", assetKey: "pix-como-pagar-nubank-d7dab13a" },
  PagBank: { url: "/manus-storage/Passo_a_passo___PagBank_75b0afd7.pdf", fileName: "PIX_COMO_PAGAR_PAGBANK.pdf", assetKey: "pix-como-pagar-pagbank-75b0afd7" },
  Sicoob: { url: "/manus-storage/Passo_a_passo___Sicoob_f3fd1649.pdf", fileName: "PIX_COMO_PAGAR_SICOOB.pdf", assetKey: "pix-como-pagar-sicoob-f3fd1649" },
  XP: { url: "/manus-storage/Passo_a_passo___XP_f83d94ec.pdf", fileName: "PIX_COMO_PAGAR_XP.pdf", assetKey: "pix-como-pagar-xp-f83d94ec" },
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
