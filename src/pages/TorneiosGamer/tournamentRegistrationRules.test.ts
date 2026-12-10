import { getRegistrationAvailabilityMessage } from "./tournamentRegistrationRules";

const eligibleCaptain = {
  isChecking: false,
  hasActiveTeam: true,
  isCaptain: true,
  tournamentStatus: "OPEN",
  hasFederation: true,
};

describe("getRegistrationAvailabilityMessage", () => {
  it("allows an active team captain to request an OPEN federated tournament", () => {
    expect(getRegistrationAvailabilityMessage(eligibleCaptain)).toBeNull();
  });

  it("explains that an active team member is not allowed to request", () => {
    expect(getRegistrationAvailabilityMessage({ ...eligibleCaptain, isCaptain: false }))
      .toBe("Apenas o capitão do time pode solicitar a inscrição.");
  });

  it("explains when the player has no active team", () => {
    expect(getRegistrationAvailabilityMessage({ ...eligibleCaptain, hasActiveTeam: false }))
      .toBe("Você precisa possuir um time ativo para participar.");
  });

  it("treats ATIVO as open for registration", () => {
    expect(getRegistrationAvailabilityMessage({ ...eligibleCaptain, tournamentStatus: "ATIVO" }))
      .toBeNull();
  });

  it("requires a federation even when the tournament is OPEN", () => {
    expect(getRegistrationAvailabilityMessage({ ...eligibleCaptain, hasFederation: false }))
      .toBe("Não é possível solicitar inscrição: o torneio não possui uma federação vinculada.");
  });

  it("blocks duplicate pending, approved, and rejected requests", () => {
    expect(getRegistrationAvailabilityMessage({ ...eligibleCaptain, registrationStatus: "PENDING" }))
      .toBe("Aguardando aprovação desta solicitação.");
    expect(getRegistrationAvailabilityMessage({ ...eligibleCaptain, registrationStatus: "APPROVED" }))
      .toBe("A inscrição deste time já está confirmada.");
    expect(getRegistrationAvailabilityMessage({ ...eligibleCaptain, registrationStatus: "REJECTED" }))
      .toBe("Esta inscrição foi recusada. Não é possível solicitar novamente.");
  });

  it("prevents a duplicate when the API omits the registration status", () => {
    expect(getRegistrationAvailabilityMessage({ ...eligibleCaptain, hasExistingRegistration: true }))
      .toBe("Já existe uma solicitação para este time e torneio, mas a API não informou o status.");
  });
});
