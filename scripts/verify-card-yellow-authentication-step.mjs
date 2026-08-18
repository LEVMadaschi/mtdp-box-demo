import mysql from "mysql2/promise";

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;
try {
  const [rows] = await connection.execute("SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1");
  const banks = JSON.parse(rows[0]?.settingValue ?? "{}").cartao?.banks ?? {};
  const results = Object.entries(banks).map(([bankName, bank]) => {
    const provider = (bank.providers ?? []).find((item) => String(item?.name ?? "").trim().toUpperCase() === "CARTÃO AMARELO");
    return { bankName, providerFound: Boolean(provider), fieldPresent: Object.prototype.hasOwnProperty.call(provider?.pdf ?? {}, "authenticationDocumentName") };
  });
  const wrong = results.filter((result) => !result.providerFound || !result.fieldPresent);
  console.log(JSON.stringify({ totalBanks: results.length, wrong }, null, 2));
  if (wrong.length) exitCode = 1;
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}
process.exit(exitCode);
