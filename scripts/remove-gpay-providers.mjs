import mysql from "mysql2/promise";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");

const isGpayProvider = (provider) => /GPAY|APPLE\s*PAY/i.test(String(provider?.name ?? ""));
const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;

try {
  await connection.beginTransaction();
  const [rows] = await connection.execute("SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1");
  const paymentModules = JSON.parse(rows[0]?.settingValue ?? "{}");
  const banks = paymentModules?.cartao?.banks ?? {};
  let removed = 0;

  for (const bank of Object.values(banks)) {
    const providers = Array.isArray(bank?.providers) ? bank.providers : [];
    const filteredProviders = providers.filter((provider) => !isGpayProvider(provider));
    removed += providers.length - filteredProviders.length;
    bank.providers = filteredProviders;
  }

  await connection.execute(
    "UPDATE siteSettings SET settingValue = ?, updatedBy = 1, updatedAt = NOW() WHERE settingKey = 'paymentModules'",
    [JSON.stringify(paymentModules)]
  );
  await connection.commit();
  console.log(JSON.stringify({ removed, totalBanks: Object.keys(banks).length }));
} catch (error) {
  await connection.rollback();
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}

process.exit(exitCode);
