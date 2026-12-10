type EntityId = number | string;

export interface FederationTournamentRecord {
  id: EntityId;
  federation_id?: EntityId | null;
  federationId?: EntityId | null;
  federation?: {
    id?: EntityId | null;
    federation_id?: EntityId | null;
    federationId?: EntityId | null;
  } | null;
}

const hasId = (value: unknown): value is EntityId =>
  (typeof value === "number" && Number.isFinite(value)) ||
  (typeof value === "string" && value.trim().length > 0);

export const getTournamentFederationId = (tournament: FederationTournamentRecord): EntityId | undefined => {
  const federationId = tournament.federation_id ??
    tournament.federationId ??
    tournament.federation?.id ??
    tournament.federation?.federation_id ??
    tournament.federation?.federationId;
  return hasId(federationId) ? federationId : undefined;
};

export const selectFederationTournaments = <T extends FederationTournamentRecord>(
  tournaments: T[],
  federationId: EntityId
) => {
  if (!hasId(federationId)) return [];
  return tournaments.filter((tournament) => {
    const tournamentFederationId = getTournamentFederationId(tournament);
    return tournamentFederationId !== undefined && String(tournamentFederationId) === String(federationId);
  });
};

interface TournamentReference {
  id?: EntityId | null;
  tournament_id?: EntityId | null;
  tournamentId?: EntityId | null;
}

export interface TournamentScopedRecord {
  tournament_id?: EntityId | null;
  tournamentId?: EntityId | null;
  tournament?: TournamentReference | null;
}

const getRecordTournamentId = (record: TournamentScopedRecord): EntityId | undefined => {
  const tournamentId = record.tournament_id ??
    record.tournamentId ??
    record.tournament?.id ??
    record.tournament?.tournament_id ??
    record.tournament?.tournamentId;
  return hasId(tournamentId) ? tournamentId : undefined;
};

export const selectRecordsForTournamentIds = <T extends TournamentScopedRecord>(
  records: T[],
  tournamentIds: Set<string>
) => records.filter((record) => {
  const tournamentId = getRecordTournamentId(record);
  return tournamentId !== undefined && tournamentIds.has(String(tournamentId));
});
