import { isTournamentOpenForRegistration } from "../../utils/tournamentStatus";

export type RegistrationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface RegistrationAvailabilityInput {
  isChecking: boolean;
  error?: string | null;
  hasActiveTeam: boolean;
  isCaptain: boolean;
  hasExistingRegistration?: boolean;
  registrationStatus?: RegistrationStatus;
  rejectionReason?: string | null;
  tournamentStatus?: string | null;
  hasFederation: boolean;
}

export const getRegistrationAvailabilityMessage = ({
  isChecking,
  error,
  hasActiveTeam,
  isCaptain,
  hasExistingRegistration = false,
  registrationStatus,
  rejectionReason,
  tournamentStatus,
  hasFederation,
}: RegistrationAvailabilityInput): string | null => {
  if (isChecking) return "Estamos verificando seu time e suas solicitações.";
  if (error) return error;
  if (!hasActiveTeam) return "Você precisa possuir um time ativo para participar.";
  if (!isCaptain) return "Apenas o capitão do time pode solicitar a inscrição.";
  if (hasExistingRegistration && !registrationStatus) {
    return "Já existe uma solicitação para este time e torneio, mas a API não informou o status.";
  }
  if (registrationStatus === "PENDING") return "Aguardando aprovação desta solicitação.";
  if (registrationStatus === "APPROVED") return "A inscrição deste time já está confirmada.";
  if (registrationStatus === "REJECTED") {
    return rejectionReason?.trim()
      ? `Inscrição recusada: ${rejectionReason.trim()}`
      : "Esta inscrição foi recusada. Não é possível solicitar novamente.";
  }
  if (!isTournamentOpenForRegistration(tournamentStatus)) {
    return "As inscrições para este torneio não estão abertas.";
  }
  if (!hasFederation) {
    return "Não é possível solicitar inscrição: o torneio não possui uma federação vinculada.";
  }
  return null;
};
