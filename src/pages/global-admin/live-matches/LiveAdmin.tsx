import { useEffect, useMemo, useState } from "react";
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
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  Skeleton,
  SimpleGrid,
  Stack,
  Text,
  useToast,
} from "@chakra-ui/react";
import { FiActivity, FiCalendar, FiFlag, FiRadio, FiSearch, FiVideo } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { api, isAxiosError } from "../../../API";
import Sidebar from "../../../components/Sidebar/Sidebar";
import {
  getFederationId,
  getFederationName,
  getMatchStatusKind,
  getRoundName,
  getStatusLabel,
  sameLiveId,
  type LiveMatch,
  type LiveRound,
  type LiveTeam,
  type LiveTournament,
  type MatchStatusKind,
} from "./liveTypes";

interface OverviewData {
  matches: LiveMatch[];
  tournaments: LiveTournament[];
  rounds: LiveRound[];
  teams: LiveTeam[];
}

const panelProps = {
  bg: "linear-gradient(145deg, rgba(10, 30, 50, 0.98), rgba(6, 19, 33, 0.98))",
  border: "1px solid rgba(92, 139, 190, 0.2)",
  borderRadius: "16px",
  boxShadow: "0 14px 36px rgba(0, 0, 0, 0.14)",
} as const;

const asList = <T,>(data: unknown, endpoint: string): T[] => {
  if (!Array.isArray(data)) throw new Error(`A resposta de ${endpoint} não contém uma lista válida.`);
  return data as T[];
};

const getRequestError = (error: unknown, fallback: string) => {
  if (isAxiosError(error)) {
    const axiosResponse = (error as { response?: { status?: number; data?: { message?: string } } }).response;
    const status = axiosResponse?.status;
    const message = axiosResponse?.data?.message;
    if (status === 401) return "Sua sessão expirou. Entre novamente para continuar.";
    if (status === 403) return "Sua conta não tem autorização para consultar as partidas.";
    if (status === 404) return "A API não encontrou os dados solicitados.";
    if (message) return message;
  }
  return error instanceof Error ? error.message : fallback;
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "Data e horário não informados";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Data e horário não informados";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short" }).format(date);
};

const getFederationFilterKey = (tournament?: LiveTournament | null) => {
  const federationId = getFederationId(tournament);
  if (federationId !== null) return `id:${String(federationId)}`;
  const federationName = tournament?.federation?.name?.trim();
  return federationName ? `name:${federationName.toLocaleLowerCase("pt-BR")}` : "";
};

const statusColors: Record<MatchStatusKind, { color: string; bg: string; border: string }> = {
  scheduled: { color: "#75CFFF", bg: "rgba(28, 168, 255, 0.1)", border: "rgba(28, 168, 255, 0.28)" },
  in_progress: { color: "#4ADE80", bg: "rgba(74, 222, 128, 0.1)", border: "rgba(74, 222, 128, 0.28)" },
  paused: { color: "#F5D75E", bg: "rgba(234, 197, 62, 0.1)", border: "rgba(234, 197, 62, 0.28)" },
  finished: { color: "#AAB8C5", bg: "rgba(148, 163, 179, 0.1)", border: "rgba(148, 163, 179, 0.22)" },
  cancelled: { color: "#FCA5A5", bg: "rgba(248, 113, 113, 0.1)", border: "rgba(248, 113, 113, 0.25)" },
  unknown: { color: "#AAB8C5", bg: "rgba(148, 163, 179, 0.1)", border: "rgba(148, 163, 179, 0.22)" },
};

const MetricCard = ({ label, count, icon, accent }: { label: string; count: number; icon: React.ElementType; accent: string }) => (
  <Box p={{ base: 4, md: 5 }} {...panelProps}>
    <HStack justify="space-between" align="flex-start" spacing={4}>
      <Box>
        <Text color="#AAB8C5" fontSize="sm">{label}</Text>
        <Text mt={2} color="white" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="800">{count}</Text>
      </Box>
      <Flex align="center" justify="center" boxSize="44px" borderRadius="14px" bg={`${accent}18`} border="1px solid" borderColor={`${accent}44`}>
        <Icon as={icon} boxSize="5" color={accent} />
      </Flex>
    </HStack>
  </Box>
);

