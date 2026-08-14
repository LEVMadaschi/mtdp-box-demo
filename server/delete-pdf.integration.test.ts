import { describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const pdfUrl = "/manus-storage/qa-associated.pdf";
const pdfAsset = { id: 9001, assetKey: "qa-associated-pdf", storageKey: "qa-associated-pdf", url: pdfUrl, fileName: "qa-associated.pdf", mimeType: "application/pdf", createdBy: 7, createdAt: new Date() };
const state = {
  settings: new Map<string, string>([
    ["catalogBanks", JSON.stringify(["Itaú"])],
    ["pixByBank", JSON.stringify({ Itaú: { providers: [{ id: "01", name: "Provedor 01", transaction: "R$ 10.000", day: "Ilimitado", featured: true, tag: "PRIORIDADE", image: "", route: "provedor-01", pdf: { title: "Rota 01", subtitle: "Detalhes", documentName: pdfUrl } }], pdf: { title: "Catálogo", subtitle: "Detalhes", documentName: pdfUrl }, pdfDetails: { bank: "Banco Itaú", provider: "Provedor 01", transaction: "R$ 10.000", day: "Ilimitado", priority: "PRIORIDADE", calloutTitle: "Aviso", calloutText: "Texto" } } })],
    ["catalogPdf", JSON.stringify({ title: "Catálogo", subtitle: "Detalhes", documentName: pdfUrl })],
    ["paymentModules", JSON.stringify({ boleto: { title: "Boleto", banks: { Itaú: { providers: [{ id: "boleto-01", name: "Boleto", route: "boleto", pdf: { documentName: pdfUrl } }] } } }, ted: { title: "TED", banks: { Itaú: { providers: [{ id: "ted-01", name: "TED", route: "ted", pdf: { documentName: pdfUrl } }] } } }, cartao: { title: "Cartão", banks: { Itaú: { providers: [{ id: "cartao-01", name: "Cartão", route: "cartao", pdf: { documentName: pdfUrl } }] } } } })],
  ]),
  assets: [pdfAsset],
};

vi.mock("./db", () => ({
  deleteMediaAssetById: vi.fn(async (id: number) => { state.assets.splice(state.assets.findIndex((asset) => asset.id === id), 1); }),
  getMediaAssetById: vi.fn(async (id: number) => state.assets.find((asset) => asset.id === id) ?? (id === pdfAsset.id ? pdfAsset : undefined)),
  listMediaAssets: vi.fn(async () => state.assets),
  listNavigation: vi.fn(async () => []),
  listSettings: vi.fn(async () => Array.from(state.settings, ([settingKey, settingValue]) => ({ id: 1, settingKey, settingValue, updatedBy: 7, updatedAt: new Date() }))),
  saveMediaAsset: vi.fn(),
  saveNavigation: vi.fn(),
  saveSetting: vi.fn(async (key: string, value: string) => { state.settings.set(key, value); }),
}));
vi.mock("./storage", () => ({ storagePut: vi.fn() }));

function adminContext(): TrpcContext {
  const now = new Date();
  return { user: { id: 7, openId: "qa-admin", name: "QA Admin", email: "qa@example.com", loginMethod: "test", role: "admin", createdAt: now, updatedAt: now, lastSignedIn: now }, req: { protocol: "https", headers: {} } as TrpcContext["req"], res: { clearCookie: () => undefined } as TrpcContext["res"] };
}

describe("content.deletePdfAsset integration", () => {
  it("clears the active provider document and removes the asset after admin/bootstrap reread", async () => {
    const { appRouter } = await import("./routers");
    const caller = appRouter.createCaller(adminContext());
    const result = await caller.content.deletePdfAsset({ id: pdfAsset.id });
    expect(result.clearedUrl).toBe(pdfUrl);

    const adminData = await caller.content.adminData();
    const publicData = await appRouter.createCaller({ ...adminContext(), user: null }).content.bootstrap();
    expect(adminData.pixByBank["Itaú"].providers[0].pdf.documentName).toBe("");
    expect(publicData.pixByBank["Itaú"].providers[0].pdf.documentName).toBe("");
    expect(adminData.paymentModules.boleto.banks["Itaú"].providers[0].pdf.documentName).toBe("");
    expect(adminData.paymentModules.ted.banks["Itaú"].providers[0].pdf.documentName).toBe("");
    expect(adminData.paymentModules.cartao.banks["Itaú"].providers[0].pdf.documentName).toBe("");
    expect(publicData.paymentModules.boleto.banks["Itaú"].providers[0].pdf.documentName).toBe("");
    expect(adminData.pdfAssets.some((asset) => asset.url === pdfUrl)).toBe(false);
    expect(publicData.pdfAssets.some((asset) => asset.url === pdfUrl)).toBe(false);
  });
});
