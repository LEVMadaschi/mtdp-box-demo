import { describe, expect, it } from "vitest";
import { filterBankNames, normalizeBankSearch } from "./bank-search";

describe("bank search", () => {
  it("normalizes accents and case", () => {
    expect(normalizeBankSearch(" Itaú ")).toBe("itau");
    expect(filterBankNames(["Itaú", "Banco do Brasil", "Nubank"], "itau")).toEqual(["Itaú"]);
  });

  it("returns all banks for an empty query", () => {
    expect(filterBankNames(["Itaú", "Nubank"], "")).toEqual(["Itaú", "Nubank"]);
  });

  it("returns no banks when there is no match", () => {
    expect(filterBankNames(["Itaú", "Nubank"], "xyz")).toEqual([]);
  });
});
