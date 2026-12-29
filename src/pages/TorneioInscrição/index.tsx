import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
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
  Input,
  InputGroup,
  InputLeftElement,
  Link as ChakraLink,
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
  VStack,
} from "@chakra-ui/react";
import { AddIcon, ArrowBackIcon } from "@chakra-ui/icons";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { FiAward, FiCalendar, FiCheckCircle, FiClipboard, FiEdit2, FiFlag, FiSearch, FiUsers, FiXCircle } from "react-icons/fi";
import { FaFutbol } from "react-icons/fa";
import { api, isAxiosError } from "../../API";
import Sidebar from "../../components/Sidebar/Sidebar";
import LogoRealDeal from "../../assets/LogoRealDeal.png";
import { RegisterTeamModal } from "../../components_torneio/modalTorneio/criartorneio";
import { EditRegistrationModal } from "../../components_torneio/modalTorneio/editRegistrationModal";
import { DeleteTournamentAlert, EditTournamentModal as EditTournamentDetailsModal } from "../global-admin/components/tournaments/modalTorneio/index";
import { toApiTournamentStatus, toUiTournamentStatus } from "../../utils/tournamentStatus";

interface Registration {
  id: number;
  created_at: string;
  team_id: number;
  registered_at: string;
  approved: boolean;
  status?: string | null;
  group_label: string;
  tournament_id: number;
}

interface Team {
  id: number;
  name: string;
  logo?: string | null;
  captain_id?: number | string | null;
  captain_nickname?: string | null;
}

interface Tournament {
  id: number;
  description: string;
  start_date: string;
  end_date: string;
  type?: string;
  status?: string;
  platform?: string;
  federation?: { name?: string | null } | null;
  federation_name?: string | null;
  federationName?: string | null;
}

interface Gamer {
  id: number | string;
  nickname?: string | null;
  team_id?: number | string | null;
}

const GOLD = "#EAC53E";
const MUTED = "#91A4B8";
const PANEL_BG = "linear-gradient(145deg, rgba(15,34,52,.96), rgba(7,19,32,.98))";
const PANEL_BORDER = "1px solid rgba(126,157,184,.16)";
const PAGE_SIZE = 10;
const NO_GROUP = "__no_group__";
const normalize = (value?: string | null) => (value || "").trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const idKey = (value?: number | string | null) => String(value ?? "").trim();

const getRegistrationStatus = (registration: Registration): "approved" | "pending" | "rejected" | string => {
  const raw = normalize(registration.status);
  if (["rejected", "reject", "recusado", "recusada", "rejeitado", "rejeitada"].includes(raw)) return "rejected";
  if (["approved", "aprovado", "aprovada"].includes(raw)) return "approved";
  if (["pending", "pendente"].includes(raw)) return "pending";
  if (registration.approved === true || String(registration.approved).toLowerCase() === "true") return "approved";
  return "pending";
};

const getStatusLabel = (status: string) => {
  if (status === "approved") return "Aprovado";
  if (status === "pending") return "Pendente";
  if (status === "rejected") return "Recusado";
  return status ? status.charAt(0).toLocaleUpperCase("pt-BR") + status.slice(1) : "—";
};

const getStatusStyle = (status: string) => {
  if (status === "approved") return { color: "#74E0B8", bg: "rgba(50,190,140,.12)", border: "rgba(50,190,140,.28)" };
  if (status === "rejected") return { color: "#FF9696", bg: "rgba(232,83,83,.12)", border: "rgba(232,83,83,.28)" };
  if (status === "pending") return { color: "#F4B86B", bg: "rgba(232,151,64,.12)", border: "rgba(232,151,64,.28)" };
  return { color: "#C3D0DB", bg: "rgba(148,163,179,.12)", border: "rgba(148,163,179,.2)" };
};

