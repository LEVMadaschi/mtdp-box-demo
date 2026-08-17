import mysql from "mysql2/promise";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;

try {
  const [rows] = await connection.execute(
    "SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1"
  );
  const banks = JSON.parse(rows[0]?.settingValue ?? "{}").cartao?.banks ?? {};
  const yellowCardProviders = Object.entries(banks).flatMap(([bankName, bank]) =>
    (Array.isArray(bank?.providers) ? bank.providers : [])
      .filter((provider) => String(provider?.name ?? "").trim().toUpperCase() === "CARTÃO AMARELO")
      .map((provider) => ({
        bankName,
        name: provider.name,
        route: provider.route,
        fillDataDocumentName: provider?.pdf?.fillDataDocumentName ?? "",
      }))
  );
  const banksWithoutYellowCard = Object.entries(banks)
    .filter(([, bank]) => !(Array.isArray(bank?.providers) ? bank.providers : []).some(
      (provider) => String(provider?.name ?? "").trim().toUpperCase() === "CARTÃO AMARELO"
    ))
    .map(([bankName]) => bankName);

  console.log(JSON.stringify({
    totalBanks: Object.keys(banks).length,
    yellowCardCount: yellowCardProviders.length,
    emptyFillDataDocuments: yellowCardProviders.filter((provider) => !provider.fillDataDocumentName).length,
    banksWithoutYellowCard,
    sample: yellowCardProviders.slice(0, 3),
  }));
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}

process.exit(exitCode);
