export type PixPayDocumentMap = Record<string, string>;

type PixProvider = {
  name?: string;
  pdf?: Record<string, unknown>;
  [key: string]: unknown;
};

type PixBankConfig = {
  providers?: PixProvider[];
  [key: string]: unknown;
};

export function assignPixPayDocuments(
  pixByBank: Record<string, PixBankConfig>,
  documents: PixPayDocumentMap,
  expectedProvidersPerBank = 5
): Record<string, PixBankConfig> {
  const updated = { ...pixByBank };

  for (const [bankName, documentUrl] of Object.entries(documents)) {
    const bank = updated[bankName];
    if (!bank) throw new Error(`Banco PIX não encontrado: ${bankName}.`);
    const providers = bank.providers ?? [];
    if (providers.length !== expectedProvidersPerBank) {
      throw new Error(`Quantidade inesperada de provedores em ${bankName}: ${providers.length}.`);
    }

    updated[bankName] = {
      ...bank,
      providers: providers.map((provider) => ({
        ...provider,
        pdf: {
          ...(provider.pdf ?? {}),
          bank: bankName,
          provider: String(provider.name ?? ""),
          payDocumentName: documentUrl,
        },
      })),
    };
  }

  return updated;
}
