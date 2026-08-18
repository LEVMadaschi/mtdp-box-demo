import mysql from "mysql2/promise";

const targets = ["Itaú", "Banco do Brasil", "Bradesco", "Caixa", "Mercado Pago", "Nubank", "PicPay", "Santander", "Sicoob"];
const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;
try {
  const [rows] = await connection.execute("SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1");
  const banks = JSON.parse(rows[0]?.settingValue ?? "{}").cartao?.banks ?? {};
  const results = targets.map((bankName) => {
    const providers = banks[bankName]?.providers ?? [];
    const yellowCard = providers.find((provider) => String(provider?.name ?? "").trim().toUpperCase() === "CARTÃO AMARELO");
    return {
      bankName,
      found: Boolean(banks[bankName]),
      providerFound: Boolean(yellowCard),
      existingVirtualDocument: yellowCard?.pdf?.virtualDocumentName ?? "",
    };
  });
  console.log(JSON.stringify({ results }, null, 2));
  if (results.some((result) => !result.found || !result.providerFound)) exitCode = 1;
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}
process.exit(exitCode);
