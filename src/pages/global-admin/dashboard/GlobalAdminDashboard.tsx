import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  Avatar,
  Badge,
  Box,
  Flex,
  Grid,
  Heading,
  HStack,
  Icon,
  LinkBox,
  LinkOverlay,
  Select,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  VStack,
} from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import {
  FiActivity,
  FiAward,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiFlag,
  FiRadio,
  FiShield,
  FiUserPlus,
  FiUsers,
  FiUser,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { api, isAxiosError } from "../../../API";
import Sidebar from "../../../components/Sidebar/Sidebar";
import { isTournamentOpenForRegistration } from "../../../utils/tournamentStatus";
import { getMatchStatusKind } from "../live-matches/liveTypes";

type EntityId = number | string;
interface Player { id: EntityId; nickname?: string | null; created_at?: string | null; createdAt?: string | null; federation_id?: EntityId | null; federation_name?: string | null; federationName?: string | null; federation?: { id?: EntityId | null; name?: string | null } | null }
interface Team { id: EntityId; name?: string | null; logo?: string | null; created_at?: string | null; createdAt?: string | null; federation_id?: EntityId | null; federation_name?: string | null; federationName?: string | null; federation?: { id?: EntityId | null; name?: string | null } | null }
interface Tournament { id: EntityId; description?: string | null; status?: string | null; start_date?: string | null; created_at?: string | null; createdAt?: string | null }
interface Match { id: EntityId; team1_id?: EntityId | null; team2_id?: EntityId | null; scheduled_at?: string | null; status?: string | null }
interface Registration { id: EntityId; approved?: boolean | string | null }
interface UserRecord { id: EntityId; name?: string | null; created_at?: string | null; createdAt?: string | null }
interface Federation { id: EntityId; name?: string | null }
interface DashboardData { players: Player[]; teams: Team[]; tournaments: Tournament[]; matches: Match[]; registrations: Registration[]; users: UserRecord[]; federations: Federation[] }
type MetricKey = "players" | "teams" | "federations" | "tournaments" | "live" | "pending";
type Period = "7d" | "30d" | "12m";

const panel = {
  bg: "linear-gradient(145deg, rgba(14, 34, 53, 0.94), rgba(7, 20, 34, 0.98))",
  border: "1px solid rgba(108, 145, 180, 0.18)",
  borderRadius: "16px",
  boxShadow: "0 12px 30px rgba(0, 0, 0, 0.14)",
};
const muted = "#93A5B7";
const gold = "#EAC53E";

const asList = <T,>(value: unknown, endpoint: string): T[] => {
  if (!Array.isArray(value)) throw new Error(`${endpoint}: resposta fora do formato esperado.`);
  return value as T[];
};
const createdDate = (record: { created_at?: string | null; createdAt?: string | null }) => {
  const value = record.created_at ?? record.createdAt;
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};
const getGrowthLabel = (records: Array<{ created_at?: string | null; createdAt?: string | null }>) => {
  const now = Date.now();
  const recent = records.filter((record) => {
    const date = createdDate(record)?.getTime();
    return date !== undefined && date >= now - 30 * 86400000 && date <= now;
  }).length;
  const previous = records.filter((record) => {
    const date = createdDate(record)?.getTime();
    return date !== undefined && date >= now - 60 * 86400000 && date < now - 30 * 86400000;
  }).length;
  if (recent === 0 && previous === 0) return undefined;
  if (previous === 0) return `+${recent} nos últimos 30 dias`;
  const change = Math.round(((recent - previous) / previous) * 100);
  return `${change >= 0 ? "+" : ""}${change}% vs. 30 dias anteriores`;
};
const countPending = (value: unknown) => value === false || ["false", "pending", "pendente"].includes(String(value ?? "").trim().toLowerCase());
const federationDetails = (entity: Player | Team) => {
  const id = entity.federation_id ?? entity.federation?.id;
  const name = entity.federation_name?.trim() || entity.federationName?.trim() || entity.federation?.name?.trim();
  if (id === undefined && !name) return null;
  return { key: id !== undefined ? String(id) : name!.toLocaleLowerCase("pt-BR"), name: name || `Federação ${id}` };
};
const formatDate = (value?: string | null) => {
  if (!value) return "Data não informada";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Data não informada" : new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short" }).format(date);
};

