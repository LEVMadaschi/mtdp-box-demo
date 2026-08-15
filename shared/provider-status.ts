export type ProviderOperationalStatus = "active" | "offline";

type ProviderRecord = { id: string; status?: ProviderOperationalStatus; [key: string]: unknown };
type BankRecord = { providers?: ProviderRecord[]; [key: string]: unknown };

export function updateProviderStatusAcrossBanks<T extends Record<string, BankRecord>>(catalog: T, providerId: string, status: ProviderOperationalStatus): T {
  return Object.fromEntries(Object.entries(catalog).map(([bankName, bankConfig]) => [
    bankName,
    {
      ...bankConfig,
      providers: (bankConfig.providers ?? []).map((provider) => provider.id === providerId ? { ...provider, status } : provider),
    },
  ])) as T;
}

export function updateModuleProviderStatusAcrossBanks<T extends { banks?: Record<string, BankRecord> }>(module: T, providerId: string, status: ProviderOperationalStatus): T {
  return {
    ...module,
    banks: Object.fromEntries(Object.entries(module.banks ?? {}).map(([bankName, bankConfig]) => [
      bankName,
      {
        ...bankConfig,
        providers: (bankConfig.providers ?? []).map((provider) => provider.id === providerId ? { ...provider, status } : provider),
      },
    ])),
  } as T;
}
