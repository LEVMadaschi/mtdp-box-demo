// Design: Ledger Azul Profundo — estrutura persistente, navegação operacional e acentos funcionais.
import { useEffect, useState } from "react";
import { useAuth } from "./_core/hooks/useAuth";
import { trpc } from "./lib/trpc";
import { Bell, ChevronDown, Menu, Moon, Search, Sun } from "lucide-react";
import { toast } from "sonner";
import { resolvePixProvider } from "@shared/pix-routing";
import Home, { Sidebar } from "./pages/Home";

export type ViewKey = "painel" | "pix" | "pix-providers" | "pix-pdf" | "boleto" | "boleto-options" | "ted" | "ted-options" | "cartao" | "cartao-options" | "module-pdf" | "calculadora" | "noticias" | "admin";
export default function App() {
  const [view, setView] = useState<ViewKey>("painel");
  const [selectedBank, setSelectedBank] = useState("Itaú");
  const [selectedProviderId, setSelectedProviderId] = useState("01");
  const [selectedProviderRoute, setSelectedProviderRoute] = useState("provedor-01");
  const [selectedModuleOptionId, setSelectedModuleOptionId] = useState("");
  const [selectedModuleRoute, setSelectedModuleRoute] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const { user } = useAuth();
  const content = trpc.content.bootstrap.useQuery();
  const logoUrl = content.data?.settings["asset.logo"] || "/manus-storage/Logo01_8e972b76.jpg";
  useEffect(() => {
    if (!content.data) return;
    const path = window.location.pathname;
    const pixMatch = path.match(/^\/pix\/([^/]+)\/([^/]+)$/);
    if (pixMatch) {
      const bank = decodeURIComponent(pixMatch[1]);
      const route = decodeURIComponent(pixMatch[2]);
      const provider = resolvePixProvider(content.data.pixByBank, bank, route);
      if (provider) { setSelectedBank(bank); setSelectedProviderId(provider.id); setSelectedProviderRoute(route); setView("pix-pdf"); return; }
    }
    if (path === "/boleto" || path === "/ted" || path === "/cartao") { setView(`${path.slice(1)}-options` as ViewKey); return; }
    const moduleMatch = path.match(/^\/(boleto|ted|cartao)\/([^/]+)$/);
    if (moduleMatch) {
      const module = moduleMatch[1] as "boleto" | "ted" | "cartao";
      const route = decodeURIComponent(moduleMatch[2]);
      const option = content.data.paymentModules?.[module]?.options?.find((o: any) => o.route === route);
      if (option) { setSelectedBank(module); setSelectedModuleOptionId(option.id); setSelectedModuleRoute(route); setView("module-pdf"); return; }
    }
  }, [content.data]);
  useEffect(() => {
    const onPopState = () => {
      if (!content.data) { setView("painel"); return; }
      const path = window.location.pathname;
      const pixMatch = path.match(/^\/pix\/([^/]+)\/([^/]+)$/);
      if (pixMatch) {
        const bank = decodeURIComponent(pixMatch[1]);
        const route = decodeURIComponent(pixMatch[2]);
        const provider = resolvePixProvider(content.data.pixByBank, bank, route);
        if (provider) { setSelectedBank(bank); setSelectedProviderId(provider.id); setSelectedProviderRoute(route); setView("pix-pdf"); return; }
      }
      if (path === "/boleto" || path === "/ted" || path === "/cartao") { setView(`${path.slice(1)}-options` as ViewKey); return; }
    const moduleMatch = path.match(/^\/(boleto|ted|cartao)\/([^/]+)$/);
      if (moduleMatch) {
        const module = moduleMatch[1] as "boleto" | "ted" | "cartao";
        const route = decodeURIComponent(moduleMatch[2]);
        const option = content.data.paymentModules?.[module]?.options?.find((o: any) => o.route === route);
        if (option) { setSelectedBank(module); setSelectedModuleOptionId(option.id); setSelectedModuleRoute(route); setView("module-pdf"); return; }
      }
      setView("painel");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [content.data]);

  // make sure to consider if you need authentication for certain routes
  return (
    <div className={`${darkMode ? "app-shell dark-shell" : "app-shell light-shell"} ${sidebarCollapsed ? "sidebar-is-collapsed" : ""}`}>
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""} ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
        <div className="brand-lockup">
          <img src={logoUrl} alt="MTDP BOX" className="brand-logo" />
          <div className="brand-wordmark">MTDP <span>BOX</span></div>
        </div>
        <button className="collapse-menu" onClick={() => { setMobileOpen(false); setSidebarCollapsed((value) => !value); }} aria-label="Recolher menu">
          <span>{sidebarCollapsed ? "›" : "‹"}</span> {sidebarCollapsed ? "Expandir menu" : "Recolher menu"}
        </button>
        <Sidebar active={view} onNavigate={(next: ViewKey) => { setView(next); setMobileOpen(false); }} />
        <div className="sidebar-footer">
          <div className="learning-card"><span className="rocket">✦</span><div><strong>Operação simples.</strong><p>Escolha o caminho certo para cada pagamento.</p></div></div>
          <div className="profile-row"><div className="avatar">{(user?.name ?? "MT").slice(0, 2).toUpperCase()}</div><div><strong>{user?.name ?? "Visitante"}</strong><span>{user?.role === "admin" ? "Administrador" : "Acesso público"}</span></div><button aria-label="Mais opções">•••</button></div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Abrir menu"><Menu size={20} /></button>
          <div className="email">{user?.email ?? "Acesso público MTDP BOX"}</div>
          <div className="top-actions"><button className="locale" onClick={() => toast.info("Idioma atual: Português")}>PT&nbsp; Português <ChevronDown size={13} /></button><button onClick={() => setDarkMode((value) => !value)} aria-label="Alternar tema">{darkMode ? <Moon size={18} /> : <Sun size={18} />}</button><button className="bell" onClick={() => toast.info("Não há novas notificações.")} aria-label="Notificações"><Bell size={17} /></button><div className="mini-avatar">{(user?.name ?? "MT").slice(0, 2).toUpperCase()}</div></div>
        </header>
        <main className="content"><Home view={view} selectedBank={selectedBank} selectedProviderId={selectedProviderId} selectedProviderRoute={selectedProviderRoute} selectedModuleOptionId={selectedModuleOptionId} selectedModuleRoute={selectedModuleRoute} onNavigate={(next, bank, providerId, providerRoute) => { setView(next); if (bank) setSelectedBank(bank); if (providerId) { setSelectedProviderId(providerId); setSelectedModuleOptionId(providerId); } if (providerRoute) { setSelectedProviderRoute(providerRoute); setSelectedModuleRoute(providerRoute); } if (next === "pix-pdf" && bank && providerRoute) window.history.pushState({}, "", `/pix/${encodeURIComponent(bank)}/${encodeURIComponent(providerRoute)}`); else if (next === "module-pdf" && bank && providerRoute) window.history.pushState({}, "", `/${encodeURIComponent(bank)}/${encodeURIComponent(providerRoute)}`); else if (next === "boleto-options" || next === "ted-options" || next === "cartao-options") window.history.pushState({}, "", `/${next.replace("-options", "")}`); else if (!next.endsWith("pdf") && (window.location.pathname.startsWith("/pix/") || window.location.pathname.split("/").length > 2)) window.history.pushState({}, "", "/"); }} /></main>
      </div>
    </div>
  );
}