const formatDateTime = (value?: string | null) => {
  if (!value?.trim()) return "—";
  const trimmed = value.trim();
  const dateOnly = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnly) return `${dateOnly[3]}/${dateOnly[2]}/${dateOnly[1]} 00:00`;
  const localDateTime = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/);
  if (localDateTime) return `${localDateTime[3]}/${localDateTime[2]}/${localDateTime[1]} ${localDateTime[4]}:${localDateTime[5]}`;
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "America/Sao_Paulo",
  }).format(date);
};

const formatDate = (value?: string | null) => {
  if (!value?.trim()) return "—";
  const parts = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (parts) return `${parts[3]}/${parts[2]}/${parts[1]}`;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "America/Sao_Paulo" }).format(date);
};

const MetricCard = ({ label, value, icon, color }: { label: string; value: number | null; icon: React.ElementType; color: string }) => (
  <Flex minW={0} minH={{ base: "94px", md: "106px" }} align="center" gap={{ base: 3, md: 4 }} p={{ base: 3.5, md: 4 }} bg={PANEL_BG} border={PANEL_BORDER} borderRadius="14px" boxShadow="0 12px 28px rgba(0,0,0,.14)">
    <Flex flexShrink={0} align="center" justify="center" boxSize={{ base: "40px", md: "46px" }} borderRadius="13px" bg={`${color}16`} border="1px solid" borderColor={`${color}45`}><Icon as={icon} boxSize={{ base: 4, md: 5 }} color={color} /></Flex>
    <Box minW={0}><Text color={MUTED} fontSize={{ base: "xs", md: "sm" }} lineHeight="1.3" noOfLines={2}>{label}</Text><Text mt={1} color="white" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="800" lineHeight="1">{value === null ? "—" : value}</Text></Box>
  </Flex>
);

interface Props { tournamentId: number }

