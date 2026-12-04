export type BillingPeriod = "monthly" | "quarterly";
export type PaymentMethod = "pix" | "credit";

export type FederationDemoStatus =
  | "cadastro_pendente"
  | "aguardando_pagamento"
  | "pagamento_confirmado"
  | "pagamento_recusado"
  | "pagamento_expirado"
  | "federacao_ativa";

export interface PlanPrice {
  label: string;
  cycle: string;
  pix: number;
  credit: number;
}

export const subscriptionRates: Record<BillingPeriod, PlanPrice> = {
  monthly: {
    label: "Mensal",
    cycle: "Cobrança mensal",
    pix: 2490,
    credit: 2990,
  },
  quarterly: {
    label: "Trimestral",
    cycle: "Cobrança a cada 3 meses",
    pix: 6490,
    credit: 6990,
  },
};

export const federationPlan = {
  id: "arena-esports",
  name: "Real Deal Arena E-Sports",
  description:
    "Uma plataforma completa para organizar e gerenciar campeonatos de E-Sports.",
  includedBenefits: ["Organização e gerenciamento de campeonatos de E-Sports"],
};

export const demoStatusDetails: Record<
  FederationDemoStatus,
  { label: string; description: string; color: string }
> = {
  cadastro_pendente: {
    label: "Cadastro pendente",
    description: "Os dados demonstrativos foram recebidos.",
    color: "yellow",
  },
  aguardando_pagamento: {
    label: "Aguardando pagamento",
    description: "Aguardando a confirmação do pagamento simulado.",
    color: "blue",
  },
  pagamento_confirmado: {
    label: "Pagamento confirmado",
    description: "Pagamento confirmado. Estamos liberando o acesso demonstrativo.",
    color: "green",
  },
  pagamento_recusado: {
    label: "Pagamento recusado",
    description: "A simulação marcou o pagamento como recusado.",
    color: "red",
  },
  pagamento_expirado: {
    label: "Pagamento expirado",
    description: "A simulação marcou o pagamento como expirado.",
    color: "orange",
  },
  federacao_ativa: {
    label: "Federação ativa",
    description: "A federação foi ativada neste ambiente demonstrativo.",
    color: "green",
  },
};

export interface FederationDemoOrder {
  id: string;
  planId: typeof federationPlan.id;
  billingPeriod: BillingPeriod;
  paymentMethod: PaymentMethod;
  federationName: string;
  acronym: string;
  administratorName: string;
  /** Role do usuário administrador, sem concessão automática de permissões pelo mock. */
  intendedRole: "admin";
  status: FederationDemoStatus;
  createdAt: string;
}

export interface CreateDemoOrderInput {
  billingPeriod: BillingPeriod;
  paymentMethod: PaymentMethod;
  federationName: string;
  acronym: string;
  administratorName: string;
}

const STORAGE_KEY = "avaiSports.federationCheckoutDemo";
let activeOrderId: string | null = null;
let activePaymentMethod: PaymentMethod = "pix";

function readOrder(): FederationDemoOrder | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;

    const parsed = JSON.parse(stored) as FederationDemoOrder;
    if (
      !parsed.id ||
      parsed.planId !== federationPlan.id ||
      !subscriptionRates[parsed.billingPeriod] ||
      !demoStatusDetails[parsed.status]
    ) {
      return null;
    }
    return {
      ...parsed,
      paymentMethod:
        activeOrderId === parsed.id ? activePaymentMethod : "pix",
    };
  } catch {
    return null;
  }
}

function saveOrder(order: FederationDemoOrder): FederationDemoOrder {
  const { paymentMethod, ...persistedOrder } = order;
  activeOrderId = order.id;
  activePaymentMethod = paymentMethod;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persistedOrder));
  return order;
}

const wait = (milliseconds: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));

export const federationDemoService = {
  getCurrentOrder: readOrder,

  async submitRegistration(
    input: CreateDemoOrderInput
  ): Promise<FederationDemoOrder> {
    await wait(450);
    return this.createOrder(input);
  },

  createOrder(input: CreateDemoOrderInput): FederationDemoOrder {
    const order: FederationDemoOrder = {
      ...input,
      id: `AV-${Date.now().toString(36).toUpperCase()}-${Math.random()
        .toString(36)
        .slice(2, 6)
        .toUpperCase()}`,
      planId: federationPlan.id,
      intendedRole: "admin",
      status: "cadastro_pendente",
      createdAt: new Date().toISOString(),
    };
    return saveOrder(order);
  },

  startPayment(orderId: string): FederationDemoOrder | null {
    const order = readOrder();
    if (!order || order.id !== orderId) return null;
    return saveOrder({ ...order, status: "aguardando_pagamento" });
  },

  updatePaymentMethod(
    orderId: string,
    paymentMethod: PaymentMethod
  ): FederationDemoOrder | null {
    const order = readOrder();
    if (!order || order.id !== orderId) return null;
    return saveOrder({ ...order, paymentMethod });
  },

  simulatePayment(
    orderId: string,
    outcome: "approved" | "declined" | "expired"
  ): FederationDemoOrder | null {
    const order = readOrder();
    if (!order || order.id !== orderId) return null;
    const statusByOutcome = {
      approved: "pagamento_confirmado",
      declined: "pagamento_recusado",
      expired: "pagamento_expirado",
    } satisfies Record<"approved" | "declined" | "expired", FederationDemoStatus>;
    return saveOrder({ ...order, status: statusByOutcome[outcome] });
  },

  async simulatePaymentOutcome(
    orderId: string,
    outcome: "approved" | "declined" | "expired"
  ): Promise<FederationDemoOrder | null> {
    await wait(350);
    return federationDemoService.simulatePayment(orderId, outcome);
  },

  async pollOrderStatus(orderId: string): Promise<FederationDemoOrder | null> {
    await wait(1200);
    const order = readOrder();
    if (!order || order.id !== orderId) return null;
    if (order.status === "pagamento_confirmado") {
      return saveOrder({ ...order, status: "federacao_ativa" });
    }
    return order;
  },

  clearOrder(): void {
    window.localStorage.removeItem(STORAGE_KEY);
  },
};

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export function priceFor(
  billingPeriod: BillingPeriod,
  paymentMethod: PaymentMethod
): number {
  return subscriptionRates[billingPeriod][paymentMethod];
}
