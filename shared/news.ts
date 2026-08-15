export type NewsKind = "announcement" | "provider-offline" | "provider-online";

export type NewsItem = {
  id: string;
  title: string;
  body: string;
  kind: NewsKind;
  provider?: string;
  module?: "pix" | "boleto" | "ted" | "cartao";
  createdAt: string;
};

export function normalizeNewsItems(value: unknown): NewsItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item, index): NewsItem => {
      const kind: NewsKind = item.kind === "provider-offline" || item.kind === "provider-online" ? item.kind : "announcement";
      const module = item.module === "pix" || item.module === "boleto" || item.module === "ted" || item.module === "cartao" ? item.module : undefined;
      return {
      id: typeof item.id === "string" && item.id ? item.id : `news-${index}-${Date.now()}`,
      title: typeof item.title === "string" ? item.title.trim() : "",
      body: typeof item.body === "string" ? item.body.trim() : "",
      kind,
      provider: typeof item.provider === "string" ? item.provider.trim() : undefined,
      module,
      createdAt: typeof item.createdAt === "string" && !Number.isNaN(Date.parse(item.createdAt)) ? item.createdAt : new Date().toISOString(),
      };
    })
    .filter((item) => item.title.length > 0 && item.body.length > 0)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function createNewsId() {
  return `news-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
