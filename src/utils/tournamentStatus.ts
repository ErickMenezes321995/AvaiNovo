const normalizeTournamentStatus = (status?: string | null) =>
  (status || "")
    .trim()
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[_-]/g, " ");

export const isTournamentOpenForRegistration = (status?: string | null) =>
  ["ativo", "ativa", "active", "open"].includes(normalizeTournamentStatus(status));

export const toApiTournamentStatus = (status: string) =>
  isTournamentOpenForRegistration(status) ? "OPEN" : status.trim();

export const toUiTournamentStatus = (status?: string | null) =>
  normalizeTournamentStatus(status) === "open" ? "ativo" : status?.trim() || "";
