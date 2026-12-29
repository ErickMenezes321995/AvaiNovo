import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  Icon,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  SimpleGrid,
  Spinner,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { AddIcon, ArrowBackIcon, ChevronLeftIcon, ChevronRightIcon, SearchIcon } from "@chakra-ui/icons";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import { FaFutbol } from "react-icons/fa";
import { FiAward, FiCalendar, FiCheckCircle, FiClipboard, FiClock, FiEdit2, FiFlag, FiPlay } from "react-icons/fi";
import { api } from "../../../../API";
import Sidebar from "../../../../components/Sidebar/Sidebar";
import LogoRealDeal from "../../../../assets/LogoRealDeal.png";
import EditarPartida from "../../components/tournaments/matches/editarpartida";
import CriarPartida from "../../components/tournaments/matches/criarpartida";
import { DeleteTournamentAlert, EditTournamentModal as EditTournamentDetailsModal } from "../../components/tournaments/modalTorneio/index";
import { isTournamentOpenForRegistration, toApiTournamentStatus, toUiTournamentStatus } from "../../../../utils/tournamentStatus";

interface Tournament {
  id: number;
  description: string;
  start_date: string;
  end_date: string;
  status?: string;
  platform?: string;
  federation?: { name?: string | null } | null;
  federation_name?: string | null;
  federationName?: string | null;
}

interface Match {
  id: number;
  round_id: number;
  tournament_id: number;
  team1_id: number;
  team2_id: number;
  scheduled_at: string;
  location: string | null;
  score_team1: number;
  score_team2: number;
  status: string;
  winner_team_id: number | null;
}

interface Team {
  id: number;
  name: string;
  logo: string;
}

interface Round {
  id: number;
  tournament_id: number;
  order_number: number;
  status?: string;
  start_date?: string;
  end_date?: string;
}

const GOLD = "#EAC53E";
const PANEL = "linear-gradient(145deg, rgba(15,34,52,.96), rgba(7,19,32,.98))";
const BORDER = "1px solid rgba(126,157,184,.16)";
const PAGE_SIZE = 10;

const normalize = (value?: string | null) => (value || "").trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const formatDate = (value?: string | null) => {
  if (!value?.trim()) return "—";
  const parts = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (parts) return `${parts[3]}/${parts[2]}/${parts[1]}`;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "America/Sao_Paulo" }).format(date);
};

const formatDateTime = (value?: string | null) => {
  if (!value?.trim()) return "—";
  const trimmed = value.trim();
  const dateOnly = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnly) return `${dateOnly[3]}/${dateOnly[2]}/${dateOnly[1]} 00:00`;
  const localDateTime = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/);
  if (localDateTime) return `${localDateTime[3]}/${localDateTime[2]}/${localDateTime[1]} ${localDateTime[4]}:${localDateTime[5]}`;
  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "America/Sao_Paulo" }).format(date);
};

const statusLabel = (value?: string | null) => {
  if (!value?.trim()) return "Status não informado";
  return value.trim().replace(/[_-]/g, " ").toLocaleLowerCase("pt-BR").replace(/(^|\s)\S/g, (letter) => letter.toLocaleUpperCase("pt-BR"));
};

const isFinished = (status?: string | null) => ["finalizado", "finished", "completed"].includes(normalize(status));
const isInProgress = (status?: string | null) => ["em andamento", "ongoing", "in progress"].includes(normalize(status));
const isPending = (status?: string | null) => ["agendado", "scheduled", "pendente", "pending"].includes(normalize(status));

const getMatchStatusStyle = (status?: string | null) => {
  const value = normalize(status);
  if (["finalizado", "finished", "completed"].includes(value)) return { color: "#74E0B8", bg: "rgba(50,190,140,.12)", border: "rgba(50,190,140,.28)" };
  if (["em andamento", "ongoing", "in progress"].includes(value)) return { color: "#83C8FA", bg: "rgba(68,158,225,.14)", border: "rgba(68,158,225,.3)" };
  if (["cancelado", "cancelled", "canceled"].includes(value)) return { color: "#FF9696", bg: "rgba(232,83,83,.12)", border: "rgba(232,83,83,.28)" };
  if (["agendado", "scheduled", "pendente", "pending"].includes(value)) return { color: "#AFC0CF", bg: "rgba(126,157,184,.12)", border: "rgba(126,157,184,.24)" };
  return { color: "#B9C7D4", bg: "rgba(126,157,184,.08)", border: "rgba(126,157,184,.18)" };
};

