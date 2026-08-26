import { afterEach, describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

const context: TrpcContext = {
  user: null,
  req: { protocol: "https", headers: {} } as TrpcContext["req"],
  res: { clearCookie: () => undefined } as TrpcContext["res"],
};

afterEach(() => vi.restoreAllMocks());

describe("content.binLookup", () => {
  it("normalizes the public Binlist response into card metadata", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      scheme: "visa",
      brand: "Visa Platinum",
      type: "credit",
      prepaid: false,
      number: { length: 16, luhn: true },
      country: { name: "Brazil", alpha2: "BR" },
      bank: { name: "Banco de Teste" },
    }), { status: 200, headers: { "Content-Type": "application/json" } })));

    const result = await appRouter.createCaller(context).content.binLookup({ bin: "405316" });
    expect(result).toMatchObject({ bin: "405316", scheme: "visa", brand: "Visa Platinum", type: "credit", bank: { name: "Banco de Teste" } });
    expect(fetch).toHaveBeenCalledWith("https://lookup.binlist.net/405316", expect.objectContaining({ headers: { "Accept-Version": "3" } }));
  });

  it("rejects a full card number or an incomplete BIN before making a request", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(appRouter.createCaller(context).content.binLookup({ bin: "12345" })).rejects.toThrow();
    await expect(appRouter.createCaller(context).content.binLookup({ bin: "4111111111111111" })).rejects.toThrow();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns a not-found error when Binlist has no matching BIN", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 404 })));
    await expect(appRouter.createCaller(context).content.binLookup({ bin: "999999" })).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("converts an upstream timeout into a controlled error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new DOMException("aborted", "TimeoutError")));
    await expect(appRouter.createCaller(context).content.binLookup({ bin: "405316" })).rejects.toMatchObject({ code: "TIMEOUT", message: expect.stringContaining("demorou") });
  });
});