const MatchCard = ({
  match,
  tournament,
  round,
  home,
  away,
  onOpen,
}: {
  match: LiveMatch;
  tournament?: LiveTournament;
  round?: LiveRound;
  home?: LiveTeam;
  away?: LiveTeam;
  onOpen: () => void;
}) => {
  const statusKind = getMatchStatusKind(match.status);
  const statusStyle = statusColors[statusKind];
  const actionLabel = statusKind === "scheduled"
    ? "Configurar transmissão"
    : statusKind === "in_progress"
      ? "Gerenciar live"
      : statusKind === "finished"
        ? "Ver resultado"
        : "Gerenciar partida";

  return (
    <Box p={{ base: 4, md: 5 }} {...panelProps}>
      <Flex align={{ base: "flex-start", sm: "center" }} justify="space-between" gap={3} direction={{ base: "column", sm: "row" }}>
        <Box minW={0}>
          <Text color="#F5D75E" fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.08em">{getFederationName(tournament)}</Text>
          <Heading mt={1} color="white" fontSize="md" noOfLines={2}>{tournament?.description || `Campeonato ${match.tournament_id}`}</Heading>
          <Text mt={1} color="#AAB8C5" fontSize="sm">{getRoundName(round)}</Text>
        </Box>
        <Badge px={3} py={1.5} border="1px solid" borderColor={statusStyle.border} bg={statusStyle.bg} color={statusStyle.color} borderRadius="full" textTransform="none" whiteSpace="nowrap">
          {getStatusLabel(statusKind, match.status)}
        </Badge>
      </Flex>

      <Grid mt={5} templateColumns={{ base: "1fr", md: "1fr auto 1fr" }} gap={{ base: 4, md: 6 }} alignItems="center">
        <HStack minW={0} justify={{ base: "center", md: "flex-end" }} spacing={3}>
          <Box minW={0} textAlign={{ base: "left", md: "right" }}>
            <Text color="white" fontWeight="700" noOfLines={2}>{home?.name || "Time não informado"}</Text>
            <Text mt={1} color="#8394A5" fontSize="xs">Mandante</Text>
          </Box>
          <Avatar name={home?.name || "Time"} src={home?.logo || undefined} size="lg" bg="#102A43" color="#FFD600" border="1px solid rgba(92, 139, 190, 0.26)" borderRadius="14px" />
        </HStack>

        <Flex align="center" justify="center" gap={2} px={4} py={2.5} bg="#061321" border="1px solid rgba(92, 139, 190, 0.2)" borderRadius="14px">
          {statusKind === "in_progress" && <Box boxSize="8px" borderRadius="full" bg="#F87171" animation="livePulse 1.7s ease-in-out infinite" sx={{ "@keyframes livePulse": { "0%, 100%": { opacity: 1, boxShadow: "0 0 0 0 rgba(248, 113, 113, .4)" }, "50%": { opacity: 0.6, boxShadow: "0 0 0 6px rgba(248, 113, 113, 0)" } } }} />}
          <Text color="white" fontSize="xl" fontWeight="800" whiteSpace="nowrap">{match.score_team1 ?? 0} <Text as="span" color="#8394A5" fontSize="md">×</Text> {match.score_team2 ?? 0}</Text>
        </Flex>

        <HStack minW={0} justify={{ base: "center", md: "flex-start" }} spacing={3}>
          <Avatar name={away?.name || "Time"} src={away?.logo || undefined} size="lg" bg="#102A43" color="#FFD600" border="1px solid rgba(92, 139, 190, 0.26)" borderRadius="14px" />
          <Box minW={0}>
            <Text color="white" fontWeight="700" noOfLines={2}>{away?.name || "Time não informado"}</Text>
            <Text mt={1} color="#8394A5" fontSize="xs">Visitante</Text>
          </Box>
        </HStack>
      </Grid>

      <Flex mt={5} align={{ base: "stretch", sm: "center" }} justify="space-between" gap={3} direction={{ base: "column", sm: "row" }} borderTop="1px solid rgba(92, 139, 190, 0.14)" pt={4}>
        <HStack spacing={4} flexWrap="wrap">
          <HStack spacing={1.5} color="#AAB8C5"><Icon as={FiCalendar} color="#F5D75E" /><Text fontSize="sm">{formatDateTime(match.scheduled_at)}</Text></HStack>
          <Badge color="#AAB8C5" bg="rgba(148, 163, 179, 0.08)" border="1px solid rgba(148, 163, 179, 0.15)" borderRadius="full" textTransform="none"><Icon as={FiVideo} mr={1} />Sem transmissão</Badge>
        </HStack>
        <Button onClick={onOpen} color="#061321" bg="#FFD600" _hover={{ bg: "#FFE45E" }} fontWeight="700" minW={{ sm: "12.5rem" }}>{actionLabel}</Button>
      </Flex>
    </Box>
  );
};

