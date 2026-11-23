import type { Phone, Plan } from "../types";

export const x1128: Phone = { sku: "GOAT-X1-128", name: "GOAT X1", storageGb: 128, priceCents: 79900, supports5g: true, esimCapable: true, inStock: 240 };
export const x1256: Phone = { sku: "GOAT-X1-256", name: "GOAT X1", storageGb: 256, priceCents: 89900, supports5g: true, esimCapable: true, inStock: 115 };
export const lite: Phone = { sku: "GOAT-LITE-64", name: "GOAT Lite", storageGb: 64, priceCents: 34900, supports5g: false, esimCapable: false, inStock: 0 };

export const basic: Plan = { id: "goat-basic", name: "GOAT Basic", monthlyCents: 2500, dataGb: 5, requires5g: false };
export const plus: Plan = { id: "goat-plus", name: "GOAT Plus", monthlyCents: 4500, dataGb: 50, requires5g: false };
export const unlimited: Plan = { id: "goat-unlimited", name: "GOAT Unlimited", monthlyCents: 7000, dataGb: "unlimited", requires5g: true };
