import type { FederationRound } from "./federationMatchesTypes";

export type PhaseFilter = "all" | "groups" | "knockout";

const normalizeRoundLabel = (value: string) =>
  value.trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export const getRoundPhase = (round: FederationRound): PhaseFilter | null => {
  const label = normalizeRoundLabel(`${round.name || ""} ${round.label || ""}`);
  if (/(fase )?de grupos|grupos|group stage/.test(label)) return "groups";
  if (/mata.?mata|eliminatoria|knockout|playoff|quartas|oitavas|semifinal|semi final|\bfinal\b/.test(label)) return "knockout";
  return null;
};
