import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  Avatar,
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  Icon,
  Grid,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  SimpleGrid,
  Spinner,
  Stack,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  FiActivity,
  FiAlertCircle,
  FiAward,
  FiCalendar,
  FiClock,
  FiCrosshair,
  FiRefreshCw,
} from "react-icons/fi";
import { useAuth } from "../../../Context/AuthContext";
import { api, isAxiosError } from "../../../API";
import SidebarGamer from "../components/layout/SidebarGamer";
import FederationNameChip from "../components/federation/FederationNameChip";
import { findMatchTeamById } from "../../../utils/matchTeams";

type EntityId = string | number;
type MatchFilter = "all" | "upcoming" | "live" | "finished";

interface GamerProfile {
  id?: EntityId;
  nickname?: string | null;
  user_id?: EntityId | null;
  team_id?: EntityId | null;
  avatar?: string | null;
}

interface OwnProfileResponse {
  user?: {
    id?: EntityId;
    name?: string | null;
    avatar?: string | null;
  };
  gamer: GamerProfile | null;
}

interface Team {
  id: EntityId;
  name?: string | null;
  logo?: string | null;
}

interface Player {
  id: EntityId;
  team_id?: EntityId | null;
  nickname?: string | null;
  avatar?: string | null;
}

interface Tournament {
  id: EntityId;
  description?: string | null;
  federation?: { name?: string | null } | null;
  type?: string | null;
}

interface Round {
  id: EntityId;
  tournament_id?: EntityId | null;
  order_number?: number | null;
  name?: string | null;
  label?: string | null;
}

interface Match {
  id: EntityId;
  tournament_id?: EntityId | null;
  round_id?: EntityId | null;
  team1_id?: EntityId | null;
  team2_id?: EntityId | null;
  score_team1?: number | null;
  score_team2?: number | null;
  scheduled_at?: string | null;
  status?: string | null;
  location?: string | null;
}

interface MatchSide {
  name: string;
  image?: string;
}

const filters: { id: MatchFilter; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "upcoming", label: "Próximas" },
  { id: "live", label: "Em andamento" },
  { id: "finished", label: "Finalizadas" },
];

const panelBackground = "linear-gradient(145deg, rgba(17, 40, 59, 0.82), rgba(8, 22, 36, 0.94))";
const panelBorder = "1px solid rgba(148, 163, 179, 0.17)";

const normalizeStatus = (status?: string | null) =>
  (status || "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleUpperCase("pt-BR")
    .replace(/[^A-Z0-9]/g, "");

const isLive = (status?: string | null) =>
  ["LIVE", "AOVIVO", "EMANDAMENTO", "INPROGRESS"].includes(normalizeStatus(status));

const isFinished = (status?: string | null) =>
  ["FINALIZADO", "FINALIZADA", "FINISHED", "COMPLETED", "ENCERRADO", "ENCERRADA"].includes(
    normalizeStatus(status)
  );

const isCanceled = (status?: string | null) =>
  ["CANCELADO", "CANCELADA", "CANCELED", "CANCELLED"].includes(normalizeStatus(status));

const isUpcoming = (match: Match) => {
  if (isLive(match.status) || isFinished(match.status) || isCanceled(match.status)) return false;

  const status = normalizeStatus(match.status);
  if (["AGENDADO", "AGENDADA", "SCHEDULED", "UPCOMING", "PROXIMA", "PROXIMO"].includes(status)) {
    return true;
  }

  if (!match.scheduled_at) return false;
  const scheduledTime = new Date(match.scheduled_at).getTime();
  return Number.isFinite(scheduledTime) && scheduledTime >= Date.now();
};

const getStatusLabel = (status?: string | null) => {
  if (isLive(status)) return "Em andamento";
  if (isFinished(status)) return "Finalizada";
  if (isCanceled(status)) return "Cancelada";
  return status?.trim() || "Status não informado";
};

const isX1Tournament = (type?: string | null) => {
  const normalized = normalizeStatus(type);
  return ["X1", "1X1", "1V1", "INDIVIDUAL", "SOLO"].some((token) => normalized.includes(token));
};

const formatSchedule = (value?: string | null) => {
  if (!value) return "Data e horário não informados";
  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(isDateOnly ? `${value}T00:00:00` : value);
  if (Number.isNaN(date.getTime())) return "Data e horário não informados";

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "medium",
    ...(isDateOnly ? {} : { timeStyle: "short" }),
  }).format(date);
};

