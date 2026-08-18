import mysql from "mysql2/promise";

const expected = {
  cc: "/manus-storage/CARTAO_AMARELO_4afdd579.png",
  safetypay: "/manus-storage/SAFETYPAY_6f488fe9.png",
  paypros: "/manus-storage/PAYPROS_9b57dee4.png",
  luxtak: "/manus-storage/LUXTAK_20c822aa.png",
};

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;
try {
  const [rows] = await connection.execute("SELECT settingValue FROM siteSettings WHERE settingKey = 'calculatorConfig' LIMIT 1");
  const config = JSON.parse(rows[0]?.settingValue ?? "{}");
  const actual = Object.fromEntries((config.providers ?? []).map((provider) => [provider.id, provider.image]));
  const wrong = Object.entries(expected).filter(([id, url]) => actual[id] !== url).map(([id, expectedUrl]) => ({ id, expected: expectedUrl, actual: actual[id] ?? null }));
  console.log(JSON.stringify({ expected, wrong }, null, 2));
  if (wrong.length) exitCode = 1;
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}
process.exit(exitCode);
