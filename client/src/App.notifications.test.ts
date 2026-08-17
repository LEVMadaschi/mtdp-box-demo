import { describe, expect, it } from "vitest";
import { newsKindLabel } from "./App";

describe("notification preview labels", () => {
  it("shows operational labels for provider states", () => {
    expect(newsKindLabel("provider-offline")).toBe("FORA DO AR");
    expect(newsKindLabel("provider-online")).toBe("RESTABELECIDO");
    expect(newsKindLabel("announcement")).toBe("COMUNICADO");
  });
});
