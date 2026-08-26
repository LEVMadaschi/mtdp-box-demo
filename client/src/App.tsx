// Design: Ledger Azul Profundo — estrutura persistente, navegação operacional e acentos funcionais.
import { useEffect, useState } from "react";
import { useAuth } from "./_core/hooks/useAuth";
import { trpc } from "./lib/trpc";
import { Bell, ChevronDown, Menu, Moon, Sun } from "lucide-react";
import { toast } from "sonner";
import { resolvePixProvider } from "@shared/pix-routing";
import Home, { Sidebar } from "./pages/Home";

export type ViewKey = "painel" | "pix" | "pix-providers" | "pix-pdf" | "boleto" | "boleto-banks" | "boleto-providers" | "ted" | "ted-banks" | "ted-providers" | "cartao" | "cartao-banks" | "cartao-providers" | "module-pdf" | "calculadora" | "bin" | "noticias" | "admin";
type ModuleKey = "boleto" | "ted" | "cartao";

function formatNewsPreviewDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(value));
}

export function newsKindLabel(kind: string) {
  if (kind === "provider-offline") return "FORA DO AR";
  if (kind === "provider-online") return "RESTABELECIDO";
  return "COMUNICADO";
}
type RouteState = { view: ViewKey; selectedBank?: string; selectedProviderId?: string; selectedProviderRoute?: string; selectedModuleOptionId?: string; selectedModuleRoute?: string; selectedModuleKey?: ModuleKey };

export function parseRoute(path: string, data: any): RouteState {
  const cleanPath = path.replace(/\/+$/, "") || "/";
  if (cleanPath === "/" || cleanPath === "/painel") return { view: "painel" };
  if (cleanPath === "/pix") return { view: "pix" };
  if (cleanPath === "/calculadora") return { view: "calculadora" };
  if (cleanPath === "/bin") return { view: "bin" };
  if (cleanPath === "/noticias") return { view: "noticias" };
  if (cleanPath === "/admin") return { view: "admin" };

  const pixMatch = cleanPath.match(/^\/pix\/([^/]+)\/([^/]+)$/);
  if (pixMatch) {
    const bank = decodeURIComponent(pixMatch[1]);
    const route = decodeURIComponent(pixMatch[2]);
    const provider = resolvePixProvider(data.pixByBank, bank, route);
    return provider ? { view: "pix-pdf", selectedBank: bank, selectedProviderId: provider.id, selectedProviderRoute: route } : { view: "pix" };
  }
  const pixBankMatch = cleanPath.match(/^\/pix\/([^/]+)$/);
  if (pixBankMatch) return { view: "pix-providers", selectedBank: decodeURIComponent(pixBankMatch[1]) };

  const moduleRootMatch = cleanPath.match(/^\/(boleto|ted|cartao)$/);
  if (moduleRootMatch) {
    const module = moduleRootMatch[1] as ModuleKey;
    return { view: `${module}-banks` as ViewKey, selectedModuleKey: module };
  }
  const moduleRouteMatch = cleanPath.match(/^\/(boleto|ted|cartao)\/([^/]+)\/([^/]+)$/);
  if (moduleRouteMatch) {
    const module = moduleRouteMatch[1] as ModuleKey;
    const bank = decodeURIComponent(moduleRouteMatch[2]);
    const route = decodeURIComponent(moduleRouteMatch[3]);
    const option = data.paymentModules?.[module]?.banks?.[bank]?.providers?.find((item: any) => item.route === route);
    return option ? { view: "module-pdf", selectedModuleKey: module, selectedBank: bank, selectedModuleOptionId: option.id, selectedModuleRoute: route } : { view: `${module}-banks` as ViewKey, selectedModuleKey: module };
  }
  const moduleBankMatch = cleanPath.match(/^\/(boleto|ted|cartao)\/([^/]+)$/);
  if (moduleBankMatch) {
    const module = moduleBankMatch[1] as ModuleKey;
    return { view: `${module}-providers` as ViewKey, selectedModuleKey: module, selectedBank: decodeURIComponent(moduleBankMatch[2]) };
  }
  return { view: "painel" };
}

