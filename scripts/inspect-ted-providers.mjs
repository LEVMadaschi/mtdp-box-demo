import mysql from "mysql2/promise";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;

try {
  const [rows] = await connection.execute(
    "SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1"
  );
  const settingValue = rows[0]?.settingValue;
  if (!settingValue) throw new Error("Configuração paymentModules não encontrada.");

  const banks = JSON.parse(settingValue)?.ted?.banks ?? {};
  const providers = Object.entries(banks).flatMap(([bankName, bank]) =>
    (Array.isArray(bank?.providers) ? bank.providers : []).map((provider) => ({
      bankName,
      name: provider?.name ?? "",
      pdfProvider: provider?.pdf?.provider ?? "",
      route: provider?.route ?? "",
      generateDocumentName: provider?.pdf?.generateDocumentName ?? "",
    }))
  );
  const paypros = providers.filter((provider) =>
    [provider.name, provider.pdfProvider].some((value) => String(value).trim().toUpperCase() === "PAYPROS")
  );

  console.log(JSON.stringify({
    totalBanks: Object.keys(banks).length,
    totalProviders: providers.length,
    payprosCount: paypros.length,
    paypros,
  }));
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}

process.exit(exitCode);
