import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { deleteMediaAssetById, getMediaAssetById, listMediaAssets, listNavigation, listSettings, saveMediaAsset, saveNavigation, saveSetting } from "./db";
import { storagePut } from "./storage";
import { clearCatalogPdfReference, clearPaymentModulePdfReferences, clearPdfReferences } from "./pdf-references";
import { sortBankNames } from "@shared/pix-routing";
import { defaultCalculatorConfig, normalizeCalculatorConfig } from "@shared/calculator";
import { normalizeNewsItems } from "@shared/news";

const defaultNavigation = [
  { itemKey: "painel", label: "Painel", icon: "grid", route: "painel", displayOrder: 0, visible: 1 },
  { itemKey: "pix", label: "PIX", icon: "qr", route: "pix", displayOrder: 1, visible: 1 },
  { itemKey: "boleto", label: "BOLETO", icon: "receipt", route: "boleto", displayOrder: 2, visible: 1 },
  { itemKey: "ted", label: "TED", icon: "landmark", route: "ted", displayOrder: 3, visible: 1 },
  { itemKey: "cartao", label: "Cartão de crédito", icon: "card", route: "cartao", displayOrder: 4, visible: 1 },
  { itemKey: "bin", label: "Checkagem BIN", icon: "bin", route: "bin", displayOrder: 5, visible: 1 },
  { itemKey: "calculadora", label: "Calculadora", icon: "calculator", route: "calculadora", displayOrder: 6, visible: 1 },
  { itemKey: "noticias", label: "Notícias", icon: "news", route: "noticias", displayOrder: 7, visible: 1 },
  { itemKey: "admin", label: "Admin", icon: "shield", route: "admin", displayOrder: 8, visible: 1 },
];

