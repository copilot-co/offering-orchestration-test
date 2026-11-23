import { beforeEach, describe, expect, it } from "vitest";
import { availableUnits, reserve, resetInventory, stockBySite } from "../src/inventory/inventory";

describe("GOAT X2 inventory", () => {
  beforeEach(() => resetInventory());

  it("allocates GOAT X2 stock per warehouse", () => {
    expect(stockBySite("GOAT-X2-128")).toEqual({ denver: 150, austin: 100, seattle: 50 });
    expect(stockBySite("GOAT-X2-256")).toEqual({ denver: 80, austin: 40, seattle: 30 });
    expect(availableUnits("GOAT-X2-128")).toBe(300);
    expect(availableUnits("GOAT-X2-256")).toBe(150);
  });

  it("reserves from the fullest warehouse first", () => {
    reserve("GOAT-X2-256", 2);
    expect(stockBySite("GOAT-X2-256")).toEqual({ denver: 78, austin: 40, seattle: 30 });
  });

  it("restores the allocation on reset", () => {
    reserve("GOAT-X2-128", 10);
    resetInventory();
    expect(availableUnits("GOAT-X2-128")).toBe(300);
  });
});