const MetricCard = ({ label, value, color, icon }: { label: string; value: number | null; color: string; icon: React.ElementType }) => (
  <Flex position="relative" overflow="hidden" minW={0} minH="100px" align="center" gap={3} p={{ base: 3.5, md: 4 }} bg={`linear-gradient(135deg, ${color}14, rgba(15,34,52,.97) 48%, rgba(7,19,32,.99))`} border="1px solid" borderColor={`${color}36`} borderRadius="14px" boxShadow="0 10px 24px rgba(0,0,0,.14)" _before={{ content: '""', position: "absolute", width: "110px", height: "110px", right: "-55px", top: "-55px", transform: "rotate(45deg)", border: `1px solid ${color}12`, pointerEvents: "none" }}>
    <Flex flexShrink={0} align="center" justify="center" boxSize="42px" borderRadius="12px" bg={`${color}16`} border="1px solid" borderColor={`${color}3D`}><Icon as={icon} color={color} boxSize={5} /></Flex>
    <Box minW={0} position="relative"><Text color="#9BACBC" fontSize="xs" noOfLines={2}>{label}</Text><Text mt={1} color="white" fontSize="2xl" fontWeight="800" lineHeight="1">{value === null ? "—" : value}</Text></Box>
  </Flex>
);

const Partidas: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const tournamentId = Number(id);
  const navigate = useNavigate();
  const toast = useToast();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [matchesAvailable, setMatchesAvailable] = useState(false);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roundFilter, setRoundFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const { isOpen: isEditOpen, onOpen: onEditOpen, onClose: onEditClose } = useDisclosure();
  const { isOpen: isCreateOpen, onOpen: onCreateOpen, onClose: onCreateClose } = useDisclosure();
  const { isOpen: isTournamentEditOpen, onOpen: onTournamentEditOpen, onClose: onTournamentEditClose } = useDisclosure();
  const { isOpen: isTournamentDeleteOpen, onOpen: onTournamentDeleteOpen, onClose: onTournamentDeleteClose } = useDisclosure();
  const tournamentCancelRef = useRef<HTMLButtonElement>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [tournamentResult, matchesResult, teamsResult, roundsResult] = await Promise.allSettled([
        api.get<Tournament[]>(`/api/tournaments?id=${tournamentId}`, config),
        api.get<Match[]>(`/api/matches?tournament_id=${tournamentId}`, config),
        api.get<Team[]>("/api/team", config),
        api.get<Round[]>(`/api/rounds?tournament_id=${tournamentId}`, config),
      ]);

      if (tournamentResult.status === "fulfilled" && Array.isArray(tournamentResult.value.data)) {
        const found = tournamentResult.value.data.find((item) => item.id === tournamentId) ?? tournamentResult.value.data[0] ?? null;
        setTournament(found ? { ...found, status: toUiTournamentStatus(found.status) } : null);
      } else setTournament(null);
      if (matchesResult.status === "fulfilled" && Array.isArray(matchesResult.value.data)) {
        setMatches(matchesResult.value.data);
        setMatchesAvailable(true);
      } else {
        setMatches([]);
        setMatchesAvailable(false);
      }
      if (teamsResult.status === "fulfilled" && Array.isArray(teamsResult.value.data)) setTeams(teamsResult.value.data);
      else setTeams([]);
      if (roundsResult.status === "fulfilled" && Array.isArray(roundsResult.value.data)) setRounds(roundsResult.value.data.filter((round) => round.tournament_id === tournamentId));
      else setRounds([]);
    } catch (error) {
      console.error("Erro ao buscar dados do campeonato:", error);
      setTournament(null);
      setMatches([]);
      setMatchesAvailable(false);
      setRounds([]);
      setTeams([]);
    } finally {
      setLoading(false);
    }
  }, [tournamentId]);

  useEffect(() => {
    if (Number.isFinite(tournamentId) && tournamentId > 0) void fetchData();
    else setLoading(false);
  }, [fetchData, tournamentId]);

  const teamsById = useMemo(() => new Map(teams.map((team) => [team.id, team])), [teams]);
  const roundsById = useMemo(() => new Map(rounds.map((round) => [round.id, round])), [rounds]);
  const tournamentStatus = tournament?.status;
  const tournamentActive = isTournamentOpenForRegistration(tournamentStatus);
  const federationName = tournament?.federation?.name?.trim() || tournament?.federationName?.trim() || tournament?.federation_name?.trim() || "Federação não informada";
  const stats = useMemo(() => matchesAvailable ? ({
    total: matches.length,
    finished: matches.filter((match) => isFinished(match.status)).length,
    ongoing: matches.filter((match) => isInProgress(match.status)).length,
    pending: matches.filter((match) => isPending(match.status)).length,
  }) : ({ total: null, finished: null, ongoing: null, pending: null }), [matches, matchesAvailable]);

  const statusOptions = useMemo(() => {
    const statuses: string[] = [];
    matches.forEach((match) => {
      const status = match.status?.trim();
      if (status && !statuses.includes(status)) statuses.push(status);
    });
    return statuses.sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [matches]);
  const sortedRounds = useMemo(() => [...rounds].sort((a, b) => a.order_number - b.order_number), [rounds]);
  const filteredMatches = useMemo(() => {
    const query = normalize(search);
    return matches.filter((match) => {
      const team1 = teamsById.get(match.team1_id);
      const team2 = teamsById.get(match.team2_id);
      const names = `${team1?.name ?? ""} ${team2?.name ?? ""}`;
      const matchesSearch = !query || normalize(names).includes(query);
      const matchesRound = roundFilter === "all" || String(match.round_id) === roundFilter;
      const matchesStatus = statusFilter === "all" || normalize(match.status) === normalize(statusFilter);
      return matchesSearch && matchesRound && matchesStatus;
    });
  }, [matches, roundFilter, search, statusFilter, teamsById]);
  const pageCount = Math.max(1, Math.ceil(filteredMatches.length / PAGE_SIZE));
  const pageMatches = filteredMatches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const firstRecord = filteredMatches.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastRecord = Math.min(page * PAGE_SIZE, filteredMatches.length);

  useEffect(() => { setPage(1); }, [search, roundFilter, statusFilter]);
  useEffect(() => { if (page > pageCount) setPage(pageCount); }, [page, pageCount]);

  const openMatchEdit = (match: Match) => {
    setSelectedMatch(match);
    onEditOpen();
  };
  const handleMatchUpdated = (updatedMatch: Match) => {
    setMatches((current) => current.map((match) => match.id === updatedMatch.id ? updatedMatch : match));
    setSelectedMatch(null);
    onEditClose();
  };
  // O modal existente já exclui a partida pela API antes de chamar este callback.
  const handleMatchDeleted = async (matchId: number) => {
    setMatches((current) => current.filter((match) => match.id !== matchId));
  };
  const handleMatchCreated = (createdMatch: Match) => {
    if (createdMatch.tournament_id === tournamentId) {
      setMatches((current) => [...current, createdMatch]);
      setMatchesAvailable(true);
    }
  };

  const handleTournamentSave = async () => {
    if (!selectedTournament) return;
    try {
      const token = localStorage.getItem("token");
      const response = await api.put<Tournament>(`/api/tournaments/${selectedTournament.id}`, {
        ...selectedTournament,
        ...(selectedTournament.status ? { status: toApiTournamentStatus(selectedTournament.status) } : {}),
      }, { headers: { Authorization: `Bearer ${token}` } });
      const updated = { ...selectedTournament, ...response.data, status: toUiTournamentStatus(response.data.status || selectedTournament.status) };
      setTournament(updated);
      setSelectedTournament(updated);
      onTournamentEditClose();
      toast({ title: "Torneio atualizado", description: "As informações foram salvas.", status: "success", duration: 3500, isClosable: true });
    } catch (error) {
      console.error("Erro ao editar torneio:", error);
      toast({ title: "Erro ao editar torneio", description: "Verifique sua conexão e tente novamente.", status: "error", duration: 4000, isClosable: true });
    }
  };
  const handleTournamentDelete = async () => {
    if (!selectedTournament) return;
    try {
      const token = localStorage.getItem("token");
      await api.delete(`/api/tournaments/${selectedTournament.id}`, { headers: { Authorization: `Bearer ${token}` } });
      onTournamentDeleteClose();
      onTournamentEditClose();
      toast({ title: "Torneio excluído", status: "success", duration: 3000, isClosable: true });
      navigate("/torneio");
    } catch (error) {
      console.error("Erro ao excluir torneio:", error);
      toast({ title: "Erro ao excluir torneio", description: "Tente novamente mais tarde.", status: "error", duration: 4000, isClosable: true });
    }
  };

  const tabs = [
    { label: "Inscrições", href: `/inscricao/${tournamentId}`, icon: FiClipboard, active: false },
    { label: "Rodadas", href: `/torneio/rodadas/${tournamentId}`, icon: FiCalendar, active: false },
    { label: "Partidas", href: `/torneio/partidas/${tournamentId}`, icon: FaFutbol, active: true },
    { label: "Classificação", href: `/torneio/classificacao/${tournamentId}`, icon: FiAward, active: false },
  ];

  return (
    <Sidebar>
      <Box width="100%" maxW="1500px" mx="auto" px={{ base: 0, sm: 1, lg: 2 }} py={{ base: 5, md: 7 }} color="white" fontFamily="'Orbitron', sans-serif">
        <Box position="relative" overflow="hidden" border="1px solid rgba(234,197,62,.22)" borderRadius={{ base: "16px", md: "20px" }} bgImage={{ base: "linear-gradient(100deg, rgba(5,14,24,.97) 0%, rgba(5,14,24,.91) 68%, rgba(5,14,24,.7) 100%), url('/assets/images/Arena.png')", md: "linear-gradient(100deg, rgba(5,14,24,.98) 0%, rgba(5,14,24,.88) 63%, rgba(5,14,24,.55) 100%), url('/assets/images/Arena.png')" }} bgSize="cover" bgPosition="center" boxShadow="0 18px 36px rgba(0,0,0,.18)" p={{ base: 4, md: 6 }}>
          <Flex direction="column" gap={5}>
            <Button as={RouterLink} to="/torneio" leftIcon={<ArrowBackIcon />} alignSelf="flex-start" size="sm" variant="outline" color="#D7E1E8" borderColor="rgba(148,163,179,.25)" borderRadius="9px" _hover={{ color: GOLD, borderColor: "rgba(234,197,62,.5)", bg: "rgba(234,197,62,.05)" }}>Voltar para Campeonatos</Button>
            <Flex direction={{ base: "column", xl: "row" }} justify="space-between" align={{ base: "stretch", xl: "center" }} gap={5}>
              <HStack align="flex-start" spacing={{ base: 3, md: 4 }} minW={0}>
                <Image src={LogoRealDeal} alt="Real Deal Arena E-Sports" boxSize={{ base: "48px", md: "64px" }} objectFit="contain" flexShrink={0} />
                <Box minW={0}>
                  <HStack spacing={3} align="center" flexWrap="wrap">
                    <Heading fontSize={{ base: "xl", sm: "2xl", md: "3xl" }} lineHeight="1.15" color="white" fontWeight="800" textTransform="uppercase">{tournament?.description || (loading ? "Carregando torneio…" : `Torneio ${tournamentId}`)}</Heading>
                    <Badge color={tournamentActive ? "#74E0B8" : "#F2D875"} bg={tournamentActive ? "rgba(50,190,140,.12)" : "rgba(234,197,62,.12)"} border="1px solid" borderColor={tournamentActive ? "rgba(50,190,140,.28)" : "rgba(234,197,62,.25)"} borderRadius="6px" px={2.5} py={1} fontSize="10px" letterSpacing=".06em">{tournament ? statusLabel(tournament.status) : "Status não informado"}</Badge>
                  </HStack>
                  <Text mt={2} color={GOLD} fontSize="sm" fontWeight="semibold">{federationName}</Text>
                  <Flex mt={3} gap={{ base: 2, md: 4 }} direction={{ base: "column", sm: "row" }} flexWrap="wrap" color="#B9C7D4" fontFamily="'Inter', sans-serif" fontSize="sm">
                    <Text>Período: {formatDate(tournament?.start_date)} — {formatDate(tournament?.end_date)}</Text><Text>Plataforma: {tournament?.platform || "—"}</Text>
                  </Flex>
                </Box>
              </HStack>
              <Button leftIcon={<FiEdit2 />} onClick={() => { setSelectedTournament(tournament); onTournamentEditOpen(); }} isDisabled={!tournament} alignSelf={{ base: "stretch", xl: "center" }} bg={GOLD} color="#101820" borderRadius="10px" px={5} h="42px" fontWeight="800" _hover={{ bg: "#F5D75E", transform: "translateY(-1px)" }}>Editar Torneio</Button>
            </Flex>
          </Flex>
        </Box>

        <SimpleGrid columns={{ base: 2, xl: 4 }} spacing={{ base: 3, md: 4 }} mt={{ base: 4, md: 5 }}>
          <MetricCard label="Total de partidas" value={loading ? null : stats.total} color={GOLD} icon={FaFutbol} />
          <MetricCard label="Finalizadas" value={loading ? null : stats.finished} color="#57D6B3" icon={FiCheckCircle} />
          <MetricCard label="Em andamento" value={loading ? null : stats.ongoing} color="#83C8FA" icon={FiPlay} />
          <MetricCard label="Pendentes" value={loading ? null : stats.pending} color="#93A7B9" icon={FiClock} />
        </SimpleGrid>

        <Box mt={{ base: 4, md: 5 }} border={BORDER} bg={PANEL} borderRadius="14px" overflowX="auto">
          <HStack minW="max-content" spacing={0} px={{ base: 2, md: 4 }}>
            {tabs.map(({ label, href, icon: TabIcon, active }) => <Box as={RouterLink} to={href} key={label} display="flex" alignItems="center" gap={2.5} px={{ base: 4, md: 6 }} py={4} color={active ? "#F5D75E" : "#91A4B8"} fontSize="sm" fontWeight={active ? "700" : "600"} borderBottom="2px solid" borderColor={active ? GOLD : "transparent"} whiteSpace="nowrap" _hover={{ color: "#F5D75E", bg: "rgba(234,197,62,.035)" }}><Icon as={TabIcon} boxSize={4} />{label}</Box>)}
          </HStack>
        </Box>

        <Box mt={{ base: 4, md: 5 }} bg={PANEL} border={BORDER} borderRadius="16px" overflow="hidden">
          <Flex direction={{ base: "column", xl: "row" }} justify="space-between" align={{ base: "stretch", xl: "center" }} gap={4} p={{ base: 4, md: 5 }} borderBottom="1px solid rgba(126,157,184,.12)">
            <Box><Heading fontSize="lg" color="white">Partidas do campeonato</Heading><Text mt={1} color="#91A4B8" fontFamily="'Inter', sans-serif" fontSize="sm">Acompanhe os confrontos, horários e resultados</Text></Box>
          </Flex>

          <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} spacing={3} p={{ base: 4, md: 5 }} borderBottom="1px solid rgba(126,157,184,.1)">
            <InputGroup size="sm">
              <InputLeftElement pointerEvents="none"><SearchIcon color="#8296A9" /></InputLeftElement>
              <Input aria-label="Buscar pelo nome dos times" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar pelo nome dos times" bg="rgba(4,15,26,.55)" borderColor="rgba(126,157,184,.18)" color="#E7EEF4" borderRadius="9px" _placeholder={{ color: "#74889A" }} _hover={{ borderColor: "rgba(234,197,62,.28)" }} _focusVisible={{ borderColor: GOLD, boxShadow: `0 0 0 1px ${GOLD}` }} />
            </InputGroup>
            <Select aria-label="Filtrar por rodada" size="sm" value={roundFilter} onChange={(event) => setRoundFilter(event.target.value)} bg="rgba(4,15,26,.55)" borderColor="rgba(126,157,184,.18)" color="#E7EEF4" borderRadius="9px" _hover={{ borderColor: "rgba(234,197,62,.28)" }} _focusVisible={{ borderColor: GOLD, boxShadow: `0 0 0 1px ${GOLD}` }}>
              <option value="all" style={{ background: "#0B1D2D" }}>Todas as rodadas</option>
              {sortedRounds.map((round) => <option key={round.id} value={String(round.id)} style={{ background: "#0B1D2D" }}>Rodada {round.order_number}</option>)}
            </Select>
            <Select aria-label="Filtrar por status" size="sm" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} bg="rgba(4,15,26,.55)" borderColor="rgba(126,157,184,.18)" color="#E7EEF4" borderRadius="9px" _hover={{ borderColor: "rgba(234,197,62,.28)" }} _focusVisible={{ borderColor: GOLD, boxShadow: `0 0 0 1px ${GOLD}` }}>
              <option value="all" style={{ background: "#0B1D2D" }}>Todos os status</option>
              {statusOptions.map((status) => <option key={status} value={status} style={{ background: "#0B1D2D" }}>{statusLabel(status)}</option>)}
            </Select>
            <Button leftIcon={<AddIcon />} onClick={onCreateOpen} w="full" bg={GOLD} color="#101820" borderRadius="9px" px={4} h="32px" fontSize="sm" fontWeight="800" _hover={{ bg: "#F5D75E", transform: "translateY(-1px)" }}>Nova Partida</Button>
          </SimpleGrid>

          {loading ? <Flex minH="280px" direction="column" align="center" justify="center" gap={3}><Spinner size="lg" color={GOLD} thickness="3px" /><Text color="#91A4B8" fontSize="sm">Carregando partidas…</Text></Flex> : (
            <>
              <Box overflowX="auto">
                <Table variant="simple" minW="1050px" fontFamily="'Inter', sans-serif">
                  <Thead bg="rgba(234,197,62,.045)">
                    <Tr>{["ID da partida", "Rodada", "Mandante", "Placar", "Visitante", "Data e horário", "Status", "Ações"].map((label) => <Th key={label} color="#91A4B8" borderColor="rgba(126,157,184,.12)" fontSize="9px" letterSpacing=".08em" py={3}>{label}</Th>)}</Tr>
                  </Thead>
                  <Tbody>
                    {pageMatches.length === 0 ? <Tr><Td colSpan={8} borderColor="transparent"><Flex minH="190px" direction="column" align="center" justify="center" gap={2} textAlign="center"><Icon as={FiFlag} boxSize={6} color="#72879B" /><Text color="#C1CED9" fontSize="sm">{!matchesAvailable ? "Não foi possível carregar as partidas." : matches.length === 0 ? "Nenhuma partida cadastrada neste campeonato." : "Nenhuma partida corresponde aos filtros selecionados."}</Text>{matchesAvailable && matches.length > 0 && <Text color="#8296A9" fontSize="xs">Ajuste a busca ou os filtros para continuar.</Text>}</Flex></Td></Tr> : pageMatches.map((match, index) => {
                      const homeTeam = teamsById.get(match.team1_id);
                      const awayTeam = teamsById.get(match.team2_id);
                      const round = roundsById.get(match.round_id);
                      const statusStyle = getMatchStatusStyle(match.status);
                      return <Tr key={match.id} bg={index % 2 === 0 ? "rgba(20,43,63,.27)" : "rgba(4,15,26,.16)"} transition="background .16s ease" _hover={{ bg: "rgba(234,197,62,.045)" }}>
                        <Td py={3.5} color="#8FA4B7" fontSize="xs" borderColor="rgba(126,157,184,.09)">#{match.id}</Td>
                        <Td py={3.5} color="#C1CED9" fontSize="xs" whiteSpace="nowrap" borderColor="rgba(126,157,184,.09)">{round ? `Rodada ${round.order_number}` : "—"}</Td>
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)"><HStack spacing={2.5} minW={0}><Avatar src={homeTeam?.logo || undefined} name={homeTeam?.name || "Time"} size="sm" bg="rgba(126,157,184,.15)" color="#CBD7E1" /><Text color="#E1E9F0" fontSize="xs" fontWeight="600" noOfLines={1}>{homeTeam?.name || "—"}</Text></HStack></Td>
                        <Td py={3.5} textAlign="center" borderColor="rgba(126,157,184,.09)"><Flex display="inline-flex" align="center" justify="center" minW="66px" px={2.5} py={1.5} borderRadius="8px" bg="rgba(234,197,62,.09)" border="1px solid rgba(234,197,62,.2)" color="#F5D875" fontSize="sm" fontWeight="800">{match.score_team1 ?? "—"}<Text as="span" mx={1.5} color="#8296A9">:</Text>{match.score_team2 ?? "—"}</Flex></Td>
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)"><HStack spacing={2.5} minW={0}><Avatar src={awayTeam?.logo || undefined} name={awayTeam?.name || "Time"} size="sm" bg="rgba(126,157,184,.15)" color="#CBD7E1" /><Text color="#E1E9F0" fontSize="xs" fontWeight="600" noOfLines={1}>{awayTeam?.name || "—"}</Text></HStack></Td>
                        <Td py={3.5} color="#AFC0CF" fontSize="xs" whiteSpace="nowrap" borderColor="rgba(126,157,184,.09)"><HStack spacing={1.5}><Icon as={FiClock} color="#8296A9" />{formatDateTime(match.scheduled_at)}</HStack></Td>
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)"><Badge px={2} py={1} borderRadius="5px" fontSize="9px" color={statusStyle.color} bg={statusStyle.bg} border="1px solid" borderColor={statusStyle.border} whiteSpace="nowrap">{statusLabel(match.status)}</Badge></Td>
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)"><Button leftIcon={<FiEdit2 />} aria-label={`Editar partida ${match.id}`} size="xs" variant="outline" color="#D4DEE6" borderColor="rgba(148,163,179,.24)" borderRadius="7px" onClick={() => openMatchEdit(match)} _hover={{ color: GOLD, borderColor: "rgba(234,197,62,.5)" }}>Editar</Button></Td>
                      </Tr>;
                    })}
                  </Tbody>
                </Table>
              </Box>
              <Flex direction={{ base: "column", sm: "row" }} align={{ base: "stretch", sm: "center" }} justify="space-between" gap={3} px={{ base: 4, md: 5 }} py={3.5} borderTop="1px solid rgba(126,157,184,.1)">
                <Text color="#91A4B8" fontFamily="'Inter', sans-serif" fontSize="xs">{matchesAvailable ? `Exibindo ${firstRecord}–${lastRecord} de ${filteredMatches.length} partidas` : "Contagem de partidas indisponível"}</Text>
                <HStack spacing={2} justify={{ base: "space-between", sm: "flex-end" }}>
                  <Text color="#8296A9" fontSize="xs">Página {page} de {pageCount}</Text>
                  <Button aria-label="Página anterior" size="xs" variant="outline" color="#B9C7D4" borderColor="rgba(148,163,179,.2)" isDisabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} _hover={{ color: GOLD, borderColor: "rgba(234,197,62,.4)" }}><ChevronLeftIcon /></Button>
                  <Button aria-label="Próxima página" size="xs" variant="outline" color="#B9C7D4" borderColor="rgba(148,163,179,.2)" isDisabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} _hover={{ color: GOLD, borderColor: "rgba(234,197,62,.4)" }}><ChevronRightIcon /></Button>
                </HStack>
              </Flex>
            </>
          )}
        </Box>

        <CriarPartida isOpen={isCreateOpen} onClose={onCreateClose} teams={teams} onCreated={handleMatchCreated} />
        <EditarPartida isOpen={isEditOpen} onClose={() => { setSelectedMatch(null); onEditClose(); }} match={selectedMatch} teams={teams} onUpdated={handleMatchUpdated} onDelete={handleMatchDeleted} />
        <EditTournamentDetailsModal isOpen={isTournamentEditOpen} onClose={onTournamentEditClose} selectedTournament={selectedTournament} setSelectedTournament={setSelectedTournament} handleSave={handleTournamentSave} onDeleteAlertOpen={onTournamentDeleteOpen} />
        <DeleteTournamentAlert isOpen={isTournamentDeleteOpen} onClose={onTournamentDeleteClose} cancelRef={tournamentCancelRef} handleDelete={handleTournamentDelete} />
      </Box>
    </Sidebar>
  );
};

export default Partidas;
