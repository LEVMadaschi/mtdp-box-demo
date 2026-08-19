import mysql from "mysql2/promise";

const expected = {
  "Banco do Brasil": "/manus-storage/PIX_COMO_PAGAR_BANCO_DO_BRASIL_a5c79e07.pdf",
  Bradesco: "/manus-storage/PIX_COMO_PAGAR_BRADESCO_e5d2d4b5.pdf",
  "C6 Bank": "/manus-storage/PIX_COMO_PAGAR_C6_BANK_23dd927b.pdf",
  Caixa: "/manus-storage/PIX_COMO_PAGAR_CAIXA_a43ef77f.pdf",
  Inter: "/manus-storage/PIX_COMO_PAGAR_INTER_89fb3cee.pdf",
  "Itaú": "/manus-storage/PIX_COMO_PAGAR_ITAU_68aaaa62.pdf",
  "Mercado Pago": "/manus-storage/PIX_COMO_PAGAR_MERCADO_PAGO_7ae70c29.pdf",
  Neon: "/manus-storage/PIX_COMO_PAGAR_NEON_cb341c8b.pdf",
  Nubank: "/manus-storage/PIX_COMO_PAGAR_NUBANK_bd5b1fe4.pdf",
  PagBank: "/manus-storage/PIX_COMO_PAGAR_PAGBANK_6745f025.pdf",
  Sicoob: "/manus-storage/PIX_COMO_PAGAR_SICOOB_06f340ae.pdf",
  XP: "/manus-storage/PIX_COMO_PAGAR_XP_10c97d60.pdf",
};

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;
try {
  const [rows] = await connection.execute("SELECT settingValue FROM siteSettings WHERE settingKey = 'pixByBank' LIMIT 1");
  const pixByBank = JSON.parse(rows[0]?.settingValue ?? "{}");
  const results = Object.entries(expected).flatMap(([bankName, documentUrl]) => {
    const providers = pixByBank[bankName]?.providers ?? [];
    return providers.map((provider) => ({ bankName, provider: provider.name, expected: documentUrl, actual: provider?.pdf?.payDocumentName ?? null }));
  });
  const wrong = results.filter((result) => result.actual !== result.expected);
  const bankCounts = Object.keys(expected).map((bankName) => ({ bankName, providers: pixByBank[bankName]?.providers?.length ?? 0 }));
  const incomplete = bankCounts.filter((result) => result.providers !== 5);
  const [assets] = await connection.execute("SELECT url FROM mediaAssets WHERE assetKey LIKE 'pix-como-pagar-%'");
  const expectedUrls = new Set(Object.values(expected));
  const missingAssets = [...expectedUrls].filter((url) => !assets.some((asset) => asset.url === url));

  console.log(JSON.stringify({ totalAssociations: results.length, wrong, incomplete, missingAssets, bankCounts }, null, 2));
  if (results.length !== 60 || wrong.length || incomplete.length || missingAssets.length) exitCode = 1;
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}
process.exit(exitCode);
