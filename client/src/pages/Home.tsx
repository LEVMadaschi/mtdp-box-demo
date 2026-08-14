// Design: Ledger Azul Profundo — conteúdo assimétrico, prioridade visual e decisões em sequência.
import { useMemo, useState } from "react";
import type { ViewKey } from "../App";
import { ArrowLeft, ArrowRight, BarChart3, Calculator, ChevronDown, CreditCard, FileText, Grid2X2, Landmark, LockKeyhole, Newspaper, QrCode, Receipt, Search, ShieldCheck, Sparkles } from "lucide-react";

type Props = { view: ViewKey; onNavigate: (view: ViewKey) => void };

const banks = ["Itaú", "Santander", "Nubank", "PicPay", "Mercado Pago", "Mercantil", "Bradesco", "Inter", "Banco do Brasil", "Caixa", "Sicoob", "PagBank", "C6 Bank", "Sicredi", "Neon", "Porto Seguro", "BV", "BTG", "XP", "Safra", "Banestes", "Banrisul", "Cresol", "PAN", "Digio", "Next", "Agibank", "99 Pay", "BRB"];
const providers = [
  { id: "01", name: "Provedor 01", image: "/manus-storage/provedor01_10c616aa.png", transaction: "R$ 10.000", day: "Ilimitado", featured: true, tag: "PRIORIDADE" },
  { id: "02", name: "Provedor 02", image: "/manus-storage/provedor02_5ab3ae52.png", transaction: "R$ 2.500", day: "Ilimitado", featured: false, tag: "ALTERNATIVA" },
  { id: "03", name: "Provedor 03", image: "/manus-storage/provedor03_cb1a712d.png", transaction: "R$ 9.000", day: "Ilimitado", featured: false, tag: "ALTERNATIVA" },
];

const menu = [
  { id: "painel", label: "Painel", icon: Grid2X2 },
  { id: "pix", label: "PIX", icon: QrCode },
  { id: "boleto", label: "BOLETO", icon: Receipt },
  { id: "ted", label: "TED", icon: Landmark },
  { id: "cartao", label: "Cartão de credito", icon: CreditCard },
  { id: "calculadora", label: "Calculadora", icon: Calculator },
  { id: "noticias", label: "Noticias", icon: Newspaper },
  { id: "admin", label: "Admin", icon: ShieldCheck },
] as const;

