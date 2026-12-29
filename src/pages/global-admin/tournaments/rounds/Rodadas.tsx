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
  VStack,
} from "@chakra-ui/react";
import { AddIcon, ArrowBackIcon } from "@chakra-ui/icons";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import { FiAward, FiCalendar, FiCheckCircle, FiClipboard, FiClock, FiEdit2, FiFlag, FiShield, FiUsers, FiXCircle } from "react-icons/fi";
import { FaFutbol } from "react-icons/fa";
import { api } from "../../../../API";
import Sidebar from "../../../../components/Sidebar/Sidebar";
import LogoRealDeal from "../../../../assets/LogoRealDeal.png";
import ModalNovaRodada from "../../components/tournaments/rounds/novarodada";
import ModalEditarRodada from "../../components/tournaments/rounds/editarodada";
import EditarPartida from "../../components/tournaments/matches/editarpartida";
import { DeleteTournamentAlert, EditTournamentModal as EditTournamentDetailsModal } from "../../components/tournaments/modalTorneio/index";
import { isTournamentOpenForRegistration, toApiTournamentStatus, toUiTournamentStatus } from "../../../../utils/tournamentStatus";

interface Registration {
  id: number;
  approved: boolean;
  status?: string | null;
}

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
  scheduled_at: string;
  location: string | null;
  team1_id: number;
  team2_id: number;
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
  created_at?: string;
  tournament_id: number;
  order_number: number;
  start_date: string;
  end_date: string;
  status: string;
  matches: Match[];
}

