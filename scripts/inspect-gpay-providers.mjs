import mysql from "mysql2/promise";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;

try {
  const [rows] = await connection.execute(
    "SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1"
  );
  const banks = JSON.parse(rows[0]?.settingValue ?? "{}").cartao?.banks ?? {};
  const occurrences = Object.entries(banks).flatMap(([bankName, bank]) =>
    (bank?.providers ?? [])
      .filter((provider) => /GPAY|APPLE\s*PAY/i.test(String(provider?.name ?? "")))
      .map((provider) => ({ bankName, name: provider.name, route: provider.route }))
  );
  console.log(JSON.stringify({ totalBanks: Object.keys(banks).length, gpayOccurrences: occurrences.length, occurrences }));
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}

process.exit(exitCode);
