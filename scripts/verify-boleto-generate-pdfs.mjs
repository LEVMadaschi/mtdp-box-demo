import mysql from "mysql2/promise";

const payprosUrl = "/manus-storage/Passo_a_passo_gerar_BOLETO___PAYPROS_a601ed39.pdf";
const safetypayUrl = "/manus-storage/Passo_a_passo_gerar_BOLETO___SAFETYPAY_0f3976a9.pdf";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL não configurada.");
}

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;

try {
  const [rows] = await connection.execute(
    "SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1"
  );
  const settingValue = rows[0]?.settingValue;
  if (!settingValue) throw new Error("Configuração paymentModules não encontrada.");

  const banks = JSON.parse(settingValue)?.boleto?.banks ?? {};
  const summary = Object.entries(banks).map(([bankName, bank]) => {
    const providers = Array.isArray(bank?.providers) ? bank.providers : [];
    const paypros = providers.find((provider) => {
      const name = String(provider?.name ?? "").trim().toUpperCase();
      const pdfProvider = String(provider?.pdf?.provider ?? "").trim().toUpperCase();
      return name === "PAYPROS" || pdfProvider === "PAYPROS";
    });
    const safetypay = providers.find((provider) => {
      const name = String(provider?.name ?? "").trim().toUpperCase();
      const pdfProvider = String(provider?.pdf?.provider ?? "").trim().toUpperCase();
      return name === "SAFETYPAY" || pdfProvider === "SAFETYPAY";
    });
    return {
      bankName,
      paypros: paypros?.pdf?.generateDocumentName ?? null,
      safetypay: safetypay?.pdf?.generateDocumentName ?? null,
    };
  });

  const payprosMatches = summary.filter((bank) => bank.paypros === payprosUrl);
  const safetypayMatches = summary.filter((bank) => bank.safetypay === safetypayUrl);
  const missingPayprosProvider = summary.filter((bank) => bank.paypros === null).map((bank) => bank.bankName);
  const missingSafetypayProvider = summary.filter((bank) => bank.safetypay === null).map((bank) => bank.bankName);
  const wrongPayprosDocument = summary.filter((bank) => bank.paypros !== null && bank.paypros !== payprosUrl).map((bank) => bank.bankName);
  const wrongSafetypayDocument = summary.filter((bank) => bank.safetypay !== null && bank.safetypay !== safetypayUrl).map((bank) => bank.bankName);

  const result = {
    totalBanks: summary.length,
    payprosMatches: payprosMatches.length,
    safetypayMatches: safetypayMatches.length,
    missingPayprosProvider,
    missingSafetypayProvider,
    wrongPayprosDocument,
    wrongSafetypayDocument,
  };

  console.log(JSON.stringify(result));

  if (missingSafetypayProvider.length || wrongPayprosDocument.length || wrongSafetypayDocument.length) {
    exitCode = 1;
  }
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}

process.exit(exitCode);
