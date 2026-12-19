export type LiveEntityId = number | string;

export interface LiveMatch {
  id: LiveEntityId;
  round_id: LiveEntityId;
  tournament_id: LiveEntityId;
  team1_id: LiveEntityId;
  team2_id: LiveEntityId;
  scheduled_at: string;
  location?: string | null;
  score_team1: number;
  score_team2: number;
  status: string;
  winner_team_id: LiveEntityId | null;
  Youtube_Url?: string | null;
  goals?: LiveGoal[] | null;
}

export interface LiveGoal {
  id: LiveEntityId;
  match_id: LiveEntityId;
  team_id: LiveEntityId;
  player_id: LiveEntityId;
  minute: number;
  player_nickname: string;
}

export interface LiveTournament {
  id: LiveEntityId;
  description?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  type?: string | null;
  status?: string | null;
  federation_id?: LiveEntityId | null;
  federationId?: LiveEntityId | null;
  federation?: {
    id?: LiveEntityId | null;
    name?: string | null;
    federation_id?: LiveEntityId | null;
    federationId?: LiveEntityId | null;
  } | null;
}

export interface LiveRound {
  id: LiveEntityId;
  tournament_id: LiveEntityId;
  order_number?: number | null;
  name?: string | null;
  label?: string | null;
  status?: string | null;
}

export interface LiveTeam {
  id: LiveEntityId;
  name?: string | null;
  logo?: string | null;
}

export interface LiveMembership {
  id: LiveEntityId;
  team_id: LiveEntityId;
  player_id: LiveEntityId;
  role?: string | null;
  left_at?: string | null;
}

export interface LivePlayer {
  id: LiveEntityId;
  nickname?: string | null;
  avatar?: string | null;
}

export type MatchStatusKind = "scheduled" | "in_progress" | "paused" | "finished" | "cancelled" | "unknown";

export const sameLiveId = (first: unknown, second: unknown) =>
  first !== undefined && first !== null && second !== undefined && second !== null && String(first) === String(second);

export const extractYouTubeVideoId = (rawUrl: string): string | null => {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    const youtubeHosts = new Set(["youtube.com", "www.youtube.com", "m.youtube.com"]);
    let videoId: string | null = null;

    if (host === "youtu.be" || host === "www.youtu.be") {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (youtubeHosts.has(host) && parsed.pathname === "/watch") {
      videoId = parsed.searchParams.get("v");
    } else if (youtubeHosts.has(host) && parsed.pathname.startsWith("/live/")) {
      videoId = parsed.pathname.split("/").filter(Boolean)[1] ?? null;
    }

    return videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId) ? videoId : null;
  } catch {
    return null;
  }
};

export const getMatchStatusKind = (status: string | null | undefined): MatchStatusKind => {
  const normalized = (status ?? "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[\s_-]/g, "");

  if (["AGENDADO", "AGENDADA", "PENDING", "PENDENTE", "SCHEDULED"].includes(normalized)) return "scheduled";
  if (["EMANDAMENTO", "LIVE", "INPROGRESS", "ANDAMENTO"].includes(normalized)) return "in_progress";
  if (["PAUSADO", "PAUSADA", "PAUSED"].includes(normalized)) return "paused";
  if (["FINALIZADO", "FINALIZADA", "FINISHED", "COMPLETED", "ENCERRADO", "ENCERRADA"].includes(normalized)) return "finished";
  if (["CANCELADO", "CANCELADA", "CANCELED", "CANCELLED"].includes(normalized)) return "cancelled";
  return "unknown";
};

export const getFederationId = (tournament?: LiveTournament | null): LiveEntityId | null =>
  tournament?.federation_id ??
  tournament?.federationId ??
  tournament?.federation?.federation_id ??
  tournament?.federation?.federationId ??
  tournament?.federation?.id ??
  null;

export const getFederationName = (tournament?: LiveTournament | null) => {
  const name = tournament?.federation?.name?.trim();
  if (name) return name;
  const federationId = getFederationId(tournament);
  return federationId === null ? "Federação não informada" : `Federação ${federationId}`;
};

export const getRoundName = (round?: LiveRound | null) => {
  const name = round?.name?.trim() || round?.label?.trim();
  if (name) return name;
  return typeof round?.order_number === "number" ? `Rodada ${round.order_number}` : "Fase não informada";
};

export const getStatusLabel = (kind: MatchStatusKind, rawStatus?: string | null) => {
  switch (kind) {
    case "scheduled": return "Agendada";
    case "in_progress": return "Em andamento";
    case "paused": return "Pausada";
    case "finished": return "Finalizada";
    case "cancelled": return "Cancelada";
    default: return rawStatus?.trim() || "Status não informado";
  }
};