export const TeamRegistrationPage = ({ tournamentId }: Props) => {
  const [registrations, setRegistrations] = useState<Registration[] | null>(null);
  const [teamsMap, setTeamsMap] = useState<Map<number, Team>>(new Map());
  const [gamersMap, setGamersMap] = useState<Map<string, Gamer>>(new Map());
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [groupFilter, setGroupFilter] = useState("");
  const [page, setPage] = useState(1);

  const { isOpen: isCreateOpen, onOpen: onCreateOpen, onClose: onCreateClose } = useDisclosure();
  const { isOpen: isEditOpen, onOpen: onEditOpen, onClose: onEditClose } = useDisclosure();
  const { isOpen: isTournamentEditOpen, onOpen: onTournamentEditOpen, onClose: onTournamentEditClose } = useDisclosure();
  const { isOpen: isTournamentDeleteOpen, onOpen: onTournamentDeleteOpen, onClose: onTournamentDeleteClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const toast = useToast();
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [registrationsResult, teamsResult, tournamentResult, gamersResult] = await Promise.allSettled([
        api.get<Registration[]>(`/api/tournament_registrations?tournament_id=${tournamentId}`, config),
        api.get<Team[]>("/api/team", config),
        api.get<Tournament[]>(`/api/tournaments?tournament_id=${tournamentId}`, config),
        api.get<Gamer[]>("/api/gamer", config),
      ]);

      if (registrationsResult.status === "fulfilled" && Array.isArray(registrationsResult.value.data)) setRegistrations(registrationsResult.value.data);
      else { setRegistrations(null); setLoadError(true); }

      if (teamsResult.status === "fulfilled" && Array.isArray(teamsResult.value.data)) {
        setTeamsMap(new Map(teamsResult.value.data.map((team) => [team.id, team])));
      } else setTeamsMap(new Map());

      if (tournamentResult.status === "fulfilled" && Array.isArray(tournamentResult.value.data)) {
        const loadedTournament = tournamentResult.value.data.find((item) => item.id === tournamentId) ?? tournamentResult.value.data[0] ?? null;
        setTournament(loadedTournament ? { ...loadedTournament, status: toUiTournamentStatus(loadedTournament.status) } : null);
      } else setTournament(null);

      if (gamersResult.status === "fulfilled" && Array.isArray(gamersResult.value.data)) {
        setGamersMap(new Map(gamersResult.value.data.map((gamer) => [idKey(gamer.id), gamer])));
      } else setGamersMap(new Map());
    } catch (error) {
      setLoadError(true);
      console.error("Erro ao buscar dados do torneio:", error);
    } finally {
      setLoading(false);
    }
  }, [tournamentId]);

  useEffect(() => { void fetchData(); }, [fetchData]);

  const registrationRows = registrations ?? [];
  const registrationCounts = useMemo(() => {
    if (registrations === null) return { total: null, approved: null, pending: null, rejected: null };
    const counts = { total: registrations.length, approved: 0, pending: 0, rejected: 0 };
    registrations.forEach((registration) => { counts[getRegistrationStatus(registration) as "approved" | "pending" | "rejected"] += 1; });
    return counts;
  }, [registrations]);

  const statusOptions = useMemo(() => Array.from(new Set(registrationRows.map(getRegistrationStatus))).sort((a, b) => getStatusLabel(a).localeCompare(getStatusLabel(b), "pt-BR")), [registrationRows]);
  const groupOptions = useMemo(() => Array.from(new Set(registrationRows.map((registration) => registration.group_label?.trim()).filter((group): group is string => Boolean(group)))).sort((a, b) => a.localeCompare(b, "pt-BR")), [registrationRows]);
  const hasUngrouped = registrationRows.some((registration) => !registration.group_label?.trim());

  const getCaptain = (team?: Team) => {
    if (!team) return "—";
    const directNickname = team.captain_nickname?.trim();
    if (directNickname) return directNickname;
    if (team.captain_id !== undefined && team.captain_id !== null) return gamersMap.get(idKey(team.captain_id))?.nickname?.trim() || "—";
    return "—";
  };

  const filteredRegistrations = useMemo(() => {
    const query = normalize(search);
    return registrationRows.filter((registration) => {
      const team = teamsMap.get(registration.team_id);
      const captain = getCaptain(team);
      const matchesSearch = !query || normalize(team?.name).includes(query) || normalize(captain).includes(query);
      const matchesStatus = !statusFilter || getRegistrationStatus(registration) === statusFilter;
      const matchesGroup = !groupFilter || (groupFilter === NO_GROUP ? !registration.group_label?.trim() : registration.group_label?.trim() === groupFilter);
      return matchesSearch && matchesStatus && matchesGroup;
    });
  }, [registrationRows, teamsMap, gamersMap, search, statusFilter, groupFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredRegistrations.length / PAGE_SIZE));
  const visibleRegistrations = filteredRegistrations.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const firstVisible = filteredRegistrations.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const lastVisible = Math.min(page * PAGE_SIZE, filteredRegistrations.length);

  useEffect(() => { setPage(1); }, [search, statusFilter, groupFilter]);
  useEffect(() => { if (page > pageCount) setPage(pageCount); }, [page, pageCount]);

  const handleEditClick = (registration: Registration) => {
    setSelectedRegistration(registration);
    onEditOpen();
  };
  const handleSuccess = () => { void fetchData(); };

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

  const federationName = tournament?.federation?.name?.trim() || tournament?.federationName?.trim() || tournament?.federation_name?.trim() || "Federação não informada";
  const tournamentStatus = tournament?.status?.trim() || "Status não informado";
  const tournamentStatusColor = normalize(tournamentStatus).includes("ativo") || normalize(tournamentStatus) === "open" ? "#74E0B8" : "#F2D875";

  const navLinks = [
    { label: "Inscrições", href: "/torneio", icon: FiClipboard, active: true },
    { label: "Rodadas", href: `/torneio/rodadas/${tournamentId}`, icon: FiCalendar, active: false },
    { label: "Partidas", href: `/torneio/partidas/${tournamentId}`, icon: FaFutbol, active: false },
    { label: "Classificação", href: `/torneio/classificacao/${tournamentId}`, icon: FiAward, active: false },
  ];

  return (
    <Sidebar>
      <Box width="100%" maxW="1500px" mx="auto" px={{ base: 0, sm: 1, lg: 2 }} py={{ base: 5, md: 7 }} color="white" fontFamily="'Orbitron', sans-serif">
        <Box position="relative" overflow="hidden" border="1px solid rgba(234,197,62,.22)" borderRadius={{ base: "16px", md: "20px" }} bgImage={{ base: "linear-gradient(100deg, rgba(5,14,24,.97) 0%, rgba(5,14,24,.9) 68%, rgba(5,14,24,.68) 100%), url('/assets/images/Banner-Arena.png')", md: "linear-gradient(100deg, rgba(5,14,24,.97) 0%, rgba(5,14,24,.86) 65%, rgba(5,14,24,.45) 100%), url('/assets/images/Banner-Arena.png')" }} bgSize="cover" bgPosition="center" boxShadow="0 18px 36px rgba(0,0,0,.18)" p={{ base: 4, md: 6 }}>
          <Flex direction="column" gap={5}>
            <Button as={RouterLink} to="/torneio" leftIcon={<ArrowBackIcon />} alignSelf="flex-start" size="sm" variant="outline" color="#D7E1E8" borderColor="rgba(148,163,179,.25)" borderRadius="9px" _hover={{ color: GOLD, borderColor: "rgba(234,197,62,.5)", bg: "rgba(234,197,62,.05)" }}>Voltar para Campeonatos</Button>
            <Flex direction={{ base: "column", xl: "row" }} justify="space-between" align={{ base: "stretch", xl: "center" }} gap={5}>
              <HStack align="flex-start" spacing={{ base: 3, md: 4 }} minW={0}>
                <Image src={LogoRealDeal} alt="Real Deal Arena E-Sports" boxSize={{ base: "48px", md: "64px" }} objectFit="contain" flexShrink={0} />
                <Box minW={0}>
                  <HStack spacing={3} align="center" flexWrap="wrap">
                    <Heading fontSize={{ base: "xl", sm: "2xl", md: "3xl" }} lineHeight="1.15" color="white" fontWeight="800" textTransform="uppercase">{tournament?.description || (loading ? "Carregando torneio…" : `Torneio ${tournamentId}`)}</Heading>
                    <Badge color={tournamentStatusColor} bg={`${tournamentStatusColor}18`} border="1px solid" borderColor={`${tournamentStatusColor}48`} borderRadius="6px" px={2.5} py={1} fontSize="10px" letterSpacing=".06em">{tournamentStatus}</Badge>
                  </HStack>
                  <Text mt={2} color={GOLD} fontSize="sm" fontWeight="semibold">{federationName}</Text>
                  <Flex mt={3} gap={{ base: 2, md: 4 }} direction={{ base: "column", sm: "row" }} flexWrap="wrap" color="#B9C7D4" fontFamily="'Inter', sans-serif" fontSize="sm">
                    <Text>Período: {formatDate(tournament?.start_date)} — {formatDate(tournament?.end_date)}</Text>
                    <Text>Plataforma: {tournament?.platform || "—"}</Text>
                  </Flex>
                </Box>
              </HStack>
              <Button leftIcon={<FiEdit2 />} onClick={() => { setSelectedTournament(tournament); onTournamentEditOpen(); }} isDisabled={!tournament} alignSelf={{ base: "stretch", xl: "center" }} bg={GOLD} color="#101820" borderRadius="10px" px={5} h="42px" fontWeight="800" _hover={{ bg: "#F5D75E", transform: "translateY(-1px)" }}>Editar Torneio</Button>
            </Flex>
          </Flex>
        </Box>

        <SimpleGrid columns={{ base: 2, xl: 4 }} spacing={{ base: 3, md: 4 }} mt={{ base: 4, md: 5 }}>
          <MetricCard label="Total de inscritos" value={registrationCounts.total} icon={FiUsers} color={GOLD} />
          <MetricCard label="Aprovados" value={registrationCounts.approved} icon={FiCheckCircle} color="#57D6B3" />
          <MetricCard label="Pendentes" value={registrationCounts.pending} icon={FiCalendar} color="#F0A45E" />
          <MetricCard label="Recusados" value={registrationCounts.rejected} icon={FiXCircle} color="#F27676" />
        </SimpleGrid>

        <Box mt={{ base: 4, md: 5 }} border={PANEL_BORDER} bg={PANEL_BG} borderRadius="14px" overflowX="auto">
          <HStack minW="max-content" spacing={0} px={{ base: 2, md: 4 }}>
            {navLinks.map(({ label, href, icon: NavIcon, active }) => (
              <ChakraLink as={RouterLink} to={href} key={label} display="flex" alignItems="center" gap={2.5} px={{ base: 4, md: 6 }} py={4} color={active ? "#F5D75E" : "#91A4B8"} fontSize="sm" fontWeight={active ? "700" : "600"} borderBottom="2px solid" borderColor={active ? GOLD : "transparent"} whiteSpace="nowrap" _hover={{ color: "#F5D75E", textDecoration: "none", bg: "rgba(234,197,62,.035)" }}>
                <Icon as={NavIcon} boxSize={4} />{label}
              </ChakraLink>
            ))}
          </HStack>
        </Box>

        <Box mt={{ base: 4, md: 5 }} bg={PANEL_BG} border={PANEL_BORDER} borderRadius="16px" overflow="hidden" boxShadow="0 16px 36px rgba(0,0,0,.16)">
          <Flex direction={{ base: "column", xl: "row" }} align={{ base: "stretch", xl: "center" }} justify="space-between" gap={4} p={{ base: 4, md: 5 }} borderBottom="1px solid rgba(126,157,184,.14)">
            <Box>
              <Heading fontSize={{ base: "lg", md: "xl" }} color="white">Inscrições</Heading>
              <Text mt={1} color="#91A4B8" fontFamily="'Inter', sans-serif" fontSize="sm">Gerencie as equipes inscritas no campeonato</Text>
            </Box>
            <Grid templateColumns={{ base: "1fr", sm: "minmax(210px, 1.4fr) minmax(140px, .8fr) minmax(130px, .7fr)" }} gap={3} flex="1" maxW={{ xl: "820px" }}>
              <InputGroup size="md">
                <InputLeftElement pointerEvents="none" color="#71869A"><FiSearch /></InputLeftElement>
                <Input type="search" name="tournament-registration-search" autoComplete="off" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar time ou capitão" aria-label="Buscar por time ou capitão" color="white" bg="rgba(4,14,25,.72)" borderColor="rgba(126,157,184,.2)" borderRadius="10px" fontFamily="'Inter', sans-serif" _placeholder={{ color: "#71869A" }} _hover={{ borderColor: "rgba(234,197,62,.38)" }} _focusVisible={{ borderColor: GOLD, boxShadow: `0 0 0 1px ${GOLD}` }} />
              </InputGroup>
              <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filtrar inscrições por status" placeholder="Todos os status" color="white" bg="rgba(4,14,25,.72)" borderColor="rgba(126,157,184,.2)" borderRadius="10px" fontFamily="'Inter', sans-serif" sx={{ option: { bg: "#0B1D2D", color: "white" } }}>
                {statusOptions.map((status) => <option key={status} value={status}>{getStatusLabel(status)}</option>)}
              </Select>
              <Select value={groupFilter} onChange={(event) => setGroupFilter(event.target.value)} aria-label="Filtrar inscrições por grupo" placeholder="Todos os grupos" color="white" bg="rgba(4,14,25,.72)" borderColor="rgba(126,157,184,.2)" borderRadius="10px" fontFamily="'Inter', sans-serif" sx={{ option: { bg: "#0B1D2D", color: "white" } }}>
                {hasUngrouped && <option value={NO_GROUP}>Sem grupo</option>}{groupOptions.map((group) => <option key={group} value={group}>{group}</option>)}
              </Select>
            </Grid>
            <Button leftIcon={<AddIcon />} onClick={onCreateOpen} alignSelf={{ base: "stretch", xl: "auto" }} bg={GOLD} color="#101820" borderRadius="10px" px={5} h="42px" fontWeight="800" _hover={{ bg: "#F5D75E", transform: "translateY(-1px)" }}>Nova Inscrição</Button>
          </Flex>

          <Box overflowX="auto">
            {loading ? <Flex justify="center" align="center" minH="260px"><Spinner size="xl" color={GOLD} thickness="3px" /></Flex> : (
              <Table variant="simple" minW="950px" fontFamily="'Inter', sans-serif">
                <Thead bg="rgba(234,197,62,.055)">
                  <Tr borderBottom="1px solid rgba(234,197,62,.18)">
                    {[{ label: "ID", width: "8%" }, { label: "Time", width: "24%" }, { label: "Capitão", width: "20%" }, { label: "Data da inscrição", width: "17%" }, { label: "Status", width: "13%" }, { label: "Grupo", width: "10%" }, { label: "Ações", width: "8%" }].map((column) => <Th key={column.label} w={column.width} py={4} color="#9BACBC" fontSize="10px" letterSpacing=".12em" fontWeight="700" borderColor="rgba(126,157,184,.12)">{column.label}</Th>)}
                  </Tr>
                </Thead>
                <Tbody>
                  {visibleRegistrations.map((registration, index) => {
                    const team = teamsMap.get(registration.team_id);
                    const captain = getCaptain(team);
                    const status = getRegistrationStatus(registration);
                    const statusStyle = getStatusStyle(status);
                    return <Tr key={registration.id} bg={index % 2 === 0 ? "rgba(20,43,63,.32)" : "rgba(4,15,26,.16)"} borderBottom="1px solid rgba(126,157,184,.09)" _hover={{ bg: "rgba(234,197,62,.045)" }} transition="background .16s ease">
                      <Td py={3.5} color="#8FA4B7" fontSize="xs" borderColor="rgba(126,157,184,.09)">{registration.id}</Td>
                      <Td py={3.5} borderColor="rgba(126,157,184,.09)">
                        <HStack spacing={3} minW={0}>
                          {team?.logo ? <Image src={team.logo} alt={`Logo ${team.name}`} boxSize="38px" objectFit="contain" borderRadius="full" bg="rgba(255,255,255,.06)" p="3px" flexShrink={0} /> : <Avatar name={team?.name || `Time ${registration.team_id}`} size="sm" bg="rgba(234,197,62,.12)" color="#EAC53E" flexShrink={0} />}
                          <Box minW={0}><Text color="#F0F4F7" fontSize="sm" fontWeight="600" noOfLines={1}>{team?.name || `Time ${registration.team_id}`}</Text><Text color="#8296A9" fontSize="xs">ID {registration.team_id}</Text></Box>
                        </HStack>
                      </Td>
                      <Td py={3.5} borderColor="rgba(126,157,184,.09)"><HStack spacing={2.5}><Avatar name={captain} size="xs" bg="rgba(140,185,255,.14)" color="#A7CEFF" /><Text color="#D5E0E8" fontSize="sm" noOfLines={1}>{captain}</Text></HStack></Td>
                      <Td py={3.5} color="#AFC0CF" fontSize="xs" whiteSpace="nowrap" borderColor="rgba(126,157,184,.09)">{formatDateTime(registration.registered_at || registration.created_at)}</Td>
                      <Td py={3.5} borderColor="rgba(126,157,184,.09)"><Badge px={2.5} py={1} borderRadius="6px" fontSize="10px" color={statusStyle.color} bg={statusStyle.bg} border="1px solid" borderColor={statusStyle.border}>{getStatusLabel(status)}</Badge></Td>
                      <Td py={3.5} color="#C7D3DD" fontSize="sm" borderColor="rgba(126,157,184,.09)">{registration.group_label?.trim() || "—"}</Td>
                      <Td py={3.5} borderColor="rgba(126,157,184,.09)"><Button leftIcon={<FiEdit2 />} size="sm" variant="outline" color="#D4DEE6" borderColor="rgba(148,163,179,.24)" borderRadius="8px" fontSize="xs" onClick={() => handleEditClick(registration)} _hover={{ color: GOLD, borderColor: "rgba(234,197,62,.48)", bg: "rgba(234,197,62,.05)" }}>Editar</Button></Td>
                    </Tr>;
                  })}
                  {visibleRegistrations.length === 0 && <Tr><Td colSpan={7} py={12} textAlign="center" borderColor="rgba(126,157,184,.09)"><VStack spacing={2}><Icon as={FiFlag} boxSize={6} color="#657B90" /><Text color="#AFC0CF" fontSize="sm">{loadError ? "Não foi possível carregar as inscrições." : "Nenhuma inscrição encontrada com esses filtros."}</Text></VStack></Td></Tr>}
                </Tbody>
              </Table>
            )}
          </Box>

          {!loading && <Flex direction={{ base: "column", sm: "row" }} align={{ base: "flex-start", sm: "center" }} justify="space-between" gap={3} px={{ base: 4, md: 5 }} py={4} borderTop="1px solid rgba(126,157,184,.13)">
            <Text color="#8296A9" fontSize="xs" fontFamily="'Inter', sans-serif">Exibindo <Text as="span" color="#DCE5EC" fontWeight="600">{firstVisible}–{lastVisible}</Text> de <Text as="span" color="#DCE5EC" fontWeight="600">{registrations === null ? "—" : filteredRegistrations.length}</Text> inscrições</Text>
            <HStack spacing={2}><Button size="xs" variant="outline" color="#AFC0CF" borderColor="rgba(148,163,179,.2)" isDisabled={page <= 1} onClick={() => setPage((current) => current - 1)} _hover={{ borderColor: "rgba(234,197,62,.45)", color: GOLD }}>Anterior</Button><Text minW="58px" textAlign="center" color="#AFC0CF" fontSize="xs">{page} / {pageCount}</Text><Button size="xs" variant="outline" color="#AFC0CF" borderColor="rgba(148,163,179,.2)" isDisabled={page >= pageCount} onClick={() => setPage((current) => current + 1)} _hover={{ borderColor: "rgba(234,197,62,.45)", color: GOLD }}>Próxima</Button></HStack>
          </Flex>}
        </Box>

        <RegisterTeamModal isOpen={isCreateOpen} onClose={onCreateClose} onSuccess={handleSuccess} tournamentId={tournamentId} />
        {selectedRegistration && <EditRegistrationModal isOpen={isEditOpen} onClose={() => { setSelectedRegistration(null); onEditClose(); }} registration={selectedRegistration} onSuccess={handleSuccess} />}
        <EditTournamentDetailsModal isOpen={isTournamentEditOpen} onClose={onTournamentEditClose} selectedTournament={selectedTournament} setSelectedTournament={handleTournamentStateChange} handleSave={handleTournamentSave} onDeleteAlertOpen={onTournamentDeleteOpen} />
        <DeleteTournamentAlert isOpen={isTournamentDeleteOpen} onClose={onTournamentDeleteClose} cancelRef={cancelRef} handleDelete={handleTournamentDelete} />
      </Box>
    </Sidebar>
  );
};

export default TeamRegistrationPage;