type TournamentStatusCategory = "ongoing" | "scheduled" | "finished";
const getTournamentStatusCategory = (status?: string | null): TournamentStatusCategory | null => {
  const normalized = (status || "")
    .trim()
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[_-]/g, " ");

  if (["em andamento", "andamento", "in progress", "ongoing"].includes(normalized)) return "ongoing";
  if (["encerrado", "encerrada", "finalizado", "finalizada", "finished", "completed", "closed"].includes(normalized)) return "finished";
  if (isTournamentOpenForRegistration(status) || ["inscricoes abertas", "aberto", "aberta", "agendado", "agendada", "scheduled", "upcoming"].includes(normalized)) return "scheduled";
  return null;
};

const TournamentStatusCard = ({ tournaments, loading, error }: { tournaments: Tournament[]; loading: boolean; error?: string }) => {
  const counts = useMemo(() => {
    const result = { ongoing: 0, scheduled: 0, finished: 0 };
    tournaments.forEach((tournament) => {
      const category = getTournamentStatusCategory(tournament.status);
      if (category) result[category] += 1;
    });
    return result;
  }, [tournaments]);

  const metrics: Array<{ label: string; value: number; icon: IconType; color: string }> = [
    { label: "Em andamento", value: counts.ongoing, icon: FiActivity, color: "#69C8F0" },
    { label: "Agendados", value: counts.scheduled, icon: FiCalendar, color: gold },
    { label: "Finalizados", value: counts.finished, icon: FiCheckCircle, color: "#AAB8C5" },
    { label: "Total de campeonatos", value: tournaments.length, icon: FiAward, color: "#F5D75E" },
  ];

  return <Box {...panel} p={{ base: 4, md: 5 }}>
    <PanelTitle title="Status dos Campeonatos" hint="Distribuição por status atual" icon={FiAward} />
    <SimpleGrid columns={2} spacing={{ base: 2, md: 3 }}>
      {metrics.map((metric) => <Flex key={metric.label} align="center" gap={{ base: 2, sm: 3 }} minW={0} minH={{ base: "78px", md: "86px" }} p={{ base: 2.5, sm: 3 }} bg="linear-gradient(145deg, rgba(7, 25, 43, 0.92), rgba(8, 20, 33, 0.96))" border="1px solid rgba(108, 145, 180, 0.16)" borderRadius="12px">
        <Flex align="center" justify="center" flexShrink={0} boxSize={{ base: "32px", sm: "38px" }} bg={`${metric.color}16`} border="1px solid" borderColor={`${metric.color}38`} borderRadius="11px"><Icon as={metric.icon} boxSize={{ base: 4, sm: 5 }} color={metric.color} /></Flex>
        <Box minW={0}>
          <Text color={muted} fontSize={{ base: "10px", sm: "xs" }} fontWeight="medium" noOfLines={2}>{metric.label}</Text>
          {loading ? <Skeleton mt={1} h="25px" w="44px" startColor="#17324A" endColor="#24435C" /> : <Text mt={0.5} color="white" fontSize={{ base: "xl", sm: "2xl" }} fontWeight="800" lineHeight="1.1">{error ? "—" : metric.value}</Text>}
        </Box>
      </Flex>)}
    </SimpleGrid>
    {!loading && error && <Text mt={3} color="#F5B979" fontSize="xs">Não foi possível carregar os status dos campeonatos.</Text>}
    {!loading && !error && tournaments.length === 0 && <Text mt={3} color={muted} fontSize="xs">Ainda não há campeonatos cadastrados.</Text>}
  </Box>;
};

const MetricCard = ({ title, value, icon, accent, loading, unavailable, growth }: { title: string; value?: number; icon: IconType; accent: string; loading: boolean; unavailable?: boolean; growth?: string }) => (
  <Box {...panel} p={{ base: 4, md: 5 }} minW={0}>
    <Flex align="flex-start" justify="space-between" gap={3}>
      <Box minW={0}>
        <Text color={muted} fontSize="sm" noOfLines={2}>{title}</Text>
        {loading ? <Skeleton mt={2} h="34px" w="72px" startColor="#17324A" endColor="#24435C" /> : <Text mt={1} color="white" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="800">{unavailable ? "—" : value ?? 0}</Text>}
        <Text mt={1} color={growth && !unavailable ? "#69D7B6" : "#71869A"} fontSize="xs">{unavailable ? "Consulta indisponível" : growth || "Total atual"}</Text>
      </Box>
      <Flex flexShrink={0} align="center" justify="center" boxSize="42px" borderRadius="13px" bg={`${accent}16`} border="1px solid" borderColor={`${accent}38`}>
        <Icon as={icon} boxSize="5" color={accent} />
      </Flex>
    </Flex>
  </Box>
);

