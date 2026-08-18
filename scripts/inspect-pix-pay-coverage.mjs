import mysql from "mysql2/promise";

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;
try {
  const [rows] = await connection.execute("SELECT settingValue FROM siteSettings WHERE settingKey = 'pixByBank' LIMIT 1");
  const pixByBank = JSON.parse(rows[0]?.settingValue ?? "{}");
  const banks = Object.entries(pixByBank)
    .map(([bankName, config]) => {
      const providers = config?.providers ?? [];
      const missingProviders = providers
        .filter((provider) => !String(provider?.pdf?.payDocumentName ?? "").trim())
        .map((provider) => String(provider?.name ?? "Provedor sem nome"));
      return { bankName, providerCount: providers.length, missingProviders };
    })
    .sort((a, b) => a.bankName.localeCompare(b.bankName, "pt-BR"));
  const incompleteBanks = banks.filter((bank) => bank.missingProviders.length > 0);
  console.log(JSON.stringify({ totalBanks: banks.length, incompleteBanks, completeBanks: banks.length - incompleteBanks.length }, null, 2));
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}
process.exit(exitCode);
