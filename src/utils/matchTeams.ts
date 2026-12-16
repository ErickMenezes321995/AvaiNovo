export type MatchTeamId = string | number;

export interface MatchTeamSummary {
  id: MatchTeamId;
  name?: string | null;
  logo?: string | null;
}

export interface MatchTeamReferences {
  team1_id?: MatchTeamId | null;
  team2_id?: MatchTeamId | null;
}

export interface MatchTeamLookupFailure {
  teamId: string;
  error: unknown;
}

export const findMatchTeamById = <T extends MatchTeamSummary>(
  teamId: MatchTeamId | null | undefined,
  teams: readonly T[]
): T | undefined => {
  if (teamId === undefined || teamId === null) return undefined;
  return teams.find((team) => String(team.id) === String(teamId));
};

export const loadMissingMatchTeams = async <T extends MatchTeamSummary>(
  matches: readonly MatchTeamReferences[],
  listedTeams: readonly T[],
  fetchTeamById: (teamId: string) => Promise<T>
): Promise<{ teams: T[]; failures: MatchTeamLookupFailure[] }> => {
  const listedIds = new Set(listedTeams.map((team) => String(team.id)));
  const missingIds = Array.from(new Set(matches
    .flatMap((match) => [match.team1_id, match.team2_id])
    .filter((teamId): teamId is MatchTeamId => teamId !== undefined && teamId !== null)
    .map(String)
    .filter((teamId) => !listedIds.has(teamId))));

  const results = await Promise.allSettled(missingIds.map(fetchTeamById));
  const teams: T[] = [];
  const failures: MatchTeamLookupFailure[] = [];

  results.forEach((result, index) => {
    const teamId = missingIds[index];
    if (result.status === "rejected") {
      failures.push({ teamId, error: result.reason });
      return;
    }
    if (!result.value || String(result.value.id) !== teamId) {
      failures.push({ teamId, error: new Error(`API did not return the requested team ID ${teamId}.`) });
      return;
    }
    teams.push(result.value);
  });

  return { teams, failures };
};
