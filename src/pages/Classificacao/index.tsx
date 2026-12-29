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
import { ArrowBackIcon } from "@chakra-ui/icons";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import { FaFutbol } from "react-icons/fa";
import { FiAward, FiCalendar, FiCheckCircle, FiClipboard, FiFlag, FiTarget, FiTrendingUp, FiUsers, FiEdit2 } from "react-icons/fi";
import { api } from "../../API";
import Sidebar from "../../components/Sidebar/Sidebar";
import LogoRealDeal from "../../assets/LogoRealDeal.png";
import { calculateTournamentStandings } from "../../utils/tournamentStandings";
import { isTournamentOpenForRegistration, toApiTournamentStatus, toUiTournamentStatus } from "../../utils/tournamentStatus";
import { DeleteTournamentAlert, EditTournamentModal as EditTournamentDetailsModal } from "../global-admin/components/tournaments/modalTorneio/index";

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
  tournament_id: number;
  team1_id: number | string;
  team2_id: number | string;
  scheduled_at?: string | null;
  score_team1?: number | null;
  score_team2?: number | null;
  status?: string | null;
}

interface Team {
  id: number | string;
  name: string;
  logo?: string | null;
}

interface Registration {
  tournament_id: number;
  team_id: number | string;
  approved?: boolean;
  status?: string | null;
  group_label?: string | null;
}

type RecentResult = "win" | "draw" | "loss";

const GOLD = "#EAC53E";
const PANEL = "linear-gradient(145deg, rgba(15,34,52,.96), rgba(7,19,32,.98))";
const BORDER = "1px solid rgba(126,157,184,.16)";
const NO_GROUP = "__no_group__";

const normalize = (value?: string | null) => (value || "").trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const idKey = (value?: number | string | null) => String(value ?? "").trim();

const isFinished = (status?: string | null) => {
  const token = (status || "").trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleUpperCase("pt-BR").replace(/[^A-Z0-9]/g, "");
  return ["FINALIZADO", "FINALIZADA", "FINISHED", "COMPLETED", "ENCERRADO", "ENCERRADA"].includes(token);
};

const isApproved = (registration: Registration) => {
  const status = normalize(registration.status);
  if (["rejected", "reject", "recusado", "recusada", "rejeitado", "rejeitada"].includes(status)) return false;
  if (["approved", "aprovado", "aprovada"].includes(status)) return true;
  if (["pending", "pendente"].includes(status)) return false;
  return registration.approved === true || String(registration.approved).toLowerCase() === "true";
};

const formatDate = (value?: string | null) => {
  if (!value?.trim()) return "—";
  const parts = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (parts) return `${parts[3]}/${parts[2]}/${parts[1]}`;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "America/Sao_Paulo" }).format(date);
};

const MetricCard = ({ label, value, color, icon }: { label: string; value: string | number | null; color: string; icon: React.ElementType }) => (
  <Flex position="relative" overflow="hidden" minW={0} minH="100px" align="center" gap={3} p={{ base: 3.5, md: 4 }} bg={`linear-gradient(135deg, ${color}14, rgba(15,34,52,.97) 48%, rgba(7,19,32,.99))`} border="1px solid" borderColor={`${color}36`} borderRadius="14px" boxShadow="0 10px 24px rgba(0,0,0,.14)" _before={{ content: '""', position: "absolute", width: "110px", height: "110px", right: "-55px", top: "-55px", transform: "rotate(45deg)", border: `1px solid ${color}12`, pointerEvents: "none" }}>
    <Flex flexShrink={0} align="center" justify="center" boxSize="42px" borderRadius="12px" bg={`${color}16`} border="1px solid" borderColor={`${color}3D`}><Icon as={icon} color={color} boxSize={5} /></Flex>
    <Box minW={0} position="relative"><Text color="#9BACBC" fontSize="xs" noOfLines={2}>{label}</Text><Text mt={1} color="white" fontSize="2xl" fontWeight="800" lineHeight="1">{value === null ? "—" : value}</Text></Box>
  </Flex>
);

