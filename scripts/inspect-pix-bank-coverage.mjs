import mysql from "mysql2/promise";

const targets = ["Banco do Brasil", "Bradesco", "C6 Bank", "Caixa", "Inter", "Itaú", "Mercado Pago", "Neon", "Nubank", "PagBank", "Sicoob", "XP"];
const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;
try {
  const [rows] = await connection.execute("SELECT settingValue FROM siteSettings WHERE settingKey = 'pixByBank' LIMIT 1");
  const banks = JSON.parse(rows[0]?.settingValue ?? "{}");
  const results = targets.map((bankName) => ({
    bankName,
    found: Boolean(banks[bankName]),
    providers: (banks[bankName]?.providers ?? []).map((provider) => ({ name: provider.name, route: provider.route, payDocumentName: provider?.pdf?.payDocumentName ?? "" })),
  }));
  console.log(JSON.stringify(results));
  if (results.some((result) => !result.found || result.providers.length === 0)) exitCode = 1;
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}
process.exit(exitCode);
