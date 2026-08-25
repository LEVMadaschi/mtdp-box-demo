import { describe, expect, it } from "vitest";
import { PIX_SAFETYPAY_NOTICE } from "./pix-operational-notice";

describe("aviso operacional PIX", () => {
  it("orienta o uso de Luxtak para contas jurídicas ou de terceiros", () => {
    expect(PIX_SAFETYPAY_NOTICE).toContain("Luxtak");
    expect(PIX_SAFETYPAY_NOTICE).toMatch(/jurídicas/i);
    expect(PIX_SAFETYPAY_NOTICE).toMatch(/terceiros/i);
  });
});
