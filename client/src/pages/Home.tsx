// Design: Ledger Azul Profundo — conteúdo assimétrico, prioridade visual e decisões em sequência.
import { useEffect, useMemo, useRef, useState } from "react";
import { startLogin } from "../const";
import { useAuth } from "../_core/hooks/useAuth";
import { trpc } from "../lib/trpc";
import { toast } from "sonner";
import type { ViewKey } from "../App";
import { ArrowLeft, ArrowRight, BarChart3, Calculator, ChevronDown, CreditCard, FileText, Grid2X2, GripVertical, ImagePlus, KeyRound, Landmark, LayoutPanelTop, LockKeyhole, LogOut, Newspaper, QrCode, Receipt, Search, Settings2, ShieldCheck, Sparkles, UploadCloud } from "lucide-react";

type Props = { view: ViewKey; selectedBank?: string; onNavigate: (view: ViewKey, bank?: string) => void };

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
  const bootstrap = trpc.content.bootstrap.useQuery();
  const iconMap = { grid: Grid2X2, qr: QrCode, receipt: Receipt, landmark: Landmark, card: CreditCard, calculator: Calculator, news: Newspaper, shield: ShieldCheck };
  const items = bootstrap.data?.navigation ?? menu.map((item) => ({ itemKey: item.id, label: item.label, icon: item.id === "painel" ? "grid" : item.id === "pix" ? "qr" : item.id === "boleto" ? "receipt" : item.id === "ted" ? "landmark" : item.id === "cartao" ? "card" : item.id === "calculadora" ? "calculator" : item.id === "noticias" ? "news" : "shield", route: item.id, visible: 1 }));
  const knownRoutes = new Set<ViewKey>(["painel", "pix", "pix-providers", "pix-pdf", "boleto", "ted", "cartao", "calculadora", "noticias", "admin"]);
  return <nav className="side-nav" aria-label="Navegação principal">{items.filter((item) => item.visible).map((item) => { const Icon = iconMap[item.icon as keyof typeof iconMap] ?? Grid2X2; const route = item.route as ViewKey; return <button key={item.itemKey} className={`nav-item ${active === route ? "active" : ""}`} onClick={() => knownRoutes.has(route) ? onNavigate(route) : toast.error(`A rota ${item.route} ainda não possui uma tela publicada.`)}><Icon size={18} strokeWidth={1.7} /><span>{item.label}</span>{route === "pix" && <span className="nav-dot" />}</button>; })}</nav>;
}

