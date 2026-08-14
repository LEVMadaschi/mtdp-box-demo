import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { listNavigation, listSettings, saveMediaAsset, saveNavigation, saveSetting } from "./db";
import { storagePut } from "./storage";

const defaultNavigation = [
  { itemKey: "painel", label: "Painel", icon: "grid", route: "painel", displayOrder: 0, visible: 1 },
  { itemKey: "pix", label: "PIX", icon: "qr", route: "pix", displayOrder: 1, visible: 1 },
  { itemKey: "boleto", label: "BOLETO", icon: "receipt", route: "boleto", displayOrder: 2, visible: 1 },
  { itemKey: "ted", label: "TED", icon: "landmark", route: "ted", displayOrder: 3, visible: 1 },
  { itemKey: "cartao", label: "Cartão de credito", icon: "card", route: "cartao", displayOrder: 4, visible: 1 },
  { itemKey: "calculadora", label: "Calculadora", icon: "calculator", route: "calculadora", displayOrder: 5, visible: 1 },
  { itemKey: "noticias", label: "Noticias", icon: "news", route: "noticias", displayOrder: 6, visible: 1 },
  { itemKey: "admin", label: "Admin", icon: "shield", route: "admin", displayOrder: 7, visible: 1 },
];

const defaultSettings = {
  brandName: "MTDP BOX",
  panelTitle: "Escolha uma rota.",
  panelDescription: "Defina o próximo caminho de liquidação.",
};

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
    bootstrap: publicProcedure.query(async () => {
      const [settings, navigation] = await Promise.all([listSettings(), listNavigation()]);
      const settingMap = Object.fromEntries(settings.map((item) => [item.settingKey, item.settingValue]));
      return { settings: { ...defaultSettings, ...settingMap }, navigation: navigation.length ? navigation : defaultNavigation };
    }),
    adminData: adminProcedure.query(async () => {
      const [settings, navigation] = await Promise.all([listSettings(), listNavigation()]);
      const settingMap = Object.fromEntries(settings.map((item) => [item.settingKey, item.settingValue]));
      return { settings: { ...defaultSettings, ...settingMap }, navigation: navigation.length ? navigation : defaultNavigation };
    }),
    updateSetting: adminProcedure.input(z.object({ key: z.string().min(1).max(128), value: z.string().max(10000) })).mutation(async ({ input, ctx }) => {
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
      await saveMediaAsset({ assetKey: input.assetKey, storageKey: uploaded.key, url: uploaded.url, fileName: input.fileName, mimeType: input.mimeType, createdBy: ctx.user.id });
      return { success: true, ...uploaded } as const;
    }),
  }),
});

export type AppRouter = typeof appRouter;
