import { api, isAxiosError } from "../../API";

export interface DashboardApiError {
  kind: "http" | "network" | "format";
  message: string;
  status?: number;
}

export type ApiListResult<T> =
  | { data: T[]; error: null }
  | { data: null; error: DashboardApiError };

const readServerMessage = (data: unknown): string | undefined => {
  if (typeof data === "string" && data.trim()) return data.trim();
  if (!data || typeof data !== "object") return undefined;
  const message = (data as Record<string, unknown>).message;
  return typeof message === "string" && message.trim() ? message.trim() : undefined;
};

export const loadApiList = async <T,>(path: string, token: string): Promise<ApiListResult<T>> => {
  try {
    const response = await api.get<unknown>(path, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (
      !Array.isArray(response.data) ||
      response.data.some((item) => !item || typeof item !== "object" || Array.isArray(item))
    ) {
      return {
        data: null,
        error: {
          kind: "format",
          message: `A API retornou um formato inválido para ${path}. Era esperada uma lista de registros.`,
        },
      };
    }

    return { data: response.data as T[], error: null };
  } catch (error) {
    if (isAxiosError(error)) {
      if (error.response) {
        const status = error.response.status;
        const serverMessage = readServerMessage(error.response.data);
        return {
          data: null,
          error: {
            kind: "http",
            status,
            message: serverMessage
              ? `A API respondeu HTTP ${status}: ${serverMessage}`
              : `A API respondeu com erro HTTP ${status} ao consultar ${path}.`,
          },
        };
      }

      if (error.request) {
        return {
          data: null,
          error: {
            kind: "network",
            message: `Não foi possível receber resposta da API ao consultar ${path}. Verifique a conexão e o servidor.`,
          },
        };
      }
    }

    return {
      data: null,
      error: {
        kind: "network",
        message: `Não foi possível iniciar a consulta à API para ${path}.`,
      },
    };
  }
};
