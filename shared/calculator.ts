export type CalculatorRateMode = "fixed" | "marketMarkup" | "composite" | "alias";

export type CalculatorReferenceRates = {
  market: number;
  previousClose: number;
  secondary: number;
  ccReference: number;
};

export type CalculatorProvider = {
  id: string;
  name: string;
  rateMode: CalculatorRateMode;
  rate: number;
  markupPercent?: number;
  aliasOf?: string;
  active: boolean;
  image?: string;
};

export type CalculatorConfig = {
  title: string;
  description: string;
  baseUsd: number;
  baseBrl: number;
  amountLabel: string;
  rateLabel: string;
  references: CalculatorReferenceRates;
  amounts: number[];
  providers: CalculatorProvider[];
};

export type CalculatorResult = {
  providerId: string;
  providerName: string;
  rate: number;
  baseUsdValue: number;
  baseBrlValue: number;
  amounts: Array<{ amount: number; value: number }>;
};

export const defaultCalculatorConfig: CalculatorConfig = {
  title: "Calculadora de conversão",
  description: "Compare o valor estimado por provedor e faixa de operação.",
  baseUsd: 10000,
  baseBrl: 9000,
  amountLabel: "Valores de referência",
  rateLabel: "Dólar por provedor",
  references: { market: 5.2173, previousClose: 5.1884, secondary: 0.8644, ccReference: 6.0349 },
  amounts: [100, 200, 500, 1000],
  providers: [
    { id: "cc", name: "CC", rateMode: "composite", rate: 0, markupPercent: 6.38, active: true, image: "/manus-storage/provedor01_10c616aa.png" },
    { id: "payretailers", name: "PayRetailers", rateMode: "marketMarkup", rate: 0, markupPercent: 3, active: true, image: "/manus-storage/provedor02_5ab3ae52.png" },
    { id: "safetypay", name: "SafetyPay", rateMode: "fixed", rate: 5.7194, active: true, image: "/manus-storage/provedor03_cb1a712d.png" },
    { id: "pagsmile", name: "PagSmile", rateMode: "marketMarkup", rate: 0, markupPercent: 8.5, active: true, image: "/manus-storage/provedor01_10c616aa.png" },
    { id: "zmg", name: "ZMG", rateMode: "alias", rate: 0, aliasOf: "payretailers", active: true, image: "/manus-storage/provedor02_5ab3ae52.png" },
    { id: "paypros", name: "PayPros", rateMode: "fixed", rate: 5.4072, active: true, image: "/manus-storage/provedor03_cb1a712d.png" },
    { id: "luxtak", name: "Luxtak", rateMode: "marketMarkup", rate: 0, markupPercent: 5, active: true, image: "/manus-storage/provedor01_10c616aa.png" },
    { id: "nuvei", name: "Nuvei", rateMode: "marketMarkup", rate: 0, markupPercent: 2.9, active: true, image: "/manus-storage/provedor02_5ab3ae52.png" },
  ],
};

function round(value: number, decimals = 4) {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function resolveProviderRate(config: CalculatorConfig, provider: CalculatorProvider, visited = new Set<string>()): number {
  if (visited.has(provider.id)) return 0;
  visited.add(provider.id);
  if (provider.rateMode === "fixed") return Math.max(0, provider.rate);
  if (provider.rateMode === "marketMarkup") return config.references.market * (1 + (provider.markupPercent ?? 0) / 100);
  if (provider.rateMode === "composite") return config.references.ccReference * (1 + (provider.markupPercent ?? 0) / 100) * config.references.secondary;
  const alias = config.providers.find((item) => item.id === provider.aliasOf);
  return alias ? resolveProviderRate(config, alias, visited) : Math.max(0, provider.rate);
}

export function calculateProvider(config: CalculatorConfig, provider: CalculatorProvider): CalculatorResult {
  const rate = resolveProviderRate(config, provider);
  return {
    providerId: provider.id,
    providerName: provider.name,
    rate: round(rate),
    baseUsdValue: round(config.baseUsd * rate, 2),
    baseBrlValue: rate > 0 ? round(config.baseBrl / rate, 2) : 0,
    amounts: config.amounts.map((amount) => ({ amount, value: round(amount * rate, 2) })),
  };
}

export function convertBrlToUsd(config: CalculatorConfig, provider: CalculatorProvider, brl: number): number {
  const rate = resolveProviderRate(config, provider);
  return rate > 0 ? round(Math.max(0, brl) / rate, 2) : 0;
}

export function convertUsdToBrl(config: CalculatorConfig, provider: CalculatorProvider, usd: number): number {
  return round(Math.max(0, usd) * resolveProviderRate(config, provider), 2);
}

export function calculateAll(config: CalculatorConfig): CalculatorResult[] {
  return config.providers.filter((provider) => provider.active && provider.name.trim()).map((provider) => calculateProvider(config, provider));
}

export function normalizeCalculatorConfig(input: Partial<CalculatorConfig> | undefined): CalculatorConfig {
  const source = input ?? {};
  const references = { ...defaultCalculatorConfig.references, ...(source.references ?? {}) };
  const providers = Array.isArray(source.providers) && source.providers.length ? source.providers.map((provider, index) => ({ ...defaultCalculatorConfig.providers[index % defaultCalculatorConfig.providers.length], ...provider, id: String(provider.id || `provider-${index + 1}`), name: String(provider.name || `Provedor ${index + 1}`) })) : defaultCalculatorConfig.providers;
  const amounts = Array.isArray(source.amounts) && source.amounts.length ? source.amounts.map(Number).filter((amount) => Number.isFinite(amount) && amount >= 0) : defaultCalculatorConfig.amounts;
  return { ...defaultCalculatorConfig, ...source, baseUsd: Number.isFinite(Number(source.baseUsd)) ? Number(source.baseUsd) : defaultCalculatorConfig.baseUsd, baseBrl: Number.isFinite(Number(source.baseBrl)) ? Number(source.baseBrl) : defaultCalculatorConfig.baseBrl, references, amounts, providers };
}
