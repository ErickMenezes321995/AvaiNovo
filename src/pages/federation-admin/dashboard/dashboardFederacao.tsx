import {
  Alert,
  AlertDescription,
  AlertIcon,
  Badge,
  Box,
  Button,
  Divider,
  Flex,
  Grid,
  Heading,
  HStack,
  Image,
  Icon,
  SimpleGrid,
  Skeleton,
  Stack,
  Table,
  TableContainer,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  Tooltip,
  VStack,
} from "@chakra-ui/react";
import {
  FiActivity,
  FiAward,
  FiCalendar,
  FiChevronRight,
  FiClock,
  FiEye,
  FiMonitor,
  FiPlus,
  FiShield,
  FiUser,
  FiUsers,
} from "react-icons/fi";
import { FaTrophy } from "react-icons/fa";
import { useEffect, useState, type ReactNode } from "react";
import type { IconType } from "react-icons";
import { Link as RouterLink, Navigate } from "react-router-dom";
import SidebarFederacao from "../components/layout/SidebarFederacao";
import { api } from "../../../API";
import { useAuth } from "../../../Context/AuthContext";
import { findMatchTeamById, loadMissingMatchTeams } from "../../../utils/matchTeams";
import { isTournamentOpenForRegistration, toUiTournamentStatus } from "../../../utils/tournamentStatus";
import { loadApiList } from "../../DashFederacao/federationDashboardApi";
import {
  getTournamentFederationId,
  selectFederationTournaments,
  selectRecordsForTournamentIds,
} from "../../DashFederacao/federationDashboardSelectors";

interface DashboardFederacaoProps {
  isLoading?: boolean;
}

interface MetricDefinition {
  label: string;
  icon: IconType;
}

interface Tournament {
  id: number | string;
  description?: string | null;
  status?: string | null;
  type?: string | null;
  platform?: string | null;
  start_date?: string | null;
  federation?: {
    id?: number | string | null;
    name?: string | null;
    federation_id?: number | string | null;
    federationId?: number | string | null;
  } | null;
  federation_id?: number | string | null;
  federationId?: number | string | null;
}

type EntityId = number | string;

interface Team {
  id: EntityId;
  name?: string | null;
  logo?: string | null;
  captain_id?: EntityId | null;
}

interface TeamMembership {
  player_id?: EntityId | null;
  playerId?: EntityId | null;
  team_id?: EntityId | null;
  teamId?: EntityId | null;
  left_at?: string | null;
  leftAt?: string | null;
}

interface TournamentRegistration {
  id: EntityId;
  tournament_id: EntityId;
  tournamentId?: EntityId | null;
  tournament?: { id?: EntityId | null } | null;
  team_id: EntityId;
  teamId?: EntityId | null;
  team_name?: string | null;
  tournament_name?: string | null;
  approved: boolean;
}

interface Match {
  id: EntityId;
  tournament_id?: EntityId | null;
  round_id?: EntityId | null;
  team1_id?: EntityId | null;
  team2_id?: EntityId | null;
  scheduled_at?: string | null;
  status?: string | null;
}

interface Round {
  id: EntityId;
  tournament_id: EntityId;
  order_number: number;
}

interface DashboardErrors {
  tournaments: string | null;
  teams: string | null;
  memberships: string | null;
  registrations: string | null;
  matches: string | null;
  rounds: string | null;
  matchTeams: string | null;
}

interface FederationDashboardData {
  loading: boolean;
  tournaments: Tournament[];
  teams: Team[];
  rounds: Round[];
  memberships: TeamMembership[];
  registrations: TournamentRegistration[];
  matches: Match[];
  errors: DashboardErrors;
}

const metrics: MetricDefinition[] = [
  { label: "Torneios ativos", icon: FiAward },
  { label: "Times inscritos", icon: FiUsers },
  { label: "Jogadores", icon: FiUser },
  { label: "Partidas pendentes", icon: FiCalendar },
];

const panelStyles = {
  bg: "linear-gradient(150deg, #06234D 0%, #04172E 100%)",
  border: "1px solid rgba(23, 103, 184, 0.52)",
  borderRadius: "16px",
  boxShadow: "0 14px 36px rgba(0, 0, 0, 0.14)",
} as const;

const unavailableMessage =
  "O backend ainda não disponibiliza uma consulta com isolamento pela federação autenticada.";

const readText = (...values: unknown[]): string | undefined =>
  values.find((value): value is string => typeof value === "string" && value.trim().length > 0)?.trim();