const getScore = (score?: number | null) =>
  score !== undefined && score !== null && Number.isFinite(Number(score)) ? String(score) : null;

const getApiErrorMessage = (error: unknown) => {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (status === 401) return "Sua sessão expirou. Entre novamente para consultar suas partidas.";
    if (status === 403) return "A API não autorizou o acesso às partidas desta conta.";
    if (status) return `A API respondeu com erro HTTP ${status} ao carregar suas partidas.`;
    return "Não foi possível alcançar a API. Verifique sua conexão e tente novamente.";
  }
  if (error instanceof Error && error.message) return error.message;
  return "Ocorreu um erro inesperado ao carregar suas partidas.";
};

const fetchList = async <T,>(path: string, token: string): Promise<T[]> => {
  const { data } = await api.get<T[]>(path, { headers: { Authorization: `Bearer ${token}` } });
  if (!Array.isArray(data)) throw new Error("A API retornou um formato inesperado.");
  return data;
};

const getMatchOrder = (first: Match, second: Match) => {
  const rank = (match: Match) =>
    isLive(match.status) ? 0 : isUpcoming(match) ? 1 : isFinished(match.status) ? 3 : 2;
  const rankDifference = rank(first) - rank(second);
  if (rankDifference !== 0) return rankDifference;

  const firstTime = first.scheduled_at ? new Date(first.scheduled_at).getTime() : 0;
  const secondTime = second.scheduled_at ? new Date(second.scheduled_at).getTime() : 0;
  return rank(first) === 1 ? firstTime - secondTime : secondTime - firstTime;
};

