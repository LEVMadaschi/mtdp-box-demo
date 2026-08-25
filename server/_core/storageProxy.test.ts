import { describe, expect, it } from "vitest";
import { isAllowedPdfUrl } from "./storageProxy";

describe("storage PDF inline", () => {
  const origin = "https://mtdpbox.example";

  it("aceita PDFs do armazenamento local e do CDN Manus", () => {
    expect(isAllowedPdfUrl("/manus-storage/admin/pix/tutorial.pdf", origin).allowed).toBe(true);
    expect(isAllowedPdfUrl("https://private-us-east-1.manuscdn.com/file/tutorial.pdf", origin).allowed).toBe(true);
  });

  it("bloqueia URLs externas não autorizadas", () => {
    expect(isAllowedPdfUrl("https://example.com/tutorial.pdf", origin).allowed).toBe(false);
    expect(isAllowedPdfUrl("javascript:alert(1)", origin).allowed).toBe(false);
  });
});
