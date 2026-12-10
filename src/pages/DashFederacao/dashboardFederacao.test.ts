import {
  getTournamentFederationId,
  selectFederationTournaments,
  selectRecordsForTournamentIds,
} from "./federationDashboardSelectors";

describe("getTournamentFederationId and selectFederationTournaments", () => {
  it("reads the backend federation object and filters only the authenticated federation", () => {
    const tournaments = [
      { id: 1, description: "Torneio A", federation: { id: 10, name: "Federação A" } },
      { id: 2, description: "Torneio B", federation_id: 20 },
      { id: 3, description: "Torneio C", federationId: "10" },
      { id: 4, description: "Global" },
      { id: 5, description: "Federação desconhecida", federation: null },
    ];

    expect(getTournamentFederationId(tournaments[0])).toBe(10);
    expect(selectFederationTournaments(tournaments, 10).map(({ id }) => id)).toEqual([1, 3]);
    expect(selectFederationTournaments(tournaments, 20).map(({ id }) => id)).toEqual([2]);
  });

  it("returns a valid empty result for a federation without tournaments, even when global tournaments exist", () => {
    const tournaments = [
      { id: 1, description: "Global sem federação" },
      { id: 2, federation: { id: 20 } },
    ];

    expect(selectFederationTournaments(tournaments, 10)).toEqual([]);
  });
});

describe("selectRecordsForTournamentIds", () => {
  it("handles the backend snake_case fields and camelCase or nested compatibility shapes", () => {
    const tournamentIds = new Set(["10"]);
    const registrations = [
      { id: 1, tournament_id: 10, team_id: 100 },
      { id: 2, tournamentId: "10", teamId: 101 },
      { id: 3, tournament: { id: 10 }, team_id: 102 },
      { id: 4, tournament_id: 20, team_id: 200 },
      { id: 5, tournament_id: null, team_id: 300 },
      { id: 6, tournament: { tournament_id: 10 }, team_id: 103 },
    ];
    const matches = [
      { id: 7, tournament_id: "10", team1_id: 100, team2_id: 101 },
      { id: 8, tournamentId: 20 },
      { id: 9, tournament: { tournamentId: "10" } },
    ];

    expect(selectRecordsForTournamentIds(registrations, tournamentIds).map(({ id }) => id)).toEqual([1, 2, 3, 6]);
    expect(selectRecordsForTournamentIds(matches, tournamentIds).map(({ id }) => id)).toEqual([7, 9]);
  });

  it("does not return records belonging to another federation's tournament or without an association", () => {
    const records = [
      { id: 1, tournament_id: 10 },
      { id: 2, tournament_id: 20 },
      { id: 3, tournament_id: undefined },
    ];

    expect(selectRecordsForTournamentIds(records, new Set(["20"])).map(({ id }) => id)).toEqual([2]);
    expect(selectRecordsForTournamentIds(records, new Set())).toEqual([]);
  });
});
