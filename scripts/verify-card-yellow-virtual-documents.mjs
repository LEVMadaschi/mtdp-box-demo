import mysql from "mysql2/promise";

const expected = {
  "Banco do Brasil": "/manus-storage/CARTAO_VIRTUAL_BANCO_DO_BRASIL_04ff2aa3.pdf",
  Bradesco: "/manus-storage/CARTAO_VIRTUAL_BRADESCO_9045262a.pdf",
  Caixa: "/manus-storage/CARTAO_VIRTUAL_CAIXA_b14799a8.pdf",
  Itaú: "/manus-storage/CARTAO VIRTUAL ITAU_b79d85ad.pdf",
  "Mercado Pago": "/manus-storage/CARTAO_VIRTUAL_MERCADO_PAGO_109578c1.pdf",
  Nubank: "/manus-storage/CARTAO_VIRTUAL_NUBANK_ca62f0c3.pdf",
  PicPay: "/manus-storage/CARTAO_VIRTUAL_PICPAY_d1861882.pdf",
  Santander: "/manus-storage/CARTAO_VIRTUAL_SANTANDER_331c060a.pdf",
  Sicoob: "/manus-storage/CARTAO_VIRTUAL_SICOOB_f17dd981.pdf",
};

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;
try {
  const [rows] = await connection.execute("SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1");
  const banks = JSON.parse(rows[0]?.settingValue ?? "{}").cartao?.banks ?? {};
  const results = Object.entries(expected).map(([bankName, documentUrl]) => {
    const provider = (banks[bankName]?.providers ?? []).find((item) => String(item?.name ?? "").trim().toUpperCase() === "CARTÃO AMARELO");
    return { bankName, expected: documentUrl, actual: provider?.pdf?.virtualDocumentName ?? null };
  });
  const wrong = results.filter((result) => result.actual !== result.expected);
  const [assets] = await connection.execute("SELECT url FROM mediaAssets WHERE assetKey LIKE 'cartao-amarelo-virtual-%'");
  const missingAssets = Object.values(expected).filter((url) => !assets.some((asset) => asset.url === url));
  console.log(JSON.stringify({ associations: results.length, wrong, missingAssets }, null, 2));
  if (results.length !== 9 || wrong.length || missingAssets.length) exitCode = 1;
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}
process.exit(exitCode);
