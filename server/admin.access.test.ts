import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function contextFor(role: "admin" | "user"): TrpcContext {
  const now = new Date();
  return {
    user: { id: 7, openId: `test-${role}`, name: role, email: `${role}@example.com`, loginMethod: "test", role, createdAt: now, updatedAt: now, lastSignedIn: now },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => undefined } as TrpcContext["res"],
  };
}

describe("content admin authorization", () => {
  it("rejects authenticated users without admin role", async () => {
    const caller = appRouter.createCaller(contextFor("user"));
    await expect(caller.content.adminData()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.content.updateSetting({ key: "panelTitle", value: "Escolha uma rota." })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.content.uploadAsset({ assetKey: "site-upload", fileName: "x.txt", mimeType: "text/plain", base64: "eA==" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.content.deletePdfAsset({ id: 1 })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("allows an administrator to persist the current operational configuration", async () => {
    const caller = appRouter.createCaller(contextFor("admin"));
    const current = await caller.content.adminData();
    const originalBankAssets = current.bankAssets;
    const bankAssetUrl = "/manus-storage/bank-qa-logo.png";
    await caller.content.updateSetting({ key: "bankAssets", value: JSON.stringify({ ...originalBankAssets, Itaú: bankAssetUrl }) });
    const bankAssetAdminReread = await caller.content.adminData();
    const bankAssetPublicReread = await appRouter.createCaller(contextFor("user")).content.bootstrap();
    expect(bankAssetAdminReread.bankAssets.Itaú).toBe(bankAssetUrl);
    expect(bankAssetPublicReread.bankAssets.Itaú).toBe(bankAssetUrl);
    await caller.content.updateSetting({ key: "bankAssets", value: JSON.stringify(originalBankAssets) });
    expect(Array.isArray(current.pdfAssets)).toBe(true);
    const setting = await caller.content.updateSetting({ key: "panelTitle", value: current.settings.panelTitle });
    expect(setting.success).toBe(true);
    const pixSetting = await caller.content.updateSetting({ key: "pixByBank", value: JSON.stringify(current.pixByBank) });
    expect(pixSetting.success).toBe(true);
    const reread = await caller.content.adminData();
    expect(reread.pixByBank["Itaú"]).toBeDefined();
    expect(reread.pixByBank["Itaú"].providers.length).toBeGreaterThanOrEqual(3);
    const originalPix = reread.pixByBank;
    const originalProvider = originalPix["Itaú"].providers[0];
    const withSelectedPdf = { ...originalPix, "Itaú": { ...originalPix["Itaú"], providers: originalPix["Itaú"].providers.map((provider, index) => index === 0 ? { ...provider, pdf: { ...provider.pdf, documentName: "biblioteca-pdf-teste.pdf" } } : provider) } };
    await caller.content.updateSetting({ key: "pixByBank", value: JSON.stringify(withSelectedPdf) });
    const selectedPdfReread = await caller.content.adminData();
    expect(selectedPdfReread.pixByBank["Itaú"].providers[0]?.pdf?.documentName).toBe("biblioteca-pdf-teste.pdf");
    const publicBootstrap = await appRouter.createCaller(contextFor("user")).content.bootstrap();
    expect(publicBootstrap.pixByBank["Itaú"].providers[0]?.pdf?.documentName).toBe("biblioteca-pdf-teste.pdf");
    const publicRoute = publicBootstrap.pixByBank["Itaú"].providers[0]?.route;
    expect(publicRoute).toBeTruthy();
    expect(publicBootstrap.pixByBank["Itaú"].providers.find((provider: any) => provider.route === publicRoute)?.pdf?.documentName).toBe("biblioteca-pdf-teste.pdf");
    const extraProvider = { id: "test-extra", name: "Provedor de teste", image: "", transaction: "R$ 1", day: "Ilimitado", featured: false, tag: "ALTERNATIVA", route: "provedor-teste", pdf: { title: "PDF de teste", subtitle: "Texto de teste", documentName: "pdf-teste.pdf", provider: "Provedor de teste", transaction: "R$ 1", day: "Ilimitado", priority: "ALTERNATIVA", calloutTitle: "Aviso de teste", calloutText: "Informação de teste" } };
    const withExtra = { ...originalPix, "Itaú": { ...originalPix["Itaú"], providers: [...originalPix["Itaú"].providers, extraProvider] } };
    await expect(caller.content.upsertProvider({ bank: "Itaú", provider: { ...extraProvider, id: "test-duplicate", route: originalProvider.route } })).rejects.toThrow(/já está em uso/);
    await caller.content.updateSetting({ key: "pixByBank", value: JSON.stringify(withExtra) });
    const withExtraReread = await caller.content.adminData();
    const persistedExtra = withExtraReread.pixByBank["Itaú"].providers.find((provider) => provider.id === "test-extra") as any;
    expect(persistedExtra).toMatchObject({ route: "provedor-teste", pdf: { title: "PDF de teste", documentName: "pdf-teste.pdf", calloutText: "Informação de teste" } });
    await caller.content.updateSetting({ key: "pixByBank", value: JSON.stringify({ ...originalPix, "Itaú": { ...originalPix["Itaú"], providers: originalPix["Itaú"].providers.map((provider) => provider.id === originalProvider.id ? originalProvider : provider) } }) });
    const afterRemoval = await caller.content.adminData();
    expect(afterRemoval.pixByBank["Itaú"].providers.some((provider) => provider.id === "test-extra")).toBe(false);
    const navigation = await caller.content.updateNavigation({ items: current.navigation.map(({ itemKey, label, icon, route, displayOrder, visible }) => ({ itemKey, label, icon, route, displayOrder, visible })) });
    expect(navigation.success).toBe(true);
    const addedBank = { ...afterRemoval.pixByBank, "Banco de teste": { createdAt: "2026-08-14T12:00:00.000Z", providers: [originalProvider], pdf: { title: "", subtitle: "", documentName: "" }, pdfDetails: { bank: "Banco de teste", provider: "Provedor 01", transaction: "R$ 10.000", day: "Ilimitado", priority: "PRIORIDADE", calloutTitle: "", calloutText: "" } } };
    const addedBanks = [...current.catalogs.banks, "Banco de teste"];
    await caller.content.updateSetting({ key: "pixByBank", value: JSON.stringify(addedBank) });
    await caller.content.updateSetting({ key: "catalogBanks", value: JSON.stringify(addedBanks) });
    const bankReread = await caller.content.bootstrap();
    const adminBankReread = await caller.content.adminData();
    expect(bankReread.catalogs.banks).toContain("Banco de teste");
    expect(bankReread.pixByBank["Banco de teste"]).toBeDefined();
    expect(adminBankReread.pixByBank["Banco de teste"]).toMatchObject({ createdAt: "2026-08-14T12:00:00.000Z" });
    expect(bankReread.pixByBank["Banco de teste"].createdAt).toBe("2026-08-14T12:00:00.000Z");
    await caller.content.updateSetting({ key: "pixByBank", value: JSON.stringify(afterRemoval.pixByBank) });
    await caller.content.updateSetting({ key: "catalogBanks", value: JSON.stringify(current.catalogs.banks) });
    const bankRemoved = await caller.content.bootstrap();
    expect(bankRemoved.catalogs.banks).not.toContain("Banco de teste");
    expect(bankRemoved.pixByBank["Banco de teste"]).toBeUndefined();
  });

  it("persists independent payment modules and exposes their routes publicly", async () => {
    const caller = appRouter.createCaller(contextFor("admin"));
    const original = await caller.content.adminData();
    const modules = original.paymentModules;
    const boletoBank = Object.keys(modules.boleto.banks)[0];
    const tedBank = Object.keys(modules.ted.banks)[0];
    const cartaoBank = Object.keys(modules.cartao.banks)[0];
    const changed = {
      ...modules,
      boleto: { ...modules.boleto, banks: { ...modules.boleto.banks, [boletoBank]: { ...modules.boleto.banks[boletoBank], providers: modules.boleto.banks[boletoBank].providers.map((option: any, index: number) => index === 0 ? { ...option, route: "boleto-regression", pdf: { ...option.pdf, documentName: "boleto-regression.pdf" } } : option) } } },
      ted: { ...modules.ted, banks: { ...modules.ted.banks, [tedBank]: { ...modules.ted.banks[tedBank], providers: modules.ted.banks[tedBank].providers.map((option: any, index: number) => index === 0 ? { ...option, route: "ted-regression", pdf: { ...option.pdf, documentName: "ted-regression.pdf" } } : option) } } },
      cartao: { ...modules.cartao, banks: { ...modules.cartao.banks, [cartaoBank]: { ...modules.cartao.banks[cartaoBank], providers: modules.cartao.banks[cartaoBank].providers.map((option: any, index: number) => index === 0 ? { ...option, route: "cartao-regression", pdf: { ...option.pdf, documentName: "cartao-regression.pdf" } } : option) } } },
    };
    await caller.content.updateSetting({ key: "paymentModules", value: JSON.stringify(changed) });
    const adminReread = await caller.content.adminData();
    const publicReread = await appRouter.createCaller(contextFor("user")).content.bootstrap();
    expect(adminReread.paymentModules.boleto.banks[boletoBank].providers[0]).toMatchObject({ route: "boleto-regression", pdf: { documentName: "boleto-regression.pdf" } });
    expect(publicReread.paymentModules.ted.banks[tedBank].providers[0]).toMatchObject({ route: "ted-regression", pdf: { documentName: "ted-regression.pdf" } });
    expect(publicReread.paymentModules.cartao.banks[cartaoBank].providers[0]).toMatchObject({ route: "cartao-regression", pdf: { documentName: "cartao-regression.pdf" } });
    await caller.content.updateSetting({ key: "paymentModules", value: JSON.stringify(modules) });
  });

  it("keeps banks, providers and PDFs independent per payment module", async () => {
    const caller = appRouter.createCaller(contextFor("admin"));
    const current = await caller.content.adminData();
    const modules = current.paymentModules as any;
    expect(Object.keys(modules.boleto.banks).length).toBeGreaterThan(1);
    expect(Object.keys(modules.ted.banks).length).toBeGreaterThan(1);
    expect(Object.keys(modules.cartao.banks).length).toBeGreaterThan(1);
    const independentBank = Object.keys(modules.boleto.banks)[0];
    const changed = { ...modules, boleto: { ...modules.boleto, banks: { ...modules.boleto.banks, [independentBank]: { ...modules.boleto.banks[independentBank], providers: modules.boleto.banks[independentBank].providers.map((provider: any, index: number) => index === 0 ? { ...provider, name: "Boleto especial", pdf: { ...provider.pdf, documentName: "boleto-itau.pdf" } } : provider) } } } };
    await caller.content.updateSetting({ key: "paymentModules", value: JSON.stringify(changed) });
    const publicData = await appRouter.createCaller(contextFor("user")).content.bootstrap();
    expect(publicData.paymentModules.boleto.banks[independentBank].providers[0]).toMatchObject({ name: "Boleto especial", pdf: { documentName: "boleto-itau.pdf" } });
    const tedComparisonBank = Object.keys(publicData.paymentModules.ted.banks)[0];
    expect(publicData.paymentModules.ted.banks[tedComparisonBank].providers[0].name).not.toBe("Boleto especial");
    await caller.content.updateSetting({ key: "paymentModules", value: JSON.stringify(modules) });
  });

  it("resolves public module routes and documents correctly", async () => {
    const caller = appRouter.createCaller(contextFor("user"));
    const bootstrap = await caller.content.bootstrap();
    const boletoBank = Object.keys(bootstrap.paymentModules.boleto.banks)[0];
    const tedBank = Object.keys(bootstrap.paymentModules.ted.banks)[0];
    const cartaoBank = Object.keys(bootstrap.paymentModules.cartao.banks)[0];
    const boletoOption = bootstrap.paymentModules.boleto.banks[boletoBank].providers[0];
    expect(boletoOption.route).toBeTruthy();
    const tedOption = bootstrap.paymentModules.ted.banks[tedBank].providers[0];
    expect(tedOption.route).toBeTruthy();
    const cartaoOption = bootstrap.paymentModules.cartao.banks[cartaoBank].providers[0];
    expect(cartaoOption.route).toBeTruthy();
    expect(boletoOption.pdf).toBeDefined();
    expect(tedOption.pdf).toBeDefined();
    expect(cartaoOption.pdf).toBeDefined();
  });
});


describe("provider operational status", () => {
  it("persists offline status for PIX, BOLETO and TED", async () => {
    const caller = appRouter.createCaller(contextFor("admin"));
    const original = await caller.content.adminData();
    const modules = original.paymentModules as any;
    const pixBank = Object.keys(original.pixByBank)[0];
    const boletoBank = Object.keys(modules.boleto.banks)[0];
    const tedBank = Object.keys(modules.ted.banks)[0];
    const changedPix = { ...original.pixByBank, [pixBank]: { ...original.pixByBank[pixBank], providers: original.pixByBank[pixBank].providers.map((provider: any, index: number) => index === 0 ? { ...provider, status: "offline" } : provider) } };
    const changedModules = {
      ...modules,
      boleto: { ...modules.boleto, banks: { ...modules.boleto.banks, [boletoBank]: { ...modules.boleto.banks[boletoBank], providers: modules.boleto.banks[boletoBank].providers.map((provider: any, index: number) => index === 0 ? { ...provider, status: "offline" } : provider) } } },
      ted: { ...modules.ted, banks: { ...modules.ted.banks, [tedBank]: { ...modules.ted.banks[tedBank], providers: modules.ted.banks[tedBank].providers.map((provider: any, index: number) => index === 0 ? { ...provider, status: "offline" } : provider) } } },
    };
    await caller.content.updateSetting({ key: "pixByBank", value: JSON.stringify(changedPix) });
    await caller.content.updateSetting({ key: "paymentModules", value: JSON.stringify(changedModules) });
    const adminReread = await caller.content.adminData();
    const publicReread = await appRouter.createCaller(contextFor("user")).content.bootstrap();
    expect(adminReread.pixByBank[pixBank].providers[0].status).toBe("offline");
    expect(publicReread.pixByBank[pixBank].providers[0].status).toBe("offline");
    expect(publicReread.paymentModules.boleto.banks[boletoBank].providers[0].status).toBe("offline");
    expect(publicReread.paymentModules.ted.banks[tedBank].providers[0].status).toBe("offline");
    await caller.content.updateSetting({ key: "pixByBank", value: JSON.stringify(original.pixByBank) });
    await caller.content.updateSetting({ key: "paymentModules", value: JSON.stringify(modules) });
  });
});