const LiveAdmin = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState<OverviewData>({ matches: [], tournaments: [], rounds: [], teams: [] });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [federationFilter, setFederationFilter] = useState("");
  const [tournamentFilter, setTournamentFilter] = useState("");
  const [roundFilter, setRoundFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [teamSearch, setTeamSearch] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setLoadError("");
      try {
        const [matchesResponse, tournamentsResponse, roundsResponse, teamsResponse] = await Promise.all([
          api.get<unknown>("/api/matches"),
          api.get<unknown>("/api/tournaments"),
          api.get<unknown>("/api/rounds"),
          api.get<unknown>("/api/team"),
        ]);
        if (!active) return;
        setData({
          matches: asList<LiveMatch>(matchesResponse.data, "/api/matches"),
          tournaments: asList<LiveTournament>(tournamentsResponse.data, "/api/tournaments"),
          rounds: asList<LiveRound>(roundsResponse.data, "/api/rounds"),
          teams: asList<LiveTeam>(teamsResponse.data, "/api/team"),
        });
      } catch (error) {
        if (!active) return;
        const message = getRequestError(error, "Não foi possível carregar as partidas.");
        setLoadError(message);
        toast({ title: "Falha ao carregar a Central de transmissões", description: message, status: "error", duration: 6000, isClosable: true });
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [toast]);

  const tournamentById = useMemo(() => new Map(data.tournaments.map((item) => [String(item.id), item])), [data.tournaments]);
  const roundById = useMemo(() => new Map(data.rounds.map((item) => [String(item.id), item])), [data.rounds]);
  const teamById = useMemo(() => new Map(data.teams.map((item) => [String(item.id), item])), [data.teams]);

  const federationOptions = useMemo(() => {
    const options = new Map<string, string>();
    data.tournaments.forEach((tournament) => {
      const key = getFederationFilterKey(tournament);
      if (key) options.set(key, getFederationName(tournament));
    });
    return Array.from(options.entries()).map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }, [data.tournaments]);

  const tournamentOptions = useMemo(() => data.tournaments.filter((tournament) => {
    if (!federationFilter) return true;
    return getFederationFilterKey(tournament) === federationFilter;
  }), [data.tournaments, federationFilter]);

  const roundOptions = useMemo(() => data.rounds.filter((round) =>
    !tournamentFilter || sameLiveId(round.tournament_id, tournamentFilter)
  ), [data.rounds, tournamentFilter]);

  const statusCounts = useMemo(() => data.matches.reduce((counts, match) => {
    const kind = getMatchStatusKind(match.status);
    if (kind === "scheduled") counts.scheduled += 1;
    if (kind === "in_progress") counts.inProgress += 1;
    if (kind === "finished") counts.finished += 1;
    return counts;
  }, { scheduled: 0, inProgress: 0, finished: 0 }), [data.matches]);

  const visibleMatches = useMemo(() => data.matches.filter((match) => {
    const tournament = tournamentById.get(String(match.tournament_id));
    const federationKey = getFederationFilterKey(tournament);
    const home = teamById.get(String(match.team1_id));
    const away = teamById.get(String(match.team2_id));
    const statusKind = getMatchStatusKind(match.status);
    if (federationFilter && federationKey !== federationFilter) return false;
    if (tournamentFilter && !sameLiveId(match.tournament_id, tournamentFilter)) return false;
    if (roundFilter && !sameLiveId(match.round_id, roundFilter)) return false;
    if (statusFilter !== "all" && statusKind !== statusFilter) return false;
    if (teamSearch.trim()) {
      const query = teamSearch.trim().toLocaleLowerCase("pt-BR");
      if (!`${home?.name || ""} ${away?.name || ""}`.toLocaleLowerCase("pt-BR").includes(query)) return false;
    }
    return true;
  }), [data.matches, federationFilter, roundFilter, statusFilter, teamById, tournamentById, tournamentFilter, teamSearch]);

  const controlProps = {
    color: "#F5F7FA",
    bg: "#061321",
    borderColor: "rgba(92, 139, 190, 0.28)",
    _hover: { borderColor: "rgba(255, 214, 0, 0.5)" },
    _focus: { borderColor: "#FFD600", boxShadow: "0 0 0 1px #FFD600" },
  } as const;

  return (
    <Sidebar>
      <Box maxW="1500px" mx="auto" py={{ base: 5, md: 8 }} color="white">
        <HStack align="flex-start" spacing={4} mb={7}>
          <Flex align="center" justify="center" boxSize={{ base: "48px", md: "56px" }} flexShrink={0} borderRadius="16px" bg="rgba(255, 214, 0, 0.1)" border="1px solid rgba(255, 214, 0, 0.24)">
            <Icon as={FiRadio} boxSize={{ base: 5, md: 6 }} color="#FFD600" />
          </Flex>
          <Box minW={0}>
            <Text color="#FFD600" fontSize="xs" fontWeight="800" letterSpacing="0.12em" textTransform="uppercase">ADMIN GLOBAL · LIVE</Text>
            <Heading mt={1} color="white" fontSize={{ base: "2xl", md: "3xl" }}>Central de transmissões</Heading>
            <Text mt={2} maxW="760px" color="#AAB8C5" fontSize={{ base: "sm", md: "md" }}>
              Gerencie as transmissões ao vivo, placares e resultados das partidas da plataforma.
            </Text>
          </Box>
        </HStack>

        <SimpleGrid columns={{ base: 1, sm: 3 }} spacing={4} mb={6}>
          <MetricCard label="Partidas agendadas" count={statusCounts.scheduled} icon={FiCalendar} accent="#75CFFF" />
          <MetricCard label="Partidas em andamento" count={statusCounts.inProgress} icon={FiActivity} accent="#4ADE80" />
          <MetricCard label="Partidas finalizadas" count={statusCounts.finished} icon={FiFlag} accent="#AAB8C5" />
        </SimpleGrid>

        <Box p={{ base: 4, md: 5 }} mb={5} {...panelProps}>
          <HStack mb={4} spacing={2}>
            <Icon as={FiSearch} color="#FFD600" />
            <Text color="white" fontWeight="700">Filtros</Text>
          </HStack>
          <SimpleGrid columns={{ base: 1, sm: 2, xl: 5 }} spacing={3}>
            <Select aria-label="Filtrar por federação" placeholder="Todas as federações" value={federationFilter} onChange={(event) => { setFederationFilter(event.target.value); setTournamentFilter(""); setRoundFilter(""); }} {...controlProps}>
              {federationOptions.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
            </Select>
            <Select aria-label="Filtrar por campeonato" placeholder="Todos os campeonatos" value={tournamentFilter} onChange={(event) => { setTournamentFilter(event.target.value); setRoundFilter(""); }} {...controlProps}>
              {tournamentOptions.map((tournament) => <option key={String(tournament.id)} value={String(tournament.id)}>{tournament.description || `Campeonato ${tournament.id}`}</option>)}
            </Select>
            <Select aria-label="Filtrar por rodada" placeholder="Todas as rodadas" value={roundFilter} onChange={(event) => setRoundFilter(event.target.value)} {...controlProps}>
              {roundOptions.map((round) => <option key={String(round.id)} value={String(round.id)}>{getRoundName(round)}</option>)}
            </Select>
            <InputGroup>
              <InputLeftElement pointerEvents="none"><Icon as={FiSearch} color="#8298B2" /></InputLeftElement>
              <Input aria-label="Pesquisar por time" placeholder="Pesquisar por time" value={teamSearch} onChange={(event) => setTeamSearch(event.target.value)} {...controlProps} />
            </InputGroup>
            <Select aria-label="Filtrar por status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} {...controlProps}>
              <option value="all">Todos os status</option>
              <option value="scheduled">Agendada</option>
              <option value="in_progress">Em andamento</option>
              <option value="paused">Pausada</option>
              <option value="finished">Finalizada</option>
              <option value="cancelled">Cancelada</option>
            </Select>
          </SimpleGrid>
        </Box>

        {loading ? (
          <Stack spacing={4}>{[0, 1, 2].map((item) => <Skeleton key={item} h="200px" borderRadius="16px" startColor="#102A43" endColor="#0A1E32" />)}</Stack>
        ) : loadError ? (
          <Alert status="error" borderRadius="14px" bg="rgba(248, 113, 113, 0.1)" color="#FCA5A5" border="1px solid rgba(248, 113, 113, 0.25)">
            <AlertIcon color="#F87171" />{loadError}
          </Alert>
        ) : visibleMatches.length ? (
          <Stack spacing={4}>
            <Flex align="center" justify="space-between" gap={3}>
              <Heading color="white" fontSize="lg">Partidas</Heading>
              <Badge color="#AAB8C5" bg="rgba(148, 163, 179, 0.08)" borderRadius="full" px={3} py={1}>{visibleMatches.length} {visibleMatches.length === 1 ? "partida" : "partidas"}</Badge>
            </Flex>
            {visibleMatches.map((match) => (
              <MatchCard
                key={String(match.id)}
                match={match}
                tournament={tournamentById.get(String(match.tournament_id))}
                round={roundById.get(String(match.round_id))}
                home={teamById.get(String(match.team1_id))}
                away={teamById.get(String(match.team2_id))}
                onOpen={() => navigate(`/admin/live/${encodeURIComponent(String(match.id))}`)}
              />
            ))}
          </Stack>
        ) : (
          <Box py={{ base: 12, md: 16 }} px={5} textAlign="center" {...panelProps}>
            <Icon as={FiVideo} boxSize="9" color="#5B7798" />
            <Heading mt={4} color="white" fontSize="lg">Nenhuma partida encontrada</Heading>
            <Text mt={2} color="#AAB8C5">Ajuste os filtros ou confira se há partidas cadastradas.</Text>
          </Box>
        )}
      </Box>
    </Sidebar>
  );
};

export default LiveAdmin;
