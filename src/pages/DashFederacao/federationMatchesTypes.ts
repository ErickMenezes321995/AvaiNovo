export type EntityId = number | string;

export interface FederationTournament {
  id: EntityId;
  description?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  type?: string | null;
  status?: string | null;
  federation_id?: EntityId | null;
  federationId?: EntityId | null;
  federation?: {
    id?: EntityId | null;
    federation_id?: EntityId | null;
    federationId?: EntityId | null;
  } | null;
}

export interface FederationRound {
  id: EntityId;
  tournament_id: EntityId;
  order_number: number;
  start_date?: string | null;
  end_date?: string | null;
  status?: string | null;
  name?: string | null;
  label?: string | null;
  matches?: FederationMatch[];
}

export interface FederationMatch {
  id: EntityId;
  round_id: EntityId;
  tournament_id: EntityId;
  team1_id: EntityId;
  team2_id: EntityId;
  scheduled_at: string;
  location?: string | null;
  score_team1: number;
  score_team2: number;
  status: string;
  winner_team_id: EntityId | null;
}

export interface FederationMatchTeam {
  id: EntityId;
  name?: string | null;
  logo?: string | null;
  captain_id?: EntityId | null;
  captainId?: EntityId | null;
  captain_nickname?: string | null;
}

export interface MatchCreatePayload {
  round_id: EntityId;
  tournament_id: EntityId;
  team1_id: EntityId;
  team2_id: EntityId;
  scheduled_at: string;
  location: string | null;
  score_team1: number;
  score_team2: number;
  status: string;
  winner_team_id: EntityId | null;
}

