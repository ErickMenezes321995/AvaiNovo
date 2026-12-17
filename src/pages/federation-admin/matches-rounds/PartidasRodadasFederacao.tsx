import { useCallback, useEffect, useMemo, useState } from "react";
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
  Icon,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  Skeleton,
  Spinner,
  Stack,
  Text,
  Tooltip,
  Drawer,
  DrawerContent,
  DrawerOverlay,
  useBreakpointValue,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import {
  FiActivity,
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiEdit2,
  FiAward,
  FiFlag,
  FiPlus,
  FiSearch,
} from "react-icons/fi";
import { Navigate } from "react-router-dom";
import { api, isAxiosError } from "../../../API";
import SidebarFederacao from "../components/layout/SidebarFederacao";
import { useAuth } from "../../../Context/AuthContext";
import {
  selectFederationTournaments,
  selectRecordsForTournamentIds,
} from "../../DashFederacao/federationDashboardSelectors";
import type { FederationRegistration } from "../../DashFederacao/federationParticipantsTypes";
import FederationMatchDetails, { getMatchStatusDisplay } from "../components/matches/FederationMatchDetails";
import FederationBracketModal from "../components/matches/FederationBracketModal";
import { MatchManagementModal, RoundManagementModal } from "../components/matches/FederationScheduleModals";
import { getRoundPhase, type PhaseFilter } from "../../DashFederacao/federationRoundPhases";
import type {
  EntityId,
  FederationMatch,
  FederationMatchTeam,
  FederationRound,
  FederationTournament,
} from "../../DashFederacao/federationMatchesTypes";

type MatchFilter = "all" | "pending" | "finished";

const panelStyles = {
  bg: "linear-gradient(150deg, #06234D 0%, #04172E 100%)",
  border: "1px solid rgba(23, 103, 184, 0.46)",
  borderRadius: "16px",
  boxShadow: "0 14px 36px rgba(0, 0, 0, 0.14)",
} as const;

const normalize = (value: string) => value.trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const hasId = (value: unknown): value is EntityId =>
  (typeof value === "number" && Number.isFinite(value)) || (typeof value === "string" && value.trim().length > 0);
const readList = <T,>(data: unknown, path: string): T[] => {
  if (!Array.isArray(data) || data.some((item) => !item || typeof item !== "object" || Array.isArray(item))) {
    throw new Error(`A API retornou uma lista inválida para ${path}.`);
  }
  return data as T[];
};
const sameId = (first: unknown, second: unknown) => hasId(first) && hasId(second) && String(first) === String(second);
const registrationStatus = (registration: FederationRegistration) => {
  const status = registration.status?.trim().toUpperCase();
  if (status === "APPROVED" || status === "REJECTED" || status === "PENDING") return status;
  return registration.approved ? "APPROVED" : "PENDING";
};
const getErrorMessage = (error: unknown, action: string) => {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    const message = (error.response?.data as { message?: string } | undefined)?.message;
    if (status === 401) return "Sua sessão expirou. Entre novamente para continuar.";
    if (status === 403) return "A API não autorizou esta operação para a sessão atual.";
    if (status === 404) return "A API não encontrou os dados necessários para esta federação.";
    if (message) return message;
    if (status) return `A API respondeu com erro HTTP ${status} ao ${action}.`;
  }
  return error instanceof Error ? error.message : `Ocorreu um erro ao ${action}.`;
};
const formatDate = (value?: string | null, withTime = false) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", withTime ? { dateStyle: "short", timeStyle: "short" } : { dateStyle: "short" }).format(date);
};
const formatTime = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(date);
};

const MetricCard = ({ label, value, color, icon, loading }: { label: string; value: number; color: string; icon: typeof FiActivity; loading: boolean }) => (
  <Flex align="center" minW={0} minH="106px" p={{ base: 4, md: 5 }} gap={4} {...panelStyles}>
    <Flex align="center" justify="center" w="46px" h="46px" flexShrink={0} bg={`${color}18`} border="1px solid" borderColor={`${color}45`} borderRadius="14px"><Icon as={icon} boxSize="1.3rem" color={color} /></Flex>
    <Box minW={0} flex={1} pl={4} borderLeft="1px solid rgba(181, 196, 216, 0.2)">
      <Text color="#B5C4D8" fontSize="xs" fontWeight="semibold" noOfLines={1}>{label}</Text>
      <Skeleton mt={1} isLoaded={!loading} startColor="#0B315E" endColor="#1767B8" borderRadius="md"><Text color="#F5F7FA" fontSize="2xl" fontWeight="800" lineHeight="1.15">{loading ? " " : value}</Text></Skeleton>
    </Box>
  </Flex>
);