export default function App() {
  const [view, setView] = useState<ViewKey>("painel");
  const [selectedBank, setSelectedBank] = useState("Itaú");
  const [selectedProviderId, setSelectedProviderId] = useState("01");
  const [selectedProviderRoute, setSelectedProviderRoute] = useState("provedor-01");
  const [selectedModuleOptionId, setSelectedModuleOptionId] = useState("");
  const [selectedModuleKey, setSelectedModuleKey] = useState<ModuleKey>("boleto");
  const [selectedModuleRoute, setSelectedModuleRoute] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [newsMenuOpen, setNewsMenuOpen] = useState(false);
  const { user } = useAuth();
  const content = trpc.content.bootstrap.useQuery();
  const [newsSeenAt, setNewsSeenAt] = useState(() => localStorage.getItem("mtdp-box-news-seen-at") ?? "");
  const newsItems = content.data?.news ?? [];
  const unreadNewsCount = newsItems.filter((item: any) => !newsSeenAt || Date.parse(item.createdAt) > Date.parse(newsSeenAt)).length;
  const logoUrl = content.data?.settings["asset.logo"] || "/manus-storage/Logo01_8e972b76.jpg";

  const applyRoute = (path: string) => {
    if (!content.data) return;
    const state = parseRoute(path, content.data);
    setView(state.view);
    if (state.selectedBank) setSelectedBank(state.selectedBank);
    if (state.selectedProviderId) setSelectedProviderId(state.selectedProviderId);
    if (state.selectedProviderRoute) setSelectedProviderRoute(state.selectedProviderRoute);
    if (state.selectedModuleOptionId) setSelectedModuleOptionId(state.selectedModuleOptionId);
    if (state.selectedModuleRoute) setSelectedModuleRoute(state.selectedModuleRoute);
    if (state.selectedModuleKey) setSelectedModuleKey(state.selectedModuleKey);
  };

  useEffect(() => { applyRoute(window.location.pathname); }, [content.data]);
  useEffect(() => {
    const onPopState = () => applyRoute(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [content.data]);

  const markNewsSeen = () => {
    const latest = newsItems[0]?.createdAt ?? new Date().toISOString();
    localStorage.setItem("mtdp-box-news-seen-at", latest);
    setNewsSeenAt(latest);
  };

  const openNewsMenu = () => {
    setNewsMenuOpen((isOpen) => !isOpen);
    if (!newsMenuOpen && unreadNewsCount) markNewsSeen();
  };

  const openNewsCenter = () => {
    setNewsMenuOpen(false);
    navigate("noticias");
  };

  const navigate = (next: ViewKey, bank?: string, providerId?: string, providerRoute?: string) => {
    const module = next.startsWith("boleto") ? "boleto" : next.startsWith("ted") ? "ted" : next.startsWith("cartao") ? "cartao" : selectedModuleKey;
    setView(next);
    setMobileOpen(false);
    if (module === "boleto" || module === "ted" || module === "cartao") setSelectedModuleKey(module);
    if (bank) setSelectedBank(bank);
    if (providerId) { setSelectedProviderId(providerId); setSelectedModuleOptionId(providerId); }
    if (providerRoute) { setSelectedProviderRoute(providerRoute); setSelectedModuleRoute(providerRoute); }
    let url = "/";
    if (next === "pix") url = "/pix";
    else if (next === "pix-providers" && bank) url = `/pix/${encodeURIComponent(bank)}`;
    else if (next === "pix-pdf" && bank && providerRoute) url = `/pix/${encodeURIComponent(bank)}/${encodeURIComponent(providerRoute)}`;
    else if ((module === "boleto" || module === "ted" || module === "cartao") && (next.endsWith("-banks") || next === module)) url = `/${module}`;
    else if ((module === "boleto" || module === "ted" || module === "cartao") && next.endsWith("-providers") && bank) url = `/${module}/${encodeURIComponent(bank)}`;
    else if (next === "module-pdf" && bank && providerRoute) url = `/${module}/${encodeURIComponent(bank)}/${encodeURIComponent(providerRoute)}`;
    else if (next === "bin") url = "/bin";
    else if (next !== "painel") url = `/${next}`;
    window.history.pushState({}, "", url);
  };

  return <div className={`${darkMode ? "app-shell dark-shell" : "app-shell light-shell"} ${sidebarCollapsed ? "sidebar-is-collapsed" : ""}`}>
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""} ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      <div className="brand-lockup"><img src={logoUrl} alt="MTDP BOX" className="brand-logo" /><div className="brand-wordmark">MTDP <span>BOX</span></div></div>
      <button className="collapse-menu" onClick={() => { setMobileOpen(false); setSidebarCollapsed((value) => !value); }} aria-label={sidebarCollapsed ? "Expandir menu" : "Recolher menu"} title={sidebarCollapsed ? "Expandir menu" : "Recolher menu"} style={{fontSize: '18px'}}><span className="collapse-chevron" style={{fontSize: '18px'}}>{sidebarCollapsed ? "›" : "‹"}</span><span className="collapse-label" style={{fontSize: '18px'}}>{sidebarCollapsed ? "Expandir menu" : "Recolher menu"}</span></button>
      <Sidebar active={view} activeModuleKey={selectedModuleKey} onNavigate={navigate} />
      <div className="sidebar-footer"><div className="learning-card developer-credit"><span className="rocket">✦</span><div><small className="credit-label">DESENVOLVIDO POR</small><strong className="credit-name">Eduardo Vulcanis</strong><p className="credit-role">TL METODOS DE PAGO</p></div></div><div className="profile-row"><div className="avatar">{(user?.name ?? "MT").slice(0, 2).toUpperCase()}</div><div><strong>{user?.name ?? "Visitante"}</strong><span>{user?.role === "admin" ? "Administrador" : "Acesso público"}</span></div><button aria-label="Mais opções">•••</button></div></div>
    </aside>
    <div className="main-shell"><header className="topbar"><button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Abrir menu"><Menu size={20} /></button><div className="email">{user?.email ?? "Acesso público MTDP BOX"}</div><div className="top-actions"><button className="locale" onClick={() => toast.info("Idioma atual: Português")}>PT&nbsp; Português <ChevronDown size={13} /></button><button onClick={() => setDarkMode((value) => !value)} aria-label="Alternar tema">{darkMode ? <Moon size={18} /> : <Sun size={18} />}</button><div className="notification-wrap"><button className={`bell ${unreadNewsCount ? "has-unread-news" : ""}`} onClick={openNewsMenu} aria-expanded={newsMenuOpen} aria-haspopup="true" aria-label={unreadNewsCount ? `${unreadNewsCount} notícias pendentes` : "Notificações"}><Bell size={17} />{unreadNewsCount > 0 && <span className="notification-badge" aria-hidden="true">{unreadNewsCount > 9 ? "9+" : unreadNewsCount}</span>}</button>{newsMenuOpen && <div className="notification-dropdown" role="dialog" aria-label="Prévia das notícias"><div className="notification-dropdown-head"><div><span className="notification-kicker">CENTRAL OPERACIONAL</span><strong>Últimas notícias</strong></div>{unreadNewsCount > 0 && <span className="notification-unread-label">{unreadNewsCount} pendente{unreadNewsCount > 1 ? "s" : ""}</span>}</div>{newsItems.length === 0 ? <div className="notification-empty">Nenhuma notícia publicada.</div> : <div className="notification-preview-list">{newsItems.slice(0, 4).map((item: any) => <button className="notification-preview" key={item.id} onClick={openNewsCenter}><span className={`notification-preview-dot ${item.kind === "provider-offline" ? "offline" : item.kind === "provider-online" ? "online" : "announcement"}`} /><span className="notification-preview-copy"><strong>{item.title}</strong><small><b>{newsKindLabel(item.kind)}</b> · {formatNewsPreviewDate(item.createdAt)}</small></span><span className="notification-preview-arrow">›</span></button>)}</div>}<button className="notification-see-all" onClick={openNewsCenter}>Ver todas as notícias <span>→</span></button></div>}</div><div className="mini-avatar">{(user?.name ?? "MT").slice(0, 2).toUpperCase()}</div></div></header><main className="content"><Home view={view} selectedBank={selectedBank} selectedProviderId={selectedProviderId} selectedProviderRoute={selectedProviderRoute} selectedModuleOptionId={selectedModuleOptionId} selectedModuleRoute={selectedModuleRoute} selectedModuleKey={selectedModuleKey} onNavigate={navigate} /></main></div>
  </div>;
}