function PageHeading({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: React.ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" />{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{children}</div>;
}

function Dashboard({ onNavigate }: Props) {
  const bootstrap = trpc.content.bootstrap.useQuery();
  const panelTitle = bootstrap.data?.settings.panelTitle ?? "Escolha uma rota.";
  const panelDescription = bootstrap.data?.settings.panelDescription ?? "Defina o próximo caminho de liquidação.";
  const siteCopy = bootstrap.data?.siteCopy;
  const shortcutIcons = { qr: QrCode, receipt: Receipt, landmark: Landmark, card: CreditCard, calculator: Calculator };
  const shortcutDefaults = [{id:"pix",title:"PIX",copy:"Escolha banco e provedor",icon:"qr",accent:"lime",meta:"ROTA PRINCIPAL"},{id:"boleto",title:"BOLETO",copy:"Rota de cobrança",icon:"receipt",accent:"cyan",meta:"CONFIGURAÇÃO"},{id:"ted",title:"TED",copy:"Rota bancária",icon:"landmark",accent:"blue",meta:"CONFIGURAÇÃO"},{id:"cartao",title:"Cartão de credito",copy:"Rota de cartão",icon:"card",accent:"blue",meta:"CONFIGURAÇÃO"}];
  const shortcuts = (bootstrap.data?.shortcuts ?? shortcutDefaults).map((item) => ({ ...item, icon: shortcutIcons[item.icon as keyof typeof shortcutIcons] ?? QrCode }));
  const knownRoutes = new Set<ViewKey>(["painel", "pix", "pix-providers", "pix-pdf", "boleto", "ted", "cartao", "calculadora", "noticias", "admin"]);
  return <>
    <PageHeading eyebrow={siteCopy?.panelEyebrow ?? "Visão geral"} title={siteCopy?.panelTitle ?? "Painel"} description={siteCopy?.panelDescription ?? "Acompanhe os principais caminhos da sua operação financeira."}><button className="quiet-button" onClick={() => toast.info("A busca de operações estará disponível quando o catálogo transacional for conectado.")}><Search size={15} /> Buscar operação</button></PageHeading>
    <div className="panel-intro"><div><span className="status-pill"><span className="status-dot" /> Operação ativa</span><h2>{panelTitle.includes(" ") ? <>{panelTitle.split(" ").slice(0, -1).join(" ")} <em>{panelTitle.split(" ").slice(-1)}</em></> : panelTitle}</h2><p>{panelDescription}</p></div><div className="panel-metrics"><span><b>04</b> rotas visíveis</span><span><b>01</b> prioridade ativa</span></div></div>
    <div className="section-label">{siteCopy?.routesLabel ?? "Rotas de pagamento"} <span>{siteCopy?.routesHint ?? "selecione o próximo nó"}</span></div>
    <div className="quick-grid quick-grid-large">{shortcuts.map((item) => { const Icon=item.icon; const shortcutRoute = item.id as ViewKey; return <button className="quick-card" key={item.id} onClick={() => knownRoutes.has(shortcutRoute) ? onNavigate(shortcutRoute) : toast.error(`O atalho ${item.title} ainda não possui uma tela publicada.`)}><div className={`quick-icon ${item.accent}`}><Icon size={24} /></div><div><small>{item.meta}</small><strong>{item.title}</strong><span>{item.copy}</span></div><ArrowRight size={19} className="card-arrow" /></button>})}</div>
  </>;
}

function PixBanks({ onNavigate }: Props) {
  const bootstrap = trpc.content.bootstrap.useQuery();
  const [query, setQuery] = useState("");
  const activeBanks = bootstrap.data?.catalogs.banks ?? banks;
  const bankAssets = bootstrap.data?.bankAssets ?? {};
  const siteCopy = bootstrap.data?.siteCopy;
  const filtered = useMemo(() => activeBanks.filter((bank) => bank.toLowerCase().includes(query.toLowerCase())), [activeBanks, query]);
  return <>
    <PageHeading eyebrow="Meios de pagamento / PIX" title={siteCopy?.pixHeading ?? "Escolha o banco"} description={siteCopy?.pixDescription ?? "Selecione o banco de origem para continuar com a operação PIX."}><div className="secure-note"><LockKeyhole size={15} /><span>Ambiente seguro<br /><b>Dados protegidos</b></span></div></PageHeading>
    <div className="toolbar"><div className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar banco..." aria-label="Buscar banco" /></div><span className="result-count">{filtered.length} bancos disponíveis</span></div>
    <section className="bank-grid">{filtered.map((bank, index) => <button className="bank-card" key={bank} onClick={() => onNavigate("pix-providers" as ViewKey, bank)}><div className="bank-logo" style={{ ["--brand-hue" as string]: `${(index * 27) % 360}` }}>{bankAssets[bank] ? <img src={bankAssets[bank]} alt="" /> : <span>{bank.split(" ").map((word) => word[0]).slice(0, 2).join("")}</span>}</div><strong>{bank}</strong><ArrowRight size={14} /></button>)}</section>
    <div className="info-strip"><Sparkles size={17} /><div><strong>Pronto para escolher</strong><span>O provedor 01 está configurado como prioridade para esta rota.</span></div></div>
  </>;
}

function Providers({ onNavigate, selectedBank = "Itaú" }: Props) {
  const bootstrap = trpc.content.bootstrap.useQuery();
  const bankConfig = bootstrap.data?.pixByBank?.[selectedBank];
  const activeProviders = bankConfig?.providers ?? bootstrap.data?.catalogs.providers ?? providers;
  const siteCopy = bootstrap.data?.siteCopy;
  return <>
    <button className="back-link" onClick={() => onNavigate("pix")}><ArrowLeft size={15} /> Voltar para bancos</button>
    <PageHeading eyebrow={`PIX / ${selectedBank}`} title={siteCopy?.providersHeading ?? "Escolha o Provedor"} description={siteCopy?.providersDescription ?? "Compare as opções disponíveis e selecione o caminho de liquidação."}><div className="selected-bank"><div className="bank-logo small"><span>{selectedBank.split(" ").map((word) => word[0]).slice(0, 2).join("")}</span></div><span>{selectedBank}<br /><b>PIX selecionado</b></span><ChevronDownIcon /></div></PageHeading>
    <section className="provider-list">{activeProviders.map((provider) => <button key={provider.id} className={`provider-card ${provider.featured ? "featured" : ""}`} onClick={() => onNavigate("pix-pdf" as ViewKey)}><div className="provider-image"><img src={provider.image} alt="" /></div><div className="provider-main"><div className="provider-label"><span className="provider-index">0{provider.id}</span><span className={provider.featured ? "priority-tag" : "alternative-tag"}>{provider.tag}</span></div><h3>{provider.name}</h3><p>{provider.featured ? "Maior capacidade por transação para esta rota." : "Opção de contingência para sua operação."}</p></div><div className="provider-limit"><span>Limite por transação</span><strong>{provider.transaction}</strong><small>por dia: {provider.day}</small></div><ArrowRight size={20} className="provider-arrow" /></button>)}</section>
    <div className="limits-table-wrap"><div className="table-heading"><div><span className="eyebrow-line" /><span>Resumo de limites</span></div><span>Catálogo operacional</span></div><table><thead><tr><th>Provedor</th><th>Por transação</th><th>Por dia</th><th>Status</th></tr></thead><tbody>{activeProviders.map((provider) => <tr key={provider.id}><td><b>{provider.name}</b></td><td>{provider.transaction}</td><td>{provider.day}</td><td><span className="table-status"><span /> Disponível</span></td></tr>)}</tbody></table></div>
  </>;
}

function PdfScreen({ onNavigate, selectedBank = "Itaú" }: Props) {
  const bootstrap = trpc.content.bootstrap.useQuery();
  const bankConfig = bootstrap.data?.pixByBank?.[selectedBank];
  const pdf = bankConfig?.pdf ?? bootstrap.data?.catalogs.pdf ?? { title: "Rota de liquidação", subtitle: "Informações para continuidade do fluxo de pagamentos.", documentName: "MTDP_BOX_PIX_PROVEDOR_01.pdf" };
  const pdfLogo = bootstrap.data?.settings["asset.logo"] ?? "/manus-storage/Logo01_8e972b76.jpg";
  const pdfDetails = bankConfig?.pdfDetails ?? bootstrap.data?.pdfDetails ?? { bank: selectedBank, provider: "Provedor 01", transaction: "R$ 10.000", day: "Ilimitado", priority: "PRIORIDADE", calloutTitle: "Operação protegida", calloutText: "Os parâmetros apresentados seguem a rota selecionada." };
  const siteCopy = bootstrap.data?.siteCopy;
  return <><button className="back-link" onClick={() => onNavigate("pix-providers" as ViewKey)}><ArrowLeft size={15} /> Voltar para provedores</button><PageHeading eyebrow={`PIX / ${pdfDetails.provider}`} title={siteCopy?.pdfHeading ?? "Informações da operação"} description={siteCopy?.pdfDescription ?? "Confira o documento antes de seguir com a integração."}><div className="doc-chip"><FileText size={16} /><span>PDF gerado<br /><b>01 página</b></span></div></PageHeading><div className="pdf-layout"><section className="pdf-viewer"><div className="pdf-toolbar"><span><FileText size={16} /> {pdf.documentName}</span><span>100% <span className="toolbar-divider" /> ⋮</span></div><div className="paper"><div className="paper-brand"><img src={pdfLogo} alt="MTDP BOX" /></div><div className="paper-kicker">DOCUMENTO DE OPERAÇÃO · PIX</div><h2>{pdf.title}</h2><p className="paper-subtitle">{pdf.subtitle}</p><div className="paper-rule" /><div className="paper-details"><div><span>Banco de origem</span><strong>{pdfDetails.bank}</strong></div><div><span>Provedor selecionado</span><strong>{pdfDetails.provider} <i>{pdfDetails.priority}</i></strong></div><div><span>Limite por transação</span><strong>{pdfDetails.transaction}</strong></div><div><span>Limite diário</span><strong>{pdfDetails.day}</strong></div></div><div className="paper-callout"><ShieldCheck size={18} /><div><strong>{pdfDetails.calloutTitle}</strong><span>{pdfDetails.calloutText}</span></div></div><div className="paper-footer"><span>MTDP BOX · CONFIDENCIAL</span><span>01 / 01</span></div></div></section><aside className="pdf-side-card"><div className="side-icon"><FileText size={20} /></div><h3>Documento pronto</h3><p>O PDF concentra os dados da rota escolhida e pode ser revisado antes da próxima etapa.</p><button className="primary-button full" onClick={() => onNavigate("pix")}>Concluir visualização <ArrowRight size={16} /></button><button className="secondary-button full" onClick={() => onNavigate("pix-providers" as ViewKey)}>Trocar provedor</button></aside></div></>;
}

function Admin({ onNavigate }: Props) {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const adminData = trpc.content.adminData.useQuery(undefined, { enabled: Boolean(isAuthenticated && user?.role === "admin") });
  const updateSetting = trpc.content.updateSetting.useMutation({ onSuccess: () => adminData.refetch() });
  const updateNavigation = trpc.content.updateNavigation.useMutation({ onSuccess: () => adminData.refetch() });
  const uploadAsset = trpc.content.uploadAsset.useMutation();
  const [panelTitle, setPanelTitle] = useState("");
  const [panelDescription, setPanelDescription] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [navItems, setNavItems] = useState<Array<{ itemKey: string; label: string; icon: string; route: string; displayOrder: number; visible: number }>>([]);
  const [banksText, setBanksText] = useState("");
  const [providerRows, setProviderRows] = useState<Array<{ id: string; name: string; image: string; transaction: string; day: string; featured: boolean; tag: string }>>([]);
  const [pdfTitle, setPdfTitle] = useState("");
  const [pdfSubtitle, setPdfSubtitle] = useState("");
  const [pdfDocumentName, setPdfDocumentName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [siteCopyJson, setSiteCopyJson] = useState("{}");
  const [shortcutJson, setShortcutJson] = useState("[]");
  const [pdfDetailsJson, setPdfDetailsJson] = useState("{}");
  const [bankAssetsJson, setBankAssetsJson] = useState("{}");
  const [pixByBankJson, setPixByBankJson] = useState("{}");
  const [uploadTarget, setUploadTarget] = useState("logo");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (adminData.data) {
      setPanelTitle(adminData.data.settings.panelTitle ?? "");
      setPanelDescription(adminData.data.settings.panelDescription ?? "");
      setNavItems(adminData.data.navigation.map((item) => ({ itemKey: item.itemKey, label: item.label, icon: item.icon, route: item.route, displayOrder: item.displayOrder, visible: item.visible })));
      setBanksText(adminData.data.catalogs.banks.join(", "));
      setProviderRows(adminData.data.catalogs.providers);
      setPdfTitle(adminData.data.catalogs.pdf.title);
      setPdfSubtitle(adminData.data.catalogs.pdf.subtitle);
      setPdfDocumentName(adminData.data.catalogs.pdf.documentName);
      setLogoUrl(adminData.data.settings["asset.logo"] ?? "");
      setSiteCopyJson(JSON.stringify(adminData.data.siteCopy, null, 2));
      setShortcutJson(JSON.stringify(adminData.data.shortcuts, null, 2));
      setPdfDetailsJson(JSON.stringify(adminData.data.pdfDetails, null, 2));
      setBankAssetsJson(JSON.stringify(adminData.data.bankAssets, null, 2));
      setPixByBankJson(JSON.stringify(adminData.data.pixByBank, null, 2));
    }
  }, [adminData.data]);

  if (loading) return <div className="admin-loading"><div className="loading-ring" /><p>Verificando sessão segura...</p></div>;
  if (!isAuthenticated) return <div className="admin-login"><div className="admin-login-art"><div className="admin-orbit orbit-one" /><div className="admin-orbit orbit-two" /><KeyRound size={32} /></div><div className="eyebrow">ÁREA RESTRITA</div><h1>Acessar Admin</h1><p>Use sua conta autorizada para gerenciar o conteúdo e a estrutura da MTDP BOX.</p><button className="primary-button full" onClick={startLogin}>Entrar com autenticação segura <ArrowRight size={16} /></button><div className="secure-login-note"><ShieldCheck size={15} /><span>Acesso protegido por sessão e permissões de administrador.</span></div></div>;
  if (user?.role !== "admin") return <div className="admin-login"><div className="admin-login-art"><ShieldCheck size={32} /></div><div className="eyebrow">ACESSO NEGADO</div><h1>Permissão necessária</h1><p>Sua conta está autenticada, mas não possui a função de administrador.</p><button className="secondary-button full" onClick={() => logout()}>Sair da conta <LogOut size={15} /></button></div>;
  const saveContent = async () => { await updateSetting.mutateAsync({ key: "panelTitle", value: panelTitle }); await updateSetting.mutateAsync({ key: "panelDescription", value: panelDescription }); await updateSetting.mutateAsync({ key: "asset.logo", value: logoUrl }); setSavedMessage("Conteúdo e identidade salvos com sucesso."); setTimeout(() => setSavedMessage(""), 2400); };
  const saveCatalog = async () => { try { JSON.parse(siteCopyJson); JSON.parse(shortcutJson); JSON.parse(pdfDetailsJson); JSON.parse(bankAssetsJson); JSON.parse(pixByBankJson); } catch { setSavedMessage("Revise o JSON dos campos avançados antes de salvar."); return; } await updateSetting.mutateAsync({ key: "catalogBanks", value: JSON.stringify(banksText.split(",").map((bank) => bank.trim()).filter(Boolean)) }); await updateSetting.mutateAsync({ key: "catalogProviders", value: JSON.stringify(providerRows) }); await updateSetting.mutateAsync({ key: "catalogPdf", value: JSON.stringify({ title: pdfTitle, subtitle: pdfSubtitle, documentName: pdfDocumentName }) }); await updateSetting.mutateAsync({ key: "pdfDetails", value: pdfDetailsJson }); await updateSetting.mutateAsync({ key: "shortcutCatalog", value: shortcutJson }); await updateSetting.mutateAsync({ key: "siteCopy", value: siteCopyJson }); await updateSetting.mutateAsync({ key: "bankAssets", value: bankAssetsJson }); await updateSetting.mutateAsync({ key: "pixByBank", value: pixByBankJson }); setSavedMessage("Catálogo, textos, atalhos e documento salvos com sucesso."); setTimeout(() => setSavedMessage(""), 2400); };
  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; if (!file) return; const base64 = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(",")[1] ?? ""); reader.onerror = reject; reader.readAsDataURL(file); }); const result = await uploadAsset.mutateAsync({ assetKey: uploadTarget, fileName: file.name, mimeType: file.type || "application/octet-stream", base64 }); if (uploadTarget === "logo") setLogoUrl(result.url); else if (uploadTarget.startsWith("provider-")) setProviderRows((rows) => rows.map((row) => row.id === uploadTarget.replace("provider-", "") ? { ...row, image: result.url } : row)); setSavedMessage("Ativo enviado e associado ao site."); setTimeout(() => setSavedMessage(""), 2400); };
  const saveNav = async () => { await updateNavigation.mutateAsync({ items: navItems }); setSavedMessage("Menu atualizado com sucesso."); setTimeout(() => setSavedMessage(""), 2400); };
  const moveFirstItemDown = async () => { if (navItems.length < 2) return; const ordered = navItems.map((item, index) => ({ ...item, displayOrder: index === 0 ? 1 : index === 1 ? 0 : index })); setNavItems(ordered); await updateNavigation.mutateAsync({ items: ordered }); setSavedMessage("Ordem atualizada."); setTimeout(() => setSavedMessage(""), 2400); };
  return <div className="admin-console"><div className="admin-console-head"><div><div className="eyebrow"><span className="eyebrow-line" />CONSOLE ADMINISTRATIVO</div><h1>Administração</h1><p>Controle persistente do conteúdo e da estrutura do site.</p></div><button className="secondary-button" onClick={() => logout()}><LogOut size={15} /> Sair</button></div><div className="admin-status"><div className="admin-user"><div className="avatar">{(user.name ?? "AD").slice(0, 2).toUpperCase()}</div><div><strong>{user.name ?? user.email ?? "Administrador"}</strong><span>{user.email ?? "Sessão autenticada"} · administrador</span></div></div><span className="table-status"><span /> Sessão segura</span></div><div className="admin-editor-card"><div className="editor-heading"><div><span className="tool-kicker">CONTEÚDO DO PAINEL</span><h3>Textos principais</h3></div><button className="primary-button" onClick={saveContent} disabled={updateSetting.isPending}>{updateSetting.isPending ? "Salvando..." : "Salvar alterações"}</button></div><label>Título<input value={panelTitle} onChange={(event) => setPanelTitle(event.target.value)} /></label><label>Descrição<textarea value={panelDescription} onChange={(event) => setPanelDescription(event.target.value)} rows={3} /></label>{savedMessage && <div className="save-confirmation"><ShieldCheck size={15} /> {savedMessage}</div>}</div><div className="admin-nav-editor"><div className="editor-heading"><div><span className="tool-kicker">MENU LATERAL</span><h3>Itens de navegação</h3></div><button className="secondary-button" onClick={saveNav} disabled={updateNavigation.isPending}><Settings2 size={15} /> Salvar menu</button></div>{navItems.map((item, index) => <div className="nav-editor-row" key={item.itemKey}><span className="nav-order">{String(index + 1).padStart(2, "0")}</span><input value={item.label} onChange={(event) => setNavItems((current) => current.map((entry) => entry.itemKey === item.itemKey ? { ...entry, label: event.target.value } : entry))} /><input className="nav-meta-input" value={item.icon} onChange={(event) => setNavItems((current) => current.map((entry) => entry.itemKey === item.itemKey ? { ...entry, icon: event.target.value } : entry))} aria-label={`Ícone de ${item.label}`} /><input className="nav-meta-input" value={item.route} onChange={(event) => setNavItems((current) => current.map((entry) => entry.itemKey === item.itemKey ? { ...entry, route: event.target.value } : entry))} aria-label={`Rota de ${item.label}`} /><label className="visibility-toggle"><input type="checkbox" checked={Boolean(item.visible)} onChange={(event) => setNavItems((current) => current.map((entry) => entry.itemKey === item.itemKey ? { ...entry, visible: event.target.checked ? 1 : 0 } : entry))} /> visível</label></div>)}</div><div className="admin-editor-card"><div className="editor-heading"><div><span className="tool-kicker">IDENTIDADE VISUAL</span><h3>Logo e ativos principais</h3></div><button className="secondary-button" onClick={() => { setUploadTarget("logo"); fileInput.current?.click(); }} disabled={uploadAsset.isPending}><UploadCloud size={15} /> Enviar logo</button></div><label>URL da logo<input value={logoUrl} onChange={(event) => setLogoUrl(event.target.value)} placeholder="URL do ativo armazenado" /></label><div className="asset-actions"><button className="secondary-button" onClick={() => { setUploadTarget("provider-01"); fileInput.current?.click(); }}>Imagem Provedor 01</button><button className="secondary-button" onClick={() => { setUploadTarget("provider-02"); fileInput.current?.click(); }}>Imagem Provedor 02</button><button className="secondary-button" onClick={() => { setUploadTarget("provider-03"); fileInput.current?.click(); }}>Imagem Provedor 03</button></div></div><div className="admin-editor-card"><div className="editor-heading"><div><span className="tool-kicker">CATÁLOGO PIX</span><h3>Bancos, provedores e limites</h3></div><button className="primary-button" onClick={saveCatalog} disabled={updateSetting.isPending}>{updateSetting.isPending ? "Salvando..." : "Salvar catálogo"}</button></div><label>Bancos disponíveis<input value={banksText} onChange={(event) => setBanksText(event.target.value)} /></label><div className="provider-admin-grid">{providerRows.map((provider) => <div className="provider-admin-row" key={provider.id}><div className="provider-admin-title"><b>{provider.name}</b><label><input type="checkbox" checked={provider.featured} onChange={(event) => setProviderRows((rows) => rows.map((row) => row.id === provider.id ? { ...row, featured: event.target.checked, tag: event.target.checked ? "PRIORIDADE" : "ALTERNATIVA" } : row))} /> prioridade</label></div><input value={provider.name} onChange={(event) => setProviderRows((rows) => rows.map((row) => row.id === provider.id ? { ...row, name: event.target.value } : row))} placeholder="Nome" /><div className="provider-admin-fields"><input value={provider.transaction} onChange={(event) => setProviderRows((rows) => rows.map((row) => row.id === provider.id ? { ...row, transaction: event.target.value } : row))} placeholder="Por transação" /><input value={provider.day} onChange={(event) => setProviderRows((rows) => rows.map((row) => row.id === provider.id ? { ...row, day: event.target.value } : row))} placeholder="Por dia" /></div></div>)}</div><label>Título do documento<input value={pdfTitle} onChange={(event) => setPdfTitle(event.target.value)} /></label><label>Descrição do documento<textarea value={pdfSubtitle} onChange={(event) => setPdfSubtitle(event.target.value)} rows={2} /></label><label>Nome do arquivo PDF<input value={pdfDocumentName} onChange={(event) => setPdfDocumentName(event.target.value)} /></label><label>Textos de todas as telas (JSON)<textarea value={siteCopyJson} onChange={(event) => setSiteCopyJson(event.target.value)} rows={8} /></label><label>Atalhos do Painel (JSON)<textarea value={shortcutJson} onChange={(event) => setShortcutJson(event.target.value)} rows={8} /></label><label>Detalhes do PDF (JSON)<textarea value={pdfDetailsJson} onChange={(event) => setPdfDetailsJson(event.target.value)} rows={8} /></label><label>Imagens dos bancos por nome (JSON)<textarea value={bankAssetsJson} onChange={(event) => setBankAssetsJson(event.target.value)} rows={6} /></label><label>Configuração PIX independente por banco (JSON)<textarea value={pixByBankJson} onChange={(event) => setPixByBankJson(event.target.value)} rows={14} /></label></div><div className="admin-tools"><section className="admin-tool-card"><div className="tool-icon"><LayoutPanelTop size={20} /></div><div><span className="tool-kicker">ESTRUTURA</span><h3>Organizar navegação</h3><p>Altere a ordem dos itens persistidos no menu lateral.</p></div><button className="secondary-button" onClick={moveFirstItemDown} disabled={updateNavigation.isPending}><GripVertical size={15} /> Trocar ordem</button></section><section className="admin-tool-card"><div className="tool-icon lime-tool"><ImagePlus size={20} /></div><div><span className="tool-kicker">CONTEÚDO</span><h3>Logo e imagens</h3><p>Envie um novo ativo para o armazenamento seguro e vincule-o ao site.</p></div><button className="secondary-button" onClick={() => fileInput.current?.click()} disabled={uploadAsset.isPending}><UploadCloud size={15} /> {uploadAsset.isPending ? "Enviando..." : "Enviar arquivo"}</button><input ref={fileInput} className="hidden-file-input" type="file" accept="image/*,.pdf" onChange={handleUpload} /></section></div><div className="admin-note"><ShieldCheck size={17} /><p><strong>Admin real ativo.</strong> Alterações de texto, ordem e arquivos são enviadas ao servidor e persistidas para usuários autorizados.</p></div></div>;
}