const Classificacao: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const tournamentId = Number(id);
  const navigate = useNavigate();
  const toast = useToast();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [registrations, setRegistrations] = useState<Registration[] | null>(null);
  const [teamsAvailable, setTeamsAvailable] = useState(false);
  const [matchesAvailable, setMatchesAvailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [groupFilter, setGroupFilter] = useState("");
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const { isOpen: isTournamentEditOpen, onOpen: onTournamentEditOpen, onClose: onTournamentEditClose } = useDisclosure();
  const { isOpen: isTournamentDeleteOpen, onOpen: onTournamentDeleteOpen, onClose: onTournamentDeleteClose } = useDisclosure();
  const tournamentCancelRef = useRef<HTMLButtonElement>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [tournamentResult, teamsResult, matchesResult, registrationsResult] = await Promise.allSettled([
        api.get<Tournament[]>(`/api/tournaments?tournament_id=${tournamentId}`, config),
        api.get<Team[]>("/api/team", config),
        api.get<Match[]>(`/api/matches?tournament_id=${tournamentId}`, config),
        api.get<Registration[]>(`/api/tournament_registrations?tournament_id=${tournamentId}`, config),
      ]);

      if (tournamentResult.status === "fulfilled" && Array.isArray(tournamentResult.value.data)) {
        const found = tournamentResult.value.data.find((item) => item.id === tournamentId) ?? tournamentResult.value.data[0] ?? null;
        setTournament(found ? { ...found, status: toUiTournamentStatus(found.status) } : null);
      } else setTournament(null);
      if (teamsResult.status === "fulfilled" && Array.isArray(teamsResult.value.data)) {
        setTeams(teamsResult.value.data);
        setTeamsAvailable(true);
      } else {
        setTeams([]);
        setTeamsAvailable(false);
      }
      if (matchesResult.status === "fulfilled" && Array.isArray(matchesResult.value.data)) {
        setMatches(matchesResult.value.data);
        setMatchesAvailable(true);
      } else {
        setMatches([]);
        setMatchesAvailable(false);
      }
      if (registrationsResult.status === "fulfilled" && Array.isArray(registrationsResult.value.data)) {
        setRegistrations(registrationsResult.value.data.filter((registration) => idKey(registration.tournament_id) === String(tournamentId)));
      } else setRegistrations(null);
    } catch (error) {
      console.error("Erro ao buscar classificação do campeonato:", error);
      setTournament(null);
      setTeams([]);
      setMatches([]);
      setRegistrations(null);
      setTeamsAvailable(false);
      setMatchesAvailable(false);
    } finally {
      setLoading(false);
    }
  }, [tournamentId]);

  useEffect(() => {
    if (Number.isFinite(tournamentId) && tournamentId > 0) void fetchData();
    else setLoading(false);
  }, [fetchData, tournamentId]);

  const approvedRegistrations = useMemo(() => (registrations ?? []).filter(isApproved), [registrations]);
  const groupOptions = useMemo(() => {
    const groups: string[] = [];
    approvedRegistrations.forEach((registration) => {
      const group = registration.group_label?.trim();
      if (group && !groups.includes(group)) groups.push(group);
    });
    return groups.sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [approvedRegistrations]);
  const hasUngrouped = useMemo(() => approvedRegistrations.some((registration) => !registration.group_label?.trim()), [approvedRegistrations]);
  const teamGroupMap = useMemo(() => {
    const result = new Map<string, Set<string>>();
    approvedRegistrations.forEach((registration) => {
      const key = idKey(registration.team_id);
      const group = registration.group_label?.trim();
      if (group) {
        const groups = result.get(key) ?? new Set<string>();
        groups.add(group);
        result.set(key, groups);
      }
    });
    return result;
  }, [approvedRegistrations]);
  const ungroupedTeamIds = useMemo(() => new Set(approvedRegistrations.filter((registration) => !registration.group_label?.trim()).map((registration) => idKey(registration.team_id))), [approvedRegistrations]);
  const tournamentActive = isTournamentOpenForRegistration(tournament?.status);
  const federationName = tournament?.federation?.name?.trim() || tournament?.federationName?.trim() || tournament?.federation_name?.trim() || "Federação não informada";

  const classification = useMemo(() => {
    if (!teamsAvailable || !matchesAvailable) return { rows: [], finishedMatches: [], available: false };
    const approvedTeamIds = new Set(approvedRegistrations.map((registration) => idKey(registration.team_id)));
    const teamsInMatches = new Set(matches.flatMap((match) => [idKey(match.team1_id), idKey(match.team2_id)]));
    const eligibleIds = approvedTeamIds.size > 0 ? approvedTeamIds : teamsInMatches;
    let scopedTeams = teams.filter((team) => eligibleIds.has(idKey(team.id)));
    if (groupFilter === NO_GROUP) scopedTeams = scopedTeams.filter((team) => ungroupedTeamIds.has(idKey(team.id)));
    else if (groupFilter) scopedTeams = scopedTeams.filter((team) => teamGroupMap.get(idKey(team.id))?.has(groupFilter));
    const scopedTeamIds = new Set(scopedTeams.map((team) => idKey(team.id)));
    const finishedMatches = matches.filter((match) => isFinished(match.status) && scopedTeamIds.has(idKey(match.team1_id)) && scopedTeamIds.has(idKey(match.team2_id)));
    const rows = calculateTournamentStandings(scopedTeams, finishedMatches).sort((first, second) => second.points - first.points);
    return { rows, finishedMatches, available: true };
  }, [approvedRegistrations, groupFilter, matches, matchesAvailable, teams, teamsAvailable, teamGroupMap, ungroupedTeamIds]);

  const indicators = useMemo(() => {
    if (!classification.available) return { teams: null, played: null, goals: null, average: null };
    const goalsAvailable = classification.finishedMatches.every((match) => match.score_team1 !== null && match.score_team1 !== undefined && match.score_team2 !== null && match.score_team2 !== undefined);
    const goals = goalsAvailable ? classification.finishedMatches.reduce((sum, match) => sum + Number(match.score_team1) + Number(match.score_team2), 0) : null;
    return {
      teams: classification.rows.length,
      played: classification.finishedMatches.length,
      goals,
      average: goals === null || classification.finishedMatches.length === 0 ? null : goals / classification.finishedMatches.length,
    };
  }, [classification]);

  const recentResults = (teamId: number | string): RecentResult[] => classification.finishedMatches
    .filter((match) => idKey(match.team1_id) === idKey(teamId) || idKey(match.team2_id) === idKey(teamId))
    .sort((first, second) => {
      const firstTime = first.scheduled_at ? new Date(first.scheduled_at).getTime() : Number.NaN;
      const secondTime = second.scheduled_at ? new Date(second.scheduled_at).getTime() : Number.NaN;
      if (Number.isFinite(firstTime) && Number.isFinite(secondTime)) return secondTime - firstTime;
      if (Number.isFinite(firstTime)) return -1;
      if (Number.isFinite(secondTime)) return 1;
      return 0;
    })
    .slice(0, 5)
    .map((match) => {
      const isTeam1 = idKey(match.team1_id) === idKey(teamId);
      const goalsFor = Number((isTeam1 ? match.score_team1 : match.score_team2) ?? 0) || 0;
      const goalsAgainst = Number((isTeam1 ? match.score_team2 : match.score_team1) ?? 0) || 0;
      return goalsFor > goalsAgainst ? "win" : goalsFor < goalsAgainst ? "loss" : "draw";
    });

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
    { label: "Partidas", href: `/torneio/partidas/${tournamentId}`, icon: FaFutbol, active: false },
    { label: "Classificação", href: `/torneio/classificacao/${tournamentId}`, icon: FiAward, active: true },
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
                    <Badge color={tournamentActive ? "#74E0B8" : "#F2D875"} bg={tournamentActive ? "rgba(50,190,140,.12)" : "rgba(234,197,62,.12)"} border="1px solid" borderColor={tournamentActive ? "rgba(50,190,140,.28)" : "rgba(234,197,62,.25)"} borderRadius="6px" px={2.5} py={1} fontSize="10px" letterSpacing=".06em">{tournament ? (tournament.status || "Status não informado") : "Status não informado"}</Badge>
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
          <MetricCard label="Equipes" value={loading ? null : indicators.teams} color={GOLD} icon={FiUsers} />
          <MetricCard label="Partidas realizadas" value={loading ? null : indicators.played} color="#57D6B3" icon={FiCheckCircle} />
          <MetricCard label="Gols marcados" value={loading ? null : indicators.goals} color="#83C8FA" icon={FiTarget} />
          <MetricCard label="Média de gols" value={loading || indicators.average === null ? null : indicators.average.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} color="#B999F7" icon={FiTrendingUp} />
        </SimpleGrid>

        <Box mt={{ base: 4, md: 5 }} border={BORDER} bg={PANEL} borderRadius="14px" overflowX="auto">
          <HStack minW="max-content" spacing={0} px={{ base: 2, md: 4 }}>
            {tabs.map(({ label, href, icon: TabIcon, active }) => <Box as={RouterLink} to={href} key={label} display="flex" alignItems="center" gap={2.5} px={{ base: 4, md: 6 }} py={4} color={active ? "#F5D75E" : "#91A4B8"} fontSize="sm" fontWeight={active ? "700" : "600"} borderBottom="2px solid" borderColor={active ? GOLD : "transparent"} whiteSpace="nowrap" _hover={{ color: "#F5D75E", bg: "rgba(234,197,62,.035)" }}><Icon as={TabIcon} boxSize={4} />{label}</Box>)}
          </HStack>
        </Box>

        <Box mt={{ base: 4, md: 5 }} bg={PANEL} border={BORDER} borderRadius="16px" overflow="hidden">
          <Flex direction={{ base: "column", sm: "row" }} justify="space-between" align={{ base: "stretch", sm: "center" }} gap={3} p={{ base: 4, md: 5 }} borderBottom="1px solid rgba(126,157,184,.12)">
            <Box><Heading fontSize="lg" color="white">Classificação geral</Heading><Text mt={1} color="#91A4B8" fontFamily="'Inter', sans-serif" fontSize="sm">Desempenho das equipes com base nos resultados do campeonato</Text></Box>
            {groupOptions.length > 0 && <Select aria-label="Filtrar classificação por grupo" value={groupFilter} onChange={(event) => setGroupFilter(event.target.value)} size="sm" w={{ base: "full", sm: "220px" }} bg="rgba(4,15,26,.55)" borderColor="rgba(126,157,184,.18)" color="#E7EEF4" borderRadius="9px" _hover={{ borderColor: "rgba(234,197,62,.28)" }} _focusVisible={{ borderColor: GOLD, boxShadow: `0 0 0 1px ${GOLD}` }}><option value="" style={{ background: "#0B1D2D" }}>Todos os grupos</option>{groupOptions.map((group) => <option key={group} value={group} style={{ background: "#0B1D2D" }}>{group}</option>)}{hasUngrouped && <option value={NO_GROUP} style={{ background: "#0B1D2D" }}>Sem grupo</option>}</Select>}
          </Flex>

          {loading ? <Flex minH="280px" direction="column" align="center" justify="center" gap={3}><Spinner size="lg" color={GOLD} thickness="3px" /><Text color="#91A4B8" fontSize="sm">Carregando classificação…</Text></Flex> : !classification.available ? <Flex minH="250px" direction="column" align="center" justify="center" gap={2} p={6} textAlign="center"><Icon as={FiFlag} boxSize={6} color="#8296A9" /><Text color="#C1CED9" fontSize="sm">Não foi possível carregar os dados necessários para a classificação.</Text></Flex> : classification.rows.length === 0 ? <Flex minH="250px" direction="column" align="center" justify="center" gap={2} p={6} textAlign="center"><Icon as={FiFlag} boxSize={6} color="#8296A9" /><Text color="#C1CED9" fontSize="sm">Nenhuma equipe disponível para classificação neste recorte.</Text><Text color="#8296A9" fontSize="xs">A tabela será preenchida com equipes e partidas vinculadas ao campeonato.</Text></Flex> : (
            <>
              <Box overflowX="auto">
                <Table variant="simple" minW="920px" fontFamily="'Inter', sans-serif">
                  <Thead bg="rgba(234,197,62,.045)"><Tr>{["#", "Time", "P", "V", "E", "D", "GP", "GC", "SG", "Últimas"].map((heading, index) => <Th key={heading} px={{ base: 2, md: 3 }} py={3} color={heading === "P" ? "#F2D875" : "#91A4B8"} borderColor="rgba(126,157,184,.12)" fontSize="9px" letterSpacing=".08em" textAlign={index < 2 ? "left" : "center"}>{heading}</Th>)}</Tr></Thead>
                  <Tbody>{classification.rows.map((team, index) => {
                    const leader = index === 0;
                    const recent = recentResults(team.id);
                    const goalDifference = team.goals_for - team.goals_against;
                    return <Tr key={idKey(team.id)} bg={leader ? "linear-gradient(90deg, rgba(234,197,62,.13), rgba(17,39,57,.5) 52%, rgba(4,15,26,.24))" : index % 2 === 0 ? "rgba(20,43,63,.24)" : "rgba(4,15,26,.16)"} transition="background .16s ease" _hover={{ bg: leader ? "rgba(234,197,62,.13)" : "rgba(234,197,62,.045)" }}>
                      <Td px={{ base: 2, md: 3 }} py={3.5} textAlign="center" color={leader ? GOLD : "#91A4B8"} fontSize="sm" fontWeight={leader ? "800" : "600"} borderColor={leader ? "rgba(234,197,62,.28)" : "rgba(126,157,184,.09)"} borderLeft={leader ? `2px solid ${GOLD}` : undefined}>{index + 1}</Td>
                      <Td px={{ base: 2, md: 3 }} py={3.5} borderColor={leader ? "rgba(234,197,62,.28)" : "rgba(126,157,184,.09)"}><HStack minW="155px" spacing={2.5}><Avatar name={team.name || "Time"} src={team.logo || undefined} size="sm" bg="rgba(126,157,184,.15)" color="#CBD7E1" /><Text color={leader ? "#FFF0B0" : "#E1E9F0"} fontSize="xs" fontWeight={leader ? "800" : "600"} noOfLines={1}>{team.name || "—"}</Text>{leader && <Badge color="#F2D875" bg="rgba(234,197,62,.12)" border="1px solid rgba(234,197,62,.22)" borderRadius="5px" fontSize="8px">1º</Badge>}</HStack></Td>
                      <Td px={2} py={3.5} textAlign="center" color={leader ? "#F5D875" : "#E1E9F0"} fontSize="sm" fontWeight="800" borderColor={leader ? "rgba(234,197,62,.28)" : "rgba(126,157,184,.09)"}>{team.points}</Td>
                      {[team.wins, team.draws, team.losses, team.goals_for, team.goals_against].map((value, valueIndex) => <Td key={valueIndex} px={2} py={3.5} textAlign="center" color="#B9C7D4" fontSize="xs" borderColor={leader ? "rgba(234,197,62,.28)" : "rgba(126,157,184,.09)"}>{value}</Td>)}
                      <Td px={2} py={3.5} textAlign="center" color={goalDifference > 0 ? "#74E0B8" : goalDifference < 0 ? "#FF9696" : "#B9C7D4"} fontSize="xs" fontWeight="700" borderColor={leader ? "rgba(234,197,62,.28)" : "rgba(126,157,184,.09)"}>{goalDifference > 0 ? `+${goalDifference}` : goalDifference}</Td>
                      <Td px={2} py={3.5} borderColor={leader ? "rgba(234,197,62,.28)" : "rgba(126,157,184,.09)"} borderRight={leader ? `2px solid ${GOLD}` : undefined}><HStack justify="center" spacing={1} minW="82px">{recent.length === 0 ? <Text color="#8296A9" fontSize="xs">—</Text> : recent.map((result, resultIndex) => { const color = result === "win" ? "#54D6A0" : result === "loss" ? "#F27676" : "#A8B4C0"; const label = result === "win" ? "Vitória" : result === "loss" ? "Derrota" : "Empate"; return <Box key={`${idKey(team.id)}-${resultIndex}`} as="span" aria-label={label} title={label} boxSize="10px" borderRadius="full" bg={color} boxShadow={`0 0 7px ${color}55`} />; })}</HStack></Td>
                    </Tr>;
                  })}</Tbody>
                </Table>
              </Box>
              <Flex direction={{ base: "column", sm: "row" }} align={{ base: "flex-start", sm: "center" }} justify="space-between" gap={2} px={{ base: 4, md: 5 }} py={3.5} borderTop="1px solid rgba(126,157,184,.1)">
                <Text color="#91A4B8" fontSize="xs" fontFamily="'Inter', sans-serif">Classificação calculada com partidas finalizadas e critérios atuais da plataforma.</Text>
                <HStack spacing={3} color="#91A4B8" fontSize="xs"><HStack spacing={1.5}><Box boxSize="8px" borderRadius="full" bg="#54D6A0" /><Text>Vitória</Text></HStack><HStack spacing={1.5}><Box boxSize="8px" borderRadius="full" bg="#A8B4C0" /><Text>Empate</Text></HStack><HStack spacing={1.5}><Box boxSize="8px" borderRadius="full" bg="#F27676" /><Text>Derrota</Text></HStack></HStack>
              </Flex>
            </>
          )}
        </Box>

        {classification.available && classification.rows.length > 0 && <Text mt={3} px={1} color="#8296A9" fontFamily="'Inter', sans-serif" fontSize="xs">P: pontos · V: vitórias · E: empates · D: derrotas · GP: gols pró · GC: gols contra · SG: saldo de gols</Text>}

        <EditTournamentDetailsModal isOpen={isTournamentEditOpen} onClose={onTournamentEditClose} selectedTournament={selectedTournament} setSelectedTournament={setSelectedTournament} handleSave={handleTournamentSave} onDeleteAlertOpen={onTournamentDeleteOpen} />
        <DeleteTournamentAlert isOpen={isTournamentDeleteOpen} onClose={onTournamentDeleteClose} cancelRef={tournamentCancelRef} handleDelete={handleTournamentDelete} />
      </Box>
    </Sidebar>
  );
};

export default Classificacao;
