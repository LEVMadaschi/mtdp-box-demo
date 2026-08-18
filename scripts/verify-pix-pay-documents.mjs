import mysql from "mysql2/promise";

const expected = {
  "Banco do Brasil": "/manus-storage/Passo_a_passo___Banco_do_Brasil_f18bb508.pdf",
  Bradesco: "/manus-storage/Passo_a_passo___Bradesco_39fa56ce.pdf",
  "C6 Bank": "/manus-storage/Passo_a_passo___C6_Bank_f0df595c.pdf",
  Caixa: "/manus-storage/Passo_a_passo___Caixa_295196a4.pdf",
  Inter: "/manus-storage/Passo_a_passo___Inter_ac7746ed.pdf",
  "Itaú": "/manus-storage/Passo_a_passo___Ita_f12488f4.pdf",
  "Mercado Pago": "/manus-storage/Passo_a_passo___Mercado_Pago_5eea08cc.pdf",
  Neon: "/manus-storage/Passo_a_passo___Neon_06090920.pdf",
  Nubank: "/manus-storage/Passo_a_passo___Nubank_d7dab13a.pdf",
  PagBank: "/manus-storage/Passo_a_passo___PagBank_75b0afd7.pdf",
  Sicoob: "/manus-storage/Passo_a_passo___Sicoob_f3fd1649.pdf",
  XP: "/manus-storage/Passo_a_passo___XP_f83d94ec.pdf",
};

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;
try {
  const [rows] = await connection.execute("SELECT settingValue FROM siteSettings WHERE settingKey = 'pixByBank' LIMIT 1");
  const pixByBank = JSON.parse(rows[0]?.settingValue ?? "{}");
  const results = Object.entries(expected).flatMap(([bankName, documentUrl]) => {
    const providers = pixByBank[bankName]?.providers ?? [];
    return providers.map((provider) => ({
      bankName,
      provider: provider.name,
      expected: documentUrl,
      actual: provider?.pdf?.payDocumentName ?? null,
    }));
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
