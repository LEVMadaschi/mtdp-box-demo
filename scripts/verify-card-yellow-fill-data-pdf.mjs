import mysql from "mysql2/promise";

const expectedDocument = "/manus-storage/Como_preencher_os_dados_do_Cart_o_Amarelo_4506672d.pdf";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada.");

const connection = await mysql.createConnection(process.env.DATABASE_URL);
let exitCode = 0;

try {
  const [rows] = await connection.execute(
    "SELECT settingValue FROM siteSettings WHERE settingKey = 'paymentModules' LIMIT 1"
  );
  const banks = JSON.parse(rows[0]?.settingValue ?? "{}").cartao?.banks ?? {};
  const results = Object.entries(banks).map(([bankName, bank]) => {
    const provider = (Array.isArray(bank?.providers) ? bank.providers : []).find(
      (item) => String(item?.name ?? "").trim().toUpperCase() === "CARTÃO AMARELO"
    );
    return { bankName, document: provider?.pdf?.fillDataDocumentName ?? null };
  });
  const missing = results.filter((item) => item.document === null).map((item) => item.bankName);
  const wrong = results.filter((item) => item.document !== null && item.document !== expectedDocument).map((item) => item.bankName);
  const matching = results.filter((item) => item.document === expectedDocument).length;
  console.log(JSON.stringify({ totalBanks: results.length, matching, missing, wrong }));
  if (missing.length || wrong.length) exitCode = 1;
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  connection.destroy();
}

process.exit(exitCode);