const PartidasRodadasFederacao = () => {
  const { user, token } = useAuth();
  const toast = useToast();
  const isCompactDetails = useBreakpointValue({ base: true, xl: false }) ?? true;
  const { isOpen: isMobileDetailsOpen, onOpen: openMobileDetails, onClose: closeMobileDetails } = useDisclosure();
  const { isOpen: isRoundModalOpen, onOpen: openRoundModal, onClose: closeRoundModal } = useDisclosure();
  const { isOpen: isMatchModalOpen, onOpen: openMatchModal, onClose: closeMatchModal } = useDisclosure();
  const { isOpen: isBracketOpen, onOpen: openBracketModal, onClose: closeBracketModal } = useDisclosure();
  const [tournaments, setTournaments] = useState<FederationTournament[]>([]);
  const [registrations, setRegistrations] = useState<FederationRegistration[]>([]);
  const [teams, setTeams] = useState<FederationMatchTeam[]>([]);
  const [rounds, setRounds] = useState<FederationRound[]>([]);
  const [matches, setMatches] = useState<FederationMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [selectedTournamentId, setSelectedTournamentId] = useState("all");
  const [selectedRoundId, setSelectedRoundId] = useState<string | null>(null);
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [matchFilter, setMatchFilter] = useState<MatchFilter>("all");
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [savingResult, setSavingResult] = useState(false);
  const [editingMatch, setEditingMatch] = useState<FederationMatch | null>(null);
  const [editingRound, setEditingRound] = useState<FederationRound | null>(null);

  const federationId = user?.federation_id;
  const isFederationAdmin = user?.role === "admin" && hasId(federationId) && Boolean(token);

  useEffect(() => {
    let active = true;
    const loadFederationTournaments = async () => {
      setLoading(true);
      setLoadError(null);
      if (!token || !hasId(federationId)) {
        setLoadError("Sua sessão federativa não foi encontrada. Entre novamente para continuar.");
        setTournaments([]);
        setRegistrations([]);
        setTeams([]);
        setLoading(false);
        return;
      }
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const [tournamentResponse, registrationResponse] = await Promise.all([
          api.get<unknown>("/api/tournaments", config),
          api.get<unknown>("/api/tournament_registrations/federation", config),
        ]);
        const scopedTournaments = selectFederationTournaments(readList<FederationTournament>(tournamentResponse.data, "/api/tournaments"), federationId);
        const tournamentIds = new Set(scopedTournaments.map((tournament) => String(tournament.id)));
        const scopedRegistrations = selectRecordsForTournamentIds(readList<FederationRegistration>(registrationResponse.data, "/api/tournament_registrations/federation"), tournamentIds);
        if (!active) return;
        setTournaments(scopedTournaments);
        setRegistrations(scopedRegistrations);

        const approvedTeamIds = Array.from(new Set(scopedRegistrations.filter((registration) => registrationStatus(registration) === "APPROVED").map((registration) => String(registration.team_id))));
        const teamResults = await Promise.allSettled(approvedTeamIds.map((teamId) => api.get<unknown>(`/api/team/${encodeURIComponent(teamId)}`, config)));
        if (!active) return;
        const validTeams: FederationMatchTeam[] = [];
        const unavailable: string[] = [];
        teamResults.forEach((result, index) => {
          if (result.status !== "fulfilled") {
            unavailable.push(approvedTeamIds[index]);
            return;
          }
          const data = result.value.data;
          if (!data || typeof data !== "object" || Array.isArray(data) || !sameId((data as FederationMatchTeam).id, approvedTeamIds[index])) {
            unavailable.push(approvedTeamIds[index]);
            return;
          }
          validTeams.push(data as FederationMatchTeam);
        });
        setTeams(validTeams);
        if (unavailable.length) {
          setLoadError(`Não foi possível carregar os dados de ${unavailable.length} time(s) aprovado(s). Confira o acesso aos times vinculados às inscrições da federação.`);
        }
      } catch (error) {
        if (!active) return;
        setLoadError(getErrorMessage(error, "carregar torneios e inscrições da federação"));
        setTournaments([]);
        setRegistrations([]);
        setTeams([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadFederationTournaments();
    return () => { active = false; };
  }, [federationId, token]);

  useEffect(() => {
    let active = true;
    const loadSchedules = async () => {
      if (!tournaments.length || !token) {
        setRounds([]);
        setMatches([]);
        setSelectedRoundId(null);
        setSelectedMatchId(null);
        setScheduleLoading(false);
        return;
      }
      const visibleTournaments = selectedTournamentId === "all"
        ? tournaments
        : tournaments.filter((tournament) => String(tournament.id) === selectedTournamentId);
      if (!visibleTournaments.length) {
        setRounds([]);
        setMatches([]);
        setScheduleLoading(false);
        return;
      }
      setScheduleLoading(true);
      setScheduleError(null);
      const config = { headers: { Authorization: `Bearer ${token}` } };
      try {
        const results = await Promise.all(visibleTournaments.map(async (tournament) => {
          const [roundResponse, matchResponse] = await Promise.all([
            api.get<unknown>(`/api/rounds?tournament_id=${encodeURIComponent(String(tournament.id))}`, config),
            api.get<unknown>(`/api/matches?tournament_id=${encodeURIComponent(String(tournament.id))}`, config),
          ]);
          const tournamentRounds = readList<FederationRound>(roundResponse.data, "/api/rounds").filter((round) => sameId(round.tournament_id, tournament.id));
          const tournamentMatches = readList<FederationMatch>(matchResponse.data, "/api/matches").filter((match) => sameId(match.tournament_id, tournament.id));
          return { rounds: tournamentRounds, matches: tournamentMatches };
        }));
        if (!active) return;
        const nextRounds = results.flatMap((result) => result.rounds).sort((first, second) => first.order_number - second.order_number || String(first.id).localeCompare(String(second.id), "pt-BR", { numeric: true }));
        const nextMatches = results.flatMap((result) => result.matches).sort((first, second) => new Date(first.scheduled_at).getTime() - new Date(second.scheduled_at).getTime());
        setRounds(nextRounds);
        setMatches(nextMatches);
        setSelectedRoundId((previous) => previous && nextRounds.some((round) => String(round.id) === previous) ? previous : nextRounds[0] ? String(nextRounds[0].id) : null);
        setSelectedMatchId((previous) => previous && nextMatches.some((match) => String(match.id) === previous) ? previous : null);
      } catch (error) {
        if (!active) return;
        setScheduleError(getErrorMessage(error, "carregar as rodadas e partidas"));
        setRounds([]);
        setMatches([]);
        setSelectedRoundId(null);
        setSelectedMatchId(null);
      } finally {
        if (active) setScheduleLoading(false);
      }
    };
    void loadSchedules();
    return () => { active = false; };
  }, [selectedTournamentId, token, tournaments]);

  const visibleTournamentIds = useMemo(() => new Set((selectedTournamentId === "all" ? tournaments : tournaments.filter((tournament) => String(tournament.id) === selectedTournamentId)).map((tournament) => String(tournament.id))), [selectedTournamentId, tournaments]);
  const visibleRounds = useMemo(() => rounds.filter((round) => visibleTournamentIds.has(String(round.tournament_id))), [rounds, visibleTournamentIds]);
  const visibleMatches = useMemo(() => matches.filter((match) => visibleTournamentIds.has(String(match.tournament_id))), [matches, visibleTournamentIds]);
  const phaseOptions = useMemo(() => {
    const phases = new Set(visibleRounds.map(getRoundPhase).filter((phase): phase is "groups" | "knockout" => phase !== null));
    return ["groups", "knockout"].filter((phase) => phases.has(phase as "groups" | "knockout")) as Array<"groups" | "knockout">;
  }, [visibleRounds]);
  const phaseRounds = useMemo(() => phaseFilter === "all" ? visibleRounds : visibleRounds.filter((round) => getRoundPhase(round) === phaseFilter), [phaseFilter, visibleRounds]);
  const selectedRound = phaseRounds.find((round) => String(round.id) === selectedRoundId) || null;
  const selectedTournament = (selectedRound ? tournaments.find((tournament) => sameId(tournament.id, selectedRound.tournament_id)) : null)
    || (selectedTournamentId !== "all" ? tournaments.find((tournament) => String(tournament.id) === selectedTournamentId) : null)
    || null;
  const activeRoundMatches = useMemo(() => selectedRound ? visibleMatches.filter((match) => sameId(match.round_id, selectedRound.id) && sameId(match.tournament_id, selectedRound.tournament_id)) : [], [selectedRound, visibleMatches]);
  const activeRoundFinished = activeRoundMatches.filter((match) => getMatchStatusDisplay(match.status).finished).length;
  const pendingMatchesCount = visibleMatches.filter((match) => {
    const status = getMatchStatusDisplay(match.status);
    return !status.finished && !status.cancelled;
  }).length;
  const finishedMatchesCount = visibleMatches.filter((match) => getMatchStatusDisplay(match.status).finished).length;
  const selectedMatch = activeRoundMatches.find((match) => String(match.id) === selectedMatchId) || null;
  const roundMatches = useMemo(() => {
    const query = normalize(search);
    return activeRoundMatches.filter((match) => {
      const status = getMatchStatusDisplay(match.status);
      const team1 = teams.find((team) => sameId(team.id, match.team1_id));
      const team2 = teams.find((team) => sameId(team.id, match.team2_id));
      const tournament = tournaments.find((item) => sameId(item.id, match.tournament_id));
      const matchesSearch = !query || normalize(`${team1?.name || ""} ${team2?.name || ""} ${tournament?.description || ""}`).includes(query);
      const matchesFilter = matchFilter === "all" || (matchFilter === "finished" ? status.finished : !status.finished && !status.cancelled);
      return matchesSearch && matchesFilter;
    });
  }, [activeRoundMatches, matchFilter, search, teams, tournaments]);
  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(roundMatches.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleMatchRows = roundMatches.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => setPage(1), [matchFilter, search, selectedRoundId, phaseFilter, selectedTournamentId]);
  useEffect(() => {
    if (phaseFilter !== "all" && !phaseOptions.includes(phaseFilter)) {
      setPhaseFilter("all");
      return;
    }
    if (phaseFilter === "all" && phaseOptions.length) setPhaseFilter(phaseOptions[0]);
  }, [phaseFilter, phaseOptions]);
  useEffect(() => {
    if (selectedRoundId && !phaseRounds.some((round) => String(round.id) === selectedRoundId)) setSelectedRoundId(phaseRounds[0] ? String(phaseRounds[0].id) : null);
  }, [phaseRounds, selectedRoundId]);

  const groupForMatch = useCallback((match: FederationMatch) => {
    const home = registrations.find((registration) => registrationStatus(registration) === "APPROVED" && sameId(registration.tournament_id, match.tournament_id) && sameId(registration.team_id, match.team1_id) && registration.group_label?.trim())?.group_label?.trim();
    const away = registrations.find((registration) => registrationStatus(registration) === "APPROVED" && sameId(registration.tournament_id, match.tournament_id) && sameId(registration.team_id, match.team2_id) && registration.group_label?.trim())?.group_label?.trim();
    return home && away && normalize(home) === normalize(away) ? home : null;
  }, [registrations]);

  const saveResult = async (score1: number, score2: number) => {
    if (!selectedMatch) return;
    if (!Number.isInteger(score1) || !Number.isInteger(score2) || score1 < 0 || score2 < 0) {
      toast({ title: "Placar inválido", description: "Informe gols inteiros e não negativos para os dois times.", status: "warning", duration: 4000, isClosable: true });
      return;
    }
    const payload = {
      score_team1: score1,
      score_team2: score2,
      winner_team_id: score1 > score2 ? selectedMatch.team1_id : score2 > score1 ? selectedMatch.team2_id : null,
      status: "FINALIZADO",
    };
    setSavingResult(true);
    try {
      await api.patch(`/api/matches/${selectedMatch.id}`, payload, { headers: { Authorization: `Bearer ${token}` } });
      const updated = { ...selectedMatch, ...payload };
      setMatches((current) => current.map((match) => sameId(match.id, updated.id) ? updated : match));
      toast({ title: "Resultado registrado", status: "success", duration: 3000, isClosable: true });
    } catch (error) {
      toast({ title: "Não foi possível registrar o resultado", description: getErrorMessage(error, "registrar o resultado"), status: "error", duration: 5000, isClosable: true });
    } finally {
      setSavingResult(false);
    }
  };

  const handleSavedRound = (savedRound: FederationRound) => {
    setRounds((current) => {
      const exists = current.some((round) => sameId(round.id, savedRound.id));
      return exists ? current.map((round) => sameId(round.id, savedRound.id) ? savedRound : round) : [...current, savedRound].sort((a, b) => a.order_number - b.order_number);
    });
    setSelectedRoundId(String(savedRound.id));
    setSelectedMatchId(null);
    setEditingRound(null);
  };
  const handleDeletedRound = (roundId: string) => {
    const deleted = rounds.find((round) => String(round.id) === roundId);
    setRounds((current) => current.filter((round) => String(round.id) !== roundId));
    if (deleted) setMatches((current) => current.filter((match) => !sameId(match.round_id, deleted.id)));
    setSelectedRoundId((current) => current === roundId ? null : current);
    setSelectedMatchId(null);
    setEditingRound(null);
  };
  const handleSavedMatch = (savedMatch: FederationMatch) => {
    setMatches((current) => {
      const exists = current.some((match) => sameId(match.id, savedMatch.id));
      return exists ? current.map((match) => sameId(match.id, savedMatch.id) ? savedMatch : match) : [...current, savedMatch];
    });
    setSelectedRoundId(String(savedMatch.round_id));
    setSelectedMatchId(String(savedMatch.id));
    setEditingMatch(null);
    if (isCompactDetails) openMobileDetails();
  };
  const handleDeletedMatch = (matchId: string) => {
    setMatches((current) => current.filter((match) => String(match.id) !== matchId));
    setSelectedMatchId((current) => current === matchId ? null : current);
    setEditingMatch(null);
  };

  const openNewRound = () => {
    if (selectedTournamentId === "all" || !selectedTournament) {
      toast({ title: "Selecione um torneio", description: "Escolha um torneio específico antes de criar uma rodada.", status: "info", duration: 3500, isClosable: true });
      return;
    }
    setEditingRound(null);
    openRoundModal();
  };
  const openNewMatch = () => {
    if (!selectedRound || !selectedTournament) {
      toast({ title: "Selecione uma rodada", description: "Escolha uma rodada para vincular a nova partida.", status: "info", duration: 3500, isClosable: true });
      return;
    }
    setEditingMatch(null);
    openMatchModal();
  };
  const openEditMatch = () => { setEditingMatch(selectedMatch); openMatchModal(); };
  const openEditRound = (round: FederationRound) => { setEditingRound(round); openRoundModal(); };
  const openTournamentBracket = () => {
    if (selectedTournamentId === "all" || !selectedTournament) {
      toast({ title: "Selecione um torneio", description: "Escolha um torneio específico para abrir o chaveamento.", status: "info", duration: 3500, isClosable: true });
      return;
    }
    openBracketModal();
  };
  const selectMatchDetails = (match: FederationMatch) => {
    setSelectedMatchId(String(match.id));
    if (isCompactDetails) openMobileDetails();
  };

  const detailsPanel = <FederationMatchDetails
    match={selectedMatch}
    tournament={selectedMatch ? tournaments.find((item) => sameId(item.id, selectedMatch.tournament_id)) || null : null}
    round={selectedMatch ? rounds.find((item) => sameId(item.id, selectedMatch.round_id)) || null : null}
    teams={teams}
    groupLabel={selectedMatch ? groupForMatch(selectedMatch) : null}
    savingResult={savingResult}
    onSaveResult={(score1, score2) => void saveResult(score1, score2)}
    onEdit={openEditMatch}
  />;

  if (!isFederationAdmin) return <Navigate to="/login" replace />;

  return <SidebarFederacao>
    <Box minH="100vh" px={{ base: 4, md: 6, xl: 8 }} py={{ base: 5, md: 7 }} color="#F5F7FA" bg="transparent">
      <Stack spacing={6} maxW="1700px" mx="auto">
        <Flex align={{ base: "stretch", lg: "center" }} justify="space-between" gap={4} direction={{ base: "column", lg: "row" }}>
          <Box>
            <Heading as="h1" color="#F5F7FA" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="800" letterSpacing="-0.025em">Partidas e rodadas</Heading>
            <Text mt={1.5} color="#91A8C2" fontSize="sm">Organize os confrontos, acompanhe as rodadas e gerencie os resultados.</Text>
          </Box>
          <HStack spacing={3} align="stretch" flexWrap="wrap">
            <Select aria-label="Filtrar torneio" value={selectedTournamentId} onChange={(event) => { setSelectedTournamentId(event.target.value); setSelectedMatchId(null); }} maxW={{ base: "full", sm: "270px" }} minW={{ base: "full", sm: "220px" }} h="44px" color="#F5F7FA" bg="rgba(3,19,43,.74)" borderColor="rgba(92,139,190,.34)" borderRadius="11px" _focus={{ borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }} isDisabled={loading}>
              <option value="all" style={{ color: "#03132B" }}>Todos os torneios</option>
              {tournaments.map((tournament) => <option key={String(tournament.id)} value={String(tournament.id)} style={{ color: "#03132B" }}>{tournament.description || `Torneio ${tournament.id}`}</option>)}
            </Select>
            <Button h="44px" variant="outline" color="#FFD700" borderColor="rgba(255,215,0,.45)" _hover={{ bg: "rgba(255,215,0,.1)", borderColor: "#FFD700" }} leftIcon={<FiAward />} onClick={openTournamentBracket} isDisabled={loading || scheduleLoading}>
              Ver chaveamento
            </Button>
            <Button h="44px" color="#03132B" bg="#FFD700" _hover={{ bg: "#FFE45E" }} leftIcon={<FiPlus />} onClick={openNewRound} isDisabled={loading || !tournaments.length}>Nova rodada</Button>
          </HStack>
        </Flex>

        {loadError && <Alert status="error" alignItems="flex-start" color="#FDE2E2" bg="rgba(127,29,29,.2)" border="1px solid rgba(248,113,113,.32)" borderRadius="14px"><AlertIcon color="#FCA5A5" /><AlertDescription fontSize="sm" lineHeight="1.55">{loadError}</AlertDescription></Alert>}
        {scheduleError && <Alert status="error" alignItems="flex-start" color="#FDE2E2" bg="rgba(127,29,29,.2)" border="1px solid rgba(248,113,113,.32)" borderRadius="14px"><AlertIcon color="#FCA5A5" /><AlertDescription fontSize="sm" lineHeight="1.55">{scheduleError}</AlertDescription></Alert>}

        <Grid templateColumns={{ base: "1fr", sm: "repeat(3, minmax(0, 1fr))" }} gap={{ base: 3, md: 4 }}>
          <MetricCard label="Rodadas" value={visibleRounds.length} color="#FFD700" icon={FiCalendar} loading={loading || scheduleLoading} />
          <MetricCard label="Partidas pendentes" value={pendingMatchesCount} color="#55A8FF" icon={FiClock} loading={loading || scheduleLoading} />
          <MetricCard label="Finalizadas" value={finishedMatchesCount} color="#55D6A3" icon={FiCheckCircle} loading={loading || scheduleLoading} />
        </Grid>

        {phaseOptions.length > 0 && <Box borderBottom="1px solid rgba(92,139,190,.24)">
          <Flex role="tablist" aria-label="Fases do torneio" gap={{ base: 4, md: 7 }} overflowX="auto">
            {phaseOptions.map((phase) => {
              const active = phaseFilter === phase;
              const label = phase === "groups" ? "Fase de grupos" : "Mata-mata";
              return <Button key={phase} role="tab" aria-selected={active} onClick={() => { setPhaseFilter(phase); setSelectedMatchId(null); }} flexShrink={0} minH="48px" px={1} color={active ? "#FFD700" : "#91A8C2"} bg="transparent" border="0" borderBottom="2px solid" borderColor={active ? "#FFD700" : "transparent"} borderRadius="0" fontSize="sm" fontWeight={active ? "bold" : "medium"} _hover={{ color: "#F5F7FA", bg: "transparent" }}>{label}<Badge ml={2} color={active ? "#FFD700" : "#91A8C2"} bg={active ? "rgba(255,215,0,.1)" : "rgba(145,168,194,.1)"} borderRadius="full" px={2} fontSize="10px">{visibleRounds.filter((round) => getRoundPhase(round) === phase).length}</Badge></Button>;
            })}
          </Flex>
        </Box>}

        <Box>
          <Text mb={2} color="#8298B2" fontSize="xs" fontWeight="bold" letterSpacing=".08em" textTransform="uppercase">Rodadas</Text>
          <Flex w="100%" flexWrap="wrap" align="center" gap={3}>
            {scheduleLoading ? [0, 1, 2, 3].map((index) => <Skeleton key={index} w={{ base: "min(250px, calc(100vw - 120px))", md: "250px" }} h="60px" borderRadius="12px" startColor="#0B315E" endColor="#1767B8" />)
              : phaseRounds.length === 0 ? <Text py={3} color="#8298B2" fontSize="sm">{visibleRounds.length ? "Não há rodadas nesta fase." : "Nenhuma rodada cadastrada para os torneios selecionados."}</Text>
                : phaseRounds.map((round) => {
                  const active = String(round.id) === selectedRoundId;
                  const matchesInRound = visibleMatches.filter((match) => sameId(match.round_id, round.id) && sameId(match.tournament_id, round.tournament_id));
                  const finishedMatchesInRound = matchesInRound.filter((match) => getMatchStatusDisplay(match.status).finished).length;
                  const tournament = tournaments.find((item) => sameId(item.id, round.tournament_id));
                  return <Flex
                    key={String(round.id)}
                    w={{ base: "100%", sm: "fit-content" }}
                    maxW="100%"
                    minW={0}
                    display="flex"
                    alignItems="center"
                    flexDirection="row"
                    gap={3}
                    px={3}
                    py={2}
                    h="auto"
                    minH="60px"
                    bg={active ? "rgba(255,215,0,.07)" : "rgba(3,19,43,.72)"}
                    border="1px solid"
                    borderColor={active ? "#FFD700" : "rgba(92,139,190,.3)"}
                    borderLeftWidth={active ? "4px" : "1px"}
                    borderLeftColor={active ? "#FFD700" : "rgba(92,139,190,.3)"}
                    borderRadius="12px"
                  >
                    <Button
                      variant="unstyled"
                      flex="1"
                      minW={0}
                      h="auto"
                      minH={0}
                      px={0}
                      py={0}
                      gap={3}
                      display="flex"
                      alignItems="center"
                      flexDirection="row"
                      justifyContent="flex-start"
                      color="#F5F7FA"
                      aria-pressed={active}
                      onClick={() => { setSelectedRoundId(String(round.id)); setSelectedMatchId(null); }}
                      _hover={{ bg: "transparent" }}
                      _focusVisible={{ boxShadow: "inset 0 0 0 2px #FFD700" }}
                    >
                      <Flex align="center" justify="center" w="32px" h="32px" flexShrink={0} color="#FFD700" bg="rgba(255,215,0,.1)" borderRadius="9px">
                        <Icon as={FiCalendar} boxSize="1rem" />
                      </Flex>
                      <Stack align="flex-start" flex={1} minW={0} spacing={0}>
                        <HStack w="100%" minW={0} spacing={1.5}>
                          <Text flex="1" minW={0} color="#F5F7FA" fontSize="sm" fontWeight="bold" noOfLines={1} textAlign="left">
                            {round.name?.trim() || round.label?.trim() || `Rodada ${round.order_number}`}{selectedTournamentId === "all" && tournament?.description ? ` · ${tournament.description}` : ""}
                          </Text>
                          {active && <Icon as={FiCheckCircle} boxSize="1rem" flexShrink={0} color="#FFD700" />}
                        </HStack>
                        <Text w="100%" color="#91A8C2" fontSize="10px" fontWeight="normal" noOfLines={1} textAlign="left">
                          {matchesInRound.length} partidas · {finishedMatchesInRound} finalizadas
                        </Text>
                      </Stack>
                    </Button>
                    {selectedTournamentId !== "all" && <>
                      <Divider orientation="vertical" alignSelf="stretch" h="auto" borderColor="rgba(92,139,190,.35)" />
                      <Tooltip label="Editar rodada" placement="top">
                        <IconButton
                          aria-label="Editar rodada"
                          icon={<FiEdit2 />}
                          size="sm"
                          flexShrink={0}
                          variant="ghost"
                          color="#FFD700"
                          borderRadius="9px"
                          _hover={{ color: "#FFD700", bg: "rgba(255,215,0,.14)" }}
                          onClick={(event) => { event.stopPropagation(); openEditRound(round); }}
                        />
                      </Tooltip>
                    </>}
                  </Flex>;
                })}
          </Flex>
        </Box>

        <Grid templateColumns={{ base: "minmax(0, 1fr)", xl: "minmax(0, 1.7fr) minmax(340px, 1fr)" }} alignItems="start" gap={4}>
          <Stack spacing={4} minW={0}>
            <Box p={{ base: 3, md: 4 }} {...panelStyles}>
              <Grid templateColumns={{ base: "1fr", md: "minmax(0, 1fr) auto" }} gap={3}>
                <InputGroup minW={0}><InputLeftElement pointerEvents="none" h="44px"><Icon as={FiSearch} color="#8298B2" /></InputLeftElement><Input aria-label="Pesquisar partidas por time" placeholder="Pesquisar por time" value={search} onChange={(event) => setSearch(event.target.value)} h="44px" color="#F5F7FA" bg="rgba(3,19,43,.74)" borderColor="rgba(92,139,190,.32)" borderRadius="11px" _placeholder={{ color: "#8298B2" }} _focus={{ borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }} /></InputGroup>
                <HStack spacing={1} p={1} bg="rgba(3,19,43,.55)" border="1px solid rgba(92,139,190,.22)" borderRadius="11px">
                  {([ ["all", "Todas"], ["pending", "Pendentes"], ["finished", "Finalizadas"] ] as Array<[MatchFilter, string]>).map(([filter, label]) => <Button key={filter} size="sm" px={3} color={matchFilter === filter ? "#FFD700" : "#91A8C2"} bg={matchFilter === filter ? "rgba(255,215,0,.1)" : "transparent"} _hover={{ color: "#F5F7FA", bg: "rgba(255,215,0,.08)" }} onClick={() => setMatchFilter(filter)}>{label}</Button>)}
                </HStack>
              </Grid>
            </Box>

            <Box overflow="hidden" {...panelStyles}>
              <Flex align="center" justify="space-between" gap={3} px={{ base: 4, md: 5 }} py={4} borderBottom="1px solid rgba(92,139,190,.2)">
                <Box minW={0}><Heading as="h2" size="sm" color="#F5F7FA" noOfLines={1}>{selectedRound?.name?.trim() || selectedRound?.label?.trim() || (selectedRound ? `Rodada ${selectedRound.order_number}` : "Partidas")}</Heading><Text mt={1} color="#8298B2" fontSize="xs">{scheduleLoading ? "Carregando dados…" : `${activeRoundMatches.length} partidas · ${activeRoundFinished} finalizadas`}</Text></Box>
                <HStack spacing={2} flexShrink={0}>
                  {selectedRound && selectedTournament && <Button size="sm" variant="outline" color="#B5C4D8" borderColor="rgba(92,139,190,.32)" onClick={() => openEditRound(selectedRound)} display={{ base: "none", sm: "inline-flex" }}>Editar rodada</Button>}
                  <Button size="sm" color="#03132B" bg="#FFD700" _hover={{ bg: "#FFE45E" }} leftIcon={<FiPlus />} onClick={openNewMatch} isDisabled={!selectedRound || teams.length < 2}>Nova partida</Button>
                </HStack>
              </Flex>
              <Stack p={{ base: 3, md: 4 }} spacing={3} minW={0}>
                {scheduleLoading ? <Flex minH="180px" align="center" justify="center"><Spinner color="#FFD700" /></Flex>
                  : scheduleError ? <Text py={8} color="#B5C4D8" textAlign="center">Não foi possível carregar as partidas desta rodada.</Text>
                    : visibleMatchRows.length === 0 ? <Stack align="center" spacing={3} py={10}><Icon as={FiActivity} boxSize="1.8rem" color="#8298B2" /><Text color="#DCE5EC" fontWeight="semibold" textAlign="center">{selectedRound ? "Nenhuma partida encontrada nesta rodada." : "Selecione uma rodada para consultar as partidas."}</Text></Stack>
                      : visibleMatchRows.map((match) => {
                        const team1 = teams.find((team) => sameId(team.id, match.team1_id));
                        const team2 = teams.find((team) => sameId(team.id, match.team2_id));
                        const status = getMatchStatusDisplay(match.status);
                        const active = String(match.id) === selectedMatchId;
                        const showScore = status.finished || status.label === "Em andamento";
                        const logoSize = { base: "64px", sm: "72px" };
                        return <Box
                          key={String(match.id)}
                          minW={0}
                          p={{ base: 3, sm: 4 }}
                          bg={active ? "rgba(255,215,0,.055)" : "rgba(3,19,43,.58)"}
                          border="1px solid"
                          borderColor={active ? "rgba(255,215,0,.65)" : "rgba(92,139,190,.28)"}
                          borderLeftWidth={active ? "4px" : "1px"}
                          borderLeftColor={active ? "#FFD700" : "rgba(92,139,190,.28)"}
                          borderRadius="12px"
                          cursor="pointer"
                          onClick={() => selectMatchDetails(match)}
                          _hover={{ borderColor: active ? "#FFD700" : "rgba(92,139,190,.55)", bg: active ? "rgba(255,215,0,.07)" : "rgba(6,35,77,.72)" }}
                        >
                          <Flex align="center" justify="space-between" flexWrap="wrap" gap={2} minW={0}>
                            <HStack spacing={{ base: 2, sm: 4 }} flexWrap="wrap" minW={0}>
                              <HStack spacing={1.5}>
                                <Icon as={FiCalendar} color="#FFD700" />
                                <Text color="#DCE5EC" fontSize="xs" fontWeight="medium">{formatDate(match.scheduled_at)}</Text>
                              </HStack>
                              <HStack spacing={1.5}>
                                <Icon as={FiClock} color="#FFD700" />
                                <Text color="#DCE5EC" fontSize="xs" fontWeight="medium">{formatTime(match.scheduled_at)}</Text>
                              </HStack>
                            </HStack>
                            <Badge flexShrink={0} px={2.5} py={1} color={status.color} bg={status.bg} border="1px solid" borderColor={status.border} borderRadius="full" textTransform="none" fontSize="xs">{status.label}</Badge>
                          </Flex>

                          <Divider my={3} borderColor="rgba(92,139,190,.22)" />
                          <Grid minW={0} alignItems="center" templateColumns="minmax(0, 1fr) auto minmax(0, 1fr)" gap={{ base: 2, sm: 4 }}>
                            <Stack align="center" spacing={1.5} minW={0}>
                              <Flex align="center" justify="center" w={logoSize} h={logoSize} flexShrink={0}>
                                {team1?.logo ? <Image src={team1.logo} alt={`Escudo ${team1.name || "do mandante"}`} w={logoSize} h={logoSize} objectFit="contain" /> : <Icon as={FiFlag} boxSize="2rem" color="#6F89A6" />}
                              </Flex>
                              <Text w="100%" color="#F5F7FA" fontSize="sm" fontWeight="bold" textAlign="center" noOfLines={2}>{team1?.name || "Time não identificado"}</Text>
                              <Text color="#8298B2" fontSize="xs">Mandante</Text>
                            </Stack>
                            <Text px={{ base: 1, sm: 2 }} color="#FFD700" fontSize={showScore ? { base: "lg", sm: "xl" } : "md"} fontWeight="800" whiteSpace="nowrap">
                              {showScore ? <>{match.score_team1 ?? 0}<Text as="span" mx={1.5} color="#8298B2" fontSize="sm">x</Text>{match.score_team2 ?? 0}</> : "VS"}
                            </Text>
                            <Stack align="center" spacing={1.5} minW={0}>
                              <Flex align="center" justify="center" w={logoSize} h={logoSize} flexShrink={0}>
                                {team2?.logo ? <Image src={team2.logo} alt={`Escudo ${team2.name || "do visitante"}`} w={logoSize} h={logoSize} objectFit="contain" /> : <Icon as={FiFlag} boxSize="2rem" color="#6F89A6" />}
                              </Flex>
                              <Text w="100%" color="#F5F7FA" fontSize="sm" fontWeight="bold" textAlign="center" noOfLines={2}>{team2?.name || "Time não identificado"}</Text>
                              <Text color="#8298B2" fontSize="xs">Visitante</Text>
                            </Stack>
                          </Grid>

                          <Divider mt={3} mb={2} borderColor="rgba(92,139,190,.22)" />
                          <Flex justify="flex-end">
                            <Button size="sm" variant="ghost" rightIcon={<FiArrowRight />} color="#FFD700" _hover={{ bg: "rgba(255,215,0,.1)" }} onClick={(event) => { event.stopPropagation(); selectMatchDetails(match); }}>
                              Ver detalhes
                            </Button>
                          </Flex>
                        </Box>;
                      })}
              </Stack>
              {!scheduleLoading && !scheduleError && roundMatches.length > 0 && <Flex align="center" justify="space-between" gap={3} px={{ base: 4, md: 5 }} py={4} borderTop="1px solid rgba(92,139,190,.18)">
                <Text color="#8298B2" fontSize="sm">Página {currentPage} de {pageCount}</Text><HStack spacing={2}><IconButton aria-label="Página anterior" icon={<FiChevronLeft />} size="sm" variant="outline" color="#B5C4D8" borderColor="rgba(92,139,190,.32)" isDisabled={currentPage <= 1} onClick={() => setPage((previous) => Math.max(1, previous - 1))} /><IconButton aria-label="Próxima página" icon={<FiChevronRight />} size="sm" variant="outline" color="#B5C4D8" borderColor="rgba(92,139,190,.32)" isDisabled={currentPage >= pageCount} onClick={() => setPage((previous) => Math.min(pageCount, previous + 1))} /></HStack>
              </Flex>}
            </Box>
          </Stack>
          {!isCompactDetails && <Box position="sticky" top={0} minW={0}>{detailsPanel}</Box>}
        </Grid>
      </Stack>

      <Drawer isOpen={isMobileDetailsOpen} placement="right" onClose={closeMobileDetails} size="sm">
        <DrawerOverlay bg="rgba(0,8,19,.72)" /><DrawerContent maxW="min(440px,94vw)" p={4} bg="#03132B" borderLeft="1px solid rgba(92,139,190,.34)" overflowY="auto">{detailsPanel}</DrawerContent>
      </Drawer>

      {selectedTournament && <RoundManagementModal isOpen={isRoundModalOpen} onClose={closeRoundModal} tournament={selectedTournament} round={editingRound} onSaved={handleSavedRound} onDeleted={handleDeletedRound} />}
      {selectedTournament && <MatchManagementModal isOpen={isMatchModalOpen} onClose={closeMatchModal} tournament={selectedTournament} rounds={rounds.filter((round) => sameId(round.tournament_id, selectedTournament.id))} selectedRound={selectedRound && sameId(selectedRound.tournament_id, selectedTournament.id) ? selectedRound : null} teams={teams.filter((team) => registrations.some((registration) => registrationStatus(registration) === "APPROVED" && sameId(registration.tournament_id, selectedTournament.id) && sameId(registration.team_id, team.id)))} matches={matches.filter((match) => sameId(match.tournament_id, selectedTournament.id))} match={editingMatch} onSaved={handleSavedMatch} onDeleted={handleDeletedMatch} />}
      {selectedTournament && selectedTournamentId !== "all" && <FederationBracketModal isOpen={isBracketOpen} onClose={closeBracketModal} tournament={selectedTournament} rounds={rounds} matches={matches} teams={teams} registrations={registrations} loading={scheduleLoading} error={scheduleError} />}
    </Box>
  </SidebarFederacao>;
};

export default PartidasRodadasFederacao;