const getFederationName = (user: unknown) => {
  const claims = user && typeof user === "object" ? user as Record<string, unknown> : {};
  const federation = claims.federation && typeof claims.federation === "object"
    ? claims.federation as Record<string, unknown>
    : {};

  return readText(
    federation.name,
    claims.federationName,
    claims.federation_name
  );
};

const hasFederationId = (value: unknown): value is EntityId =>
  (typeof value === "number" && Number.isFinite(value)) ||
  (typeof value === "string" && value.trim().length > 0);

const isActiveTournament = (status?: string | null) =>
  isTournamentOpenForRegistration(status);

const emptyDashboardErrors: DashboardErrors = {
  tournaments: null,
  teams: null,
  memberships: null,
  registrations: null,
  matches: null,
  rounds: null,
  matchTeams: null,
};

const emptyDashboardData: FederationDashboardData = {
  loading: true,
  tournaments: [],
  teams: [],
  rounds: [],
  memberships: [],
  registrations: [],
  matches: [],
  errors: emptyDashboardErrors,
};

const getRegistrationTeamId = (registration: TournamentRegistration) => registration.team_id ?? registration.teamId;

const getRegistrationTournamentId = (registration: TournamentRegistration) =>
  registration.tournament_id ?? registration.tournamentId ?? registration.tournament?.id;

const getMembershipTeamId = (membership: TeamMembership) => membership.team_id ?? membership.teamId;

const getMembershipPlayerId = (membership: TeamMembership) => membership.player_id ?? membership.playerId;

