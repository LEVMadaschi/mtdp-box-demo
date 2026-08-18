import mysql from "mysql2/promise";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;
try {
  await connection.beginTransaction();
  const [rows] = await connection.execute("SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1");
  const paymentModules = JSON.parse(rows[0]?.settingValue ?? "{}");
  const banks = paymentModules?.cartao?.banks ?? {};
  let providersUpdated = 0;

  for (const [bankName, bank] of Object.entries(banks)) {
    bank.providers = (bank.providers ?? []).map((provider) => {
      if (String(provider?.name ?? "").trim().toUpperCase() !== "CARTÃO AMARELO") return provider;
      providersUpdated += 1;
      return {
        ...provider,
        pdf: {
          ...(provider.pdf ?? {}),
          bank: bankName,
          provider: "CARTÃO AMARELO",
          authenticationDocumentName: provider.pdf?.authenticationDocumentName ?? "",
        },
      };
    });
  }

  await connection.execute(
    "UPDATE siteSettings SET settingValue = ?, updatedBy = 1, updatedAt = NOW() WHERE settingKey = 'paymentModules'",
    [JSON.stringify(paymentModules)]
  );
  await connection.commit();
  console.log(JSON.stringify({ providersUpdated }, null, 2));
} catch (error) {
  await connection.rollback();
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}
process.exit(exitCode);
