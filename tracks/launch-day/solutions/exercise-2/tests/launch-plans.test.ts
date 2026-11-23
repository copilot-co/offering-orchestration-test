import { describe, expect, it } from "vitest";
import { getPhone, type Phone } from "../src/catalog/phones";
import { getPlan, isCompatible } from "../src/plans/plans";

describe("GOAT eSIM Unlimited plan", () => {
  it("has the launch terms", () => {
    expect(getPlan("goat-esim-unlimited")).toEqual({
      id: "goat-esim-unlimited",
      name: "GOAT eSIM Unlimited",
      monthlyCents: 6500,
      dataGb: "unlimited",
      requires5g: true,
      requiresEsim: true,
    });
  });

  it("accepts a phone with 5G and eSIM", () => {
    expect(isCompatible(getPhone("GOAT-X1-128"), getPlan("goat-esim-unlimited"))).toBe(true);
  });

  it("rejects a phone without 5G or eSIM", () => {
    expect(isCompatible(getPhone("GOAT-LITE-64"), getPlan("goat-esim-unlimited"))).toBe(false);
  });

  it("rejects a 5G phone without eSIM", () => {
    const physicalSimOnly: Phone = { ...getPhone("GOAT-X1-128"), esimCapable: false };
    expect(isCompatible(physicalSimOnly, getPlan("goat-esim-unlimited"))).toBe(false);
    expect(isCompatible(physicalSimOnly, getPlan("goat-unlimited"))).toBe(true);
  });

  it("keeps the existing plan prices", () => {
    expect(getPlan("goat-basic").monthlyCents).toBe(2500);
    expect(getPlan("goat-plus").monthlyCents).toBe(4500);
    expect(getPlan("goat-unlimited").monthlyCents).toBe(7000);
  });
});
