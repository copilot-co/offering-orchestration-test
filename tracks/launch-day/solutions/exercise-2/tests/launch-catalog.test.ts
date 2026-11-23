import { describe, expect, it } from "vitest";
import { getPhone, listPhones } from "../src/catalog/phones";

describe("GOAT X2 catalog", () => {
  it("lists both GOAT X2 SKUs", () => {
    const skus = listPhones().map((phone) => phone.sku);
    expect(skus).toContain("GOAT-X2-128");
    expect(skus).toContain("GOAT-X2-256");
  });

  it("prices the GOAT X2 in whole cents", () => {
    expect(getPhone("GOAT-X2-128").priceCents).toBe(99900);
    expect(getPhone("GOAT-X2-256").priceCents).toBe(109900);
  });

  it("supports 5G and eSIM on every GOAT X2", () => {
    for (const sku of ["GOAT-X2-128", "GOAT-X2-256"]) {
      expect(getPhone(sku)).toMatchObject({ name: "GOAT X2", supports5g: true, esimCapable: true });
    }
  });

  it("keeps the existing phones", () => {
    expect(getPhone("GOAT-X1-128").priceCents).toBe(79900);
    expect(listPhones()).toHaveLength(6);
  });
});