const normalizeDomainStatus = (status?: string | null) =>
  (status || "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleUpperCase("pt-BR")
    .replace(/[^A-Z0-9]/g, "");

const isFinalizedMatch = (status?: string | null) =>
  normalizeDomainStatus(status) === "FINALIZADO";

const isCancelledMatch = (status?: string | null) =>
  normalizeDomainStatus(status) === "CANCELADO";

const isLiveMatch = (status?: string | null) =>
  normalizeDomainStatus(status) === "EMANDAMENTO";

const selectUpcomingMatches = (matches: Match[]) => matches
  .filter((match) => {
    if (!match.scheduled_at || isLiveMatch(match.status) || isFinalizedMatch(match.status) || isCancelledMatch(match.status)) return false;
    const scheduledTime = new Date(match.scheduled_at).getTime();
    return Number.isFinite(scheduledTime) && scheduledTime >= Date.now();
  })
  .sort((first, second) => new Date(first.scheduled_at as string).getTime() - new Date(second.scheduled_at as string).getTime())
  .slice(0, 6);

const formatDate = (value?: string | null, withTime = false) => {
  if (!value) return "Data não informada";
  const normalizedValue = !withTime && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T12:00:00`
    : value;
  const date = new Date(normalizedValue);
  if (Number.isNaN(date.getTime())) return "Data não informada";
  return new Intl.DateTimeFormat("pt-BR", withTime
    ? { dateStyle: "short", timeStyle: "short" }
    : { dateStyle: "short" }
  ).format(date);
};

const formatTime = (value?: string | null) => {
  if (!value) return "Horário não informado";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Horário não informado";
  return new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(date);
};

const getRegistrationStatus = (registration: TournamentRegistration) => {
  if (typeof registration.approved === "boolean") {
    return registration.approved ? "Aprovado" : "Pendente";
  }
  const approved = String(registration.approved ?? "").trim().toLowerCase();
  if (["true", "approved", "aprovado", "aprovada"].includes(approved)) return "Aprovado";
  if (["false", "pending", "pendente"].includes(approved)) return "Pendente";
  return "Status não informado";
};

const MetricCard = ({
  label,
  icon,
  isLoading,
  value = "—",
  description = "Integração federativa indisponível",
}: MetricDefinition & { isLoading: boolean; value?: string | number; description?: string }) => (
  <Flex
    align="center"
    minW={0}
    minH="126px"
    p={{ base: 4, md: 5 }}
    gap={4}
    {...panelStyles}
    transition="transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease"
    _hover={{
      transform: "translateY(-2px)",
      borderColor: "rgba(52, 143, 229, 0.8)",
      boxShadow: "0 17px 38px rgba(0, 0, 0, 0.22), 0 0 14px rgba(23, 103, 184, 0.14)",
    }}
  >
    <Flex
      align="center"
      justify="center"
      w="48px"
      h="48px"
      flexShrink={0}
      bg="rgba(255, 208, 0, 0.08)"
      border="1px solid rgba(255, 208, 0, 0.2)"
      borderRadius="14px"
    >
      <Icon as={icon} boxSize="1.35rem" color="#FFD700" />
    </Flex>
    <Box minW={0} flex={1} pl={4} borderLeft="1px solid rgba(181, 196, 216, 0.2)">
      <Text color="#B5C4D8" fontSize="xs" fontWeight="semibold" noOfLines={1}>
        {label}
      </Text>
      <Skeleton
        mt={1}
        isLoaded={!isLoading}
        startColor="#0B315E"
        endColor="#1767B8"
        borderRadius="md"
      >
        <Text color="#F5F7FA" fontSize="2xl" fontWeight="800" lineHeight="1.15">
          {isLoading ? " " : value}
        </Text>
      </Skeleton>
      {!isLoading && (
        <Text mt={1} color="#7890AF" fontSize="10px" noOfLines={1}>
          {description}
        </Text>
      )}
    </Box>
  </Flex>
);

const SectionUnavailable = ({
  icon,
  title,
  description = unavailableMessage,
}: {
  icon: IconType;
  title: string;
  description?: string;
}) => (
  <Flex
    direction="column"
    align="center"
    justify="center"
    minH="190px"
    px={5}
    py={6}
    textAlign="center"
    bg="rgba(3, 19, 43, 0.54)"
    border="1px dashed rgba(85, 130, 178, 0.34)"
    borderRadius="12px"
  >
    <Flex
      align="center"
      justify="center"
      w="44px"
      h="44px"
      mb={3}
      bg="rgba(23, 103, 184, 0.14)"
      borderRadius="14px"
    >
      <Icon as={icon} boxSize="1.25rem" color="#91A8C2" />
    </Flex>
    <Text color="#E6EDF5" fontSize="sm" fontWeight="semibold">
      {title}
    </Text>
    <Text mt={1.5} maxW="25rem" color="#8FA3BC" fontSize="xs" lineHeight="1.6">
      {description}
    </Text>
  </Flex>
);

const SectionError = ({ message }: { message: string }) => (
  <Alert
    status="error"
    alignItems="flex-start"
    bg="rgba(82, 24, 24, 0.5)"
    color="#FEE2E2"
    border="1px solid rgba(248, 113, 113, 0.35)"
    borderRadius="12px"
  >
    <AlertIcon mt="1px" />
    <AlertDescription fontSize="sm" lineHeight="1.6">{message}</AlertDescription>
  </Alert>
);

const SectionHeading = ({
  icon,
  title,
  action,
}: {
  icon: IconType;
  title: string;
  action?: ReactNode;
}) => (
  <Flex align="center" justify="space-between" gap={3} mb={4}>
    <HStack minW={0} spacing={2.5}>
      <Icon as={icon} boxSize="1.15rem" flexShrink={0} color="#FFD700" />
      <Heading as="h2" minW={0} color="#F5F7FA" fontSize="lg" fontWeight="bold" noOfLines={1}>
        {title}
      </Heading>
    </HStack>
    {action}
  </Flex>
);

const UpcomingMatchTeam = ({ team }: { team?: Team }) => (
  <VStack minW={0} align="center" spacing={2}>
    <Flex align="center" justify="center" w="64px" h="64px" flexShrink={0}>
      {team?.logo ? (
        <Image src={team.logo} alt={`Escudo ${team.name || "do time"}`} w="64px" h="64px" objectFit="contain" />
      ) : (
        <Icon as={FiShield} boxSize="2rem" color="#6F89A6" />
      )}
    </Flex>
    <Text w="100%" minW={0} color="#F5F7FA" fontSize="sm" fontWeight="semibold" textAlign="center" noOfLines={2}>
      {team?.name?.trim() || "Time não identificado"}
    </Text>
  </VStack>
);

const DashboardFederacao = ({ isLoading = false }: DashboardFederacaoProps) => {
  const { user, token } = useAuth();
  const federationName = getFederationName(user);
  const isAdmin = user?.role?.toLocaleLowerCase("pt-BR") === "admin";
  const [activeTournamentsCount, setActiveTournamentsCount] = useState<number | null>(null);
  const [isLoadingActiveTournaments, setIsLoadingActiveTournaments] = useState(true);
  const [activeTournamentsUnavailable, setActiveTournamentsUnavailable] = useState(false);
  const [dashboardData, setDashboardData] = useState<FederationDashboardData>(emptyDashboardData);

  useEffect(() => {
    let cancelled = false;

    const loadDashboardData = async () => {
      setDashboardData({ ...emptyDashboardData, loading: true });
      const federationId = user?.federation_id;

      if (!token || !hasFederationId(federationId)) {
        setDashboardData({
          ...emptyDashboardData,
          loading: false,
          errors: {
            ...emptyDashboardErrors,
            tournaments: "Sessão federativa não encontrada. Entre novamente.",
          },
        });
        return;
      }

      const tournamentResult = await loadApiList<Tournament>("/api/tournaments", token);
      if (cancelled) return;
      if (tournamentResult.error) {
        setDashboardData({
          ...emptyDashboardData,
          loading: false,
          errors: { ...emptyDashboardErrors, tournaments: tournamentResult.error.message },
        });
        return;
      }

      const federationTournaments = selectFederationTournaments(tournamentResult.data, federationId);
      const tournamentIds = federationTournaments.map((tournament) => tournament.id);

      if (tournamentIds.length === 0) {
        if (!cancelled) {
          setDashboardData({
            ...emptyDashboardData,
            loading: false,
            tournaments: [],
          });
        }
        return;
      }

      const [teamResult, membershipResult, matchResult, registrationResult] = await Promise.all([
        loadApiList<Team>("/api/team", token),
        loadApiList<TeamMembership>("/api/team_memberships", token),
        loadApiList<Match>("/api/matches/active", token),
        loadApiList<TournamentRegistration>("/api/tournament_registrations/federation", token),
      ]);

      const federationTournamentIds = new Set(tournamentIds.map(String));
      const cardMatches = selectUpcomingMatches(selectRecordsForTournamentIds(matchResult.data ?? [], federationTournamentIds));
      const [roundResults, matchTeamDetails] = await Promise.all([
        Promise.all(federationTournaments.map((tournament) =>
          loadApiList<Round>(`/api/rounds?tournament_id=${encodeURIComponent(String(tournament.id))}`, token)
        )),
        loadMissingMatchTeams(cardMatches, [], async (teamId) => {
          const response = await api.get<unknown>(`/api/team/${encodeURIComponent(teamId)}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!response.data || typeof response.data !== "object" || Array.isArray(response.data)) {
            throw new Error(`A API retornou dados inválidos para o time ${teamId}.`);
          }
          return response.data as Team;
        }),
      ]);

      if (cancelled) return;

      const dashboardTeamsById = new Map((teamResult.data ?? []).map((team) => [String(team.id), team]));
      matchTeamDetails.teams.forEach((team) => {
        const key = String(team.id);
        const listedTeam = dashboardTeamsById.get(key);
        dashboardTeamsById.set(key, {
          ...listedTeam,
          ...team,
          name: team.name ?? listedTeam?.name,
          logo: team.logo ?? listedTeam?.logo,
          captain_id: team.captain_id ?? listedTeam?.captain_id,
        });
      });
      const roundLists = roundResults.flatMap((result) => result.data ?? []);
      const federationRounds = selectRecordsForTournamentIds(roundLists, federationTournamentIds);

      setDashboardData({
        loading: false,
        tournaments: federationTournaments,
        teams: Array.from(dashboardTeamsById.values()),
        rounds: federationRounds,
        memberships: membershipResult.data ?? [],
        registrations: registrationResult.data ?? [],
        matches: matchResult.data ?? [],
        errors: {
          ...emptyDashboardErrors,
          teams: teamResult.error?.message ?? null,
          memberships: membershipResult.error?.message ?? null,
          registrations: registrationResult.error?.message ?? null,
          matches: matchResult.error?.message ?? null,
          rounds: roundResults.find((result) => result.error)?.error?.message ?? null,
          matchTeams: matchTeamDetails.failures.length
            ? `Não foi possível carregar os dados de ${matchTeamDetails.failures.length} time(s) das próximas partidas.`
            : null,
        },
      });
    };

    void loadDashboardData();
    return () => {
      cancelled = true;
    };
  }, [token, user?.federation_id]);

  useEffect(() => {
    const federationId = user?.federation_id;

    if (!hasFederationId(federationId)) {
      setActiveTournamentsCount(null);
      setActiveTournamentsUnavailable(true);
      setIsLoadingActiveTournaments(false);
      return;
    }

    setIsLoadingActiveTournaments(true);
    if (dashboardData.loading) return;
    if (dashboardData.errors.tournaments) {
      setActiveTournamentsCount(null);
      setActiveTournamentsUnavailable(true);
      setIsLoadingActiveTournaments(false);
      return;
    }

    const count = dashboardData.tournaments.filter((tournament) =>
      String(getTournamentFederationId(tournament)) === String(federationId) &&
      isActiveTournament(tournament.status)
    ).length;
    setActiveTournamentsCount(count);
    setActiveTournamentsUnavailable(false);
    setIsLoadingActiveTournaments(false);
  }, [user?.federation_id, dashboardData.loading, dashboardData.errors.tournaments, dashboardData.tournaments]);

  const tournamentIds = new Set(dashboardData.tournaments.map((tournament) => String(tournament.id)));
  const federationRegistrations = selectRecordsForTournamentIds(dashboardData.registrations, tournamentIds);
  const federationMatches = selectRecordsForTournamentIds(dashboardData.matches, tournamentIds);
  const registeredTeamIds = new Set(
    federationRegistrations
      .map(getRegistrationTeamId)
      .filter((teamId) => hasFederationId(teamId))
      .map(String)
  );
  const registeredPlayerIds = new Set<string>();
  dashboardData.memberships.forEach((membership) => {
    const teamId = getMembershipTeamId(membership);
    const playerId = getMembershipPlayerId(membership);
    if (
      teamId !== undefined && teamId !== null && registeredTeamIds.has(String(teamId)) &&
      playerId !== undefined && playerId !== null && !(membership.left_at ?? membership.leftAt)
    ) {
      registeredPlayerIds.add(String(playerId));
    }
  });
  dashboardData.teams.forEach((team) => {
    if (hasFederationId(team.captain_id) && registeredTeamIds.has(String(team.id))) {
      registeredPlayerIds.add(String(team.captain_id));
    }
  });

  const teamById = new Map(dashboardData.teams.map((team) => [String(team.id), team]));
  const tournamentById = new Map(dashboardData.tournaments.map((tournament) => [String(tournament.id), tournament]));
  const roundById = new Map(dashboardData.rounds.map((round) => [String(round.id), round]));
  const registrationsByTournament = new Map<string, Set<string>>();
  federationRegistrations.forEach((registration) => {
    const tournamentId = registration.tournament_id ?? registration.tournamentId ?? registration.tournament?.id;
    const teamId = getRegistrationTeamId(registration);
    if (!hasFederationId(tournamentId)) return;
    if (!hasFederationId(teamId)) return;
    const tournamentKey = String(tournamentId);
    const teamIds = registrationsByTournament.get(tournamentKey) ?? new Set<string>();
    teamIds.add(String(teamId));
    registrationsByTournament.set(tournamentKey, teamIds);
  });

  const pendingMatchesCount = federationMatches.filter((match) =>
    !isFinalizedMatch(match.status) && !isCancelledMatch(match.status)
  ).length;
  const upcomingMatches = selectUpcomingMatches(federationMatches);
  const recentRegistrations = [...federationRegistrations]
    .sort((first, second) => Number(second.id) - Number(first.id))
    .slice(0, 10);

  const tournamentTitle = (tournamentId?: EntityId | null) => {
    if (tournamentId === undefined || tournamentId === null) return "Torneio não identificado";
    const tournament = tournamentById.get(String(tournamentId));
    return tournament?.description?.trim() || `Torneio ${tournamentId}`;
  };

  const roundTitle = (roundId?: EntityId | null) => {
    if (roundId === undefined || roundId === null) return "Rodada não informada";
    const round = roundById.get(String(roundId));
    return round ? `Rodada ${round.order_number}` : "Rodada não identificada";
  };

  const teamCountError = dashboardData.errors.tournaments || dashboardData.errors.registrations;
  const playerCountError = teamCountError || dashboardData.errors.memberships || dashboardData.errors.teams;
  const pendingMatchCountError = dashboardData.errors.tournaments || dashboardData.errors.matches;
  const nextMatchesError = dashboardData.errors.tournaments || dashboardData.errors.matches || dashboardData.errors.rounds || dashboardData.errors.matchTeams;
  const registrationsError = dashboardData.errors.tournaments || dashboardData.errors.registrations;

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  if (!hasFederationId(user?.federation_id)) {
    return <Navigate to="/usuarios" replace />;
  }

  return (
    <SidebarFederacao>
      <Stack spacing={{ base: 5, lg: 6 }} maxW="1600px" mx="auto">
        <Flex
          direction={{ base: "column", lg: "row" }}
          align={{ base: "stretch", lg: "center" }}
          justify="space-between"
          gap={5}
        >
          <Box minW={0}>
            <Heading as="h1" color="#F5F7FA" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="800" lineHeight="1.2">
              Painel da federação
            </Heading>
            <Text mt={2} color="#B5C4D8" fontSize={{ base: "sm", md: "md" }} lineHeight="1.6">
              Gerencie suas competições e acompanhe o desempenho da sua federação.
            </Text>
          
          </Box>
        </Flex>


        <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} spacing={{ base: 3, md: 4 }}>
          {metrics.map((metric) => (
            <MetricCard
              key={metric.label}
              {...metric}
              isLoading={metric.label === "Torneios ativos"
                ? isLoading || isLoadingActiveTournaments
                : isLoading || dashboardData.loading}
              value={metric.label === "Torneios ativos"
                ? activeTournamentsCount ?? "—"
                : metric.label === "Times inscritos"
                  ? teamCountError ? "—" : registeredTeamIds.size
                  : metric.label === "Jogadores"
                    ? playerCountError ? "—" : registeredPlayerIds.size
                    : pendingMatchCountError ? "—" : pendingMatchesCount}
              description={metric.label === "Torneios ativos"
                ? activeTournamentsUnavailable
                  ? "Torneios indisponíveis"
                  : activeTournamentsCount === 1
                    ? "Torneio ativo"
                    : "Torneios ativos"
                : metric.label === "Times inscritos"
                  ? teamCountError ? "Erro ao carregar inscrições" : "Times distintos inscritos"
                  : metric.label === "Jogadores"
                    ? playerCountError ? "Erro ao carregar jogadores" : "Jogadores distintos vinculados"
                    : pendingMatchCountError ? "Erro ao carregar partidas" : "Partidas não finalizadas"}
            />
          ))}
        </SimpleGrid>

        <Grid
          templateColumns={{ base: "minmax(0, 1fr)", xl: "minmax(0, 58fr) minmax(0, 42fr)" }}
          gap={{ base: 4, lg: 5 }}
          alignItems="stretch"
        >
          <Box minW={0} p={{ base: 4, md: 5 }} {...panelStyles}>
            <SectionHeading icon={FiAward} title="Torneios da federação" />
            {isLoading || dashboardData.loading ? (
              <VStack align="stretch" spacing={3}>
                {[0, 1].map((item) => (
                  <Skeleton key={item} h="112px" startColor="#0B315E" endColor="#1767B8" borderRadius="12px" />
                ))}
              </VStack>
            ) : dashboardData.errors.tournaments ? (
              <SectionError message={dashboardData.errors.tournaments} />
            ) : dashboardData.tournaments.length === 0 ? (
              <SectionUnavailable
                icon={FiMonitor}
                title="Nenhum torneio cadastrado"
                description="Os torneios vinculados à federação aparecerão aqui."
              />
            ) : (
              <VStack align="stretch" spacing={3}>
                {dashboardData.errors.registrations && (
                  <SectionError message={`Não foi possível carregar as inscrições; a quantidade de inscritos ficará indisponível. ${dashboardData.errors.registrations}`} />
                )}
                {dashboardData.tournaments.map((tournament) => (
                  <Flex
                    key={tournament.id}
                    direction={{ base: "column", sm: "row" }}
                    align={{ base: "stretch", sm: "center" }}
                    justify="space-between"
                    gap={3}
                    minW={0}
                    p={4}
                    bg="rgba(3, 19, 43, 0.54)"
                    border="1px solid rgba(85, 130, 178, 0.24)"
                    borderRadius="12px"
                  >
                    <Box minW={0} flex={1}>
                      <Text color="#E6EDF5" fontSize="sm" fontWeight="bold" noOfLines={2}>
                        {tournament.description?.trim() || `Torneio ${tournament.id}`}
                      </Text>
                      <Flex mt={2} wrap="wrap" gap={2}>
                        <Badge color="#C9D7E8" bg="rgba(148, 163, 184, 0.12)" textTransform="none">
                          {tournament.type?.trim() || tournament.platform?.trim() || "Modalidade não informada"}
                        </Badge>
                        <Badge color="#C9D7E8" bg="rgba(148, 163, 184, 0.12)" textTransform="none">
                          Início: {formatDate(tournament.start_date)}
                        </Badge>
                      </Flex>
                    </Box>
                    <VStack align={{ base: "flex-start", sm: "flex-end" }} spacing={1} flexShrink={0}>
                      <Badge
                        color={isActiveTournament(tournament.status) ? "#6EE7B7" : "#C9D7E8"}
                        bg={isActiveTournament(tournament.status) ? "rgba(49, 196, 141, 0.12)" : "rgba(148, 163, 184, 0.12)"}
                        textTransform="none"
                      >
                        {toUiTournamentStatus(tournament.status) || "Status não informado"}
                      </Badge>
                      <Text color="#91A8C2" fontSize="xs">
                        Inscritos: {dashboardData.errors.registrations
                          ? "—"
                          : registrationsByTournament.get(String(tournament.id))?.size ?? 0}
                      </Text>
                    </VStack>
                  </Flex>
                ))}
              </VStack>
            )}
          </Box>

          <Box minW={0} p={{ base: 4, md: 5 }} {...panelStyles}>
            <SectionHeading
              icon={FiCalendar}
              title="Próximas partidas"
              action={(
                <Button
                  as={RouterLink}
                  to="/dashboard-federacao/partidas-rodadas"
                  size="sm"
                  variant="solid"
                  rightIcon={<FiChevronRight />}
                  color="#03132B"
                  bg="#FFD700"
                  _hover={{ bg: "#FFE15C" }}
                  flexShrink={0}
                >
                  Ver partidas
                </Button>
              )}
            />
            {isLoading || dashboardData.loading ? (
              <VStack align="stretch" spacing={3}>
                <Skeleton h="190px" startColor="#0B315E" endColor="#1767B8" borderRadius="12px" />
              </VStack>
            ) : nextMatchesError ? (
              <SectionError message={nextMatchesError} />
            ) : upcomingMatches.length === 0 ? (
              <SectionUnavailable
                icon={FiActivity}
                title="Nenhuma partida próxima"
                description="As partidas futuras dos torneios da federação aparecerão aqui."
              />
            ) : (
              <VStack align="stretch" spacing={3} maxH="464px" overflowY="auto">
                {upcomingMatches.map((match) => {
                  const homeTeam = findMatchTeamById(match.team1_id, dashboardData.teams);
                  const awayTeam = findMatchTeamById(match.team2_id, dashboardData.teams);
                  const isScheduled = ["AGENDADO", "AGENDADA", "SCHEDULED"].includes(normalizeDomainStatus(match.status));

                  return (
                    <Box
                      key={match.id}
                      minW={0}
                      p={4}
                      bg="rgba(3, 19, 43, 0.54)"
                      border="1px solid rgba(85, 130, 178, 0.3)"
                      borderRadius="12px"
                    >
                      <Flex align="flex-start" justify="space-between" gap={3} mb={4} minW={0}>
                        <Box minW={0} flex={1}>
                          <HStack minW={0} spacing={2}>
                            <Icon as={FaTrophy} flexShrink={0} color="#FFD700" />
                            <Text color="#F5F7FA" fontSize="sm" fontWeight="bold" noOfLines={1}>
                              {tournamentTitle(match.tournament_id)}
                            </Text>
                          </HStack>
                          <Text mt={1} color="#91A8C2" fontSize="xs">
                            {roundTitle(match.round_id)}
                          </Text>
                        </Box>
                        <Badge
                          flexShrink={0}
                          color={isScheduled ? "#65CFFF" : "#C9D7E8"}
                          bg={isScheduled ? "rgba(28, 168, 255, 0.12)" : "rgba(148, 163, 184, 0.12)"}
                          textTransform="none"
                        >
                          {match.status?.trim() || "Status não informado"}
                        </Badge>
                      </Flex>

                      <Grid
                        minW={0}
                        alignItems="center"
                        templateColumns="minmax(0, 1fr) auto minmax(0, 1fr)"
                        gap={{ base: 2, sm: 4 }}
                      >
                        <UpcomingMatchTeam team={homeTeam} />
                        <Text color="#FFD700" fontSize="sm" fontWeight="800" letterSpacing="0.12em">VS</Text>
                        <UpcomingMatchTeam team={awayTeam} />
                      </Grid>

                      <Divider my={3} borderColor="rgba(85, 130, 178, 0.24)" />
                      <HStack justify="center" flexWrap="wrap" spacing={4} color="#B5C4D8" fontSize="xs">
                        <HStack spacing={1.5}>
                          <Icon as={FiCalendar} color="#91A8C2" />
                          <Text>{formatDate(match.scheduled_at)}</Text>
                        </HStack>
                        <HStack spacing={1.5}>
                          <Icon as={FiClock} color="#91A8C2" />
                          <Text>{formatTime(match.scheduled_at)}</Text>
                        </HStack>
                      </HStack>
                    </Box>
                  );
                })}
              </VStack>
            )}
          </Box>
        </Grid>

        <Box minW={0} p={{ base: 4, md: 5 }} {...panelStyles}>
          <SectionHeading icon={FiUsers} title="Inscrições recentes" />
          {isLoading || dashboardData.loading ? (
            <VStack align="stretch" spacing={3}>
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} h="42px" startColor="#0B315E" endColor="#1767B8" borderRadius="8px" />
              ))}
            </VStack>
          ) : registrationsError ? (
            <SectionError message={registrationsError} />
          ) : recentRegistrations.length === 0 ? (
            <SectionUnavailable
              icon={FiUsers}
              title="Nenhuma inscrição encontrada"
              description="As inscrições mais recentes dos torneios da federação aparecerão aqui."
            />
          ) : (
            <TableContainer
              maxW="100%"
              overflowX="auto"
              border="1px solid rgba(23, 103, 184, 0.28)"
              borderRadius="12px"
            >
              <Table minW={{ base: "620px", lg: "100%" }} size="sm" variant="unstyled">
                <Thead bg="rgba(3, 19, 43, 0.72)">
                  <Tr>
                    {["Time", "Torneio", "Data da inscrição", "Status", "Ações"].map((label) => (
                      <Th
                        key={label}
                        px={4}
                        py={3.5}
                        color="#91A8C2"
                        borderBottom="1px solid rgba(23, 103, 184, 0.28)"
                        fontSize="10px"
                        letterSpacing="0.08em"
                        textTransform="uppercase"
                      >
                        {label}
                      </Th>
                    ))}
                  </Tr>
                </Thead>
                <Tbody>
                  {recentRegistrations.map((registration) => {
                    const registrationTeamId = getRegistrationTeamId(registration);
                    const registrationTournamentId = getRegistrationTournamentId(registration);
                    const team = registrationTeamId === undefined || registrationTeamId === null
                      ? undefined
                      : teamById.get(String(registrationTeamId));
                    const status = getRegistrationStatus(registration);
                    const normalizedStatus = normalizeDomainStatus(status);
                    const isApproved = ["APROVADO", "APROVADA"].includes(normalizedStatus);
                    return (
                      <Tr key={registration.id ?? `${registrationTournamentId}-${registrationTeamId}`}>
                        <Td px={4} py={3} color="#E6EDF5" borderBottom="1px solid rgba(23, 103, 184, 0.16)">
                          {registration.team_name?.trim() || team?.name?.trim() || (registrationTeamId ? `Time ${registrationTeamId}` : "Time não identificado")}
                        </Td>
                        <Td px={4} py={3} color="#E6EDF5" borderBottom="1px solid rgba(23, 103, 184, 0.16)">
                          {registration.tournament_name?.trim() || tournamentTitle(registrationTournamentId)}
                        </Td>
                        <Td px={4} py={3} color="#B5C4D8" borderBottom="1px solid rgba(23, 103, 184, 0.16)">
                          {formatDate(null, true)}
                        </Td>
                        <Td px={4} py={3} borderBottom="1px solid rgba(23, 103, 184, 0.16)">
                          <Badge
                            color={isApproved ? "#6EE7B7" : "#F5D75E"}
                            bg={isApproved ? "rgba(49, 196, 141, 0.12)" : "rgba(234, 197, 62, 0.1)"}
                            textTransform="none"
                          >
                            {status}
                          </Badge>
                        </Td>
                        <Td px={4} py={3} borderBottom="1px solid rgba(23, 103, 184, 0.16)">
                          <Button
                            as={RouterLink}
                            to={`/inscricao/${registrationTournamentId ?? ""}`}
                            size="xs"
                            variant="ghost"
                            color="#FFD700"
                            _hover={{ bg: "rgba(255, 215, 0, 0.08)" }}
                          >
                            Gerenciar
                          </Button>
                        </Td>
                      </Tr>
                    );
                  })}
                </Tbody>
              </Table>
            </TableContainer>
          )}
        </Box>

        <HStack justify="flex-end" color="#738BA7" fontSize="xs" spacing={2}>
          <Icon as={FiEye} />
          <Text>Os dados exibidos correspondem aos torneios vinculados à federação autenticada.</Text>
        </HStack>
      </Stack>
    </SidebarFederacao>
  );
};

export default DashboardFederacao;
