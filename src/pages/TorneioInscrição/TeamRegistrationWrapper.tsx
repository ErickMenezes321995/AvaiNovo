import { useParams, Navigate } from "react-router-dom";
import { TeamRegistrationPage } from ".";
import { isNaN } from "lodash"; // opcional: para validação

export const TeamRegistrationWrapper = () => {
  const { id } = useParams<{ id: string }>();

  const tournamentId = Number(id);

  if (!id || isNaN(tournamentId)) {
    return <Navigate to="/inscricao" replace />;
  }

  return <TeamRegistrationPage tournamentId={tournamentId} />;
};
