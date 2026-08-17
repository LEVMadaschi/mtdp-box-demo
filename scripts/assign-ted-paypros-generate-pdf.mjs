import mysql from "mysql2/promise";

const documentUrl = "/manus-storage/Passo_a_passo_gerar_TED___PAYPROS_bb46abea.pdf";
const updatedBy = 1;

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;

try {
  await connection.beginTransaction();
  const [rows] = await connection.execute(
    "SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1"
  );
  const settingValue = rows[0]?.settingValue;
  if (!settingValue) throw new Error("Configuração paymentModules não encontrada.");

  const paymentModules = JSON.parse(settingValue);
  const banks = paymentModules?.ted?.banks;
  if (!banks || typeof banks !== "object") throw new Error("Catálogo TED inválido.");

  let associations = 0;
  for (const bank of Object.values(banks)) {
    const providers = Array.isArray(bank?.providers) ? bank.providers : [];
    for (const provider of providers) {
      const name = String(provider?.name ?? "").trim().toUpperCase();
      const pdfProvider = String(provider?.pdf?.provider ?? "").trim().toUpperCase();
      if (name !== "PAYPROS" && pdfProvider !== "PAYPROS") continue;

      provider.pdf = {
        ...(provider.pdf ?? {}),
        documentName: documentUrl,
        generateDocumentName: documentUrl,
      };
      associations += 1;
    }
  }

  if (associations === 0) throw new Error("Nenhum provedor PAYPROS foi encontrado em TED.");

  await connection.execute(
    `INSERT INTO mediaAssets (assetKey, storageKey, url, fileName, mimeType, createdBy)
     VALUES (?, ?, ?, ?, 'application/pdf', ?)
     ON DUPLICATE KEY UPDATE storageKey = VALUES(storageKey), url = VALUES(url), fileName = VALUES(fileName), mimeType = VALUES(mimeType), createdBy = VALUES(createdBy)`,
    [
      "ted-paypros-como-gerar-bb46abea",
      "webdev/Passo_a_passo_gerar_TED___PAYPROS_bb46abea.pdf",
      documentUrl,
      "Passo a passo gerar TED — PAYPROS.pdf",
      updatedBy,
    ]
  );

  await connection.execute(
    "UPDATE siteSettings SET settingValue = ?, updatedBy = ?, updatedAt = NOW() WHERE settingKey = 'paymentModules'",
    [JSON.stringify(paymentModules), updatedBy]
  );

  await connection.commit();
  console.log(JSON.stringify({ associations, documentUrl }));
} catch (error) {
  await connection.rollback();
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}

process.exit(exitCode);