function Placeholder({ title, onNavigate }: { title: string; onNavigate: (view: ViewKey) => void }) { return <div className="placeholder"><div className="placeholder-icon"><BarChart3 size={23} /></div><div className="eyebrow">MÓDULO EM CONFIGURAÇÃO</div><h1>{title}</h1><p>Esta rota está preparada no menu e aguarda a configuração das regras operacionais e integrações correspondentes.</p><button className="primary-button" onClick={() => onNavigate("pix")}>Ir para PIX <ArrowRight size={16} /></button></div>; }
function ChevronDownIcon() { return <ChevronDown size={16} />; }

export default function Home({ view, selectedBank, onNavigate }: Props) {
  if (view === "pix") return <PixBanks view={view} onNavigate={onNavigate} />;
  if (view === "pix-providers") return <Providers view={view} selectedBank={selectedBank} onNavigate={onNavigate} />;
  if (view === "pix-pdf") return <PdfScreen view={view} selectedBank={selectedBank} onNavigate={onNavigate} />;
  if (view === "painel") return <Dashboard view={view} onNavigate={onNavigate} />;
  if (view === "admin") return <Admin view={view} onNavigate={onNavigate} />;
  const title = menu.find((item) => item.id === view)?.label || "Painel";
  return <Placeholder title={title} onNavigate={onNavigate} />;
}
