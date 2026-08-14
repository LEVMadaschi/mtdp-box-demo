import { Calculator, RefreshCw } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { calculateAll, normalizeCalculatorConfig } from "@shared/calculator";

function money(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 2 }).format(value);
}

function usd(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value);
}

function decimal(value: number) {
  return new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(value);
}

export function CalculatorPage() {
  const query = trpc.content.bootstrap.useQuery();
  const config = normalizeCalculatorConfig(query.data?.calculatorConfig);
  const results = calculateAll(config);
  if (query.isLoading) return <div className="admin-loading"><div className="loading-ring" /><p>Carregando regras da calculadora...</p></div>;
  return <div className="calculator-page">
    <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" />OPERAÇÃO / CALCULADORA</div><h1>{config.title}</h1><p>{config.description}</p></div><div className="calculator-chip"><Calculator size={18} /><span>Regras ativas<br /><b>{results.length} provedores</b></span></div></div>
    <div className="calculator-input-panel"><div><span className="tool-kicker">PARÂMETROS DA PLANILHA</span><h2>Base de conversão</h2><p>Os valores são calculados a partir das regras configuradas no Admin.</p></div><div className="calculator-bases"><div><span>Base em dólar</span><strong>{usd(config.baseUsd)}</strong></div><div><span>Base em reais</span><strong>{money(config.baseBrl)}</strong></div><div><span>Referência de mercado</span><strong>R$ {decimal(config.references.market)}</strong></div></div></div>
    <section className="calculator-table-wrap"><div className="table-heading"><div><span className="eyebrow-line" /><span>Resultado por provedor</span></div><span>{config.amountLabel}</span></div><div className="calculator-table-scroll"><table><thead><tr><th>Provedor</th><th>{config.rateLabel}</th><th>Base {usd(config.baseUsd)}</th><th>Base {money(config.baseBrl)}</th>{config.amounts.map((amount) => <th key={amount}>{money(amount)}</th>)}</tr></thead><tbody>{results.map((result) => <tr key={result.providerId}><td><strong>{result.providerName}</strong></td><td>R$ {decimal(result.rate)}</td><td>{money(result.baseUsdValue)}</td><td>{money(result.baseBrlValue)}</td>{result.amounts.map((item) => <td key={item.amount}>{money(item.value)}</td>)}</tr>)}</tbody></table></div></section>
    <div className="calculator-note"><RefreshCw size={16} /><span>A coluna de taxa e os multiplicadores seguem as regras editáveis da planilha. Atualizações feitas pelo Admin refletem após salvar.</span></div>
  </div>;
}