export function Sidebar({ active, onNavigate }: { active: ViewKey; onNavigate: (view: ViewKey) => void }) {
  return <nav className="side-nav" aria-label="Navegação principal">{menu.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-item ${active === id ? "active" : ""}`} onClick={() => onNavigate(id)}><Icon size={18} strokeWidth={1.7} /><span>{label}</span>{id === "pix" && <span className="nav-dot" />}</button>)}</nav>;
}

function PageHeading({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: React.ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" />{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{children}</div>;
}

function Dashboard({ onNavigate }: Props) {
  return <>
    <PageHeading eyebrow="Visão geral" title="Painel" description="Acompanhe os principais caminhos da sua operação financeira."><button className="quiet-button"><Search size={15} /> Buscar operação</button></PageHeading>
    <section className="hero-panel dashboard-hero"><div className="hero-copy"><span className="status-pill"><span className="status-dot" /> Ambiente demonstrativo</span><h2>Escolha o caminho de <em>liquidação.</em></h2><p>Selecione um meio de pagamento no menu lateral para iniciar uma nova operação.</p><div className="route-cues"><span><i className="route-node cyan-node" /> Origem</span><span className="route-line" /><span><i className="route-node lime-node" /> Provedor</span><span className="route-line" /><span><i className="route-node blue-node" /> Liquidação</span></div><button className="primary-button" onClick={() => onNavigate("pix")}>Abrir fluxo PIX <ArrowRight size={16} /></button></div><div className="hero-art"><div className="route-map-label route-label-one">PIX / ROTA 01</div><div className="route-map-label route-label-two">PROVEDOR 01 <b>ATIVO</b></div><div className="route-map-line line-one" /><div className="route-map-line line-two" /><div className="route-map-node node-one" /><div className="route-map-node node-two" /><img src="/manus-storage/mtdp-box-payment-abstract_07733fed.png" alt="Mapa abstrato de rota de pagamento" /></div></section>
    <div className="section-label">Atalhos de operação <span>08 módulos disponíveis</span></div>
    <div className="quick-grid">{[{id:"pix",title:"PIX",copy:"Escolha banco e provedor",icon:QrCode,accent:"lime"},{id:"boleto",title:"BOLETO",copy:"Em breve na apresentação",icon:Receipt,accent:"cyan"},{id:"ted",title:"TED",copy:"Em breve na apresentação",icon:Landmark,accent:"blue"},{id:"cartao",title:"Cartão de credito",copy:"Em breve na apresentação",icon:CreditCard,accent:"blue"}].map((item) => { const Icon=item.icon; return <button className="quick-card" key={item.id} onClick={() => onNavigate(item.id as ViewKey)}><div className={`quick-icon ${item.accent}`}><Icon size={19} /></div><div><strong>{item.title}</strong><span>{item.copy}</span></div><ArrowRight size={16} className="card-arrow" /></button>})}</div>
  </>;
}

function PixBanks({ onNavigate }: Props) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => banks.filter((bank) => bank.toLowerCase().includes(query.toLowerCase())), [query]);
  return <>
    <PageHeading eyebrow="Meios de pagamento / PIX" title="Escolha o banco" description="Selecione o banco de origem para continuar com a operação PIX."><div className="secure-note"><LockKeyhole size={15} /><span>Ambiente seguro<br /><b>Dados protegidos</b></span></div></PageHeading>
    <div className="toolbar"><div className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar banco..." aria-label="Buscar banco" /></div><span className="result-count">{filtered.length} bancos disponíveis</span></div>
    <section className="bank-grid">{filtered.map((bank, index) => <button className="bank-card" key={bank} onClick={() => onNavigate("pix-providers" as ViewKey)}><div className="bank-logo" style={{ ["--brand-hue" as string]: `${(index * 27) % 360}` }}><span>{bank.split(" ").map((word) => word[0]).slice(0, 2).join("")}</span></div><strong>{bank}</strong><ArrowRight size={14} /></button>)}</section>
    <div className="info-strip"><Sparkles size={17} /><div><strong>Pronto para escolher</strong><span>O provedor 01 é recomendado como prioridade para esta apresentação.</span></div></div>
  </>;
}

function Providers({ onNavigate }: Props) {
  return <>
    <button className="back-link" onClick={() => onNavigate("pix")}><ArrowLeft size={15} /> Voltar para bancos</button>
    <PageHeading eyebrow="PIX / Banco selecionado" title="Escolha o Provedor" description="Compare as opções disponíveis e selecione o caminho de liquidação."><div className="selected-bank"><div className="bank-logo small"><span>IT</span></div><span>Banco Itaú<br /><b>PIX selecionado</b></span><ChevronDownIcon /></div></PageHeading>
    <section className="provider-list">{providers.map((provider) => <button key={provider.id} className={`provider-card ${provider.featured ? "featured" : ""}`} onClick={() => onNavigate("pix-pdf" as ViewKey)}><div className="provider-image"><img src={provider.image} alt="" /></div><div className="provider-main"><div className="provider-label"><span className="provider-index">0{provider.id}</span><span className={provider.featured ? "priority-tag" : "alternative-tag"}>{provider.tag}</span></div><h3>{provider.name}</h3><p>{provider.featured ? "Maior capacidade por transação para esta rota." : "Opção de contingência para sua operação."}</p></div><div className="provider-limit"><span>Limite por transação</span><strong>{provider.transaction}</strong><small>por dia: {provider.day}</small></div><ArrowRight size={20} className="provider-arrow" /></button>)}</section>
    <div className="limits-table-wrap"><div className="table-heading"><div><span className="eyebrow-line" /><span>Resumo de limites</span></div><span>Valores demonstrativos</span></div><table><thead><tr><th>Provedor</th><th>Por transação</th><th>Por dia</th><th>Status</th></tr></thead><tbody>{providers.map((provider) => <tr key={provider.id}><td><b>{provider.name}</b></td><td>{provider.transaction}</td><td>{provider.day}</td><td><span className="table-status"><span /> Disponível</span></td></tr>)}</tbody></table></div>
  </>;
}

function PdfScreen({ onNavigate }: Props) {
  return <><button className="back-link" onClick={() => onNavigate("pix-providers" as ViewKey)}><ArrowLeft size={15} /> Voltar para provedores</button><PageHeading eyebrow="PIX / Provedor 01" title="Informações da operação" description="Confira o documento antes de seguir com a integração."><div className="doc-chip"><FileText size={16} /><span>PDF gerado<br /><b>01 página</b></span></div></PageHeading><div className="pdf-layout"><section className="pdf-viewer"><div className="pdf-toolbar"><span><FileText size={16} /> MTDP_BOX_PIX_PROVEDOR_01.pdf</span><span>100% <span className="toolbar-divider" /> ⋮</span></div><div className="paper"><div className="paper-brand"><img src="/manus-storage/Logo01_8e972b76.jpg" alt="MTDP BOX" /></div><div className="paper-kicker">DOCUMENTO DE OPERAÇÃO · PIX</div><h2>Rota de liquidação</h2><p className="paper-subtitle">Informações para continuidade do fluxo demonstrativo.</p><div className="paper-rule" /><div className="paper-details"><div><span>Banco de origem</span><strong>Banco Itaú</strong></div><div><span>Provedor selecionado</span><strong>Provedor 01 <i>PRIORIDADE</i></strong></div><div><span>Limite por transação</span><strong>R$ 10.000</strong></div><div><span>Limite diário</span><strong>Ilimitado</strong></div></div><div className="paper-callout"><ShieldCheck size={18} /><div><strong>Operação protegida</strong><span>Os parâmetros apresentados são válidos para esta simulação.</span></div></div><div className="paper-footer"><span>MTDP BOX · CONFIDENCIAL</span><span>01 / 01</span></div></div></section><aside className="pdf-side-card"><div className="side-icon"><FileText size={20} /></div><h3>Documento pronto</h3><p>O PDF concentra os dados da rota escolhida e pode ser revisado antes da próxima etapa.</p><button className="primary-button full" onClick={() => onNavigate("pix")}>Concluir visualização <ArrowRight size={16} /></button><button className="secondary-button full" onClick={() => onNavigate("pix-providers" as ViewKey)}>Trocar provedor</button></aside></div></>;
}

function Placeholder({ title, onNavigate }: { title: string; onNavigate: (view: ViewKey) => void }) { return <div className="placeholder"><div className="placeholder-icon"><BarChart3 size={23} /></div><div className="eyebrow">MÓDULO DE APRESENTAÇÃO</div><h1>{title}</h1><p>Este módulo foi mantido no menu para demonstrar a arquitetura da MTDP BOX. O fluxo PIX é o foco desta versão.</p><button className="primary-button" onClick={() => onNavigate("pix")}>Ir para PIX <ArrowRight size={16} /></button></div>; }
function ChevronDownIcon() { return <ChevronDown size={16} />; }

export default function Home({ view, onNavigate }: Props) {
  if (view === "pix") return <PixBanks view={view} onNavigate={onNavigate} />;
  if (view === "pix-providers") return <Providers view={view} onNavigate={onNavigate} />;
  if (view === "pix-pdf") return <PdfScreen view={view} onNavigate={onNavigate} />;
  if (view === "painel") return <Dashboard view={view} onNavigate={onNavigate} />;
  const title = menu.find((item) => item.id === view)?.label || "Painel";
  return <Placeholder title={title} onNavigate={onNavigate} />;
}
