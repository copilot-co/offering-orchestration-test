// Types and fetch for GET /api/launch/x2. See docs/api/launch-x2.md.

export interface LaunchPhone {
  sku: string;
  name: string;
  storageGb: number;
  priceCents: number;
  inStock: number;
}

export interface X2Launch {
  name: string;
  phones: LaunchPhone[];
  plan: { id: string; name: string; monthlyCents: number };
  offer: { planId: string; firstMonthCreditCents: number };
}

export async function fetchX2Launch(): Promise<X2Launch> {
  const response = await fetch("/api/launch/x2");
  if (!response.ok) throw new Error(`Launch data unavailable (${response.status})`);
  return response.json();
}

export function formatCents(amountCents: number): string {
  return `$${(amountCents / 100).toFixed(2)}`;
}
