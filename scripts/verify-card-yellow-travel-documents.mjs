import mysql from "mysql2/promise";

const expected = {
  "Banco do Brasil": "/manus-storage/AVISO_VIAGEM_BANCO_DO_BRASIL_995b5bf6.pdf",
  Bradesco: "/manus-storage/AVISO_VIAGEM_BRADESCO_10e0ddc5.pdf",
  Caixa: "/manus-storage/AVISO_VIAGEM_CAIXA_e7295e77.pdf",
  Nubank: "/manus-storage/AVISO_VIAGEM_NUBANK_e46a1573.pdf",
};

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;
try {
  const [rows] = await connection.execute("SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1");
  const banks = JSON.parse(rows[0]?.settingValue ?? "{}").cartao?.banks ?? {};
  const results = Object.entries(expected).map(([bankName, documentUrl]) => {
    const provider = (banks[bankName]?.providers ?? []).find((item) => String(item?.name ?? "").trim().toUpperCase() === "CARTÃO AMARELO");
    return { bankName, expected: documentUrl, actual: provider?.pdf?.travelNoticeDocumentName ?? null };
  });
  const wrong = results.filter((result) => result.actual !== result.expected);
  const [assets] = await connection.execute("SELECT url FROM mediaAssets WHERE assetKey LIKE 'cartao-amarelo-aviso-%'");
  const missingAssets = Object.values(expected).filter((url) => !assets.some((asset) => asset.url === url));
  console.log(JSON.stringify({ associations: results.length, wrong, missingAssets }, null, 2));
  if (results.length !== 4 || wrong.length || missingAssets.length) exitCode = 1;
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}
process.exit(exitCode);