const PartidasGamer = () => {
  const { token, user } = useAuth();
  const isPlayer = String(user?.role ?? "").trim().toLocaleLowerCase("pt-BR") === "player";
  const [profile, setProfile] = useState<OwnProfileResponse | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [matchTeams, setMatchTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState<MatchFilter>("all");
  const [tournamentFilter, setTournamentFilter] = useState("");
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadMatches = async () => {
      setLoading(true);
      setError(null);
      setProfile(null);
      setMatches([]);
      setTeams([]);
      setMatchTeams([]);
      setPlayers([]);
      setTournaments([]);
      setRounds([]);

      if (!token || !isPlayer) {
        setLoading(false);
        if (!token) setError("Sua sessão não foi encontrada. Entre novamente para acessar suas partidas.");
        return;
      }

      try {
        const { data: profileData } = await api.get<OwnProfileResponse>("/api/me/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (cancelled) return;
        setProfile(profileData);

        const ownTeamId = profileData.gamer?.team_id;
        if (ownTeamId === undefined || ownTeamId === null) return;

        const [matchData, teamData, tournamentData, roundData] = await Promise.all([
          fetchList<Match>("/api/matches", token),
          fetchList<Team>("/api/team", token),
          fetchList<Tournament>("/api/tournaments", token),
          fetchList<Round>("/api/rounds", token),
        ]);
        if (cancelled) return;

        const relatedMatches = matchData.filter(
          (match) =>
            String(match.team1_id) === String(ownTeamId) ||
            String(match.team2_id) === String(ownTeamId)
        );
        setMatches(relatedMatches);
        setTeams(teamData);
        setMatchTeams([]);
        setTournaments(tournamentData);
        setRounds(roundData);

        const teamByIdFromList = new Set(teamData.map((team) => String(team.id)));
        const missingMatchTeamIds = Array.from(new Set(relatedMatches
          .flatMap((match) => [match.team1_id, match.team2_id])
          .filter((teamId): teamId is EntityId => teamId !== undefined && teamId !== null)
          .map(String)
          .filter((teamId) => !teamByIdFromList.has(teamId))));
        if (missingMatchTeamIds.length) {
          void Promise.allSettled(missingMatchTeamIds.map((teamId) =>
            api.get<Team>(`/api/team/${encodeURIComponent(teamId)}`, {
              headers: { Authorization: `Bearer ${token}` },
            })
          )).then((results) => {
            if (cancelled) return;
            const foundTeams: Team[] = [];
            results.forEach((result, index) => {
              if (result.status !== "fulfilled") {
                console.warn(`NÃ£o foi possÃ­vel consultar o time ${missingMatchTeamIds[index]} pela API:`, result.reason);
                return;
              }
              const team = result.value.data;
              if (team && String(team.id) === missingMatchTeamIds[index]) {
                foundTeams.push(team);
                if (!team.name?.trim()) console.warn(`A API /api/team/${missingMatchTeamIds[index]} retornou o time sem nome:`, team);
              } else {
                console.warn(`A API /api/team/${missingMatchTeamIds[index]} não retornou um time com o ID solicitado:`, team);
              }
            });
            setMatchTeams(foundTeams);
          });
        }

        const relatedTournamentIds = new Set(relatedMatches.map((match) => String(match.tournament_id)));
        const hasX1Matches = tournamentData.some(
          (tournament) =>
            relatedTournamentIds.has(String(tournament.id)) && isX1Tournament(tournament.type)
        );

        if (hasX1Matches) {
          try {
            const playerData = await fetchList<Player>("/api/gamer", token);
            if (!cancelled) setPlayers(playerData);
          } catch (playerError) {
            // As partidas continuam visíveis com os nomes dos participantes cadastrados como times.
            console.warn("Não foi possível carregar os nicknames das partidas X1:", playerError);
          }
        }
      } catch (loadError) {
        console.error("Erro ao carregar partidas do jogador:", loadError);
        if (!cancelled) setError(getApiErrorMessage(loadError));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadMatches();
    return () => {
      cancelled = true;
    };
  }, [isPlayer, reloadKey, token]);

  const ownTeamId = profile?.gamer?.team_id ?? null;
  const playerByTeamId = useMemo(() => {
    const map = new Map<string, Player>();
    players.forEach((player) => {
      if (player.team_id !== undefined && player.team_id !== null) {
        map.set(String(player.team_id), player);
      }
    });
    return map;
  }, [players]);
  const tournamentById = useMemo(
    () => new Map(tournaments.map((tournament) => [String(tournament.id), tournament])),
    [tournaments]
  );
  const roundById = useMemo(
    () => new Map(rounds.map((round) => [String(round.id), round])),
    [rounds]
  );

  const myMatches = useMemo(
    () => matches.filter(
      (match) =>
        String(match.team1_id) === String(ownTeamId) ||
        String(match.team2_id) === String(ownTeamId)
    ),
    [matches, ownTeamId]
  );

  const tournamentOptions = useMemo(() => {
    const ids = new Set(myMatches
      .map((match) => match.tournament_id)
      .filter((id): id is EntityId => id !== undefined && id !== null)
      .map(String));
    return Array.from(ids)
      .map((id) => tournamentById.get(id))
      .filter((tournament): tournament is Tournament => Boolean(tournament))
      .sort((first, second) => (first.description || "").localeCompare(second.description || "", "pt-BR"));
  }, [myMatches, tournamentById]);

  const filterCounts = useMemo(() => ({
    all: myMatches.length,
    upcoming: myMatches.filter(isUpcoming).length,
    live: myMatches.filter((match) => isLive(match.status)).length,
    finished: myMatches.filter((match) => isFinished(match.status)).length,
  }), [myMatches]);

  const filteredMatches = useMemo(() => myMatches
    .filter((match) => {
      if (filter === "upcoming" && !isUpcoming(match)) return false;
      if (filter === "live" && !isLive(match.status)) return false;
      if (filter === "finished" && !isFinished(match.status)) return false;
      if (tournamentFilter && String(match.tournament_id) !== tournamentFilter) return false;
      return true;
    })
    .sort(getMatchOrder), [filter, myMatches, tournamentFilter]);

  const getSide = (teamId?: EntityId | null, match?: Match): MatchSide => {
    if (teamId === undefined || teamId === null) return { name: "Participante não informado" };
    const team = findMatchTeamById(teamId, teams);
    const tournament = match?.tournament_id == null
      ? undefined
      : tournamentById.get(String(match.tournament_id));
    const isIndividual = isX1Tournament(tournament?.type);
    const isOwnSide = ownTeamId !== null && String(teamId) === String(ownTeamId);
    const player = isOwnSide ? profile?.gamer : playerByTeamId.get(String(teamId));

    return {
      name: (isIndividual ? player?.nickname?.trim() : null) || team?.name?.trim() || "Participante não identificado",
      image: (isIndividual ? player?.avatar : null) || team?.logo || undefined,
    };
  };

  const getCardSide = (teamId?: EntityId | null, match?: Match): MatchSide => {
    const side = getSide(teamId, match);
    if (side.name !== "Participante não identificado" || teamId === undefined || teamId === null) return side;

    const matchTeam = findMatchTeamById(teamId, matchTeams);
    return {
      name: matchTeam?.name?.trim() || side.name,
      image: matchTeam?.logo || side.image,
    };
  };

  const getTournamentName = (match: Match) => {
    if (match.tournament_id === undefined || match.tournament_id === null) return "Campeonato não informado";
    return tournamentById.get(String(match.tournament_id))?.description?.trim() || "Campeonato não identificado";
  };

  const getTournamentFederationName = (match: Match) => {
    if (match.tournament_id === undefined || match.tournament_id === null) return null;
    return tournamentById.get(String(match.tournament_id))?.federation?.name || null;
  };

  const getRoundName = (match: Match) => {
    if (match.round_id === undefined || match.round_id === null) return "Fase não informada";
    const round = roundById.get(String(match.round_id));
    if (!round) return "Fase não identificada";
    return round.name?.trim() || round.label?.trim() ||
      (round.order_number != null ? `Rodada ${round.order_number}` : "Fase não informada");
  };

  return (
    <SidebarGamer>
      <Box w="100%" maxW="1440px" mx="auto" minW={0} color="white">
        <Flex align="center" gap={4} mb={{ base: 5, md: 7 }}>
          <Flex
            align="center"
            justify="center"
            flexShrink={0}
            boxSize={{ base: "3rem", md: "3.5rem" }}
            borderRadius="xl"
            bg="rgba(234, 197, 62, 0.12)"
            border="1px solid rgba(234, 197, 62, 0.26)"
          >
            <Icon as={FiActivity} boxSize={{ base: "1.35rem", md: "1.6rem" }} color="#EAC53E" />
          </Flex>
          <Box minW={0}>
            <Heading as="h1" size={{ base: "lg", md: "xl" }} color="white">
              Minhas Partidas
            </Heading>
            <Text mt={1} color="#AAB8C5" fontSize={{ base: "sm", md: "md" }}>
              Acompanhe seus confrontos, resultados e próximas disputas
            </Text>
          </Box>
        </Flex>

        <Box
          p={{ base: 4, md: 5 }}
          mb={5}
          bg={panelBackground}
          border={panelBorder}
          borderRadius="2xl"
          boxShadow="0 14px 35px rgba(0, 0, 0, 0.16)"
        >
          <SimpleGrid
            as="div"
            role="tablist"
            aria-label="Filtrar partidas por status"
            columns={{ base: 2, sm: 4 }}
            spacing={2}
          >
            {filters.map((item) => {
              const active = filter === item.id;
              return (
                <Button
                  key={item.id}
                  role="tab"
                  aria-selected={active}
                  minW={0}
                  h="auto"
                  minH="2.9rem"
                  px={3}
                  py={2}
                  whiteSpace="normal"
                  bg={active ? "rgba(234, 197, 62, 0.14)" : "rgba(255, 255, 255, 0.025)"}
                  border="1px solid"
                  borderColor={active ? "rgba(234, 197, 62, 0.6)" : "rgba(148, 163, 179, 0.14)"}
                  color={active ? "#F5D75E" : "#AAB8C5"}
                  fontSize="sm"
                  _hover={{ bg: "rgba(234, 197, 62, 0.1)", color: "white", borderColor: "rgba(234, 197, 62, 0.45)" }}
                  onClick={() => setFilter(item.id)}
                >
                  <Flex align="center" justify="center" gap={2}>
                    <Text>{item.label}</Text>
                    <Text as="span" color={active ? "#EAC53E" : "#718196"} fontSize="xs">
                      {filterCounts[item.id]}
                    </Text>
                  </Flex>
                </Button>
              );
            })}
          </SimpleGrid>

          <Flex align={{ base: "stretch", sm: "center" }} justify="space-between" gap={3} mt={4}>
            <HStack spacing={2} color="#AAB8C5" minW={0}>
              <Icon as={FiAward} color="#EAC53E" flexShrink={0} />
              <Text fontSize="sm" fontWeight="medium">Filtrar por campeonato</Text>
            </HStack>
            <Select
              aria-label="Selecionar campeonato"
              value={tournamentFilter}
              onChange={(event) => setTournamentFilter(event.target.value)}
              maxW={{ base: "full", sm: "20rem" }}
              minW={0}
              color="white"
              bg="#07111D"
              borderColor="rgba(148, 163, 179, 0.24)"
              _hover={{ borderColor: "rgba(234, 197, 62, 0.5)" }}
              _focus={{ borderColor: "#EAC53E", boxShadow: "0 0 0 1px #EAC53E" }}
            >
              <option value="" style={{ background: "#07111D" }}>Todos os campeonatos</option>
              {tournamentOptions.map((tournament) => (
                <option key={tournament.id} value={String(tournament.id)} style={{ background: "#07111D" }}>
                  {tournament.description || "Campeonato sem nome"}
                </option>
              ))}
            </Select>
          </Flex>
        </Box>

        {loading ? (
          <Flex minH="40vh" align="center" justify="center" direction="column" gap={4}>
            <Spinner size="xl" color="#EAC53E" thickness="3px" />
            <Text color="#AAB8C5">Carregando suas partidas...</Text>
          </Flex>
        ) : error ? (
          <Alert
            status="error"
            alignItems="flex-start"
            bg="rgba(110, 31, 43, 0.24)"
            border="1px solid rgba(255, 104, 120, 0.3)"
            borderRadius="xl"
            color="#F4D5D8"
          >
            <AlertIcon color="#FF8792" mt={1} />
            <Box flex="1" minW={0}>
              <AlertDescription>{error}</AlertDescription>
              <Button
                mt={3}
                size="sm"
                leftIcon={<FiRefreshCw />}
                variant="outline"
                borderColor="rgba(255, 135, 146, 0.4)"
                color="white"
                onClick={() => setReloadKey((key) => key + 1)}
                _hover={{ bg: "rgba(255, 135, 146, 0.1)" }}
              >
                Tentar novamente
              </Button>
            </Box>
          </Alert>
        ) : !profile?.gamer ? (
          <EmptyState
            icon={FiAlertCircle}
            title="Perfil de jogador não encontrado"
            message="Não encontramos um jogador vinculado à sua conta. Complete seu cadastro gamer para acompanhar partidas."
          />
        ) : ownTeamId === null ? (
          <EmptyState
            icon={FiCrosshair}
            title="Nenhuma partida vinculada"
            message="O cadastro atual de partidas relaciona confrontos a times. Seu perfil ainda não possui um time vinculado."
          />
        ) : filteredMatches.length === 0 ? (
          <EmptyState
            icon={FiCalendar}
            title={myMatches.length === 0 ? "Nenhuma partida encontrada" : "Nenhuma partida neste filtro"}
            message={myMatches.length === 0
              ? "Quando houver confrontos vinculados ao seu jogador ou time, eles aparecerão aqui."
              : "Altere o status ou o campeonato selecionado para consultar outras partidas."}
          />
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={{ base: 3, md: 4 }}>
            {filteredMatches.map((match) => {
              const side1 = getCardSide(match.team1_id, match);
              const side2 = getCardSide(match.team2_id, match);
              const score1 = getScore(match.score_team1);
              const score2 = getScore(match.score_team2);
              const hasScore = score1 !== null || score2 !== null;
              const live = isLive(match.status);
              const federationName = getTournamentFederationName(match);

              return (
                <Box
                  as="article"
                  key={match.id}
                  minW={0}
                  p={{ base: 4, md: 5 }}
                  bg={live
                    ? "linear-gradient(145deg, rgba(58, 30, 43, 0.76), rgba(9, 25, 40, 0.96))"
                    : panelBackground}
                  border="1px solid"
                  borderColor={live ? "rgba(255, 104, 120, 0.42)" : "rgba(148, 163, 179, 0.17)"}
                  borderRadius="2xl"
                  boxShadow={live ? "0 0 24px rgba(255, 104, 120, 0.09)" : "0 14px 35px rgba(0, 0, 0, 0.14)"}
                  transition="border-color 160ms ease, transform 160ms ease"
                  _hover={{ transform: "translateY(-2px)", borderColor: live ? "rgba(255, 104, 120, 0.62)" : "rgba(234, 197, 62, 0.4)" }}
                >
                  <Flex align="flex-start" justify="space-between" gap={3} mb={4}>
                    <Box minW={0}>
                      <HStack spacing={2} mb={1} color="#EAC53E">
                        <Icon as={FiAward} boxSize="0.9rem" flexShrink={0} />
                        <Text fontSize="xs" fontWeight="700" letterSpacing="0.04em" textTransform="uppercase" noOfLines={1}>
                          {getTournamentName(match)}
                        </Text>
                      </HStack>
                      {federationName && (
                        <Box mb={1}>
                          <FederationNameChip name={federationName} />
                        </Box>
                      )}
                      <Text fontSize="xs" color="#8291A1" noOfLines={1}>{getRoundName(match)}</Text>
                    </Box>
                    <Badge
                      flexShrink={0}
                      px={2.5}
                      py={1}
                      borderRadius="full"
                      color={live ? "#FF9BA5" : "#B8C5D1"}
                      bg={live ? "rgba(255, 104, 120, 0.14)" : "rgba(148, 163, 179, 0.1)"}
                      border="1px solid"
                      borderColor={live ? "rgba(255, 104, 120, 0.36)" : "rgba(148, 163, 179, 0.14)"}
                      fontSize="10px"
                      letterSpacing="0.06em"
                    >
                      {live ? "AO VIVO" : getStatusLabel(match.status)}
                    </Badge>
                  </Flex>

                  <Grid templateColumns="minmax(0, 1fr) auto minmax(0, 1fr)" alignItems="center" gap={{ base: 2, sm: 4 }} minW={0}>
                    {[side1, side2].map((side, index) => (
                      <VStack key={index} minW={0} spacing={2} gridColumn={index === 0 ? "1" : "3"}>
                        <Avatar
                          name={side.name}
                          src={side.image}
                          boxSize="64px"
                          bg="#132A3E"
                          color="#EAC53E"
                          border="1px solid rgba(234, 197, 62, 0.28)"
                        />
                        <Text
                          w="full"
                          minW={0}
                          textAlign="center"
                          color="white"
                          fontSize="sm"
                          fontWeight="semibold"
                          lineHeight="1.25"
                          noOfLines={2}
                          title={side.name}
                        >
                          {side.name}
                        </Text>
                      </VStack>
                    ))}
                    <VStack gridColumn="2" alignSelf="center" spacing={1} minW={0}>
                      <HStack
                        justify="center"
                        minW={0}
                        px={2.5}
                        py={1.5}
                        bg="#07111D"
                        borderRadius="lg"
                        border="1px solid rgba(148, 163, 179, 0.12)"
                      >
                        {hasScore ? (
                          <>
                            <Text color="white" fontSize="26px" fontWeight="bold" lineHeight="1">{score1 ?? "–"}</Text>
                            <Text color="#8291A1" fontSize="sm">×</Text>
                            <Text color="white" fontSize="26px" fontWeight="bold" lineHeight="1">{score2 ?? "–"}</Text>
                          </>
                        ) : (
                          <Text color="#EAC53E" fontSize="26px" fontWeight="bold" lineHeight="1">VS</Text>
                        )}
                      </HStack>
                    </VStack>
                  </Grid>

                  <Stack spacing={2} mt={4} pt={3} borderTop="1px solid rgba(148, 163, 179, 0.13)">
                    <HStack align="flex-start" spacing={2} color="#AAB8C5">
                      <Icon as={FiClock} mt="2px" color="#EAC53E" flexShrink={0} />
                      <Text fontSize="xs" lineHeight="1.4">{formatSchedule(match.scheduled_at)}</Text>
                    </HStack>
                    <Button
                      w="full"
                      mt={1}
                      size="sm"
                      variant="outline"
                      color="#F5D75E"
                      borderColor="rgba(234, 197, 62, 0.32)"
                      _hover={{ bg: "rgba(234, 197, 62, 0.1)", borderColor: "#EAC53E" }}
                      onClick={() => setSelectedMatch(match)}
                    >
                      Ver detalhes
                    </Button>
                  </Stack>
                </Box>
              );
            })}
          </SimpleGrid>
        )}
      </Box>

      <Modal isOpen={Boolean(selectedMatch)} onClose={() => setSelectedMatch(null)} isCentered size="md">
        <ModalOverlay bg="blackAlpha.700" />
        <ModalContent mx={4} color="white" bg="#0B1D2D" border="1px solid rgba(234, 197, 62, 0.24)" borderRadius="2xl">
          <ModalHeader pr={12}>Detalhes do confronto</ModalHeader>
          <ModalCloseButton aria-label="Fechar detalhes" />
          {selectedMatch && (
            <>
              <ModalBody>
                <VStack align="stretch" spacing={4}>
                  <Box>
                    <Text color="#EAC53E" fontSize="xs" fontWeight="bold" textTransform="uppercase">Campeonato</Text>
                    <Text mt={1}>{getTournamentName(selectedMatch)}</Text>
                  </Box>
                  <Box>
                    <Text color="#EAC53E" fontSize="xs" fontWeight="bold" textTransform="uppercase">Rodada ou fase</Text>
                    <Text mt={1}>{getRoundName(selectedMatch)}</Text>
                  </Box>
                  <SimpleGrid columns={2} spacing={4}>
                    {[getSide(selectedMatch.team1_id, selectedMatch), getSide(selectedMatch.team2_id, selectedMatch)].map((side, index) => (
                      <Flex key={index} minW={0} align="center" gap={2}>
                        <Avatar name={side.name} src={side.image} size="sm" bg="#132A3E" color="#EAC53E" />
                        <Text minW={0} fontSize="sm" fontWeight="semibold" noOfLines={2}>{side.name}</Text>
                      </Flex>
                    ))}
                  </SimpleGrid>
                  <Box>
                    <Text color="#EAC53E" fontSize="xs" fontWeight="bold" textTransform="uppercase">Placar</Text>
                    <Text mt={1} fontSize="lg" fontWeight="bold">
                      {getScore(selectedMatch.score_team1) ?? "–"} × {getScore(selectedMatch.score_team2) ?? "–"}
                    </Text>
                  </Box>
                  <Box>
                    <Text color="#EAC53E" fontSize="xs" fontWeight="bold" textTransform="uppercase">Data e horário</Text>
                    <Text mt={1}>{formatSchedule(selectedMatch.scheduled_at)}</Text>
                  </Box>
                  <Box>
                    <Text color="#EAC53E" fontSize="xs" fontWeight="bold" textTransform="uppercase">Status</Text>
                    <Text mt={1}>{getStatusLabel(selectedMatch.status)}</Text>
                  </Box>
                  {selectedMatch.location && (
                    <Box>
                      <Text color="#EAC53E" fontSize="xs" fontWeight="bold" textTransform="uppercase">Local</Text>
                      <Text mt={1}>{selectedMatch.location}</Text>
                    </Box>
                  )}
                </VStack>
              </ModalBody>
              <ModalFooter>
                <Button onClick={() => setSelectedMatch(null)} bg="#EAC53E" color="#07111D" _hover={{ bg: "#F5D75E" }}>
                  Fechar
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </SidebarGamer>
  );
};

const EmptyState = ({
  icon,
  title,
  message,
}: {
  icon: typeof FiActivity;
  title: string;
  message: string;
}) => (
  <Flex
    minH="16rem"
    align="center"
    justify="center"
    direction="column"
    gap={3}
    p={{ base: 6, md: 8 }}
    textAlign="center"
    bg={panelBackground}
    border={panelBorder}
    borderRadius="2xl"
  >
    <Flex align="center" justify="center" boxSize="3rem" borderRadius="full" bg="rgba(234, 197, 62, 0.1)">
      <Icon as={icon} boxSize="1.25rem" color="#EAC53E" />
    </Flex>
    <Text color="white" fontWeight="bold">{title}</Text>
    <Text maxW="34rem" color="#AAB8C5" fontSize="sm">{message}</Text>
  </Flex>
);

export default PartidasGamer;
