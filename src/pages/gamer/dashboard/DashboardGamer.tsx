import { useEffect, useMemo, useState } from "react";
import type { ElementType, ReactNode } from "react";
import {
  Alert,
  AlertIcon,
  Avatar,
  Badge,
  Box,
  Button,
  Flex,
  Grid,
  Heading,
  HStack,
  Icon,
  Image,
  SimpleGrid,
  Spinner,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  FiActivity,
  FiAlertCircle,
  FiArrowUpRight,
  FiAward,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiCrosshair,
  FiMail,
  FiRefreshCw,
  FiShield,
  FiUsers,
} from "react-icons/fi";
import { Link as RouterLink } from "react-router-dom";
import { api, isAxiosError } from "../../../API";
import { useAuth } from "../../../Context/AuthContext";
import SidebarGamer from "../components/layout/SidebarGamer";
import FederationNameChip from "../components/federation/FederationNameChip";
import { toUiTournamentStatus } from "../../../utils/tournamentStatus";
import { findMatchTeamById, loadMissingMatchTeams } from "../../../utils/matchTeams";

type EntityId = number | string;

interface GamerProfile {
  id?: EntityId;
  nickname?: string | null;
  role?: string | null;
  position?: string | number | null;
  user_id?: EntityId | null;
  team_id?: EntityId | null;
  teamId?: EntityId | null;
  avatar?: string | null;
}

interface OwnProfileResponse {
  user: {
    id?: EntityId;
    name?: string | null;
    mail?: string | null;
    email?: string | null;
    avatar?: string | null;
  };
  gamer: GamerProfile | null;
}

interface Team {
  id: EntityId;
  name: string;
  logo?: string | null;
  captain_id?: EntityId | null;
}

interface TeamMembership {
  id?: EntityId;
  player_id?: EntityId | null;
  playerId?: EntityId | null;
  team_id?: EntityId | null;
  teamId?: EntityId | null;
  left_at?: string | null;
  leftAt?: string | null;
}

interface Tournament {
  id: EntityId;
  description: string;
  federation?: { name?: string | null } | null;
  type?: string | null;
  status?: string | null;
  platform?: string | null;
  start_date?: string | null;
  end_date?: string | null;
}

interface TournamentRegistration {
  id?: EntityId;
  tournament_id: EntityId;
  team_id: EntityId;
  approved?: boolean | string | null;
}

interface Match {
  id: EntityId;
  tournament_id?: EntityId | null;
  team1_id?: EntityId | null;
  team2_id?: EntityId | null;
  score_team1?: number | null;
  score_team2?: number | null;
  winner_team_id?: EntityId | null;
  status?: string | null;
  scheduled_at?: string | null;
}

interface ResourceResult<T> {
  data: T[];
  failed: boolean;
  status?: number;
}

interface ResourceErrors {
  team: boolean;
  tournaments: boolean;
  registrations: boolean;
  matches: boolean;
}

const emptyResourceErrors: ResourceErrors = {
  team: false,
  tournaments: false,
  registrations: false,
  matches: false,
};

const sameId = (first?: EntityId | null, second?: EntityId | null) =>
  first !== undefined && first !== null && second !== undefined && second !== null && String(first) === String(second);

const uniqueIds = (ids: EntityId[]) =>
  Array.from(new Map(ids.map((id) => [String(id), id])).values());

const loadList = async <T,>(path: string, label: string): Promise<ResourceResult<T>> => {
  try {
    const { data } = await api.get<T[]>(path);
    if (!Array.isArray(data)) return { data: [], failed: true };
    return { data, failed: false };
  } catch (error) {
    console.error(`Erro ao carregar ${label} do dashboard gamer:`, error);
    return {
      data: [],
      failed: true,
      status: isAxiosError(error) ? error.response?.status : undefined,
    };
  }
};

