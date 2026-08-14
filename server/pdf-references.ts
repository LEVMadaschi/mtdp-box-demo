export function clearPdfReferences<T extends Record<string, any>>(pixByBank: T, assetUrl: string) {
  let clearedCount = 0;
  const cleaned = Object.fromEntries(Object.entries(pixByBank).map(([bank, config]) => [bank, {
    ...config,
    providers: (config.providers ?? []).map((provider: any) => {
      if (provider.pdf?.documentName !== assetUrl) return provider;
      clearedCount += 1;
      return { ...provider, pdf: { ...provider.pdf, documentName: "" } };
    }),
  }])) as T;
  return { pixByBank: cleaned, clearedCount };
}

export function clearCatalogPdfReference<T extends { documentName?: string }>(catalogPdf: T, assetUrl: string) {
  return catalogPdf.documentName === assetUrl ? { ...catalogPdf, documentName: "" } : catalogPdf;
}