const defaultBanks = ["Itaú", "Santander", "Nubank", "PicPay", "Mercado Pago", "Mercantil", "Bradesco", "Inter", "Banco do Brasil", "Caixa", "Sicoob", "PagBank", "C6 Bank", "Sicredi", "Neon", "Porto Seguro", "BV", "BTG", "XP", "Safra", "Banestes", "Banrisul", "Cresol", "PAN", "Digio", "Next", "Agibank", "99 Pay", "BRB"];
const defaultProviders = [{ id: "01", name: "Provedor 01", transaction: "R$ 10.000", day: "Ilimitado", featured: true, tag: "PRIORIDADE", image: "/manus-storage/provedor01_10c616aa.png" }, { id: "02", name: "Provedor 02", transaction: "R$ 2.500", day: "Ilimitado", featured: false, tag: "ALTERNATIVA", image: "/manus-storage/provedor02_5ab3ae52.png" }, { id: "03", name: "Provedor 03", transaction: "R$ 9.000", day: "Ilimitado", featured: false, tag: "ALTERNATIVA", image: "/manus-storage/provedor03_cb1a712d.png" }];
const defaultPdfContent = { title: "Rota de liquidação", subtitle: "Informações para continuidade do fluxo de pagamentos.", documentName: "MTDP_BOX_PIX_PROVEDOR_01.pdf" };
const defaultPdfDetails = { bank: "Banco Itaú", provider: "Provedor 01", transaction: "R$ 10.000", day: "Ilimitado", priority: "PRIORIDADE", calloutTitle: "Operação protegida", calloutText: "Os parâmetros apresentados seguem a rota selecionada." };
const defaultShortcuts = [{ id: "pix", title: "PIX", copy: "Escolha banco e provedor", icon: "qr", accent: "lime", meta: "ROTA PRINCIPAL" }, { id: "boleto", title: "BOLETO", copy: "Rota de cobrança", icon: "receipt", accent: "cyan", meta: "CONFIGURAÇÃO" }, { id: "ted", title: "TED", copy: "Rota bancária", icon: "landmark", accent: "blue", meta: "CONFIGURAÇÃO" }, { id: "cartao", title: "Cartão de crédito", copy: "Rota de cartão", icon: "card", accent: "blue", meta: "CONFIGURAÇÃO" }];
const defaultSiteCopy = { panelEyebrow: "Visão geral", panelTitle: "Painel", panelDescription: "Acompanhe os principais caminhos da sua operação financeira.", routesLabel: "Rotas de pagamento", routesHint: "selecione o próximo nó", pixHeading: "Escolha o banco", pixDescription: "Selecione o banco de origem para continuar com a operação PIX.", providersHeading: "Escolha o Provedor", providersDescription: "Compare as opções disponíveis e selecione o caminho de liquidação.", pdfHeading: "Informações da operação", pdfDescription: "Confira o documento antes de seguir com a integração." };
const defaultPixByBank = Object.fromEntries(defaultBanks.map((bank) => [bank, { providers: defaultProviders, pdf: defaultPdfContent, pdfDetails: { ...defaultPdfDetails, bank } }]));
const defaultSettings = { brandName: "MTDP BOX", panelTitle: "Escolha uma rota.", panelDescription: "Defina o próximo caminho de liquidação." };
const defaultPaymentModules = {
  boleto: { title: "Escolha a rota de Boleto", description: "Selecione a opção de cobrança para continuar.", documentHeading: "Informações do Boleto", options: [{ id: "boleto-01", name: "Boleto padrão", transaction: "R$ 10.000", day: "Ilimitado", featured: true, tag: "PRIORIDADE", image: "", route: "boleto-padrao", pdf: { title: "Rota de Boleto padrão", subtitle: "Informações para emissão e liquidação do boleto.", documentName: "", provider: "Boleto padrão", transaction: "R$ 10.000", day: "Ilimitado", priority: "PRIORIDADE", calloutTitle: "Emissão protegida", calloutText: "Confira os dados da rota antes de prosseguir." } }, { id: "boleto-02", name: "Boleto contingência", transaction: "R$ 5.000", day: "Ilimitado", featured: false, tag: "ALTERNATIVA", image: "", route: "boleto-contingencia", pdf: { title: "Rota de Boleto contingência", subtitle: "Alternativa operacional para emissão de boletos.", documentName: "", provider: "Boleto contingência", transaction: "R$ 5.000", day: "Ilimitado", priority: "ALTERNATIVA", calloutTitle: "Rota alternativa", calloutText: "Use esta opção quando a rota principal não estiver disponível." } }] },
  ted: { title: "Escolha a rota TED", description: "Selecione a opção bancária para continuar.", documentHeading: "Informações da TED", options: [{ id: "ted-01", name: "TED principal", transaction: "R$ 50.000", day: "Ilimitado", featured: true, tag: "PRIORIDADE", image: "", route: "ted-principal", pdf: { title: "Rota TED principal", subtitle: "Informações para transferência bancária TED.", documentName: "", provider: "TED principal", transaction: "R$ 50.000", day: "Ilimitado", priority: "PRIORIDADE", calloutTitle: "Transferência protegida", calloutText: "Confira os dados bancários antes de prosseguir." } }, { id: "ted-02", name: "TED contingência", transaction: "R$ 20.000", day: "Ilimitado", featured: false, tag: "ALTERNATIVA", image: "", route: "ted-contingencia", pdf: { title: "Rota TED contingência", subtitle: "Alternativa operacional para transferências TED.", documentName: "", provider: "TED contingência", transaction: "R$ 20.000", day: "Ilimitado", priority: "ALTERNATIVA", calloutTitle: "Rota alternativa", calloutText: "Use esta opção quando a rota principal não estiver disponível." } }] },
  cartao: { title: "Escolha a rota do Cartão", description: "Selecione a opção de cartão para continuar.", documentHeading: "Informações do Cartão", options: [{ id: "cartao-01", name: "Cartão principal", transaction: "R$ 15.000", day: "Ilimitado", featured: true, tag: "PRIORIDADE", image: "", route: "cartao-principal", pdf: { title: "Rota Cartão principal", subtitle: "Informações para processamento de cartão de crédito.", documentName: "", provider: "Cartão principal", transaction: "R$ 15.000", day: "Ilimitado", priority: "PRIORIDADE", calloutTitle: "Pagamento protegido", calloutText: "Confira os dados da rota antes de prosseguir." } }, { id: "cartao-02", name: "Cartão contingência", transaction: "R$ 8.000", day: "Ilimitado", featured: false, tag: "ALTERNATIVA", image: "", route: "cartao-contingencia", pdf: { title: "Rota Cartão contingência", subtitle: "Alternativa operacional para pagamentos com cartão.", documentName: "", provider: "Cartão contingência", transaction: "R$ 8.000", day: "Ilimitado", priority: "ALTERNATIVA", calloutTitle: "Rota alternativa", calloutText: "Use esta opção quando a rota principal não estiver disponível." } }] }
};
export function normalizePaymentModules(input: Record<string, any>) {
  return Object.fromEntries(Object.entries(defaultPaymentModules).map(([moduleKey, fallback]) => {
    const current = input[moduleKey] ?? fallback;
    if (current.banks) {
      const normalizedCurrent = { ...current, banks: Object.fromEntries(Object.entries(current.banks ?? {}).map(([bank, bankConfig]: [string, any]) => [bank, { ...bankConfig, providers: (bankConfig.providers ?? []).map((provider: any) => ({ ...provider, pdf: { ...provider.pdf, provider: provider.pdf?.provider ?? provider.name, bank: provider.pdf?.bank ?? bank, generateDocumentName: provider.pdf?.generateDocumentName ?? provider.pdf?.documentName ?? "", payDocumentName: provider.pdf?.payDocumentName ?? "", fillDataDocumentName: provider.pdf?.fillDataDocumentName ?? "", virtualDocumentName: provider.pdf?.virtualDocumentName ?? "", travelNoticeDocumentName: provider.pdf?.travelNoticeDocumentName ?? "" } })) }])) };
      return [moduleKey, normalizedCurrent];
    }
    const providers = current.options ?? fallback.options;
    const banks = Object.fromEntries(defaultBanks.map((bank) => [bank, { createdAt: new Date().toISOString(), providers: providers.map((provider: any) => ({ ...provider, pdf: { ...provider.pdf, provider: provider.name, bank, generateDocumentName: provider.pdf?.generateDocumentName ?? provider.pdf?.documentName ?? "", payDocumentName: provider.pdf?.payDocumentName ?? "", fillDataDocumentName: provider.pdf?.fillDataDocumentName ?? "", virtualDocumentName: provider.pdf?.virtualDocumentName ?? "", travelNoticeDocumentName: provider.pdf?.travelNoticeDocumentName ?? "" } })) }]));
    return [moduleKey, { ...current, banks }];
  }));
}
function readPaymentModules(value: string | undefined) { return normalizePaymentModules(readJsonSetting<Record<string, any>>(value, defaultPaymentModules)); }
const navigationRank: Record<string, number> = { painel: 0, pix: 1, boleto: 2, ted: 3, cartao: 4, bin: 5, calculadora: 6, noticias: 7, admin: 8 };
function orderNavigation(items: any[]) { return [...items].sort((a, b) => (navigationRank[a.route] ?? 99) - (navigationRank[b.route] ?? 99)); }
function readJsonSetting<T>(value: string | undefined, fallback: T): T { if (!value) return fallback; try { return JSON.parse(value) as T; } catch { return fallback; } }
const providerPdfSchema = z.object({ title: z.string().max(240).optional(), subtitle: z.string().max(2000).optional(), documentName: z.string().max(1000).optional(), generateDocumentName: z.string().max(1000).optional(), payDocumentName: z.string().max(1000).optional(), fillDataDocumentName: z.string().max(1000).optional(), virtualDocumentName: z.string().max(1000).optional(), travelNoticeDocumentName: z.string().max(1000).optional(), provider: z.string().max(160).optional(), transaction: z.string().max(120).optional(), day: z.string().max(120).optional(), priority: z.string().max(80).optional(), calloutTitle: z.string().max(240).optional(), calloutText: z.string().max(1000).optional() }).optional();
const providerSchema = z.object({ id: z.string().min(1).max(120), name: z.string().trim().min(1).max(160), transaction: z.string().max(120).default(""), day: z.string().max(120).default(""), featured: z.boolean().default(false), tag: z.string().max(80).default("ALTERNATIVA"), status: z.enum(["active", "offline"]).default("active"), image: z.string().max(1000).default(""), route: z.string().max(160).optional(), pdf: providerPdfSchema }).passthrough();
function normalizeProviderRoute(route: string | undefined, providerId: string) { const base = (route || `provedor-${providerId}`).trim().toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); return base || `provedor-${providerId}`; }
function normalizeProviders(input: Array<Record<string, any>>) { const usedRoutes = new Set<string>(); return input.map((provider) => { const baseRoute = normalizeProviderRoute(provider.route, provider.id); let route = baseRoute; let suffix = 2; while (usedRoutes.has(route)) route = `${baseRoute}-${suffix++}`; usedRoutes.add(route); return { ...provider, status: provider.status === "offline" ? "offline" : "active", route, pdf: { title: provider.pdf?.title ?? `Rota ${provider.name}`, subtitle: provider.pdf?.subtitle ?? `Informações da operação ${provider.name}.`, documentName: provider.pdf?.documentName ?? provider.pdf?.generateDocumentName ?? `MTDP_BOX_PIX_${provider.id}.pdf`, generateDocumentName: provider.pdf?.generateDocumentName ?? provider.pdf?.documentName ?? "", payDocumentName: provider.pdf?.payDocumentName ?? "", fillDataDocumentName: provider.pdf?.fillDataDocumentName ?? "", virtualDocumentName: provider.pdf?.virtualDocumentName ?? "", travelNoticeDocumentName: provider.pdf?.travelNoticeDocumentName ?? "", provider: provider.pdf?.provider ?? provider.name, transaction: provider.pdf?.transaction ?? provider.transaction, day: provider.pdf?.day ?? provider.day, priority: provider.pdf?.priority ?? provider.tag, calloutTitle: provider.pdf?.calloutTitle ?? "Operação protegida", calloutText: provider.pdf?.calloutText ?? "Os parâmetros apresentados seguem a rota selecionada." } }; }); }
function normalizePixByBank(input: Record<string, any>) { return Object.fromEntries(Object.entries(input).map(([bank, config]) => [bank, { ...config, providers: normalizeProviders(config.providers ?? defaultProviders) }])); }

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  content: router({
    binLookup: publicProcedure.input(z.object({ bin: z.string().regex(/^\d{6,8}$/, "Informe apenas 6 a 8 dígitos do BIN") })).query(async ({ input }) => {
      let response: Response;
      try {
        response = await fetch(`https://lookup.binlist.net/${input.bin}`, { headers: { "Accept-Version": "3" }, signal: AbortSignal.timeout(12000) });
      } catch (error) {
        const name = error instanceof Error ? error.name : "";
        if (name === "TimeoutError" || name === "AbortError") throw new TRPCError({ code: "TIMEOUT", message: "A fonte de dados do BIN demorou para responder. Tente novamente." });
        throw new TRPCError({ code: "BAD_GATEWAY", message: "A fonte de dados do BIN está indisponível." });
      }
      if (response.status === 404) throw new TRPCError({ code: "NOT_FOUND", message: "BIN não localizado" });
      if (response.status === 429) throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Limite de consultas atingido. Tente novamente mais tarde." });
      if (!response.ok) throw new TRPCError({ code: "BAD_GATEWAY", message: "A fonte de dados do BIN está indisponível." });
      const data = await response.json() as Record<string, any>;
      return { bin: input.bin, scheme: data.scheme ?? null, brand: data.brand ?? null, type: data.type ?? null, prepaid: data.prepaid ?? null, number: data.number ?? null, country: data.country ?? null, bank: data.bank ?? null };
    }),
    bootstrap: publicProcedure.query(async () => {
      const [settings, navigation, pdfAssets] = await Promise.all([listSettings(), listNavigation(), listMediaAssets()]);
      const settingMap = Object.fromEntries(settings.map((item) => [item.settingKey, item.settingValue]));
      const providers = normalizeProviders(readJsonSetting(settingMap.catalogProviders, defaultProviders));
      const pixByBank = normalizePixByBank(readJsonSetting(settingMap.pixByBank, defaultPixByBank));
      const catalogBanks = sortBankNames(readJsonSetting<string[]>(settingMap.catalogBanks, Object.keys(pixByBank)));
      return { settings: { ...defaultSettings, ...settingMap } as Record<string, string>, catalogs: { banks: catalogBanks, providers, pdf: readJsonSetting(settingMap.catalogPdf, defaultPdfContent) }, pdfDetails: readJsonSetting(settingMap.pdfDetails, defaultPdfDetails), shortcuts: readJsonSetting(settingMap.shortcutCatalog, defaultShortcuts), siteCopy: readJsonSetting(settingMap.siteCopy, defaultSiteCopy), bankAssets: readJsonSetting<Record<string, string>>(settingMap.bankAssets, {}), paymentModules: readPaymentModules(settingMap.paymentModules), pixByBank, pdfAssets: pdfAssets.filter((asset) => asset.mimeType === "application/pdf"), navigation: orderNavigation(navigation.length ? navigation : defaultNavigation), calculatorConfig: normalizeCalculatorConfig(readJsonSetting(settingMap.calculatorConfig, defaultCalculatorConfig)), news: normalizeNewsItems(readJsonSetting(settingMap.newsItems, [])) };
    }),
    adminData: adminProcedure.query(async () => {
      const [settings, navigation, pdfAssets] = await Promise.all([listSettings(), listNavigation(), listMediaAssets()]);
      const settingMap = Object.fromEntries(settings.map((item) => [item.settingKey, item.settingValue]));
      const providers = normalizeProviders(readJsonSetting(settingMap.catalogProviders, defaultProviders));
      const pixByBank = normalizePixByBank(readJsonSetting(settingMap.pixByBank, defaultPixByBank));
      const catalogBanks = sortBankNames(readJsonSetting<string[]>(settingMap.catalogBanks, Object.keys(pixByBank)));
      return { settings: { ...defaultSettings, ...settingMap } as Record<string, string>, catalogs: { banks: catalogBanks, providers, pdf: readJsonSetting(settingMap.catalogPdf, defaultPdfContent) }, pdfDetails: readJsonSetting(settingMap.pdfDetails, defaultPdfDetails), shortcuts: readJsonSetting(settingMap.shortcutCatalog, defaultShortcuts), siteCopy: readJsonSetting(settingMap.siteCopy, defaultSiteCopy), bankAssets: readJsonSetting<Record<string, string>>(settingMap.bankAssets, {}), paymentModules: readPaymentModules(settingMap.paymentModules), pixByBank, pdfAssets: pdfAssets.filter((asset) => asset.mimeType === "application/pdf"), navigation: orderNavigation(navigation.length ? navigation : defaultNavigation), calculatorConfig: normalizeCalculatorConfig(readJsonSetting(settingMap.calculatorConfig, defaultCalculatorConfig)), news: normalizeNewsItems(readJsonSetting(settingMap.newsItems, [])) };
    }),
    updateSetting: adminProcedure.input(z.object({ key: z.string().min(1).max(128), value: z.string().max(500000) })).mutation(async ({ input, ctx }) => {
      await saveSetting(input.key, input.value, ctx.user.id);
      return { success: true } as const;
    }),
    updateNavigation: adminProcedure.input(z.object({ items: z.array(z.object({ itemKey: z.string(), label: z.string().min(1).max(120), icon: z.string().max(64), route: z.string().max(120), displayOrder: z.number().int().min(0), visible: z.number().int().min(0).max(1) })) })).mutation(async ({ input, ctx }) => {
      await saveNavigation(input.items, ctx.user.id);
      return { success: true } as const;
    }),
    uploadAsset: adminProcedure.input(z.object({ assetKey: z.string().min(1).max(128), fileName: z.string().min(1).max(255), mimeType: z.string().min(1).max(120), base64: z.string().min(1) })).mutation(async ({ input, ctx }) => {
      const safeName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
      const key = `admin/${ctx.user.id}/${Date.now()}-${safeName}`;
      const uploaded = await storagePut(key, Buffer.from(input.base64, "base64"), input.mimeType);
      const mediaAssetKey = `${input.assetKey}-${Date.now()}`;
      await saveMediaAsset({ assetKey: mediaAssetKey, storageKey: uploaded.key, url: uploaded.url, fileName: input.fileName, mimeType: input.mimeType, createdBy: ctx.user.id });
      await saveSetting(`asset.${input.assetKey}`, uploaded.url, ctx.user.id);
      return { success: true, ...uploaded } as const;
    }),
    upsertProvider: adminProcedure.input(z.object({ bank: z.string().trim().min(1).max(120), provider: providerSchema })).mutation(async ({ input, ctx }) => {
      const settings = Object.fromEntries((await listSettings()).map((item) => [item.settingKey, item.settingValue]));
      const pixByBank = readJsonSetting<Record<string, any>>(settings.pixByBank, defaultPixByBank);
      const current = pixByBank[input.bank] ?? { providers: [], pdf: defaultPdfContent, pdfDetails: { ...defaultPdfDetails, bank: input.bank } };
      const providers = [...(current.providers ?? [])];
      const normalizedProvider = { ...input.provider, route: normalizeProviderRoute(input.provider.route, input.provider.id) };
      const duplicateRoute = providers.find((provider: any) => provider.id !== normalizedProvider.id && normalizeProviderRoute(provider.route, provider.id) === normalizedProvider.route);
      if (duplicateRoute) throw new Error(`A rota ${normalizedProvider.route} já está em uso neste banco`);
      const index = providers.findIndex((provider: any) => provider.id === normalizedProvider.id);
      if (index >= 0) providers[index] = normalizedProvider;
      else providers.push(normalizedProvider);
      await saveSetting("pixByBank", JSON.stringify({ ...pixByBank, [input.bank]: { ...current, providers } }), ctx.user.id);
      return { success: true, provider: normalizedProvider } as const;
    }),
    deleteProvider: adminProcedure.input(z.object({ bank: z.string().min(1).max(120), providerId: z.string().min(1).max(120) })).mutation(async ({ input, ctx }) => {
      const settings = Object.fromEntries((await listSettings()).map((item) => [item.settingKey, item.settingValue]));
      const pixByBank = readJsonSetting<Record<string, any>>(settings.pixByBank, defaultPixByBank);
      const current = pixByBank[input.bank];
      if (!current) throw new Error("Banco não encontrado");
      const providers = (current.providers ?? []).filter((provider: any) => provider.id !== input.providerId);
      if (providers.length === 0) throw new Error("Mantenha pelo menos um provedor nesta rota");
      await saveSetting("pixByBank", JSON.stringify({ ...pixByBank, [input.bank]: { ...current, providers } }), ctx.user.id);
      return { success: true } as const;
    }),
    deletePdfAsset: adminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input, ctx }) => {
      const asset = await getMediaAssetById(input.id);
      if (!asset || asset.mimeType !== "application/pdf") throw new Error("PDF não encontrado");
      const settings = Object.fromEntries((await listSettings()).map((item) => [item.settingKey, item.settingValue]));
      const pixByBank = readJsonSetting<Record<string, any>>(settings.pixByBank, defaultPixByBank);
      const cleanedPixByBank = clearPdfReferences(pixByBank, asset.url).pixByBank;
      await saveSetting("pixByBank", JSON.stringify(cleanedPixByBank), ctx.user.id);
      const paymentModules = readPaymentModules(settings.paymentModules);
      const cleanedPaymentModules = clearPaymentModulePdfReferences(paymentModules, asset.url).paymentModules;
      await saveSetting("paymentModules", JSON.stringify(cleanedPaymentModules), ctx.user.id);
      const catalogPdf = readJsonSetting<Record<string, any>>(settings.catalogPdf, defaultPdfContent);
      await saveSetting("catalogPdf", JSON.stringify(clearCatalogPdfReference(catalogPdf, asset.url)), ctx.user.id);
      await deleteMediaAssetById(input.id);
      return { success: true, clearedUrl: asset.url } as const;
    }),
  }),
});

export type AppRouter = typeof appRouter;
