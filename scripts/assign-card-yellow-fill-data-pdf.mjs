import mysql from "mysql2/promise";

const documentUrl = "/manus-storage/Como_preencher_os_dados_do_Cart_o_Amarelo_4506672d.pdf";
const updatedBy = 1;

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;

const createYellowCardProvider = (bankName) => ({
  id: "cartao-01",
  name: "CARTÃO AMARELO",
  route: "cartao-principal",
  subtitle: "Maior capacidade por transação para esta rota.",
  transaction: "10.000 USD",
  day: "Ilimitado",
  priority: "PRIORIDADE",
  image: "",
  status: "Ativo",
  pdf: {
    bank: bankName,
    calloutText: "Confira os dados da rota antes de prosseguir.",
    calloutTitle: "Pagamento protegido",
    day: "Ilimitado",
    documentName: "",
    priority: "PRIORIDADE",
    provider: "CARTÃO AMARELO",
    subtitle: "Informações para processamento do cartão.",
    title: "Rota de CARTÃO AMARELO",
    transaction: "10.000 USD",
    generateDocumentName: "",
    payDocumentName: "",
    fillDataDocumentName: documentUrl,
    virtualDocumentName: "",
    travelNoticeDocumentName: "",
  },
});

try {
  await connection.beginTransaction();
  const [rows] = await connection.execute(
    "SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1"
  );
  const settingValue = rows[0]?.settingValue;
  if (!settingValue) throw new Error("Configuração paymentModules não encontrada.");

  const paymentModules = JSON.parse(settingValue);
  const banks = paymentModules?.cartao?.banks;
  if (!banks || typeof banks !== "object") throw new Error("Catálogo de Cartão inválido.");

  let associations = 0;
  let providersCreated = 0;
  for (const [bankName, bank] of Object.entries(banks)) {
    bank.providers = Array.isArray(bank?.providers) ? bank.providers : [];
    let provider = bank.providers.find(
      (item) => String(item?.name ?? "").trim().toUpperCase() === "CARTÃO AMARELO"
    );
    if (!provider) {
      provider = createYellowCardProvider(bankName);
      bank.providers.unshift(provider);
      providersCreated += 1;
    }
    provider.pdf = {
      ...(provider.pdf ?? {}),
      bank: bankName,
      provider: "CARTÃO AMARELO",
      fillDataDocumentName: documentUrl,
    };
    associations += 1;
  }

  await connection.execute(
    `INSERT INTO mediaAssets (assetKey, storageKey, url, fileName, mimeType, createdBy)
     VALUES (?, ?, ?, ?, 'application/pdf', ?)
     ON DUPLICATE KEY UPDATE storageKey = VALUES(storageKey), url = VALUES(url), fileName = VALUES(fileName), mimeType = VALUES(mimeType), createdBy = VALUES(createdBy)`,
    [
      "cartao-amarelo-preencher-dados-4506672d",
      "webdev/Como_preencher_os_dados_do_Cart_o_Amarelo_4506672d.pdf",
      documentUrl,
      "Como preencher os dados do Cartão Amarelo.pdf",
      updatedBy,
    ]
  );

  await connection.execute(
    "UPDATE siteSettings SET settingValue = ?, updatedBy = ?, updatedAt = NOW() WHERE settingKey = 'paymentModules'",
    [JSON.stringify(paymentModules), updatedBy]
  );
  await connection.commit();
  console.log(JSON.stringify({ associations, providersCreated, documentUrl }));
} catch (error) {
  await connection.rollback();
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}

process.exit(exitCode);
