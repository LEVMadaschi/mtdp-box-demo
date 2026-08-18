import mysql from "mysql2/promise";

const expected = {
  "Banco do Brasil": "/manus-storage/AUTENTICACAO_BANCO_DO_BRASIL_b355d972.pdf",
  Bradesco: "/manus-storage/AUTENTICACAO_BRADESCO_1639c9fe.pdf",
  Caixa: "/manus-storage/AUTENTICACAO_CAIXA_4b47c544.pdf",
  Itaú: "/manus-storage/AUTENTICACAO_ITAU_edee578f.pdf",
  "Mercado Pago": "/manus-storage/AUTENTICACAO_MERCADO_PAGO_311313ef.pdf",
  Nubank: "/manus-storage/AUTENTICACAO_NUBANK_d07c7c98.pdf",
  PicPay: "/manus-storage/AUTENTICACAO_PICPAY_c039fc18.pdf",
  Santander: "/manus-storage/AUTENTICACAO_SANTANDER_c8ae1b4d.pdf",
  Sicoob: "/manus-storage/AUTENTICACAO_SICOOB_8d8d4093.pdf",
};

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;
try {
  const [rows] = await connection.execute("SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1");
  const banks = JSON.parse(rows[0]?.settingValue ?? "{}").cartao?.banks ?? {};
  const results = Object.entries(expected).map(([bankName, documentUrl]) => {
    const provider = (banks[bankName]?.providers ?? []).find((item) => String(item?.name ?? "").trim().toUpperCase() === "CARTÃO AMARELO");
    return { bankName, expected: documentUrl, actual: provider?.pdf?.authenticationDocumentName ?? null };
  });
  const wrong = results.filter((result) => result.actual !== result.expected);
  const [assets] = await connection.execute("SELECT url FROM mediaAssets WHERE assetKey LIKE 'cartao-amarelo-autenticacao-%'");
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
