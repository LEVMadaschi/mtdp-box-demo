import mysql from "mysql2/promise";

const payprosUrl = "/manus-storage/Passo_a_passo_gerar_BOLETO___PAYPROS_a601ed39.pdf";
const safetypayUrl = "/manus-storage/Passo_a_passo_gerar_BOLETO___SAFETYPAY_0f3976a9.pdf";
const updatedBy = 1;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL não configurada.");
}

const connection = await mysql.createConnection(process.env.DATABASE_URL);

try {
  await connection.beginTransaction();

  const [settings] = await connection.execute(
    "SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1"
  );
  const row = settings[0];
  if (!row?.settingValue) {
    throw new Error("Configuração paymentModules não encontrada.");
  }

  const paymentModules = JSON.parse(row.settingValue);
  const boletoBanks = paymentModules?.boleto?.banks;
  if (!boletoBanks || typeof boletoBanks !== "object") {
    throw new Error("Catálogo de bancos BOLETO inválido.");
  }

  let payprosCount = 0;
  let safetypayCount = 0;

  for (const bank of Object.values(boletoBanks)) {
    const providers = Array.isArray(bank?.providers) ? bank.providers : [];
    for (const provider of providers) {
      const name = String(provider?.name ?? "").trim().toUpperCase();
      const pdfProvider = String(provider?.pdf?.provider ?? "").trim().toUpperCase();
      const canonicalProvider = name === "SAFETYPAY" || pdfProvider === "SAFETYPAY"
        ? "SAFETYPAY"
        : name === "PAYPROS" || pdfProvider === "PAYPROS"
          ? "PAYPROS"
          : "";
      if (!canonicalProvider) continue;

      const documentUrl = canonicalProvider === "PAYPROS" ? payprosUrl : safetypayUrl;
      provider.pdf = {
        ...(provider.pdf ?? {}),
        documentName: documentUrl,
        generateDocumentName: documentUrl,
      };

      if (canonicalProvider === "PAYPROS") payprosCount += 1;
      else safetypayCount += 1;
    }
  }

  if (payprosCount === 0 || safetypayCount === 0) {
    throw new Error("Nenhum dos provedores esperados foi encontrado em BOLETO.");
  }

  const assets = [
    {
      assetKey: "boleto-paypros-como-gerar-a601ed39",
      storageKey: "webdev/Passo_a_passo_gerar_BOLETO___PAYPROS_a601ed39.pdf",
      url: payprosUrl,
      fileName: "Passo a passo gerar BOLETO — PAYPROS.pdf",
    },
    {
      assetKey: "boleto-safetypay-como-gerar-0f3976a9",
      storageKey: "webdev/Passo_a_passo_gerar_BOLETO___SAFETYPAY_0f3976a9.pdf",
      url: safetypayUrl,
      fileName: "Passo a passo gerar BOLETO — SAFETYPAY.pdf",
    },
  ];

  for (const asset of assets) {
    await connection.execute(
      `INSERT INTO mediaAssets (assetKey, storageKey, url, fileName, mimeType, createdBy)
       VALUES (?, ?, ?, ?, 'application/pdf', ?)
       ON DUPLICATE KEY UPDATE storageKey = VALUES(storageKey), url = VALUES(url), fileName = VALUES(fileName), mimeType = VALUES(mimeType), createdBy = VALUES(createdBy)`,
      [asset.assetKey, asset.storageKey, asset.url, asset.fileName, updatedBy]
    );
  }

  await connection.execute(
    `UPDATE siteSettings
     SET settingValue = ?, updatedBy = ?, updatedAt = NOW()
     WHERE settingKey = 'paymentModules'`,
    [JSON.stringify(paymentModules), updatedBy]
  );

  await connection.commit();
  console.log(JSON.stringify({ payprosCount, safetypayCount, payprosUrl, safetypayUrl }));
} catch (error) {
  await connection.rollback();
  throw error;
} finally {
  connection.destroy();
}
