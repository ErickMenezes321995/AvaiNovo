export type TournamentEntityId = number | string;

export interface StandingsTeam {
  id: TournamentEntityId;
  name: string;
  logo?: string | null;
}

export interface StandingsMatch {
  team1_id: TournamentEntityId;
  team2_id: TournamentEntityId;
  score_team1?: number | null;
  score_team2?: number | null;
  status?: string | null;
}

export interface StandingsStats {
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  points: number;
}

const isFinished = (status?: string | null) => {
  const token = (status || "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleUpperCase("pt-BR")
    .replace(/[^A-Z0-9]/g, "");
  return ["FINALIZADO", "FINALIZADA", "FINISHED", "COMPLETED", "ENCERRADO", "ENCERRADA"].includes(token);
};

export const calculateTournamentStandings = <T extends StandingsTeam>(
  teams: T[],
  matches: StandingsMatch[]
): Array<T & StandingsStats> => teams.map((team) => {
  const teamId = String(team.id);
  const teamMatches = matches.filter((match) =>
    String(match.team1_id) === teamId || String(match.team2_id) === teamId
  );
  let wins = 0;
  let draws = 0;
  let losses = 0;
  let goals_for = 0;
  let goals_against = 0;

  teamMatches.forEach((match) => {
    const isTeam1 = String(match.team1_id) === teamId;
    const goalsFor = Number((isTeam1 ? match.score_team1 : match.score_team2) ?? 0) || 0;
    const goalsAgainst = Number((isTeam1 ? match.score_team2 : match.score_team1) ?? 0) || 0;
    goals_for += goalsFor;
    goals_against += goalsAgainst;

    if (isFinished(match.status)) {
      if (goalsFor > goalsAgainst) wins += 1;
      else if (goalsFor === goalsAgainst) draws += 1;
      else losses += 1;
    }
  });

  return { ...team, wins, draws, losses, goals_for, goals_against, points: wins * 3 + draws };
});
