import { describe, expect, it } from "vitest";
import { formatCurrency, formatSignedCurrency } from "@/lib/format";

describe("CAD formatter", () => {
  it("renders a plain dollar sign", () => {
    expect(formatCurrency(29.4)).toBe("$29.40");
    expect(formatCurrency(1200)).toBe("$1,200.00");
    expect(formatCurrency(-5)).toBe("-$5.00");
    expect(formatCurrency(29.4).includes("CA$")).toBe(false);
    expect(formatCurrency(29.4).includes("CAD")).toBe(false);
  });

  it("prefixes positive income with a plus", () => {
    expect(formatSignedCurrency(1200)).toBe("+$1,200.00");
    expect(formatSignedCurrency(0)).toBe("$0.00");
  });
});