const GOLD = "#EAC53E";
const PANEL = "linear-gradient(145deg, rgba(15,34,52,.96), rgba(7,19,32,.98))";
const BORDER = "1px solid rgba(126,157,184,.16)";
const normalize = (value?: string | null) => (value || "").trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const formatDate = (value?: string | null) => {
  if (!value?.trim()) return "—";
  const dateParts = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (dateParts) return `${dateParts[3]}/${dateParts[2]}/${dateParts[1]}`;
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

const registrationStatus = (registration: Registration): "approved" | "pending" | "rejected" => {
  const status = normalize(registration.status);
  if (["rejected", "reject", "recusado", "recusada", "rejeitado", "rejeitada"].includes(status)) return "rejected";
  if (["approved", "aprovado", "aprovada"].includes(status)) return "approved";
  return registration.approved === true || String(registration.approved).toLowerCase() === "true" ? "approved" : "pending";
};

const getMatchStatusStyle = (status: string) => {
  const value = normalize(status);
  if (["finalizado", "finished", "completed"].includes(value)) return { color: "#74E0B8", bg: "rgba(50,190,140,.12)", border: "rgba(50,190,140,.28)" };
  if (["em andamento", "ongoing", "in progress"].includes(value)) return { color: "#83C8FA", bg: "rgba(68,158,225,.14)", border: "rgba(68,158,225,.3)" };
  if (["cancelado", "cancelled", "canceled"].includes(value)) return { color: "#FF9696", bg: "rgba(232,83,83,.12)", border: "rgba(232,83,83,.28)" };
  return { color: "#F2D875", bg: "rgba(234,197,62,.1)", border: "rgba(234,197,62,.25)" };
};

const statusLabel = (value?: string | null) => {
  if (!value?.trim()) return "Status não informado";
  return value.trim().replace(/[_-]/g, " ").toLocaleLowerCase("pt-BR").replace(/(^|\s)\S/g, (letter) => letter.toLocaleUpperCase("pt-BR"));
};

const MetricCard = ({ label, value, color, icon, percentage }: { label: string; value: number | null; color: string; icon: React.ElementType; percentage?: number | null }) => (
  <Flex position="relative" overflow="hidden" minW={0} minH="100px" align="center" justify="space-between" gap={3} p={{ base: 3.5, md: 4 }} bg={`linear-gradient(135deg, ${color}14, rgba(15,34,52,.97) 48%, rgba(7,19,32,.99))`} border="1px solid" borderColor={`${color}36`} borderRadius="14px" boxShadow="0 10px 24px rgba(0,0,0,.14)" _before={{ content: '""', position: "absolute", width: "110px", height: "110px", right: "-55px", top: "-55px", transform: "rotate(45deg)", border: `1px solid ${color}12`, pointerEvents: "none" }}>
    <HStack minW={0} spacing={3} position="relative">
      <Flex flexShrink={0} align="center" justify="center" boxSize="42px" borderRadius="12px" bg={`${color}16`} border="1px solid" borderColor={`${color}3D`}><Icon as={icon} color={color} boxSize={5} /></Flex>
      <Box minW={0}><Text color="#9BACBC" fontSize="xs" noOfLines={2}>{label}</Text><Text mt={1} color="white" fontSize="2xl" fontWeight="800" lineHeight="1">{value === null ? "—" : value}</Text></Box>
    </HStack>
    {percentage !== undefined && percentage !== null && (
      <Flex flexShrink={0} align="center" justify="center" boxSize="48px" borderRadius="full" bg={`conic-gradient(${color} ${percentage}%, rgba(126,157,184,.13) ${percentage}% 100%)`}>
        <Flex align="center" justify="center" boxSize="38px" borderRadius="full" bg="#0B1D2D" color="white" fontSize="xs" fontWeight="800">{percentage}%</Flex>
      </Flex>
    )}
  </Flex>
);

const Rodadas: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const tournamentId = Number(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [registrations, setRegistrations] = useState<Registration[] | null>(null);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loadingPage, setLoadingPage] = useState(true);
  const [selectedRoundId, setSelectedRoundId] = useState<number | null>(null);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [matchesError, setMatchesError] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [isEditMatchOpen, setIsEditMatchOpen] = useState(false);
  const [isEditRoundOpen, setIsEditRoundOpen] = useState(false);
  const [roundToEdit, setRoundToEdit] = useState<Round | null>(null);
  const [isCreateRoundOpen, setIsCreateRoundOpen] = useState(false);
  const [newRoundData, setNewRoundData] = useState({ order_number: "", start_date: "", end_date: "" });
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const requestId = useRef(0);

  const { isOpen: isTournamentEditOpen, onOpen: onTournamentEditOpen, onClose: onTournamentEditClose } = useDisclosure();
  const { isOpen: isTournamentDeleteOpen, onOpen: onTournamentDeleteOpen, onClose: onTournamentDeleteClose } = useDisclosure();
  const tournamentCancelRef = useRef<HTMLButtonElement>(null);

  const fetchData = useCallback(async () => {
    setLoadingPage(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [tournamentResult, roundsResult, teamsResult, registrationsResult, matchesResult] = await Promise.allSettled([
        api.get<Tournament[]>(`/api/tournaments?tournament_id=${tournamentId}`, config),
        api.get<Round[]>(`/api/rounds?tournament_id=${tournamentId}`, config),
        api.get<Team[]>("/api/team", config),
        api.get<Registration[]>(`/api/tournament_registrations?tournament_id=${tournamentId}`, config),
        api.get<Match[]>(`/api/matches?tournament_id=${tournamentId}`, config),
      ]);
      if (tournamentResult.status === "fulfilled" && Array.isArray(tournamentResult.value.data)) {
        const foundTournament = tournamentResult.value.data.find((item) => item.id === tournamentId) ?? tournamentResult.value.data[0] ?? null;
        setTournament(foundTournament ? { ...foundTournament, status: toUiTournamentStatus(foundTournament.status) } : null);
      } else setTournament(null);
      if (roundsResult.status === "fulfilled" && Array.isArray(roundsResult.value.data)) {
        const allMatches = matchesResult.status === "fulfilled" && Array.isArray(matchesResult.value.data) ? matchesResult.value.data : [];
        const matchesByRound = new Map<number, Match[]>();
        allMatches.forEach((match) => matchesByRound.set(match.round_id, [...(matchesByRound.get(match.round_id) ?? []), match]));
        setRounds(roundsResult.value.data.map((round) => ({ ...round, matches: matchesByRound.get(round.id) ?? (Array.isArray(round.matches) ? round.matches : []) })));
      } else setRounds([]);
      if (teamsResult.status === "fulfilled" && Array.isArray(teamsResult.value.data)) setTeams(teamsResult.value.data);
      else setTeams([]);
      if (registrationsResult.status === "fulfilled" && Array.isArray(registrationsResult.value.data)) setRegistrations(registrationsResult.value.data);
      else setRegistrations(null);
    } catch (error) {
      console.error("Erro ao buscar dados do campeonato:", error);
    } finally {
      setLoadingPage(false);
    }
  }, [tournamentId]);

  useEffect(() => { if (Number.isFinite(tournamentId) && tournamentId > 0) void fetchData(); else setLoadingPage(false); }, [fetchData, tournamentId]);

  const sortedRounds = useMemo(() => [...rounds].sort((a, b) => a.order_number - b.order_number), [rounds]);
  const selectedRound = rounds.find((round) => round.id === selectedRoundId) ?? null;
  const selectedMatches = selectedRound?.matches ?? [];
  const registrationCounts = useMemo(() => {
    if (registrations === null) return { total: null, approved: null, pending: null, rejected: null };
    const counts = { total: registrations.length, approved: 0, pending: 0, rejected: 0 };
    registrations.forEach((registration) => { counts[registrationStatus(registration)] += 1; });
    return counts;
  }, [registrations]);
  const percent = (value: number | null) => value === null || registrationCounts.total === null || registrationCounts.total === 0 ? value === null || registrationCounts.total === null ? null : 0 : Math.round((value / registrationCounts.total) * 100);
  const teamsById = useMemo(() => new Map(teams.map((team) => [team.id, team])), [teams]);
  const federationName = tournament?.federation?.name?.trim() || tournament?.federationName?.trim() || tournament?.federation_name?.trim() || "Federação não informada";
  const isTournamentActive = isTournamentOpenForRegistration(tournament?.status);

  const selectRound = async (round: Round) => {
    requestId.current += 1;
    const currentRequest = requestId.current;
    if (selectedRoundId === round.id) {
      setSelectedRoundId(null);
      setLoadingMatches(false);
      setMatchesError(false);
      return;
    }
    setSelectedRoundId(round.id);
    setLoadingMatches(true);
    setMatchesError(false);
    try {
      const token = localStorage.getItem("token");
      const response = await api.get<Match[]>(`/api/matches?round_id=${round.id}`, { headers: { Authorization: `Bearer ${token}` } });
      if (currentRequest !== requestId.current) return;
      const matches = Array.isArray(response.data) ? response.data : [];
      setRounds((previous) => previous.map((item) => item.id === round.id ? { ...item, matches } : item));
    } catch (error) {
      if (currentRequest !== requestId.current) return;
      console.error("Erro ao buscar partidas da rodada:", error);
      setMatchesError(true);
      setRounds((previous) => previous.map((item) => item.id === round.id ? { ...item, matches: [] } : item));
    } finally {
      if (currentRequest === requestId.current) setLoadingMatches(false);
    }
  };

  const handleRoundCreated = (newRound: Omit<Round, "matches">) => {
    setRounds((previous) => [...previous, { ...newRound, matches: [] }]);
    setIsCreateRoundOpen(false);
    void selectRound({ ...newRound, matches: [] });
  };
  const handleRoundUpdated = (updatedRound: Pick<Round, "id" | "order_number" | "start_date" | "end_date" | "status">) => {
    setRounds((previous) => previous.map((round) => round.id === updatedRound.id ? { ...round, ...updatedRound } : round));
    setRoundToEdit((current) => current?.id === updatedRound.id ? { ...current, ...updatedRound } : current);
    setIsEditRoundOpen(false);
  };
  const handleRoundDeleted = (roundId: number) => {
    setRounds((previous) => previous.filter((round) => round.id !== roundId));
    if (selectedRoundId === roundId) setSelectedRoundId(null);
    setIsEditRoundOpen(false);
  };
  const openRoundEdit = (round: Round) => {
    setRoundToEdit(round);
    setIsEditRoundOpen(true);
  };

  const handleMatchUpdated = (updatedMatch: Match) => {
    setRounds((previous) => previous.map((round) => ({ ...round, matches: round.matches.map((match) => match.id === updatedMatch.id ? updatedMatch : match) })));
    setSelectedMatch(null);
    setIsEditMatchOpen(false);
  };
  const handleMatchDeleted = async (matchId: number) => {
    const token = localStorage.getItem("token");
    await api.delete(`/api/matches/${matchId}`, { headers: { Authorization: `Bearer ${token}` } });
    setRounds((previous) => previous.map((round) => ({ ...round, matches: round.matches.filter((match) => match.id !== matchId) })));
  };

  const handleTournamentSave = async () => {
    if (!selectedTournament) return;
    try {
      const token = localStorage.getItem("token");
      const response = await api.put<Tournament>(`/api/tournaments/${selectedTournament.id}`, {
        ...selectedTournament,
        ...(selectedTournament.status ? { status: toApiTournamentStatus(selectedTournament.status) } : {}),
      }, { headers: { Authorization: `Bearer ${token}` } });
      const updatedTournament = { ...selectedTournament, ...response.data, status: toUiTournamentStatus(response.data.status || selectedTournament.status) };
      setTournament(updatedTournament);
      setSelectedTournament(updatedTournament);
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
  const handleTournamentStateChange: React.Dispatch<React.SetStateAction<any>> = (next) => {
    setSelectedTournament((current) => typeof next === "function" ? next(current) as Tournament | null : next as Tournament | null);
  };

  const tabs = [
    { label: "Inscrições", href: `/inscricao/${tournamentId}`, icon: FiClipboard, active: false },
    { label: "Rodadas", href: `/torneio/rodadas/${tournamentId}`, icon: FiCalendar, active: true },
    { label: "Partidas", href: `/torneio/partidas/${tournamentId}`, icon: FaFutbol, active: false },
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
                    <Heading fontSize={{ base: "xl", sm: "2xl", md: "3xl" }} lineHeight="1.15" color="white" fontWeight="800" textTransform="uppercase">{tournament?.description || (loadingPage ? "Carregando torneio…" : `Torneio ${tournamentId}`)}</Heading>
                    <Badge color={isTournamentActive ? "#74E0B8" : "#F2D875"} bg={isTournamentActive ? "rgba(50,190,140,.12)" : "rgba(234,197,62,.12)"} border="1px solid" borderColor={isTournamentActive ? "rgba(50,190,140,.28)" : "rgba(234,197,62,.25)"} borderRadius="6px" px={2.5} py={1} fontSize="10px" letterSpacing=".06em">{tournament ? statusLabel(tournament.status) : "Status não informado"}</Badge>
                  </HStack>
                  <Text mt={2} color={GOLD} fontSize="sm" fontWeight="semibold">{tournament?.federation?.name?.trim() || tournament?.federationName?.trim() || tournament?.federation_name?.trim() || "Federação não informada"}</Text>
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
          <MetricCard label="Total de inscritos" value={registrationCounts.total} color={GOLD} icon={FiUsers} />
          <MetricCard label="Aprovados" value={registrationCounts.approved} color="#57D6B3" icon={FiCheckCircle} percentage={percent(registrationCounts.approved)} />
          <MetricCard label="Pendentes" value={registrationCounts.pending} color="#F0A45E" icon={FiClock} percentage={percent(registrationCounts.pending)} />
          <MetricCard label="Recusados" value={registrationCounts.rejected} color="#F27676" icon={FiXCircle} percentage={percent(registrationCounts.rejected)} />
        </SimpleGrid>

        <Box mt={{ base: 4, md: 5 }} border={BORDER} bg={PANEL} borderRadius="14px" overflowX="auto">
          <HStack minW="max-content" spacing={0} px={{ base: 2, md: 4 }}>
            {tabs.map(({ label, href, icon: TabIcon, active }) => <Box as={RouterLink} to={href} key={label} display="flex" alignItems="center" gap={2.5} px={{ base: 4, md: 6 }} py={4} color={active ? "#F5D75E" : "#91A4B8"} fontSize="sm" fontWeight={active ? "700" : "600"} borderBottom="2px solid" borderColor={active ? GOLD : "transparent"} whiteSpace="nowrap" _hover={{ color: "#F5D75E", bg: "rgba(234,197,62,.035)" }}><Icon as={TabIcon} boxSize={4} />{label}</Box>)}
          </HStack>
        </Box>

        {loadingPage ? <Flex justify="center" align="center" minH="280px"><Spinner size="xl" color={GOLD} thickness="3px" /></Flex> : (
          <Box mt={{ base: 4, md: 5 }} display="grid" gridTemplateColumns={{ base: "1fr", xl: "minmax(280px, 32fr) minmax(0, 68fr)" }} gap={{ base: 4, md: 5 }} alignItems="start">
            <Box bg={PANEL} border={BORDER} borderRadius="16px" p={{ base: 4, md: 5 }}>
              <Flex align="center" justify="space-between" gap={3} mb={4}>
                <Box><Heading fontSize="lg" color="white">Rodadas</Heading><Text mt={1} color="#91A4B8" fontFamily="'Inter', sans-serif" fontSize="xs">Gerencie as rodadas do campeonato</Text></Box>
                <Button leftIcon={<AddIcon />} onClick={() => setIsCreateRoundOpen(true)} size="sm" bg={GOLD} color="#101820" borderRadius="9px" fontWeight="800" _hover={{ bg: "#F5D75E" }}>Nova</Button>
              </Flex>
              {sortedRounds.length === 0 ? <Flex minH="160px" direction="column" align="center" justify="center" textAlign="center" gap={2} color="#91A4B8"><Icon as={FiCalendar} boxSize={6} color="#72879B" /><Text fontSize="sm">Nenhuma rodada cadastrada.</Text></Flex> : (
                <VStack align="stretch" spacing={2.5}>
                  {sortedRounds.map((round) => {
                    const selected = selectedRoundId === round.id;
                    return <Flex key={round.id} align="center" gap={2} p={3} border="1px solid" borderColor={selected ? "rgba(234,197,62,.5)" : "rgba(126,157,184,.13)"} borderRadius="12px" bg={selected ? "linear-gradient(110deg, rgba(234,197,62,.12), rgba(12,30,46,.9))" : "rgba(4,15,26,.32)"} boxShadow={selected ? "0 0 16px rgba(234,197,62,.08)" : "none"} transition="all .16s ease">
                      <Flex as="button" onClick={() => void selectRound(round)} flex="1" minW={0} align="center" gap={3} textAlign="left" cursor="pointer" bg="transparent">
                        <Flex align="center" justify="center" flexShrink={0} boxSize="38px" borderRadius="11px" bg={selected ? "rgba(234,197,62,.15)" : "rgba(126,157,184,.1)"} color={selected ? GOLD : "#8FA4B7"}><Icon as={FiCalendar} boxSize={4} /></Flex>
                        <Box minW={0} flex="1"><Text color={selected ? "#FFE98B" : "#E5EDF4"} fontSize="sm" fontWeight="700" noOfLines={1}>Rodada {round.order_number}</Text><Text mt={.5} color="#8296A9" fontSize="xs" noOfLines={1}>{round.matches.length} partidas · {formatDate(round.start_date)}</Text></Box>
                      </Flex>
                      <VStack spacing={1} align="flex-end" flexShrink={0}>
                        <Badge borderRadius="5px" px={2} py={.5} fontSize="9px" color={normalize(round.status).includes("final") ? "#74E0B8" : "#F2D875"} bg={normalize(round.status).includes("final") ? "rgba(50,190,140,.1)" : "rgba(234,197,62,.1)"}>{round.status || "—"}</Badge>
                        <Button aria-label={`Editar rodada ${round.order_number}`} size="xs" variant="ghost" color="#91A4B8" minW="26px" h="25px" onClick={() => openRoundEdit(round)} _hover={{ color: GOLD, bg: "rgba(234,197,62,.08)" }}><FiEdit2 /></Button>
                      </VStack>
                    </Flex>;
                  })}
                </VStack>
              )}
            </Box>

            <Box bg={PANEL} border={BORDER} borderRadius="16px" overflow="hidden" minW={0}>
              {selectedRound ? <>
                <Box position="relative" overflow="hidden" borderBottom="1px solid rgba(126,157,184,.13)" px={{ base: 4, md: 5 }} py={{ base: 4, md: 5 }} bgImage="linear-gradient(100deg, rgba(7,19,32,.97) 0%, rgba(7,19,32,.91) 58%, rgba(7,19,32,.75) 100%), url('/assets/images/Arena.png')" bgSize="cover" bgPosition="center">
                  <Flex position="relative" align={{ base: "flex-start", sm: "center" }} justify="space-between" gap={3}>
                    <HStack spacing={3} align="center" minW={0}>
                      <Flex position="relative" align="center" justify="center" flexShrink={0} boxSize={{ base: "48px", md: "56px" }} borderRadius="16px" bg="rgba(234,197,62,.11)" border="1px solid rgba(234,197,62,.38)" color={GOLD}><Icon as={FiShield} boxSize={7} /><Text position="absolute" fontSize="sm" fontWeight="900" color="white">{selectedRound.order_number}</Text></Flex>
                      <Box minW={0}><Heading color="white" fontSize={{ base: "lg", md: "xl" }} noOfLines={1}>Rodada {selectedRound.order_number}</Heading><HStack mt={1.5} spacing={2} flexWrap="wrap"><Badge color="#F2D875" bg="rgba(234,197,62,.11)" border="1px solid rgba(234,197,62,.22)" borderRadius="5px">{selectedRound.status || "Status não informado"}</Badge><Text color="#AFC0CF" fontSize="xs">{selectedMatches.length} partidas</Text></HStack></Box>
                    </HStack>
                    <Button leftIcon={<FiEdit2 />} size="sm" onClick={() => openRoundEdit(selectedRound)} variant="outline" color="#F2D875" borderColor="rgba(234,197,62,.42)" borderRadius="9px" flexShrink={0} _hover={{ bg: "rgba(234,197,62,.07)", borderColor: GOLD }}>Editar Rodada</Button>
                  </Flex>
                  <Text position="relative" mt={3} color="#9BACBC" fontFamily="'Inter', sans-serif" fontSize="xs">{formatDate(selectedRound.start_date)} — {formatDate(selectedRound.end_date)}</Text>
                </Box>
                <Box p={{ base: 3, md: 4 }}>
                  <Flex align="center" justify="space-between" gap={3} mb={3}><Heading fontSize="md" color="white">Partidas da rodada</Heading>{loadingMatches && <HStack color="#91A4B8" spacing={2}><Spinner size="xs" color={GOLD} /><Text fontSize="xs">Carregando partidas</Text></HStack>}</Flex>
                  {loadingMatches ? <Flex minH="190px" direction="column" align="center" justify="center" gap={3}><Spinner color={GOLD} /><Text color="#91A4B8" fontSize="sm">Buscando partidas desta rodada…</Text></Flex> : matchesError ? <Flex minH="160px" align="center" justify="center" textAlign="center" p={5}><Text color="#AFC0CF" fontSize="sm">Não foi possível carregar as partidas desta rodada.</Text></Flex> : selectedMatches.length === 0 ? <Flex minH="160px" direction="column" align="center" justify="center" textAlign="center" gap={2}><Icon as={FiFlag} boxSize={6} color="#72879B" /><Text color="#AFC0CF" fontSize="sm">Nenhuma partida nesta rodada.</Text></Flex> : (
                    <Box overflowX="auto"><Table variant="simple" minW="700px" fontFamily="'Inter', sans-serif">
                      <Thead bg="rgba(234,197,62,.045)"><Tr>{[{ label: "Partida", width: "10%" }, { label: "Mandante", width: "26%" }, { label: "Placar", width: "13%" }, { label: "Visitante", width: "26%" }, { label: "Data e horário", width: "16%" }, { label: "Status", width: "9%" }, { label: "Ações", width: "8%" }].map((column) => <Th key={column.label} w={column.width} color="#91A4B8" borderColor="rgba(126,157,184,.12)" fontSize="9px" letterSpacing=".08em" py={3}>{column.label}</Th>)}</Tr></Thead>
                      <Tbody>{selectedMatches.map((match, index) => {
                        const team1 = teamsById.get(match.team1_id);
                        const team2 = teamsById.get(match.team2_id);
                        const statusStyle = getMatchStatusStyle(match.status);
                        return <Tr key={match.id} bg={index % 2 === 0 ? "rgba(20,43,63,.27)" : "rgba(4,15,26,.16)"} _hover={{ bg: "rgba(234,197,62,.045)" }}>
                          <Td py={3} color="#8FA4B7" fontSize="xs" borderColor="rgba(126,157,184,.09)">#{match.id}</Td>
                          <Td py={3} borderColor="rgba(126,157,184,.09)"><HStack spacing={2} minW={0}>{team1?.logo ? <Image src={team1.logo} alt={team1.name} boxSize="30px" objectFit="contain" borderRadius="full" bg="rgba(255,255,255,.05)" p="2px" flexShrink={0} /> : <Avatar name={team1?.name || `Time ${match.team1_id}`} size="xs" bg="rgba(126,157,184,.15)" color="#CBD7E1" />}<Text color="#E1E9F0" fontSize="xs" fontWeight="600" noOfLines={1}>{team1?.name || `Time ${match.team1_id}`}</Text></HStack></Td>
                          <Td py={3} textAlign="center" borderColor="rgba(126,157,184,.09)"><Flex display="inline-flex" align="center" justify="center" minW="58px" px={2} py={1.5} borderRadius="8px" bg="rgba(234,197,62,.09)" border="1px solid rgba(234,197,62,.18)" color="#F5D875" fontSize="sm" fontWeight="800">{match.score_team1 ?? "—"}<Text as="span" mx={1.5} color="#8296A9">:</Text>{match.score_team2 ?? "—"}</Flex></Td>
                          <Td py={3} borderColor="rgba(126,157,184,.09)"><HStack spacing={2} minW={0}>{team2?.logo ? <Image src={team2.logo} alt={team2.name} boxSize="30px" objectFit="contain" borderRadius="full" bg="rgba(255,255,255,.05)" p="2px" flexShrink={0} /> : <Avatar name={team2?.name || `Time ${match.team2_id}`} size="xs" bg="rgba(126,157,184,.15)" color="#CBD7E1" />}<Text color="#E1E9F0" fontSize="xs" fontWeight="600" noOfLines={1}>{team2?.name || `Time ${match.team2_id}`}</Text></HStack></Td>
                          <Td py={3} color="#AFC0CF" fontSize="xs" whiteSpace="nowrap" borderColor="rgba(126,157,184,.09)"><HStack spacing={1.5}><Icon as={FiClock} color="#8296A9" />{formatDateTime(match.scheduled_at)}</HStack></Td>
                          <Td py={3} borderColor="rgba(126,157,184,.09)"><Badge px={2} py={1} borderRadius="5px" fontSize="9px" color={statusStyle.color} bg={statusStyle.bg} border="1px solid" borderColor={statusStyle.border} whiteSpace="nowrap">{statusLabel(match.status)}</Badge></Td>
                          <Td py={3} borderColor="rgba(126,157,184,.09)"><Button aria-label={`Editar partida ${match.id}`} size="xs" variant="outline" color="#D4DEE6" borderColor="rgba(148,163,179,.24)" borderRadius="7px" onClick={() => { setSelectedMatch(match); setIsEditMatchOpen(true); }} _hover={{ color: GOLD, borderColor: "rgba(234,197,62,.5)" }}><FiEdit2 /></Button></Td>
                        </Tr>;
                      })}</Tbody>
                    </Table></Box>
                  )}
                </Box>
              </> : <Flex minH={{ base: "280px", md: "390px" }} direction="column" align="center" justify="center" p={6} textAlign="center"><Flex align="center" justify="center" boxSize="58px" borderRadius="18px" bg="rgba(234,197,62,.08)" border="1px solid rgba(234,197,62,.18)"><Icon as={FiCalendar} boxSize={6} color={GOLD} /></Flex><Heading mt={4} fontSize="md" color="white">Selecione uma rodada</Heading><Text mt={1.5} maxW="360px" color="#91A4B8" fontFamily="'Inter', sans-serif" fontSize="sm">As partidas e os detalhes da rodada selecionada aparecerão aqui.</Text></Flex>}
            </Box>
          </Box>
        )}

        <ModalNovaRodada isOpen={isCreateRoundOpen} onClose={() => setIsCreateRoundOpen(false)} novaRodadaData={newRoundData} setNovaRodadaData={setNewRoundData} onRodadaCriada={handleRoundCreated} tournament_id={tournamentId} />
        <ModalEditarRodada isOpen={isEditRoundOpen} onClose={() => setIsEditRoundOpen(false)} rodada={roundToEdit} onUpdate={handleRoundUpdated} onDelete={handleRoundDeleted} />
        <EditarPartida isOpen={isEditMatchOpen} onClose={() => { setIsEditMatchOpen(false); setSelectedMatch(null); }} match={selectedMatch} teams={teams} onUpdated={handleMatchUpdated} onDelete={handleMatchDeleted} />
        <EditTournamentDetailsModal isOpen={isTournamentEditOpen} onClose={onTournamentEditClose} selectedTournament={selectedTournament} setSelectedTournament={handleTournamentStateChange} handleSave={handleTournamentSave} onDeleteAlertOpen={onTournamentDeleteOpen} />
        <DeleteTournamentAlert isOpen={isTournamentDeleteOpen} onClose={onTournamentDeleteClose} cancelRef={tournamentCancelRef} handleDelete={handleTournamentDelete} />
      </Box>
    </Sidebar>
  );
};

export default Rodadas;
