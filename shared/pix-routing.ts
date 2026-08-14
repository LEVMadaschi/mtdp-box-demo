export type PixProviderRoute = { id: string; name?: string; route?: string; pdf?: { documentName?: string } };

export function resolvePixProvider<T extends PixProviderRoute>(pixByBank: Record<string, { providers?: T[] }> | undefined, bank: string, route: string): T | undefined {
  return pixByBank?.[bank]?.providers?.find((provider) => provider.route === route);
}

export function resolvePixDocumentName(pixByBank: Record<string, { providers?: PixProviderRoute[] }> | undefined, bank: string, route: string): string | undefined {
  return resolvePixProvider(pixByBank, bank, route)?.pdf?.documentName;
}

export function sortBankNames(banks: string[]): string[] {
  return [...banks].sort((a, b) => a.localeCompare(b, "pt-BR", { numeric: true, sensitivity: "base" }));
}

export function buildPixCatalog<T>(pixByBank: Record<string, T>): { banks: string[]; pixByBank: Record<string, T> } {
  const banks = sortBankNames(Object.keys(pixByBank));
  return { banks, pixByBank: Object.fromEntries(banks.map((bank) => [bank, pixByBank[bank]])) };
}

export function isRecentlyAddedBank(createdAt: unknown, now = Date.now(), windowMs = 14 * 24 * 60 * 60 * 1000): boolean {
  if (typeof createdAt !== "string") return false;
  const timestamp = Date.parse(createdAt);
  return Number.isFinite(timestamp) && timestamp <= now && now - timestamp <= windowMs;
}
