import { describe, expect, it } from "vitest";
import { calculateAll, calculateProvider, convertBrlToUsd, convertUsdToBrl, defaultCalculatorConfig, normalizeCalculatorConfig, resolveProviderRate } from "./calculator";

describe("calculator rules", () => {
  it("reproduces the main spreadsheet provider rates", () => {
    const config = normalizeCalculatorConfig(defaultCalculatorConfig);
    const payRetailers = config.providers.find((provider) => provider.id === "payretailers")!;
    const safetyPay = config.providers.find((provider) => provider.id === "safetypay")!;
    const zmg = config.providers.find((provider) => provider.id === "zmg")!;
    expect(resolveProviderRate(config, payRetailers)).toBeCloseTo(5.373819, 6);
    expect(resolveProviderRate(config, safetyPay)).toBeCloseTo(5.7194, 6);
    expect(resolveProviderRate(config, zmg)).toBeCloseTo(5.373819, 6);
  });

  it("calculates base and reference amount columns", () => {
    const config = normalizeCalculatorConfig(defaultCalculatorConfig);
    const result = calculateProvider(config, config.providers.find((provider) => provider.id === "payretailers")!);
    expect(result.baseUsdValue).toBeCloseTo(53738.19, 2);
    expect(result.baseBrlValue).toBeCloseTo(1674.79, 2);
    expect(result.amounts.map((item) => item.value)).toEqual([537.38, 1074.76, 2686.91, 5373.82]);
  });

  it("converts BRL to USD and USD to BRL by provider", () => {
    const config = normalizeCalculatorConfig(defaultCalculatorConfig);
    const provider = config.providers.find((item) => item.id === "safetypay")!;
    expect(convertBrlToUsd(config, provider, 9000)).toBeCloseTo(1573.59, 2);
    expect(convertUsdToBrl(config, provider, 100)).toBeCloseTo(571.94, 2);
    expect(convertUsdToBrl(config, provider, 1000)).toBeCloseTo(5719.4, 2);
  });

  it("normalizes editable values and excludes inactive providers", () => {
    const config = normalizeCalculatorConfig({ amounts: [100, -1, 200], providers: [{ id: "x", name: "Teste", rateMode: "fixed", rate: 2, active: false }] });
    expect(config.amounts).toEqual([100, 200]);
    expect(calculateAll(config)).toHaveLength(0);
  });

  it("usa as logos específicas para CC, SafetyPay, PAYPROS e LUXTAK", () => {
    const images = Object.fromEntries(defaultCalculatorConfig.providers.map((provider) => [provider.id, provider.image]));
    expect(images.cc).toContain("CARTAO_AMARELO");
    expect(images.safetypay).toContain("SAFETYPAY");
    expect(images.paypros).toContain("PAYPROS");
    expect(images.luxtak).toContain("LUXTAK");
  });
});
