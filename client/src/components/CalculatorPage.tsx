import { useMemo, useState } from "react";
import { Calculator, ArrowRightLeft } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { convertBrlToUsd, convertUsdToBrl, normalizeCalculatorConfig } from "@shared/calculator";

type Direction = "brl-usd" | "usd-brl";

function brl(value: number) { return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 2 }).format(value); }
function usd(value: number) { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value); }
function parseValue(value: string) { const cleaned = value.trim().replace(/\s/g, ""); const normalized = cleaned.includes(",") ? cleaned.replace(/\./g, "").replace(",", ".") : cleaned.replace(/,/g, ""); const number = Number(normalized.replace(/[^0-9.-]/g, "")); return Number.isFinite(number) && number >= 0 ? number : 0; }

const bases = [100, 200, 500, 1000];

export function CalculatorPage() {
  const query = trpc.content.bootstrap.useQuery();
  const config = normalizeCalculatorConfig(query.data?.calculatorConfig);
  const [direction, setDirection] = useState<Direction>("brl-usd");
  const [input, setInput] = useState("9000");
  const providers = useMemo(() => config.providers.filter((provider) => provider.active && provider.name.trim()), [config.providers]);
  const inputValue = parseValue(input);
  const isBrlToUsd = direction === "brl-usd";
  if (query.isLoading) return <div className="admin-loading"><div className="loading-ring" /><p>Carregando calculadora...</p></div>;
  return <div className="calculator-page calculator-simple-page"><div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" />CALCULADORA</div><h1>Calculadora</h1><p>Escolha a moeda, informe o valor e veja o resultado por provedor.</p></div><Calculator size={22} className="calculator-simple-icon" /></div><section className="calculator-simple-panel"><div className="calculator-simple-switch" role="tablist" aria-label="Direção da conversão"><button className={isBrlToUsd ? "active" : ""} onClick={() => { setDirection("brl-usd"); setInput("9000"); }} role="tab" aria-selected={isBrlToUsd}>Real → Dólar</button><button className={!isBrlToUsd ? "active" : ""} onClick={() => { setDirection("usd-brl"); setInput("1000"); }} role="tab" aria-selected={!isBrlToUsd}>Dólar → Real</button></div><label className="calculator-simple-input">{isBrlToUsd ? "Valor em reais" : "Valor em dólar"}<input inputMode="decimal" value={input} onChange={(event) => setInput(event.target.value)} placeholder={isBrlToUsd ? "Ex.: 9.000,00" : "Ex.: 1.000,00"} /></label><div className="calculator-simple-hint"><ArrowRightLeft size={14} />{isBrlToUsd ? "O resultado será exibido em dólar." : "O resultado será exibido em reais."}</div></section><section className="calculator-simple-table"><div className="calculator-simple-table-head"><div><strong>Resultados por provedor</strong><span>{isBrlToUsd ? "Entrada em BRL · saída em USD" : "Entrada em USD · saída em BRL"}</span></div><span>Valores de referência</span></div><div className="calculator-simple-scroll"><table><thead><tr><th>Provedor</th><th>{isBrlToUsd ? "Resultado em dólar" : "Resultado em reais"}</th>{bases.map((amount) => <th key={amount}>US$ {amount === 1000 ? "1.000" : amount}</th>)}</tr></thead><tbody>{providers.map((provider) => { const result = isBrlToUsd ? usd(convertBrlToUsd(config, provider, inputValue)) : brl(convertUsdToBrl(config, provider, inputValue)); return <tr key={provider.id}><td><div className="calculator-table-provider"><div className="calculator-mini-image">{provider.image ? <img src={provider.image} alt="" /> : <span>{provider.name.slice(0, 2).toUpperCase()}</span>}</div><strong>{provider.name}</strong></div></td><td className="calculator-main-result">{result}</td>{bases.map((amount) => <td key={amount}>{brl(convertUsdToBrl(config, provider, amount))}</td>)}</tr>; })}</tbody></table></div></section><p className="calculator-simple-footnote">As cotações internas não são exibidas. Os valores de referência representam as bases em dólar convertidas para reais.</p></div>;
}