const normalizeStatus = (status?: string | null) =>
  (status || "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[\s_-]/g, "");

const isFinished = (status?: string | null) =>
  ["FINALIZADO", "FINALIZADA", "FINISHED", "COMPLETED", "ENCERRADO", "ENCERRADA"].includes(
    normalizeStatus(status)
  );

const formatDate = (value?: string | null) => {
  if (!value) return "Data não informada";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "Data não informada";
  return new Intl.DateTimeFormat("pt-BR").format(date);
};

const formatMatchDateTime = (value?: string | null) => {
  if (!value) return "Data e horário não informados";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Data e horário não informados";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(date);
};

const getRegistrationLabel = (approved?: boolean | string | null) => {
  if (typeof approved === "boolean") return approved ? "Inscrição confirmada" : "Aguardando aprovação";
  if (typeof approved === "string") {
    const normalized = approved.trim().toLowerCase();
    if (normalized === "true") return "Inscrição confirmada";
    if (normalized === "false") return "Aguardando aprovação";
  }
  return "Inscrição registrada";
};

const getMatchLabel = (match: Match, teamId: EntityId) => {
  const finalized = isFinished(match.status);
  if (!finalized) return match.status?.trim() || "Status não informado";

  if (match.winner_team_id !== undefined && match.winner_team_id !== null) {
    return String(match.winner_team_id) === String(teamId) ? "Vitória" : "Derrota";
  }

  if (
    match.score_team1 !== undefined &&
    match.score_team1 !== null &&
    match.score_team2 !== undefined &&
    match.score_team2 !== null &&
    match.score_team1 === match.score_team2
  ) {
    return "Empate";
  }

  return "Finalizada";
};

const getMatchStatusLabel = (status?: string | null) => {
  const normalized = normalizeStatus(status);
  if (isFinished(status)) return "Finalizada";
  if (["LIVE", "AOVIVO", "EMANDAMENTO", "INPROGRESS"].includes(normalized)) return "Em andamento";
  if (["AGENDADO", "AGENDADA", "SCHEDULED", "UPCOMING", "PROXIMA", "PROXIMO"].includes(normalized)) return "Agendada";
  if (["CANCELADO", "CANCELADA", "CANCELED", "CANCELLED"].includes(normalized)) return "Cancelada";
  return status?.trim() || "Status não informado";
};

const MetricCard = ({
  icon,
  label,
  value,
  helper,
}: {
  icon: ElementType;
  label: string;
  value: string | number;
  helper: string;
}) => (
  <Box
    minW={0}
    p={{ base: 4, md: 5 }}
    bg="linear-gradient(145deg, rgba(17, 40, 59, 0.84), rgba(9, 25, 40, 0.94))"
    border="1px solid rgba(148, 163, 179, 0.17)"
    borderRadius="2xl"
    boxShadow="0 14px 35px rgba(0, 0, 0, 0.16)"
  >
    <Flex align="center" justify="space-between" gap={3} mb={4}>
      <Text color="#AAB8C5" fontSize="xs" fontWeight="700" letterSpacing="0.07em" textTransform="uppercase">
        {label}
      </Text>
      <Icon as={icon} flexShrink={0} color="#EAC53E" boxSize="1.15rem" />
    </Flex>
    <Text color="white" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="800" lineHeight="1">
      {value}
    </Text>
    <Text mt={2} color="#8291A1" fontSize="xs" noOfLines={1}>
      {helper}
    </Text>
  </Box>
);

const SectionHeading = ({
  icon,
  title,
  description,
}: {
  icon: ElementType;
  title: string;
  description?: string;
}) => (
  <Flex align="flex-start" gap={3} mb={5}>
    <Flex
      flexShrink={0}
      w="2.5rem"
      h="2.5rem"
      align="center"
      justify="center"
      color="#EAC53E"
      bg="rgba(234, 197, 62, 0.1)"
      border="1px solid rgba(234, 197, 62, 0.2)"
      borderRadius="xl"
    >
      <Icon as={icon} boxSize="1.1rem" />
    </Flex>
    <Box minW={0}>
      <Heading color="white" fontSize="lg" lineHeight="1.25">
        {title}
      </Heading>
      {description && (
        <Text mt={1} color="#91A0AE" fontSize="sm" lineHeight="1.5">
          {description}
        </Text>
      )}
    </Box>
  </Flex>
);

const SectionHeadingWithAction = ({
  icon,
  title,
  description,
  action,
}: {
  icon: ElementType;
  title: string;
  description?: string;
  action: ReactNode;
}) => (
  <Flex align="flex-start" justify="space-between" direction={{ base: "column", sm: "row" }} gap={3} mb={5}>
    <Flex align="flex-start" gap={3} minW={0}>
      <Flex
        flexShrink={0}
        w="2.5rem"
        h="2.5rem"
        align="center"
        justify="center"
        color="#EAC53E"
        bg="rgba(234, 197, 62, 0.1)"
        border="1px solid rgba(234, 197, 62, 0.2)"
        borderRadius="xl"
      >
        <Icon as={icon} boxSize="1.1rem" />
      </Flex>
      <Box minW={0}>
        <Heading color="white" fontSize="lg" lineHeight="1.25">{title}</Heading>
        {description && <Text mt={1} color="#91A0AE" fontSize="sm" lineHeight="1.5">{description}</Text>}
      </Box>
    </Flex>
    {action}
  </Flex>
);

const panelStyles = {
  minW: 0,
  p: { base: 4, md: 5 },
  bg: "rgba(10, 27, 43, 0.86)",
  border: "1px solid rgba(148, 163, 179, 0.17)",
  borderRadius: "2xl",
  boxShadow: "0 14px 35px rgba(0, 0, 0, 0.14)",
};

const DashboardGamer = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<OwnProfileResponse | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [latestMatchTeams, setLatestMatchTeams] = useState<Team[]>([]);
  const [linkedTeamIds, setLinkedTeamIds] = useState<EntityId[]>([]);
  const [primaryTeamId, setPrimaryTeamId] = useState<EntityId | null>(null);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [registrations, setRegistrations] = useState<TournamentRegistration[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [resourceErrors, setResourceErrors] = useState<ResourceErrors>(emptyResourceErrors);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const isPlayer = String(user?.role ?? "").trim().toLowerCase() === "player";

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      setLoading(true);
      setProfileError(false);
      setResourceErrors(emptyResourceErrors);
      setProfile(null);
      setTeams([]);
      setLatestMatchTeams([]);
      setLinkedTeamIds([]);
      setPrimaryTeamId(null);
      setTournaments([]);
      setRegistrations([]);
      setMatches([]);

      if (!isPlayer) {
        setLoading(false);
        return;
      }

      try {
        const { data: profileData } = await api.get<OwnProfileResponse>("/api/me/profile");
        if (cancelled) return;
        setProfile(profileData);

        const gamerId = profileData.gamer?.id;
        const profileTeamId = profileData.gamer?.team_id ?? profileData.gamer?.teamId;
        const membershipsPath = profileTeamId !== undefined && profileTeamId !== null
          ? `/api/team_memberships?team_id=${encodeURIComponent(String(profileTeamId))}`
          : "/api/team_memberships";
        const [teamResult, membershipResult] = await Promise.all([
          loadList<Team>("/api/team", "times"),
          gamerId !== undefined && gamerId !== null
            ? loadList<TeamMembership>(membershipsPath, "vínculos do jogador")
            : Promise.resolve<ResourceResult<TeamMembership>>({ data: [], failed: false }),
        ]);
        if (cancelled) return;

        const activeMembershipTeamIds = membershipResult.data
          .filter((membership) => {
            const membershipPlayerId = membership.player_id ?? membership.playerId;
            const membershipTeamId = membership.team_id ?? membership.teamId;
            return sameId(membershipPlayerId, gamerId) &&
              !(membership.left_at ?? membership.leftAt) &&
              (profileTeamId === undefined || profileTeamId === null || sameId(membershipTeamId, profileTeamId));
          })
          .map((membership) => membership.team_id ?? membership.teamId)
          .filter((teamId): teamId is EntityId => teamId !== undefined && teamId !== null);
        const captainTeam = gamerId === undefined || gamerId === null
          ? undefined
          : teamResult.data.find((candidate) => sameId(candidate.captain_id, gamerId));
        const candidateTeamIds = uniqueIds([
          ...(profileTeamId !== undefined && profileTeamId !== null ? [profileTeamId] : []),
          ...activeMembershipTeamIds,
          ...(captainTeam ? [captainTeam.id] : []),
        ]);

        const directTeamResults = await Promise.all(candidateTeamIds.map(async (teamId) => {
          try {
            const { data } = await api.get<Team>(`/api/team/${encodeURIComponent(String(teamId))}`);
            return sameId(data?.id, teamId) ? data : null;
          } catch (error) {
            console.warn(`Não foi possível buscar diretamente o time ${teamId} do jogador:`, error);
            return null;
          }
        }));
        if (cancelled) return;

        const teamsFromList = new Map<string, Team>(
          teamResult.data.map((candidate): [string, Team] => [String(candidate.id), candidate])
        );
        const resolvedCandidateTeams = candidateTeamIds.map((teamId, index) =>
          directTeamResults[index] ?? teamsFromList.get(String(teamId)) ?? null
        );
        const ownTeam = resolvedCandidateTeams.find((candidate): candidate is Team => candidate !== null);
        const linkedIdsForCount = uniqueIds([
          ...activeMembershipTeamIds,
          ...(ownTeam && sameId(ownTeam.id, profileTeamId) ? [ownTeam.id] : []),
          ...(!activeMembershipTeamIds.length && ownTeam ? [ownTeam.id] : []),
        ]);
        const combinedTeams = new Map<string, Team>(teamsFromList);
        resolvedCandidateTeams.forEach((candidate) => {
          if (candidate) combinedTeams.set(String(candidate.id), candidate);
        });
        setTeams(Array.from(combinedTeams.values()));
        setLinkedTeamIds(linkedIdsForCount);
        setPrimaryTeamId(ownTeam?.id ?? null);

        const membershipLookupFailed = membershipResult.failed && membershipResult.status !== 404;
        const teamLookupFailed = teamResult.failed || membershipLookupFailed ||
          directTeamResults.some((candidate) => candidate === null) ||
          resolvedCandidateTeams.some((candidate) => candidate === null) ||
          (!ownTeam && candidateTeamIds.length > 0);

        if (ownTeam) {
          const [tournamentResult, registrationResult, matchResult] = await Promise.all([
            loadList<Tournament>("/api/tournaments", "torneios"),
            loadList<TournamentRegistration>("/api/tournament_registrations/active", "inscrições"),
            loadList<Match>("/api/matches", "partidas"),
          ]);

          if (cancelled) return;
          setTournaments(tournamentResult.data);
          setRegistrations(registrationResult.data);
          setMatches(matchResult.data);
          setResourceErrors({
            team: teamLookupFailed,
            tournaments: tournamentResult.failed,
            registrations: registrationResult.failed,
            matches: matchResult.failed,
          });
        } else {
          setResourceErrors({ ...emptyResourceErrors, team: teamLookupFailed });
        }
      } catch (error) {
        console.error("Erro ao carregar o perfil do dashboard gamer:", error);
        if (!cancelled) setProfileError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [isPlayer, reloadKey, user?.sub]);

  const gamer = profile?.gamer ?? null;
  const ownTeamId = primaryTeamId;

  const teamById = useMemo(
    () => new Map<string, Team>(teams.map((team): [string, Team] => [String(team.id), team])),
    [teams]
  );
  const recentMatchTeamsForLookup = useMemo(() => [...latestMatchTeams, ...teams], [latestMatchTeams, teams]);
  const ownTeam = ownTeamId === null ? undefined : teamById.get(String(ownTeamId));
  const tournamentById = useMemo(
    () => new Map<string, Tournament>(
      tournaments.map((tournament): [string, Tournament] => [String(tournament.id), tournament])
    ),
    [tournaments]
  );

  const myRegistrations = useMemo(() => {
    if (ownTeamId === null) return [];
    const unique = new Map<string, TournamentRegistration>();
    registrations
      .filter((registration) => String(registration.team_id) === String(ownTeamId))
      .forEach((registration) => {
        unique.set(String(registration.tournament_id), registration);
      });
    return Array.from(unique.values());
  }, [ownTeamId, registrations]);

  const myTournaments = useMemo(
    () =>
      myRegistrations.flatMap((registration) => {
        const tournament = tournamentById.get(String(registration.tournament_id));
        return tournament ? [{ registration, tournament }] : [];
      }),
    [myRegistrations, tournamentById]
  );

  const myMatches = useMemo(() => {
    if (ownTeamId === null) return [];
    return matches
      .filter(
        (match) =>
          String(match.team1_id) === String(ownTeamId) ||
          String(match.team2_id) === String(ownTeamId)
      )
      .sort((first, second) => {
        const firstDate = first.scheduled_at ? new Date(first.scheduled_at).getTime() : 0;
        const secondDate = second.scheduled_at ? new Date(second.scheduled_at).getTime() : 0;
        return secondDate - firstDate;
      });
  }, [matches, ownTeamId]);

  useEffect(() => {
    let cancelled = false;
    if (!myMatches.length) {
      setLatestMatchTeams([]);
      return () => { cancelled = true; };
    }

    void loadMissingMatchTeams(myMatches, teams, (teamId) =>
      api.get<Team>(`/api/team/${encodeURIComponent(teamId)}`).then((response) => response.data)
    ).then(({ teams: resolvedTeams, failures }) => {
      if (cancelled) return;
      setLatestMatchTeams(resolvedTeams);
      failures.forEach(({ teamId, error }) => console.warn(`Could not resolve recent match team ${teamId}:`, error));
    });

    return () => { cancelled = true; };
  }, [myMatches, teams]);

  const finishedMatches = useMemo(
    () => myMatches.filter((match) => isFinished(match.status)),
    [myMatches]
  );
  const victories = useMemo(
    () =>
      finishedMatches.filter(
        (match) =>
          match.winner_team_id !== undefined &&
          match.winner_team_id !== null &&
          String(match.winner_team_id) === String(ownTeamId)
      ),
    [finishedMatches, ownTeamId]
  );

  const playerName = gamer?.nickname?.trim() || profile?.user?.name?.trim() || "jogador";
  const identityId = gamer?.id ?? null;
  const captainId = ownTeam?.captain_id;
  const teamRole =
    captainId === undefined || captainId === null || identityId === null
      ? "Função não informada"
      : sameId(captainId, identityId)
        ? "Capitão"
        : "Integrante";

  const retry = () => setReloadKey((key) => key + 1);

  return (
    <SidebarGamer>
      <Box w="100%" maxW="1440px" mx="auto" minW={0}>
        {loading ? (
          <Flex minH="55vh" align="center" justify="center" direction="column" gap={4}>
            <Spinner size="xl" color="#EAC53E" thickness="3px" />
            <Text color="#AAB8C5">Carregando seu dashboard...</Text>
          </Flex>
        ) : profileError ? (
          <Flex minH="55vh" align="center" justify="center" p={4}>
            <VStack
              w="full"
              maxW="520px"
              spacing={4}
              p={{ base: 5, md: 7 }}
              textAlign="center"
              bg="rgba(10, 27, 43, 0.9)"
              border="1px solid rgba(148, 163, 179, 0.2)"
              borderRadius="2xl"
            >
              <Icon as={FiAlertCircle} boxSize={8} color="#EAC53E" />
              <Heading size="md" color="white">Não foi possível carregar seu perfil.</Heading>
              <Text color="#AAB8C5">Tente novamente em instantes.</Text>
              <Button
                leftIcon={<FiRefreshCw />}
                bg="#EAC53E"
                color="#07111D"
                _hover={{ bg: "#F5D75E" }}
                onClick={retry}
              >
                Tentar novamente
              </Button>
            </VStack>
          </Flex>
        ) : (
          <VStack align="stretch" spacing={{ base: 6, lg: 8 }}>
            <Flex
              align={{ base: "flex-start", md: "center" }}
              justify="space-between"
              direction={{ base: "column", md: "row" }}
              gap={5}
              p={{ base: 5, md: 7 }}
              bg="linear-gradient(115deg, rgba(17, 40, 59, 0.95), rgba(7, 17, 29, 0.96))"
              border="1px solid rgba(234, 197, 62, 0.2)"
              borderRadius="2xl"
              boxShadow="0 20px 48px rgba(0, 0, 0, 0.22)"
            >
              <HStack align="center" spacing={{ base: 3, md: 4 }} minW={0}>
                <Avatar
                  name={playerName}
                  src={profile?.user?.avatar || gamer?.avatar || undefined}
                  bg="#152F45"
                  color="#EAC53E"
                  border="2px solid rgba(234, 197, 62, 0.58)"
                  size="lg"
                />
                <Box minW={0}>
                  <Text
                    color="#EAC53E"
                    fontSize="xs"
                    fontWeight="800"
                    letterSpacing="0.15em"
                    textTransform="uppercase"
                  >
                    Área do jogador
                  </Text>
                  <Heading
                    mt={1}
                    color="white"
                    fontSize={{ base: "2xl", md: "3xl" }}
                    lineHeight="1.15"
                    overflowWrap="anywhere"
                  >
                    Olá, {playerName}
                  </Heading>
                  <Text mt={2} color="#AAB8C5" fontSize={{ base: "sm", md: "md" }}>
                    Acompanhe sua jornada competitiva na Arena.
                  </Text>
                </Box>
              </HStack>
              <HStack spacing={3} flexWrap="wrap" w={{ base: "full", md: "auto" }}>
                <Button
                  as={RouterLink}
                  to="/campeonatos"
                  rightIcon={<FiArrowUpRight />}
                  bg="#EAC53E"
                  color="#07111D"
                  borderRadius="xl"
                  fontWeight="800"
                  w={{ base: "full", sm: "auto" }}
                  _hover={{ bg: "#F5D75E", transform: "translateY(-1px)" }}
                  transition="transform 160ms ease, background-color 160ms ease"
                >
                  Ver campeonatos
                </Button>
              </HStack>
            </Flex>

            {Object.values(resourceErrors).some(Boolean) && (
              <Alert
                status="warning"
                bg="rgba(234, 197, 62, 0.09)"
                color="#F4D96A"
                border="1px solid rgba(234, 197, 62, 0.24)"
                borderRadius="xl"
              >
                <AlertIcon color="#EAC53E" />
                Algumas informações não puderam ser carregadas. Os demais dados continuam disponíveis.
              </Alert>
            )}

            {!gamer && (
              <Alert
                status="info"
                bg="rgba(70, 130, 180, 0.1)"
                color="#C5D7E5"
                border="1px solid rgba(148, 163, 179, 0.2)"
                borderRadius="xl"
              >
                <AlertIcon color="#9BCBFF" />
                Seu perfil gamer ainda não está vinculado à conta.
              </Alert>
            )}

            <SimpleGrid columns={{ base: 2, lg: 4 }} spacing={{ base: 3, md: 4 }}>
              <MetricCard
                icon={FiAward}
                label="Torneios inscritos"
                value={resourceErrors.registrations || ownTeamId === null ? "—" : myRegistrations.length}
                helper={ownTeamId === null ? "Vincule-se a um time" : "Inscrições ativas"}
              />
              <MetricCard
                icon={FiUsers}
                label="Times vinculados"
                value={resourceErrors.team ? "—" : linkedTeamIds.length}
                helper={ownTeam?.name || (resourceErrors.team
                  ? "Não foi possível confirmar seus vínculos"
                  : "Nenhum time vinculado")}
              />
              <MetricCard
                icon={FiActivity}
                label="Partidas disputadas"
                value={resourceErrors.matches || ownTeamId === null ? "—" : finishedMatches.length}
                helper={ownTeamId === null ? "Vincule-se a um time" : "Confrontos finalizados"}
              />
              <MetricCard
                icon={FiCheckCircle}
                label="Vitórias"
                value={resourceErrors.matches || ownTeamId === null ? "—" : victories.length}
                helper={ownTeamId === null ? "Vincule-se a um time" : "Resultados registrados"}
              />
            </SimpleGrid>

            <Grid
              templateColumns={{ base: "minmax(0, 1fr)", xl: "minmax(0, 1.35fr) minmax(290px, 0.85fr)" }}
              alignItems="start"
              gap={{ base: 4, lg: 5 }}
            >
              <Box {...panelStyles}>
                <SectionHeading
                  icon={FiAward}
                  title="Meus torneios"
                  description="Competições ativas vinculadas ao seu time."
                />
                {resourceErrors.registrations ? (
                  <EmptyState message="Não foi possível carregar suas inscrições agora." />
                ) : ownTeamId === null ? (
                  <EmptyState message="Vincule-se a um time para acompanhar as inscrições em campeonatos." />
                ) : myTournaments.length > 0 ? (
                  <VStack align="stretch" spacing={3}>
                    {myTournaments.map(({ registration, tournament }) => (
                      <Flex
                        key={`${tournament.id}-${registration.team_id}`}
                        align={{ base: "flex-start", sm: "center" }}
                        justify="space-between"
                        direction={{ base: "column", sm: "row" }}
                        gap={3}
                        p={4}
                        bg="rgba(255, 255, 255, 0.035)"
                        border="1px solid rgba(148, 163, 179, 0.14)"
                        borderRadius="xl"
                      >
                        <Box minW={0}>
                          <Heading color="white" fontSize="md" lineHeight="1.35" noOfLines={2}>
                            {tournament.description}
                          </Heading>
                          {tournament.federation?.name && (
                            <Box mt={1}>
                              <FederationNameChip name={tournament.federation.name} />
                            </Box>
                          )}
                          <HStack mt={2} spacing={2} flexWrap="wrap" color="#AAB8C5" fontSize="sm">
                            <Icon as={FiCrosshair} color="#EAC53E" />
                            <Text>{tournament.type || "Modalidade não informada"}</Text>
                            {tournament.platform && (
                              <>
                                <Text color="#647789">·</Text>
                                <Text>{tournament.platform}</Text>
                              </>
                            )}
                          </HStack>
                          <Text mt={1.5} color="#8291A1" fontSize="xs">
                            {formatDate(tournament.start_date)} – {formatDate(tournament.end_date)}
                          </Text>
                        </Box>
                        <VStack align={{ base: "flex-start", sm: "flex-end" }} spacing={2} flexShrink={0}>
                          <Badge
                            color="#F5D75E"
                            bg="rgba(234, 197, 62, 0.1)"
                            border="1px solid rgba(234, 197, 62, 0.22)"
                            borderRadius="full"
                            px={2.5}
                            py={1}
                          >
                            {toUiTournamentStatus(tournament.status) || "Status não informado"}
                          </Badge>
                          <Text color="#91A0AE" fontSize="xs">
                            {getRegistrationLabel(registration.approved)}
                          </Text>
                        </VStack>
                      </Flex>
                    ))}
                  </VStack>
                ) : resourceErrors.tournaments ? (
                  <EmptyState message="As inscrições foram carregadas, mas os detalhes dos torneios não estão disponíveis." />
                ) : myRegistrations.length > 0 ? (
                  <EmptyState message="Os detalhes dos torneios inscritos não foram encontrados." />
                ) : (
                  <EmptyState message="Ainda não há inscrições ativas vinculadas ao seu time." />
                )}
              </Box>

              <VStack align="stretch" spacing={{ base: 4, lg: 5 }}>
                <Box {...panelStyles}>
                  <SectionHeading icon={FiUsers} title="Meu time" />
                  {resourceErrors.team && !ownTeam ? (
                    <EmptyState message="Não foi possível carregar os dados do seu time." />
                  ) : ownTeamId === null ? (
                    <EmptyState message="Você ainda não tem um time vinculado ao seu perfil." />
                  ) : ownTeam ? (
                    <VStack align="stretch" spacing={3}>
                      {resourceErrors.team && (
                        <Alert status="warning" bg="rgba(234,197,62,0.08)" color="#E8D68D" borderRadius="lg">
                          <AlertIcon color="#EAC53E" />
                          <Text fontSize="sm">O time encontrado está disponível, mas não foi possível confirmar todos os vínculos.</Text>
                        </Alert>
                      )}
                      <HStack align="center" spacing={4}>
                        {ownTeam.logo ? (
                          <Image
                            src={ownTeam.logo}
                            alt={`Logo do time ${ownTeam.name}`}
                            boxSize="3.75rem"
                            flexShrink={0}
                            objectFit="contain"
                            borderRadius="xl"
                            bg="rgba(255,255,255,0.05)"
                            p={1}
                          />
                        ) : (
                          <Flex
                            align="center"
                            justify="center"
                            boxSize="3.75rem"
                            flexShrink={0}
                            color="#EAC53E"
                            bg="rgba(234, 197, 62, 0.1)"
                            borderRadius="xl"
                          >
                            <Icon as={FiShield} boxSize="1.5rem" />
                          </Flex>
                        )}
                        <Box minW={0}>
                          <Heading color="white" fontSize="md" noOfLines={2}>{ownTeam.name}</Heading>
                          <Text mt={1.5} color="#AAB8C5" fontSize="sm">{teamRole}</Text>
                        </Box>
                      </HStack>
                    </VStack>
                  ) : (
                    <EmptyState message="Os dados do time vinculado não foram encontrados." />
                  )}
                </Box>

                <Box {...panelStyles}>
                  <SectionHeading icon={FiArrowUpRight} title="Ações rápidas" />
                  <VStack align="stretch" spacing={3}>
                    <Button
                      as={RouterLink}
                      to="/campeonatos"
                      justifyContent="space-between"
                      rightIcon={<FiArrowUpRight />}
                      bg="rgba(234, 197, 62, 0.12)"
                      color="#F5D75E"
                      border="1px solid rgba(234, 197, 62, 0.3)"
                      borderRadius="xl"
                      _hover={{ bg: "rgba(234, 197, 62, 0.2)", borderColor: "#EAC53E" }}
                    >
                      Explorar torneios
                    </Button>
                    <Button
                      as={RouterLink}
                      to="/contato"
                      justifyContent="space-between"
                      rightIcon={<FiMail />}
                      variant="outline"
                      color="#D7E0E8"
                      borderColor="rgba(148, 163, 179, 0.26)"
                      borderRadius="xl"
                      _hover={{ bg: "rgba(255, 255, 255, 0.05)", borderColor: "rgba(234, 197, 62, 0.5)" }}
                    >
                      Solicitar entrada em um time
                    </Button>
                    <Text color="#8291A1" fontSize="xs" lineHeight="1.5">
                      Use o contato da Arena para conversar sobre entrada em uma equipe.
                    </Text>
                  </VStack>
                </Box>
              </VStack>
            </Grid>

            <Box {...panelStyles}>
              <SectionHeadingWithAction
                icon={FiClock}
                action={<Button as={RouterLink} to="/partidas-gamer" size="sm" w={{ base: "full", sm: "auto" }} flexShrink={0} rightIcon={<FiArrowUpRight />} variant="outline" color="#D7E0E8" borderColor="rgba(148, 163, 179, 0.26)" borderRadius="xl" _hover={{ bg: "rgba(255, 255, 255, 0.05)", borderColor: "rgba(234, 197, 62, 0.5)" }}>Ver todas as partidas</Button>}
                title="Últimas partidas"
                description="Confrontos do seu time e resultados registrados."
              />
              {resourceErrors.matches ? (
                <EmptyState message="Não foi possível carregar suas partidas agora." />
              ) : ownTeamId === null ? (
                <EmptyState message="Vincule-se a um time para acompanhar seus confrontos." />
              ) : myMatches.length > 0 ? (
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3}>
                  {myMatches.slice(0, 4).map((match) => {
                    const team1Name = match.team1_id !== null && match.team1_id !== undefined
                      ? teamById.get(String(match.team1_id))?.name || (String(match.team1_id) === String(ownTeamId) ? ownTeam?.name : "Adversário")
                      : "Time não informado";
                    const team2Name = match.team2_id !== null && match.team2_id !== undefined
                      ? teamById.get(String(match.team2_id))?.name || (String(match.team2_id) === String(ownTeamId) ? ownTeam?.name : "Adversário")
                      : "Time não informado";
                    const resultLabel = getMatchLabel(match, ownTeamId);
                    const resultIsWin = resultLabel === "Vitória";

                    return (
                      <Box
                        key={match.id}
                        p={4}
                        bg="rgba(255, 255, 255, 0.035)"
                        border="1px solid rgba(148, 163, 179, 0.14)"
                        borderRadius="xl"
                      >
                        <Flex align="center" justify="space-between" gap={3} mb={3}>
                          <HStack minW={0} color="#8291A1" spacing={1.5}>
                            <Icon as={FiCalendar} boxSize="0.85rem" />
                            <Text fontSize="xs" noOfLines={1}>{formatMatchDateTime(match.scheduled_at)}</Text>
                          </HStack>
                          <Badge
                            flexShrink={0}
                            color={isFinished(match.status) ? (resultIsWin ? "#8FE0B6" : "#FCA5A5") : ["LIVE", "AOVIVO", "EMANDAMENTO", "INPROGRESS"].includes(normalizeStatus(match.status)) ? "#FF9BA5" : "#B8C5D1"}
                            bg={isFinished(match.status) ? (resultIsWin ? "rgba(54, 179, 126, 0.12)" : "rgba(220, 38, 38, 0.12)") : ["LIVE", "AOVIVO", "EMANDAMENTO", "INPROGRESS"].includes(normalizeStatus(match.status)) ? "rgba(255, 104, 120, 0.14)" : "rgba(148, 163, 179, 0.1)"}
                            borderRadius="full"
                            px={2}
                            py={0.5}
                            title={resultLabel}
                          >
                            {getMatchStatusLabel(match.status)}
                          </Badge>
                        </Flex>
                        <Grid templateColumns="minmax(0, 1fr) auto minmax(0, 1fr)" alignItems="center" gap={2} minW={0}>
                          <VStack gridColumn="1" align="center" minW={0} spacing={1}>
                            <Avatar name={findMatchTeamById(match.team1_id, recentMatchTeamsForLookup)?.name?.trim() || (sameId(match.team1_id, ownTeamId) ? team1Name : "Time n\u00e3o identificado")} src={findMatchTeamById(match.team1_id, recentMatchTeamsForLookup)?.logo || undefined} boxSize="44px" flexShrink={0} bg="#132A3E" color="#EAC53E" border="1px solid rgba(234, 197, 62, 0.28)" />
                            <Text w="full" minW={0} color="white" fontSize="xs" fontWeight="semibold" textAlign="center" noOfLines={1}>
                              {findMatchTeamById(match.team1_id, recentMatchTeamsForLookup)?.name?.trim() || (sameId(match.team1_id, ownTeamId) ? team1Name : "Time n\u00e3o identificado")}
                            </Text>
                          </VStack>
                          <HStack gridColumn="2" flexShrink={0} justify="center" px={2.5} py={1.5} bg="#07111D" borderRadius="lg" spacing={2}>
                            <Text color="white" fontWeight="800">{match.score_team1 ?? "–"}</Text>
                            <Text color="#8291A1">×</Text>
                            <Text color="white" fontWeight="800">{match.score_team2 ?? "–"}</Text>
                          </HStack>
                          <VStack gridColumn="3" align="center" minW={0} spacing={1}>
                            <Avatar name={findMatchTeamById(match.team2_id, recentMatchTeamsForLookup)?.name?.trim() || (sameId(match.team2_id, ownTeamId) ? team2Name : "Time n\u00e3o identificado")} src={findMatchTeamById(match.team2_id, recentMatchTeamsForLookup)?.logo || undefined} boxSize="44px" flexShrink={0} bg="#132A3E" color="#EAC53E" border="1px solid rgba(234, 197, 62, 0.28)" />
                            <Text w="full" minW={0} color="white" fontSize="xs" fontWeight="semibold" textAlign="center" noOfLines={1}>
                              {findMatchTeamById(match.team2_id, recentMatchTeamsForLookup)?.name?.trim() || (sameId(match.team2_id, ownTeamId) ? team2Name : "Time n\u00e3o identificado")}
                            </Text>
                          </VStack>
                        </Grid>
                      </Box>
                    );
                  })}
                </SimpleGrid>
              ) : (
                <EmptyState message="Ainda não há partidas registradas para o seu time." />
              )}
            </Box>
          </VStack>
        )}
      </Box>
    </SidebarGamer>
  );
};

const EmptyState = ({ message }: { message: string }) => (
  <Flex
    minH="5.5rem"
    align="center"
    gap={3}
    px={4}
    py={4}
    color="#91A0AE"
    bg="rgba(255, 255, 255, 0.025)"
    border="1px dashed rgba(148, 163, 179, 0.2)"
    borderRadius="xl"
  >
    <Icon as={FiAlertCircle} flexShrink={0} color="#8291A1" />
    <Text fontSize="sm" lineHeight="1.55">{message}</Text>
  </Flex>
);

export default DashboardGamer;
