type ProviderCatalog = Record<string, any>;

function clearProviderPdfReferences(catalog: ProviderCatalog, assetUrl: string) {
  let clearedCount = 0;
  const cleaned = Object.fromEntries(Object.entries(catalog).map(([bank, config]) => [bank, {
    ...config,
    providers: (config.providers ?? []).map((provider: any) => {
      const matchesLegacy = provider.pdf?.documentName === assetUrl;
      const matchesGenerate = provider.pdf?.generateDocumentName === assetUrl;
      const matchesPay = provider.pdf?.payDocumentName === assetUrl;
      const matchesFill = provider.pdf?.fillDataDocumentName === assetUrl;
      const matchesVirtual = provider.pdf?.virtualDocumentName === assetUrl;
      const matchesTravel = provider.pdf?.travelNoticeDocumentName === assetUrl;
      const matchesAuthentication = provider.pdf?.authenticationDocumentName === assetUrl;
      if (!matchesLegacy && !matchesGenerate && !matchesPay && !matchesFill && !matchesVirtual && !matchesTravel && !matchesAuthentication) return provider;
      clearedCount += 1;
      return { ...provider, pdf: { ...provider.pdf, documentName: matchesLegacy ? "" : provider.pdf?.documentName ?? "", generateDocumentName: matchesGenerate ? "" : provider.pdf?.generateDocumentName ?? provider.pdf?.documentName ?? "", payDocumentName: matchesPay ? "" : provider.pdf?.payDocumentName ?? "", fillDataDocumentName: matchesFill ? "" : provider.pdf?.fillDataDocumentName ?? "", virtualDocumentName: matchesVirtual ? "" : provider.pdf?.virtualDocumentName ?? "", travelNoticeDocumentName: matchesTravel ? "" : provider.pdf?.travelNoticeDocumentName ?? "", authenticationDocumentName: matchesAuthentication ? "" : provider.pdf?.authenticationDocumentName ?? "" } };
    }),
  }]));
  return { catalog: cleaned, clearedCount };
}

export function clearPdfReferences<T extends ProviderCatalog>(pixByBank: T, assetUrl: string) {
  const result = clearProviderPdfReferences(pixByBank, assetUrl);
  return { pixByBank: result.catalog as T, clearedCount: result.clearedCount };
}

export function clearPaymentModulePdfReferences<T extends Record<string, ProviderCatalog>>(paymentModules: T, assetUrl: string) {
  let clearedCount = 0;
  const cleaned = Object.fromEntries(Object.entries(paymentModules).map(([moduleKey, moduleConfig]) => {
    const result = clearProviderPdfReferences(moduleConfig.banks ?? {}, assetUrl);
    clearedCount += result.clearedCount;
    return [moduleKey, { ...moduleConfig, banks: result.catalog }];
  })) as unknown as T;
  return { paymentModules: cleaned, clearedCount };
}

export function clearCatalogPdfReference<T extends { documentName?: string }>(catalogPdf: T, assetUrl: string) {
  return catalogPdf.documentName === assetUrl ? { ...catalogPdf, documentName: "" } : catalogPdf;
}
