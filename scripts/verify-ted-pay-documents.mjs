import mysql from "mysql2/promise";

const expected = {
  "Banco do Brasil": "/manus-storage/TED_COMO_PAGAR_BANCO_DO_BRASIL_7d60b2d2.pdf",
  Bradesco: "/manus-storage/TED_COMO_PAGAR_BRADESCO_1393a93e.pdf",
  Santander: "/manus-storage/TED_COMO_PAGAR_SANTANDER_7ffa60e2.pdf",
};

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;
try {
  const [rows] = await connection.execute("SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1");
  const banks = JSON.parse(rows[0]?.settingValue ?? "{}").ted?.banks ?? {};
  const results = Object.entries(expected).map(([bankName, document]) => {
    const provider = (banks[bankName]?.providers ?? []).find((item) => String(item?.name ?? "").trim().toUpperCase() === "PAYPROS");
    return { bankName, expected: document, actual: provider?.pdf?.payDocumentName ?? null };
  });
  const wrong = results.filter((item) => item.actual !== item.expected);
  console.log(JSON.stringify({ results, wrong }));
  if (wrong.length) exitCode = 1;
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}
process.exit(exitCode);