const PanelTitle = ({ title, hint, icon }: { title: string; hint?: string; icon: IconType }) => (
  <HStack align="flex-start" spacing={3} mb={5}>
    <Flex align="center" justify="center" flexShrink={0} boxSize="36px" borderRadius="11px" bg="rgba(234, 197, 62, 0.1)"><Icon as={icon} color={gold} /></Flex>
    <Box><Heading color="white" fontSize="md">{title}</Heading>{hint && <Text mt={1} color={muted} fontSize="xs">{hint}</Text>}</Box>
  </HStack>
);

const GrowthChart = ({ records, period }: { records: Array<{ created_at?: string | null; createdAt?: string | null }>; period: Period }) => {
  const now = new Date();
  const days = period === "7d" ? 7 : period === "30d" ? 30 : 365;
  const points = Array.from({ length: period === "12m" ? 12 : days }, (_, index) => {
    const date = new Date(now);
    if (period === "12m") date.setMonth(now.getMonth() - (11 - index), 1);
    else date.setDate(now.getDate() - (days - 1 - index));
    return { date, count: 0 };
  });
  records.forEach((record) => {
    const date = createdDate(record);
    if (!date) return;
    const index = period === "12m"
      ? points.findIndex((point) => point.date.getMonth() === date.getMonth() && point.date.getFullYear() === date.getFullYear())
      : points.findIndex((point) => point.date.toDateString() === date.toDateString());
    if (index >= 0) points[index].count += 1;
  });
  const max = Math.max(1, ...points.map((point) => point.count));
  const coords = points.map((point, index) => `${points.length === 1 ? 50 : (index / (points.length - 1)) * 100},${82 - (point.count / max) * 68}`).join(" ");
  return <Box>
    <Box h={{ base: "150px", md: "180px" }} position="relative">
      <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="Crescimento de cadastros">
        {[20, 50, 80].map((y) => <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="rgba(148,163,184,.12)" strokeDasharray="1.5 2" />)}
        <polyline points={coords} fill="none" stroke={gold} strokeWidth="1.8" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </Box>
    <Flex justify="space-between" mt={2} color="#71869A" fontSize="xs"><Text>{period === "12m" ? "12 meses atrás" : `${days} dias atrás`}</Text><Text>Hoje</Text></Flex>
    {!records.some(createdDate) && <Text mt={3} color={muted} fontSize="xs">Sem datas de cadastro disponíveis no período.</Text>}
  </Box>;
};

