export type PixProviderRoute = { id: string; route?: string; pdf?: { documentName?: string } };

export function resolvePixProvider<T extends PixProviderRoute>(pixByBank: Record<string, { providers?: T[] }> | undefined, bank: string, route: string): T | undefined {
  return pixByBank?.[bank]?.providers?.find((provider) => provider.route === route);
}

export function resolvePixDocumentName(pixByBank: Record<string, { providers?: PixProviderRoute[] }> | undefined, bank: string, route: string): string | undefined {
  return resolvePixProvider(pixByBank, bank, route)?.pdf?.documentName;
}
