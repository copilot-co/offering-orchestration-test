import type { Phone } from "../catalog/phones";
import { NotFoundError } from "../shared/errors";

export interface Plan {
  id: string;
  name: string;
  monthlyCents: number;
  dataGb: number | "unlimited";
  requires5g: boolean;
  requiresEsim: boolean;
}

const plans: Plan[] = [
  {
    id: "goat-basic",
    name: "GOAT Basic",
    monthlyCents: 2500,
    dataGb: 5,
    requires5g: false,
    requiresEsim: false,
  },
  {
    id: "goat-plus",
    name: "GOAT Plus",
    monthlyCents: 4500,
    dataGb: 50,
    requires5g: false,
    requiresEsim: false,
  },
  {
    id: "goat-unlimited",
    name: "GOAT Unlimited 5G",
    monthlyCents: 7000,
    dataGb: "unlimited",
    requires5g: true,
    requiresEsim: false,
  },
  {
    id: "goat-esim-unlimited",
    name: "GOAT eSIM Unlimited",
    monthlyCents: 6500,
    dataGb: "unlimited",
    requires5g: true,
    requiresEsim: true,
  },
];

export function listPlans(): Plan[] {
  return plans.map((plan) => ({ ...plan }));
}

export function getPlan(id: string): Plan {
  const plan = plans.find((p) => p.id === id);
  if (!plan) {
    throw new NotFoundError(`Plan ${id} not found`);
  }
  return { ...plan };
}

export function isCompatible(phone: Phone, plan: Plan): boolean {
  return (!plan.requires5g || phone.supports5g) && (!plan.requiresEsim || phone.esimCapable);
}
