import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, BellRing, CheckCircle2, Clock3, Info, Radio } from "lucide-react";
import { trpc } from "@/lib/trpc";
import type { NewsItem } from "@shared/news";

const seenStorageKey = "mtdp-box-news-seen-at";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(value));
}

function kindMeta(item: NewsItem) {
  if (item.kind === "provider-offline") return { label: "FORA DO AR", className: "news-offline", icon: AlertTriangle };
  if (item.kind === "provider-online") return { label: "RESTABELECIDO", className: "news-online", icon: CheckCircle2 };
  return { label: "COMUNICADO", className: "news-announcement", icon: Info };
}

export function NewsPage() {
  const bootstrap = trpc.content.bootstrap.useQuery();
  const items = (bootstrap.data?.news ?? []) as NewsItem[];
  const [seenAt, setSeenAt] = useState(() => localStorage.getItem(seenStorageKey) ?? "");
  const unreadCount = useMemo(() => items.filter((item) => !seenAt || Date.parse(item.createdAt) > Date.parse(seenAt)).length, [items, seenAt]);

  useEffect(() => {
    if (!seenAt && items.length === 0) return;
  }, [items.length, seenAt]);

  const markAllSeen = () => {
    const latest = items[0]?.createdAt ?? new Date().toISOString();
    localStorage.setItem(seenStorageKey, latest);
    setSeenAt(latest);
  };

  return <section className="news-page">
    <div className="page-heading news-heading"><div><div className="eyebrow"><span className="eyebrow-line" />CENTRAL OPERACIONAL</div><h1>Notícias</h1><p>Acompanhe comunicados, indisponibilidades e restabelecimentos das rotas.</p></div><button className="quiet-button" onClick={markAllSeen}><BellRing size={15} /> {unreadCount ? `${unreadCount} pendente${unreadCount > 1 ? "s" : ""}` : "Tudo visto"}</button></div>
    <div className="news-summary"><div className="news-summary-icon"><Radio size={20} /></div><div><strong>{unreadCount ? `${unreadCount} atualização${unreadCount > 1 ? "ões" : ""} para revisar` : "Você está em dia"}</strong><span>As informações são organizadas por data e hora de publicação.</span></div><Clock3 size={18} /></div>
    {items.length === 0 ? <div className="news-empty"><BellRing size={28} /><h2>Nenhuma notícia publicada</h2><p>Quando houver um comunicado ou alteração operacional, ele aparecerá aqui.</p></div> : <div className="news-list">{items.map((item) => { const meta = kindMeta(item); const Icon = meta.icon; const isUnread = !seenAt || Date.parse(item.createdAt) > Date.parse(seenAt); return <article className={`news-card ${meta.className} ${isUnread ? "news-unread" : ""}`} key={item.id}><div className="news-card-mark"><Icon size={19} /></div><div className="news-card-main"><div className="news-card-meta"><span className="news-kind">{meta.label}</span>{item.module && <span className="news-module">{item.module.toUpperCase()}</span>}{isUnread && <span className="news-pending">PENDENTE</span>}<time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time></div><h2>{item.title}</h2><p>{item.body}</p>{item.provider && <div className="news-provider"><strong>Provedor:</strong> {item.provider}</div>}</div></article>; })}</div>}
  </section>;
}
