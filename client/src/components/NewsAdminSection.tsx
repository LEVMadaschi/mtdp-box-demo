import { useEffect, useState } from "react";
import { AlertTriangle, BellPlus, CheckCircle2, Info, Trash2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { createNewsId, type NewsItem, type NewsKind } from "@shared/news";

type Props = { initialItems: NewsItem[]; onMessage: (message: string) => void };

const emptyDraft = { title: "", body: "", kind: "announcement" as NewsKind, provider: "", module: "" };

export function NewsAdminSection({ initialItems, onMessage }: Props) {
  const [items, setItems] = useState<NewsItem[]>(initialItems);
  const [draft, setDraft] = useState(emptyDraft);
  const [busy, setBusy] = useState(false);
  const utils = trpc.useUtils();
  const updateSetting = trpc.content.updateSetting.useMutation();

  useEffect(() => setItems(initialItems), [initialItems]);

  const persist = async (nextItems: NewsItem[], success: string) => {
    setBusy(true);
    try {
      await updateSetting.mutateAsync({ key: "newsItems", value: JSON.stringify(nextItems) });
      setItems(nextItems);
      await utils.content.bootstrap.invalidate();
      await utils.content.adminData.invalidate();
      onMessage(success);
    } catch {
      onMessage("Não foi possível salvar as notícias.");
    } finally {
      setBusy(false);
    }
  };

  const publish = async () => {
    if (!draft.title.trim() || !draft.body.trim()) {
      onMessage("Informe um título e o conteúdo da notícia.");
      return;
    }
    const next: NewsItem[] = [{ id: createNewsId(), title: draft.title.trim(), body: draft.body.trim(), kind: draft.kind, provider: draft.provider.trim() || undefined, module: draft.module ? draft.module as NewsItem["module"] : undefined, createdAt: new Date().toISOString() }, ...items];
    setDraft(emptyDraft);
    await persist(next, "Notícia publicada e sinalizada no sino.");
  };

  const remove = async (id: string) => {
    const item = items.find((news) => news.id === id);
    if (!item || !window.confirm(`Excluir a notícia “${item.title}”?`)) return;
    await persist(items.filter((news) => news.id !== id), "Notícia excluída com sucesso.");
  };

  return <div className="visual-form-card news-admin-panel"><div className="editor-heading"><div><span className="tool-kicker">CENTRAL OPERACIONAL</span><h3>Publicar notícia</h3><p className="form-help">Envie comunicados, indisponibilidades e restabelecimentos. A data e a hora são registradas automaticamente.</p></div><BellPlus size={23} className="news-admin-icon" /></div><div className="news-admin-form"><label>Título<input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder="Ex.: PAYPROS temporariamente fora do ar" /></label><label>Tipo<select value={draft.kind} onChange={(event) => setDraft({ ...draft, kind: event.target.value as NewsKind })}><option value="announcement">Comunicado</option><option value="provider-offline">Provedor fora do ar</option><option value="provider-online">Provedor restabelecido</option></select></label><label>Provedor <span className="optional-label">opcional</span><input value={draft.provider} onChange={(event) => setDraft({ ...draft, provider: event.target.value })} placeholder="Ex.: PAYPROS" /></label><label>Módulo <span className="optional-label">opcional</span><select value={draft.module} onChange={(event) => setDraft({ ...draft, module: event.target.value })}><option value="">Todos</option><option value="pix">PIX</option><option value="boleto">BOLETO</option><option value="ted">TED</option><option value="cartao">Cartão</option></select></label><label className="news-admin-body">Mensagem<textarea rows={4} value={draft.body} onChange={(event) => setDraft({ ...draft, body: event.target.value })} placeholder="Descreva a ocorrência ou o comunicado para a equipe." /></label></div><button className="primary-button" disabled={busy} onClick={publish}><BellPlus size={15} /> {busy ? "Publicando..." : "Publicar notícia"}</button><div className="news-admin-list"><div className="editor-heading compact"><div><span className="tool-kicker">HISTÓRICO</span><h3>Notícias publicadas</h3></div><span className="news-admin-count">{items.length} registro{items.length === 1 ? "" : "s"}</span></div>{items.length === 0 ? <p className="form-help">Nenhuma notícia publicada ainda.</p> : items.map((item) => <div className="news-admin-row" key={item.id}><div className="news-admin-row-icon">{item.kind === "provider-offline" ? <AlertTriangle size={16} /> : item.kind === "provider-online" ? <CheckCircle2 size={16} /> : <Info size={16} />}</div><div><strong>{item.title}</strong><span>{new Date(item.createdAt).toLocaleString("pt-BR")} {item.provider ? `· ${item.provider}` : ""}</span></div><button type="button" className="icon-danger-button" onClick={() => remove(item.id)} disabled={busy} aria-label={`Excluir ${item.title}`}><Trash2 size={16} /></button></div>)}</div></div>;
}
