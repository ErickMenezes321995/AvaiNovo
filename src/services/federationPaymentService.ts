import { apiFetch } from "../API";

export type BillingPeriod = "monthly" | "quarterly";
export type PaymentMethod = "pix" | "credit";

export type FederationPackageId =
  | "monthly_pix"
  | "monthly_credit"
  | "quarterly_pix"
  | "quarterly_credit";

export interface FederationPackage {
  id: FederationPackageId;
  amountCents: number;
}

export interface FederationRegistrationPayload {
  user: {
    name: string;
    email: string;
    phone: string;
    password: string;
  };
  federation: {
    name: string;
    acronym: string;
    phone: string;
    state: string;
    city: string;
  };
  packageId: FederationPackageId;
}

export interface FederationRegistrationResponse {
  registrationId: string;
  checkoutUrl: string;
  preferenceId: string;
  status: "PENDING_PAYMENT";
}

export interface FederationRegistrationStatus {
  status: string;
  activated: boolean;
}

export interface SavedFederationRegistration {
  registrationId: string;
  preferenceId: string;
  packageId: FederationPackageId;
}

export const HOMOLOGATION_PACKAGE: FederationPackage = {
  id: "monthly_pix",
  amountCents: 100,
};

export const federationPlan = {
  name: "Real Deal Arena E-Sports",
  description: "Uma plataforma completa para organizar e gerenciar campeonatos de E-Sports.",
  includedBenefits: ["Organização e gerenciamento de campeonatos de E-Sports"],
};

const STORAGE_KEY = "avaiSports.federationRegistration";
const packageIds: Record<BillingPeriod, Record<PaymentMethod, FederationPackageId>> = {
  monthly: { pix: "monthly_pix", credit: "monthly_credit" },
  quarterly: { pix: "quarterly_pix", credit: "quarterly_credit" },
};

let lastRegistrationAttempt: {
  body: string;
  idempotencyKey: string;
  response?: FederationRegistrationResponse;
} | null = null;

export const getFederationPackageId = (
  period: BillingPeriod,
  paymentMethod: PaymentMethod
): FederationPackageId => packageIds[period][paymentMethod];

export const getFederationPackage = (
  packageId: FederationPackageId
): FederationPackage | null =>
  packageId === HOMOLOGATION_PACKAGE.id ? HOMOLOGATION_PACKAGE : null;

export const formatPrice = (amountCents: number): string =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(amountCents / 100);

const createUuid = (): string => {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();

  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};

const readResponseBody = async (response: Response): Promise<Record<string, unknown>> => {
  const body = await response.json().catch(() => null);
  return body && typeof body === "object" ? body as Record<string, unknown> : {};
};

const responseMessage = (body: Record<string, unknown>): string => {
  if (typeof body.message === "string") return body.message;
  if (typeof body.error === "string") return body.error;
  return "Não foi possível concluir o cadastro da federação. Tente novamente.";
};

const saveRegistrationIds = (registration: SavedFederationRegistration): void => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(registration));
};

export const federationPaymentService = {
  async createRegistration(
    payload: FederationRegistrationPayload
  ): Promise<FederationRegistrationResponse> {
    if (payload.packageId !== HOMOLOGATION_PACKAGE.id) {
      throw new Error("Este pacote não está habilitado durante a homologação.");
    }

    const body = JSON.stringify(payload);
    if (!lastRegistrationAttempt || lastRegistrationAttempt.body !== body) {
      lastRegistrationAttempt = {
        body,
        idempotencyKey: createUuid(),
      };
    }
    const attempt = lastRegistrationAttempt;
    if (attempt.response) return attempt.response;

    const response = await apiFetch("/api/federations/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": attempt.idempotencyKey,
      },
      body: attempt.body,
    });
    const responseBody = await readResponseBody(response);

    if (!response.ok) {
      if (/cnpj/i.test(JSON.stringify(responseBody))) {
        throw new Error(
          "O backend ainda exige CNPJ, mas o cadastro de federação não utiliza esse campo. O contrato do backend precisa ser corrigido."
        );
      }
      throw new Error(responseMessage(responseBody));
    }

    const registrationId = responseBody.registrationId;
    const checkoutUrl = responseBody.checkoutUrl;
    const preferenceId = responseBody.preferenceId;
    if (
      typeof registrationId !== "string" || !registrationId ||
      typeof checkoutUrl !== "string" || !checkoutUrl ||
      typeof preferenceId !== "string" || !preferenceId ||
      responseBody.status !== "PENDING_PAYMENT"
    ) {
      throw new Error("O backend retornou uma resposta de cadastro incompleta ou inválida.");
    }

    const parsedCheckoutUrl = new URL(checkoutUrl);
    if (parsedCheckoutUrl.protocol !== "https:") {
      throw new Error("O backend retornou um endereço de checkout inválido.");
    }

    const registration: FederationRegistrationResponse = {
      registrationId,
      checkoutUrl,
      preferenceId,
      status: "PENDING_PAYMENT",
    };
    saveRegistrationIds({
      registrationId,
      preferenceId,
      packageId: payload.packageId,
    });
    attempt.response = registration;
    return registration;
  },

  async getRegistrationStatus(
    registrationId: string,
    signal?: AbortSignal
  ): Promise<FederationRegistrationStatus> {
    const response = await apiFetch(
      `/api/federations/register/${encodeURIComponent(registrationId)}/status`,
      { method: "GET", headers: { Accept: "application/json" }, signal }
    );
    const body = await readResponseBody(response);
    if (!response.ok) throw new Error(responseMessage(body));
    if (typeof body.status !== "string" || typeof body.activated !== "boolean") {
      throw new Error("O backend retornou um status de pagamento inválido.");
    }
    return { status: body.status, activated: body.activated };
  },

  getSavedRegistration(): SavedFederationRegistration | null {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (!stored) return null;
      const parsed = JSON.parse(stored) as Partial<SavedFederationRegistration>;
      if (
        typeof parsed.registrationId !== "string" || !parsed.registrationId ||
        typeof parsed.preferenceId !== "string" || !parsed.preferenceId ||
        typeof parsed.packageId !== "string" ||
        !Object.values(packageIds).some((ids) => Object.values(ids).includes(parsed.packageId as FederationPackageId))
      ) {
        return null;
      }
      return parsed as SavedFederationRegistration;
    } catch {
      return null;
    }
  },

  clearSavedRegistration(): void {
    window.localStorage.removeItem(STORAGE_KEY);
  },
};
