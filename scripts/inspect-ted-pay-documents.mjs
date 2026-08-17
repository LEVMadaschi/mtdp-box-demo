import mysql from "mysql2/promise";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;

try {
  const [rows] = await connection.execute(
    "SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1"
  );
  const banks = JSON.parse(rows[0]?.settingValue ?? "{}").ted?.banks ?? {};
  const targets = ["Banco do Brasil", "Bradesco", "Santander"];
  const summary = targets.map((bankName) => ({
    bankName,
    providers: (banks[bankName]?.providers ?? []).map((provider) => ({
      name: provider.name,
      route: provider.route,
      payDocumentName: provider?.pdf?.payDocumentName ?? "",
    })),
  }));
  console.log(JSON.stringify(summary));
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}

process.exit(exitCode);
