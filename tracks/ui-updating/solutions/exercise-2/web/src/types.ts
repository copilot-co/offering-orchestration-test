// Storefront view of the API responses. Declared here instead of importing from src/ so the
// browser bundle stays independent of server code.

export interface Phone {
  sku: string;
  name: string;
  storageGb: number;
  priceCents: number;
  supports5g: boolean;
  esimCapable: boolean;
  inStock: number;
}

export interface Plan {
  id: string;
  name: string;
  monthlyCents: number;
  dataGb: number | "unlimited";
  requires5g: boolean;
}

export interface PlacedOrder {
  id: string;
  totalCents: number;
}

export interface OrderRequest {
  customerId: string;
  sku: string;
  planId: string;
  quantity: number;
}

/** The items a customer chose on the product page, before checkout. */
export interface CartItem {
  sku: string;
  planId: string;
  quantity: number;
}
