export type EntityId = number | string;

export interface FederationRegistration {
  id: EntityId;
  team_id: EntityId;
  team_name: string;
  team_logo?: string | null;
  captain_nickname?: string | null;
  approved: boolean;
  status?: "PENDING" | "APPROVED" | "REJECTED" | string | null;
  group_label?: string | null;
  tournament_id: EntityId;
  tournament_name: string;
  tournament_status?: string | null;
  tournament_type?: string | null;
  tournament_start_date?: string | null;
  requested_at?: string | null;
  rejection_reason?: string | null;
}

export interface FederationTournament {
  id: EntityId;
  description?: string | null;
  federation_id?: EntityId | null;
  federationId?: EntityId | null;
  federation?: {
    id?: EntityId | null;
    federation_id?: EntityId | null;
    federationId?: EntityId | null;
  } | null;
}

export interface FederationTeam {
  id: EntityId;
  name?: string | null;
  logo?: string | null;
  captain_id?: EntityId | null;
  captainId?: EntityId | null;
  captain_nickname?: string | null;
}

export interface FederationTeamMembership {
  id?: EntityId;
  player_id?: EntityId | null;
  playerId?: EntityId | null;
  team_id?: EntityId | null;
  teamId?: EntityId | null;
  joined_at?: string | null;
  left_at?: string | null;
  leftAt?: string | null;
}

export interface FederationGamer {
  id: EntityId;
  nickname?: string | null;
  avatar?: string | null;
  user_id?: EntityId | null;
}

export interface FederationRosterPlayer extends FederationGamer {
  name?: string | null;
  isCaptain: boolean;
}

export interface FederationTeamView {
  teamId: EntityId;
  name: string;
  logo?: string | null;
  captainId?: EntityId | null;
  captainNickname?: string | null;
  registrations: FederationRegistration[];
  roster: FederationRosterPlayer[];
  rosterUnavailable?: boolean;
}

export interface FederationPlayerView extends FederationGamer {
  name?: string | null;
  teamNames: string[];
  tournamentNames: string[];
  isCaptain: boolean;
}