const GlobalAdminDashboard = () => {
  const [data, setData] = useState<DashboardData>({ players: [], teams: [], tournaments: [], matches: [], registrations: [], users: [], federations: [] });
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [period, setPeriod] = useState<Period>("30d");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const sources: Array<[keyof DashboardData, string]> = [
        ["players", "/api/gamer"], ["teams", "/api/team"], ["tournaments", "/api/tournaments"],
        ["matches", "/api/matches"], ["registrations", "/api/tournament_registrations/active"], ["users", "/users"],
        ["federations", "/api/federations"],
      ];
      const results = await Promise.all(sources.map(async ([key, endpoint]) => {
        try {
          const response = await api.get<unknown>(endpoint);
          return { key, data: asList<never>(response.data, endpoint), error: "" };
        } catch (error) {
          const message = isAxiosError(error) && error.response?.status
            ? `HTTP ${error.response.status} em ${endpoint}`
            : error instanceof Error ? error.message : `Falha ao consultar ${endpoint}`;
          return { key, data: [], error: message };
        }
      }));
      if (!active) return;
      const nextData = { players: [], teams: [], tournaments: [], matches: [], registrations: [], users: [], federations: [] } as DashboardData;
      const nextErrors: Record<string, string> = {};
      results.forEach((result) => {
        (nextData[result.key] as unknown[]) = result.data;
        if (result.error) nextErrors[result.key] = result.error;
      });
      setData(nextData);
      setErrors(nextErrors);
      setLoading(false);
    };
    void load();
    return () => { active = false; };
  }, []);

  const pending = useMemo(() => data.registrations.filter((item) => countPending(item.approved)).length, [data.registrations]);
  const liveMatches = useMemo(() => data.matches.filter((match) => ["in_progress", "paused"].includes(getMatchStatusKind(match.status))), [data.matches]);
  const upcomingTournaments = useMemo(() => data.tournaments
    .filter((item) => isTournamentOpenForRegistration(item.status) && (!item.start_date || new Date(item.start_date).getTime() >= Date.now()))
    .sort((a, b) => new Date(a.start_date || "9999-12-31").getTime() - new Date(b.start_date || "9999-12-31").getTime())
    .slice(0, 4), [data.tournaments]);
  const upcomingMatches = useMemo(() => data.matches
    .filter((item) => getMatchStatusKind(item.status) === "scheduled" && Boolean(item.scheduled_at) && new Date(item.scheduled_at as string).getTime() >= Date.now())
    .sort((a, b) => new Date(a.scheduled_at || "9999-12-31").getTime() - new Date(b.scheduled_at || "9999-12-31").getTime())
    .slice(0, 4), [data.matches]);
  const teamById = useMemo(() => new Map(data.teams.map((team) => [String(team.id), team])), [data.teams]);
  const growthRecords = useMemo(() => [...data.players, ...data.teams, ...data.tournaments, ...data.users], [data]);
  const federationRanking = useMemo(() => {
    const ranking = new Map<string, { name: string; teams: number; players: number }>();
    data.federations.forEach((federation) => {
      const name = federation.name?.trim() || `Federação ${federation.id}`;
      ranking.set(String(federation.id), { name, teams: 0, players: 0 });
    });
    data.teams.forEach((team) => {
      const federation = federationDetails(team);
      if (!federation) return;
      const row = ranking.get(federation.key) || { name: federation.name, teams: 0, players: 0 };
      row.teams += 1;
      ranking.set(federation.key, row);
    });
    data.players.forEach((player) => {
      const federation = federationDetails(player);
      if (!federation) return;
      const row = ranking.get(federation.key) || { name: federation.name, teams: 0, players: 0 };
      row.players += 1;
      ranking.set(federation.key, row);
    });
    return Array.from(ranking.values()).sort((a, b) => (b.teams + b.players) - (a.teams + a.players)).slice(0, 5);
  }, [data.federations, data.players, data.teams]);
  const metrics: Array<{ key: MetricKey; title: string; value?: number; icon: IconType; accent: string; unavailable?: boolean; growth?: string }> = [
    { key: "players", title: "Jogadores cadastrados", value: data.players.length, icon: FiUser, accent: "#64B5F6", growth: getGrowthLabel(data.players) },
    { key: "teams", title: "Times cadastrados", value: data.teams.length, icon: FiUsers, accent: "#57D6B3", growth: getGrowthLabel(data.teams) },
    { key: "federations", title: "Federações", value: data.federations.length, icon: FiFlag, accent: gold },
    { key: "tournaments", title: "Campeonatos ativos", value: data.tournaments.filter((item) => isTournamentOpenForRegistration(item.status)).length, icon: FiAward, accent: "#9A8CFF", growth: getGrowthLabel(data.tournaments) },
    { key: "live", title: "Partidas ao vivo", value: liveMatches.length, icon: FiRadio, accent: "#F07878" },
    { key: "pending", title: "Solicitações pendentes", value: pending, icon: FiClock, accent: "#F0AA63" },
  ];
  const hasErrors = Object.keys(errors).length > 0;

  return <Sidebar><Box maxW="1600px" mx="auto" py={{ base: 5, md: 8 }}>
    <Flex align={{ base: "flex-start", md: "flex-end" }} justify="space-between" gap={4} mb={{ base: 6, md: 8 }} direction={{ base: "column", md: "row" }}>
      <Box><Text color={gold} fontSize="xs" fontWeight="bold" letterSpacing="0.14em" textTransform="uppercase">Real Deal Arena · Admin Global</Text><Heading mt={2} color="white" fontSize={{ base: "2xl", md: "3xl" }}>Visão geral da plataforma</Heading><Text mt={2} color={muted} fontSize="sm">Indicadores e agenda da operação em um só lugar.</Text></Box>
      <HStack px={3} py={2} border="1px solid rgba(108,145,180,.2)" bg="rgba(10,27,44,.7)" borderRadius="full"><Box boxSize="7px" borderRadius="full" bg="#57D6B3" /><Text color="#B8C5D1" fontSize="xs">Dados conectados ao backend</Text></HStack>
    </Flex>

    {hasErrors && <Alert mb={5} status="warning" bg="rgba(240,170,99,.1)" color="#F5D2A5" border="1px solid rgba(240,170,99,.24)" borderRadius="xl"><AlertIcon color="#F0AA63" /><AlertDescription fontSize="sm">Alguns indicadores não puderam ser carregados. Os demais continuam disponíveis.</AlertDescription></Alert>}

    <SimpleGrid columns={{ base: 2, sm: 2, lg: 3, xl: 6 }} spacing={{ base: 3, md: 4 }}>
      {metrics.map((metric) => {
        const errorKey = metric.key === "live" ? "matches" : metric.key === "pending" ? "registrations" : metric.key;
        return <MetricCard key={metric.key} title={metric.title} value={metric.value} icon={metric.icon} accent={metric.accent} loading={loading && !metric.unavailable} unavailable={metric.unavailable || Boolean(errors[errorKey])} growth={metric.growth} />;
      })}
    </SimpleGrid>

    <Grid mt={{ base: 5, md: 6 }} templateColumns={{ base: "1fr", xl: "minmax(0, 1.45fr) minmax(320px, .85fr)" }} gap={5}>
      <Box {...panel} p={{ base: 4, md: 5 }}>
        <Flex justify="space-between" align="flex-start" gap={3} mb={2} direction={{ base: "column", sm: "row" }}><PanelTitle title="Crescimento de cadastros" hint="Jogadores, times, usuários e campeonatos" icon={FiActivity} /><Select aria-label="Período do gráfico" value={period} onChange={(event) => setPeriod(event.target.value as Period)} maxW={{ base: "full", sm: "150px" }} size="sm" color="white" bg="#081A2B" borderColor="rgba(108,145,180,.24)"><option value="7d">Últimos 7 dias</option><option value="30d">Últimos 30 dias</option><option value="12m">Últimos 12 meses</option></Select></Flex>
        {loading ? <Skeleton h="190px" borderRadius="lg" startColor="#102B43" endColor="#183953" /> : <GrowthChart records={growthRecords} period={period} />}
      </Box>
      <TournamentStatusCard tournaments={data.tournaments} loading={loading} error={errors.tournaments} />
    </Grid>

    <Grid mt={5} templateColumns={{ base: "1fr", lg: "repeat(2, minmax(0, 1fr))" }} gap={5}>
      <Box {...panel} p={{ base: 4, md: 5 }}>
        <PanelTitle title="Federações em destaque" hint="Times e jogadores associados" icon={FiShield} />
        {loading ? <VStack align="stretch" spacing={3}>{[1, 2, 3].map((item) => <Skeleton key={item} h="42px" borderRadius="md" startColor="#102B43" endColor="#183953" />)}</VStack> : federationRanking.length ? <Stack spacing={3}>{federationRanking.map((item, index) => <Flex key={item.name} align="center" justify="space-between" gap={3} p={3} bg="rgba(5,17,29,.55)" borderRadius="11px"><HStack minW={0} spacing={3}><Flex align="center" justify="center" boxSize="30px" borderRadius="9px" bg="rgba(234,197,62,.1)" color={gold} fontSize="xs" fontWeight="bold">{index + 1}</Flex><Text color="white" fontSize="sm" fontWeight="semibold" noOfLines={1}>{item.name}</Text></HStack><HStack spacing={{ base: 2, md: 4 }} color={muted} fontSize="xs"><Text>{item.teams} times</Text><Text>{item.players} jogadores</Text></HStack></Flex>)}</Stack> : <Flex minH="145px" align="center" justify="center" px={4} textAlign="center" border="1px dashed rgba(108,145,180,.2)" borderRadius="12px"><Text color={muted} fontSize="sm">{errors.federations ? "Não foi possível consultar /api/federations." : "Nenhuma federação foi retornada por /api/federations."}</Text></Flex>}
      </Box>

      <Box {...panel} p={{ base: 4, md: 5 }}>
        <PanelTitle title="Próximos campeonatos" hint="Campeonatos ativos e data de início" icon={FiAward} />
        {loading ? <VStack align="stretch" spacing={3}>{[1, 2, 3].map((item) => <Skeleton key={item} h="52px" borderRadius="md" startColor="#102B43" endColor="#183953" />)}</VStack> : upcomingTournaments.length ? <Stack spacing={3}>{upcomingTournaments.map((item) => <Flex key={item.id} align="center" justify="space-between" gap={3} p={3} bg="rgba(5,17,29,.55)" borderRadius="11px"><Box minW={0}><Text color="white" fontSize="sm" fontWeight="semibold" noOfLines={1}>{item.description || `Campeonato ${item.id}`}</Text><Text mt={1} color={muted} fontSize="xs">{item.start_date ? formatDate(item.start_date) : "Início não informado"}</Text></Box><Badge color="#69D7B6" bg="rgba(87,214,179,.1)" border="1px solid rgba(87,214,179,.2)" borderRadius="full" textTransform="none">Ativo</Badge></Flex>)}</Stack> : <Text py={8} color={muted} fontSize="sm" textAlign="center">Nenhum campeonato ativo encontrado.</Text>}
      </Box>

      <Box {...panel} p={{ base: 4, md: 5 }}>
        <PanelTitle title="Próximas partidas" hint="Partidas agendadas" icon={FiCalendar} />
        {loading ? <VStack align="stretch" spacing={3}>{[1, 2, 3].map((item) => <Skeleton key={item} h="58px" borderRadius="md" startColor="#102B43" endColor="#183953" />)}</VStack> : upcomingMatches.length ? <Stack spacing={3}>{upcomingMatches.map((match) => { const home = teamById.get(String(match.team1_id)); const away = teamById.get(String(match.team2_id)); return <Flex key={match.id} align="center" justify="space-between" gap={3} p={3} bg="rgba(5,17,29,.55)" borderRadius="11px"><HStack minW={0} spacing={2}><Avatar size="sm" name={home?.name || "Mandante"} src={home?.logo || undefined} bg="#102A43" borderRadius="9px" /><Text color="white" fontSize="sm" fontWeight="semibold" noOfLines={1}>{home?.name || "A definir"}</Text><Text color="#71869A" fontSize="xs">vs</Text><Avatar size="sm" name={away?.name || "Visitante"} src={away?.logo || undefined} bg="#102A43" borderRadius="9px" /><Text color="white" fontSize="sm" fontWeight="semibold" noOfLines={1}>{away?.name || "A definir"}</Text></HStack><Text flexShrink={0} color={muted} fontSize="xs">{formatDate(match.scheduled_at)}</Text></Flex>; })}</Stack> : <Text py={8} color={muted} fontSize="sm" textAlign="center">Nenhuma partida agendada encontrada.</Text>}
      </Box>

      <Box {...panel} p={{ base: 4, md: 5 }}>
        <PanelTitle title="Ações rápidas" hint="Acesso às ferramentas de gerenciamento" icon={FiUserPlus} />
        <SimpleGrid columns={{ base: 1, sm: 3 }} spacing={3}>
          <LinkBox p={4} bg="rgba(5,17,29,.55)" border="1px solid rgba(108,145,180,.14)" borderRadius="12px" _hover={{ borderColor: "rgba(234,197,62,.4)", bg: "rgba(234,197,62,.05)" }}><Icon as={FiUserPlus} color={gold} boxSize="5" /><LinkOverlay as={RouterLink} to="/usuarios"><Text mt={3} color="white" fontSize="sm" fontWeight="semibold">Novo usuário</Text><Text mt={1} color={muted} fontSize="xs">Abrir gerenciamento de usuários</Text></LinkOverlay></LinkBox>
          <Box p={4} bg="rgba(5,17,29,.55)" border="1px solid rgba(108,145,180,.14)" borderRadius="12px" opacity={0.72}><Icon as={FiFlag} color={gold} boxSize="5" /><Text mt={3} color="white" fontSize="sm" fontWeight="semibold">Nova federação</Text><Text mt={1} color={muted} fontSize="xs">Fluxo de criação não disponível</Text></Box>
          <LinkBox p={4} bg="rgba(5,17,29,.55)" border="1px solid rgba(108,145,180,.14)" borderRadius="12px" _hover={{ borderColor: "rgba(234,197,62,.4)", bg: "rgba(234,197,62,.05)" }}><Icon as={FiAward} color={gold} boxSize="5" /><LinkOverlay as={RouterLink} to="/torneio"><Text mt={3} color="white" fontSize="sm" fontWeight="semibold">Criar campeonato</Text><Text mt={1} color={muted} fontSize="xs">Abrir gerenciamento de campeonatos</Text></LinkOverlay></LinkBox>
        </SimpleGrid>
      </Box>
    </Grid>
    <Text mt={5} color="#687E91" fontSize="xs">A listagem de federações vem de /api/federations. O histórico de atividades e os vínculos de federação em times e jogadores dependem de dados disponíveis no backend. {Object.keys(errors).length ? `Falhas de consulta: ${Object.values(errors).join(" · ")}` : ""}</Text>
  </Box></Sidebar>;
};

export default GlobalAdminDashboard;
