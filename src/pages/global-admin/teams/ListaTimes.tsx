import React, { useEffect, useMemo, useRef, useState } from "react";
import { api, isAxiosError } from "../../../API";
import type { AxiosResponse } from "axios";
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
import { AddIcon } from "@chakra-ui/icons";
import { BsGearFill } from "react-icons/bs";
import { FiActivity, FiEdit2, FiSearch, FiShield, FiUsers } from "react-icons/fi";
import Sidebar from "../../../components/Sidebar/Sidebar";
import { EditTimerModal, AddTimerModal, DeleteTimerAlert } from "../components/teams/TimesModals/TimesModa";
import AddPlayerToTeamModal from "../components/teams/AddPlayerToTeamModal/AddPlayerToTeamModal";
import { PlayerManagementModal } from "../components/teams/AddPlayerToTeamModal/modaldragdrop";

interface Team {
  id: number | string;
  created_at?: string;
  createdAt?: string;
  name: string;
  logo: string;
  captain_id: number | string;
  captain_nickname?: string | null;
  active: boolean;
}

interface Gamer {
  id: number | string;
  nickname?: string | null;
  team_id?: number | string | null;
}

interface TeamMembership {
  id?: number | string;
  player_id?: number | string | null;
  playerId?: number | string | null;
  team_id?: number | string | null;
  teamId?: number | string | null;
  left_at?: string | null;
  leftAt?: string | null;
}

type TeamFormData = Omit<Team, "id" | "created_at" | "createdAt">;
const GOLD = "#EAC53E";
const MUTED = "#91A4B8";
const PANEL_BG = "linear-gradient(145deg, rgba(15, 34, 52, 0.96), rgba(7, 19, 32, 0.98))";
const PANEL_BORDER = "1px solid rgba(126, 157, 184, 0.16)";
const PAGE_SIZE = 10;
const NO_CAPTAIN = "__no_captain__";

const idKey = (value?: number | string | null) => String(value ?? "").trim();
const hasCaptain = (team: Team) => idKey(team.captain_id) !== "" && idKey(team.captain_id) !== "0";
const teamIsActive = (active: unknown): boolean | null => {
  if (active === true || ["true", "active", "ativo", "1"].includes(String(active ?? "").trim().toLocaleLowerCase("pt-BR"))) return true;
  if (active === false || ["false", "inactive", "inativo", "0"].includes(String(active ?? "").trim().toLocaleLowerCase("pt-BR"))) return false;
  return null;
};
const formatCreatedAt = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(date);
};

const MetricCard = ({ label, value, icon, color }: { label: string; value: number; icon: React.ElementType; color: string }) => (
  <Flex minW={0} minH={{ base: "94px", md: "108px" }} align="center" gap={{ base: 3, md: 4 }} p={{ base: 3.5, md: 4 }} bg={PANEL_BG} border={PANEL_BORDER} borderRadius="14px" boxShadow="0 12px 28px rgba(0,0,0,.14)">
    <Flex flexShrink={0} align="center" justify="center" boxSize={{ base: "40px", md: "46px" }} borderRadius="13px" bg={`${color}16`} border="1px solid" borderColor={`${color}45`}>
      <Icon as={icon} boxSize={{ base: 4, md: 5 }} color={color} />
    </Flex>
    <Box minW={0}>
      <Text color={MUTED} fontSize={{ base: "xs", md: "sm" }} lineHeight="1.3" noOfLines={2}>{label}</Text>
      <Text mt={1} color="white" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="800" lineHeight="1">{value}</Text>
    </Box>
  </Flex>
);

const PlayersList: React.FC = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [gamers, setGamers] = useState<Gamer[]>([]);
  const [memberships, setMemberships] = useState<TeamMembership[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [newTeam, setNewTeam] = useState<TeamFormData>({ name: "", logo: "", captain_id: 0, active: false });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [captainFilter, setCaptainFilter] = useState("");
  const [page, setPage] = useState(1);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);

  const { isOpen: isEditOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isAddOpen, onOpen: onAddOpen, onClose: onAddClose } = useDisclosure();
  const { isOpen: isDeleteAlertOpen, onOpen: onDeleteAlertOpen, onClose: onDeleteAlertClose } = useDisclosure();
  const { isOpen: isManagementOpen, onOpen: onManagementOpen, onClose: onManagementClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const toast = useToast();

  const loadPageData = async () => {
    const token = localStorage.getItem("token");
    const config = { headers: { Authorization: `Bearer ${token}` } };
    const results = await Promise.allSettled([
      api.get<unknown>("/api/team", config),
      api.get<unknown>("/api/gamer", config),
      api.get<unknown>("/api/team_memberships", config),
    ]);
    const [teamResult, gamerResult, membershipResult] = results;
    if (teamResult.status === "fulfilled" && Array.isArray(teamResult.value.data)) setTeams(teamResult.value.data as Team[]);
    else if (teamResult.status === "rejected") console.error("Erro ao buscar times:", teamResult.reason);
    if (gamerResult.status === "fulfilled" && Array.isArray(gamerResult.value.data)) setGamers(gamerResult.value.data as Gamer[]);
    else if (gamerResult.status === "rejected") console.error("Erro ao buscar jogadores vinculados aos times:", gamerResult.reason);
    if (membershipResult.status === "fulfilled" && Array.isArray(membershipResult.value.data)) setMemberships(membershipResult.value.data as TeamMembership[]);
    else {
      setMemberships(null);
      if (membershipResult.status === "rejected") console.error("Erro ao buscar vínculos de jogadores e times:", membershipResult.reason);
    }
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    const initialLoad = async () => {
      await loadPageData();
      if (!active) return;
    };
    void initialLoad();
    return () => { active = false; };
  }, []);

  const gamersById = useMemo(() => new Map(gamers.map((gamer) => [idKey(gamer.id), gamer])), [gamers]);
  const captainName = (team: Team) => {
    const directName = team.captain_nickname?.trim();
    if (directName) return directName;
    return hasCaptain(team) ? gamersById.get(idKey(team.captain_id))?.nickname?.trim() || "Capitão não identificado" : "Sem capitão";
  };

  const memberCounts = useMemo(() => {
    const counts = new Map<string, number>();
    if (memberships !== null) {
      teams.forEach((team) => {
        const linkedGamerIds = new Set(memberships.flatMap((membership) => {
          const membershipTeamId = membership.team_id ?? membership.teamId;
          const gamerId = membership.player_id ?? membership.playerId;
          const leftAt = membership.left_at ?? membership.leftAt;
          if (idKey(membershipTeamId) !== idKey(team.id) || !gamerId || leftAt) return [];
          return [idKey(gamerId)];
        }));
        counts.set(idKey(team.id), linkedGamerIds.size);
      });
    } else {
      teams.forEach((team) => counts.set(idKey(team.id), gamers.filter((gamer) => idKey(gamer.team_id) === idKey(team.id)).length));
    }
    return counts;
  }, [gamers, memberships, teams]);

  const metrics = useMemo(() => {
    const active = teams.filter((team) => teamIsActive(team.active) === true).length;
    const inactive = teams.filter((team) => teamIsActive(team.active) === false).length;
    return { total: teams.length, active, inactive, captains: teams.filter(hasCaptain).length };
  }, [teams]);

  const captainOptions = useMemo(() => {
    const options = new Map<string, string>();
    teams.forEach((team) => {
      if (hasCaptain(team)) options.set(idKey(team.captain_id), captainName(team));
    });
    return Array.from(options.entries()).sort((a, b) => a[1].localeCompare(b[1], "pt-BR"));
  }, [teams, gamersById]);

  const filteredTeams = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("pt-BR");
    return teams.filter((team) => {
      const matchesSearch = !query || team.name?.toLocaleLowerCase("pt-BR").includes(query);
      const status = teamIsActive(team.active);
      const matchesStatus = !statusFilter || (statusFilter === "active" && status === true) || (statusFilter === "inactive" && status === false) || (statusFilter === "unknown" && status === null);
      const matchesCaptain = !captainFilter || (captainFilter === NO_CAPTAIN ? !hasCaptain(team) : idKey(team.captain_id) === captainFilter);
      return matchesSearch && matchesStatus && matchesCaptain;
    });
  }, [teams, search, statusFilter, captainFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredTeams.length / PAGE_SIZE));
  const visibleTeams = filteredTeams.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const firstVisible = filteredTeams.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const lastVisible = Math.min(page * PAGE_SIZE, filteredTeams.length);
  const hasUnknownStatus = teams.some((team) => teamIsActive(team.active) === null);

  useEffect(() => { setPage(1); }, [search, statusFilter, captainFilter]);
  useEffect(() => { if (page > pageCount) setPage(pageCount); }, [page, pageCount]);

  const handleAddSave = async (logoFile: File | null) => {
    if (!newTeam.name || !logoFile || newTeam.captain_id === undefined || newTeam.captain_id === null) {
      toast({ title: "Campos obrigatórios", description: "Preencha todos os campos antes de adicionar.", status: "warning", duration: 4000, isClosable: true });
      return;
    }
    const cleanPayload = { name: String(newTeam.name), logo: null, captain_id: Number(newTeam.captain_id), active: Boolean(newTeam.active) };
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("data", new Blob([JSON.stringify(cleanPayload)], { type: "application/json" }));
      formData.append("logo", logoFile);
      const response = await api.post<Team>("/api/team", formData, { headers: { Authorization: `Bearer ${token}` } });
      toast({ title: "Time adicionado com sucesso!", description: `${newTeam.name} foi registrado.`, status: "success", duration: 4000, isClosable: true });
      setTeams((previous) => [...previous, response.data]);
      setNewTeam({ name: "", logo: "", captain_id: 0, active: false });
      onAddClose();
    } catch (error) {
      if (isAxiosError(error)) {
        console.error("Erro ao adicionar Time:", error);
        toast({ title: "Erro ao adicionar Time", description: error.response?.status === 409 ? "Conflito: name ou captain_id já existem." : "Verifique sua conexão ou tente novamente.", status: "error", duration: 4000, isClosable: true });
      } else {
        console.error("Erro desconhecido:", error);
        toast({ title: "Erro inesperado", description: "Tente novamente mais tarde.", status: "error", duration: 4000, isClosable: true });
      }
    }
  };

  const handleSave = async (logoFile: File | null = null, removeLogo = false) => {
    if (!selectedTeam) return;
    if (!selectedTeam.name || !selectedTeam.captain_id || (!selectedTeam.logo && !logoFile && !removeLogo)) {
      toast({ title: "Campos obrigatórios", description: "Preencha os campos essenciais antes de salvar.", status: "warning", duration: 4000, isClosable: true });
      return;
    }
    const { id, created_at, createdAt, ...rest } = selectedTeam;
    const cleanPayload = Object.fromEntries(Object.entries(rest).map(([key, value]) => [key, value === undefined ? null : value]));
    if (logoFile || removeLogo) cleanPayload.logo = null;
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };
      let response: AxiosResponse<Team>;
      if (logoFile) {
        const formData = new FormData();
        formData.append("data", new Blob([JSON.stringify(cleanPayload)], { type: "application/json" }));
        formData.append("logo", logoFile);
        response = await api.put(`/api/team/${id}`, formData, { headers });
      } else {
        response = await api.put(`/api/team/${id}`, cleanPayload, { headers: { ...headers, "Content-Type": "application/json" } });
      }
      setTeams((previous) => previous.map((team) => team.id === response.data.id ? response.data : team));
      setSelectedTeam(response.data);
      onClose();
      toast({ title: "Time atualizado", description: "As informações foram salvas com sucesso.", status: "success", duration: 4000, isClosable: true });
    } catch (error) {
      if (isAxiosError(error)) console.error("Erro ao salvar Time:", error);
      else console.error("Erro desconhecido:", error);
      toast({ title: "Erro ao salvar", description: "Não foi possível atualizar o Time.", status: "error", duration: 4000, isClosable: true });
    }
  };

  const handleDelete = async () => {
    if (!selectedTeam) return;
    try {
      const token = localStorage.getItem("token");
      await api.delete(`/api/team/${selectedTeam.id}`, { headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` } });
      setTeams((previous) => previous.filter((team) => team.id !== selectedTeam.id));
      setSelectedTeam(null);
      onClose();
      toast({ title: "Time deletado", description: "O Time foi removido com sucesso.", status: "success", duration: 4000, isClosable: true });
    } catch (error) {
      if (isAxiosError(error)) console.error("Erro ao deletar Time:", error);
      else console.error("Erro desconhecido:", error);
      toast({ title: "Erro ao deletar", description: isAxiosError(error) && error.response?.status === 409 ? "Conflito ao deletar Time (referência cruzada)." : "Ocorreu um problema ao remover o Time.", status: "error", duration: 4000, isClosable: true });
    }
  };

  const closeManagement = () => {
    onManagementClose();
    void loadPageData();
  };

  const openEdit = (team: Team) => {
    setSelectedTeam(team);
    onOpen();
  };

  return (
    <Sidebar>
      <Box width="100%" maxW="1500px" mx="auto" px={{ base: 0, sm: 1, lg: 2 }} py={{ base: 5, md: 7 }} color="white" fontFamily="'Orbitron', sans-serif">
        <Box
          position="relative"
          overflow="hidden"
          minH={{ base: "140px", md: "160px" }}
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          gap={5}
          px={{ base: 5, md: 9 }}
          py={{ base: 3, md: 4 }}
          border="1px solid rgba(234, 197, 62, 0.22)"
          borderRadius={{ base: "16px", md: "20px" }}
          boxShadow="0 18px 44px rgba(0,0,0,.22), inset 0 0 45px rgba(8,18,30,.28)"
        >
          <Flex position="relative" zIndex={1} align="stretch" gap={{ base: 3, md: 4 }}>
            <Box w="4px" flexShrink={0} borderRadius="full" bg={GOLD} boxShadow="0 0 18px rgba(234,197,62,.65)" />
            <Box>
              <Text color={GOLD} fontSize={{ base: "9px", md: "10px" }} letterSpacing="0.25em" fontWeight="bold" mb={2}>REAL DEAL ARENA E-SPORTS</Text>
              <Heading fontSize={{ base: "xl", sm: "2xl", md: "3xl", xl: "4xl" }} lineHeight="1.15" letterSpacing={{ base: "0.06em", md: "0.1em" }} fontWeight="800" color="white" textShadow="0 3px 18px rgba(0,0,0,.55)">GESTÃO DE TIMES</Heading>
              <Text mt={3} color="#B9C7D4" fontFamily="'Inter', sans-serif" fontSize={{ base: "sm", md: "md" }}>Gerencie os times da plataforma.</Text>
            </Box>
          </Flex>
        </Box>

        <SimpleGrid columns={{ base: 2, xl: 4 }} spacing={{ base: 3, md: 4 }} mt={{ base: 4, md: 5 }}>
          <MetricCard label="Total de times" value={metrics.total} icon={FiUsers} color={GOLD} />
          <MetricCard label="Times ativos" value={metrics.active} icon={FiActivity} color="#57D6B3" />
          <MetricCard label="Times inativos" value={metrics.inactive} icon={FiActivity} color="#F27676" />
          <MetricCard label="Times com capitão" value={metrics.captains} icon={FiShield} color="#8CB9FF" />
        </SimpleGrid>

        <Box mt={{ base: 4, md: 5 }} bg={PANEL_BG} border={PANEL_BORDER} borderRadius="16px" overflow="hidden" boxShadow="0 18px 44px rgba(0,0,0,.2)">
          <Flex direction={{ base: "column", xl: "row" }} align={{ base: "stretch", xl: "center" }} justify="space-between" gap={3} p={{ base: 4, md: 5 }} borderBottom="1px solid rgba(126,157,184,.14)">
            <Grid templateColumns={{ base: "1fr", md: "minmax(210px, 1.5fr) minmax(140px, .8fr) minmax(170px, 1fr)" }} gap={3} flex="1" maxW={{ xl: "850px" }}>
              <InputGroup size="md">
                <InputLeftElement pointerEvents="none" color="#71869A"><FiSearch /></InputLeftElement>
                <Input type="search" name="global-admin-team-search" autoComplete="off" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Pesquisar nome do time" aria-label="Pesquisar nome do time" color="white" bg="rgba(4, 14, 25, .72)" borderColor="rgba(126,157,184,.2)" borderRadius="10px" fontFamily="'Inter', sans-serif" _placeholder={{ color: "#71869A" }} _hover={{ borderColor: "rgba(234,197,62,.38)" }} _focusVisible={{ borderColor: GOLD, boxShadow: `0 0 0 1px ${GOLD}` }} />
              </InputGroup>
              <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filtrar por status" placeholder="Todos os status" color="white" bg="rgba(4, 14, 25, .72)" borderColor="rgba(126,157,184,.2)" borderRadius="10px" fontFamily="'Inter', sans-serif" _hover={{ borderColor: "rgba(234,197,62,.38)" }} sx={{ option: { bg: "#0B1D2D", color: "white" } }}>
                <option value="active">Ativo</option><option value="inactive">Inativo</option>{hasUnknownStatus && <option value="unknown">Não informado</option>}
              </Select>
              <Select value={captainFilter} onChange={(event) => setCaptainFilter(event.target.value)} aria-label="Filtrar por capitão" placeholder="Todos os capitães" color="white" bg="rgba(4, 14, 25, .72)" borderColor="rgba(126,157,184,.2)" borderRadius="10px" fontFamily="'Inter', sans-serif" _hover={{ borderColor: "rgba(234,197,62,.38)" }} sx={{ option: { bg: "#0B1D2D", color: "white" } }}>
                <option value={NO_CAPTAIN}>Sem capitão</option>{captainOptions.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </Select>
            </Grid>
            <HStack spacing={3} align={{ base: "stretch", xl: "center" }}>
              <Button leftIcon={<AddIcon />} onClick={onAddOpen} flex="1" bg={GOLD} color="#101820" borderRadius="10px" px={4} h="42px" fontWeight="800" boxShadow="0 0 18px rgba(234,197,62,.2)" _hover={{ bg: "#F5D75E", transform: "translateY(-1px)" }}>Novo Time</Button>
              <Button leftIcon={<BsGearFill />} onClick={onManagementOpen} flex="1" variant="outline" color={GOLD} borderColor="rgba(234,197,62,.42)" borderRadius="10px" px={4} h="42px" fontWeight="700" _hover={{ bg: "rgba(234,197,62,.08)", borderColor: GOLD }}>Gerenciamento</Button>
            </HStack>
          </Flex>

          <Box overflowX="auto">
            {loading ? (
              <Flex justify="center" align="center" minH="260px"><Spinner size="xl" color={GOLD} thickness="3px" /></Flex>
            ) : (
              <Table variant="simple" minW="1080px" fontFamily="'Inter', sans-serif">
                <Thead bg="rgba(234,197,62,.055)">
                  <Tr borderBottom="1px solid rgba(234,197,62,.18)">
                    {[{ label: "ID", width: "7%" }, { label: "Logo", width: "9%" }, { label: "Nome do time", width: "19%" }, { label: "Capitão", width: "17%" }, { label: "Jogadores", width: "13%" }, { label: "Status", width: "12%" }, { label: "Criado em", width: "13%" }, { label: "Ações", width: "10%" }].map((column) => <Th key={column.label} w={column.width} py={4} color="#9BACBC" fontSize="10px" letterSpacing=".13em" fontWeight="700" borderColor="rgba(126,157,184,.12)">{column.label}</Th>)}
                  </Tr>
                </Thead>
                <Tbody>
                  {visibleTeams.map((team, index) => {
                    const status = teamIsActive(team.active);
                    return (
                      <Tr key={team.id} bg={index % 2 === 0 ? "rgba(20,43,63,.32)" : "rgba(4,15,26,.16)"} borderBottom="1px solid rgba(126,157,184,.09)" _hover={{ bg: "rgba(234,197,62,.055)" }} transition="background .16s ease">
                        <Td py={3.5} color="#8FA4B7" fontSize="xs" borderColor="rgba(126,157,184,.09)">{team.id}</Td>
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)">
                          {team.logo ? <Image src={team.logo} alt={`Escudo ${team.name}`} boxSize="40px" objectFit="contain" borderRadius="full" bg="rgba(255,255,255,.06)" p="3px" /> : <Avatar name={team.name} size="sm" bg="rgba(234,197,62,.12)" color="#EAC53E" />}
                        </Td>
                        <Td py={3.5} color="#F0F4F7" fontSize="sm" fontWeight="600" borderColor="rgba(126,157,184,.09)">{team.name || "—"}</Td>
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)">
                          {hasCaptain(team) ? <HStack spacing={2}><Avatar name={captainName(team)} size="xs" bg="rgba(140,185,255,.14)" color="#A7CEFF" /><Text color="#D5E0E8" fontSize="sm" noOfLines={1}>{captainName(team)}</Text></HStack> : <Text color="#8296A9" fontSize="sm">Sem capitão</Text>}
                        </Td>
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)"><Badge px={2.5} py={1} borderRadius="6px" color="#DCE5EC" bg="rgba(126,157,184,.11)" border="1px solid rgba(126,157,184,.2)" fontSize="xs">{memberCounts.get(idKey(team.id)) ?? 0}</Badge></Td>
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)">
                          {status === true ? <Badge px={2.5} py={1} borderRadius="6px" color="#74E0B8" bg="rgba(50,190,140,.12)" border="1px solid rgba(50,190,140,.28)">Ativo</Badge> : status === false ? <Badge px={2.5} py={1} borderRadius="6px" color="#FF9696" bg="rgba(232,83,83,.12)" border="1px solid rgba(232,83,83,.28)">Inativo</Badge> : <Text color="#8296A9" fontSize="sm">Não informado</Text>}
                        </Td>
                        <Td py={3.5} color="#AFC0CF" fontSize="xs" whiteSpace="nowrap" borderColor="rgba(126,157,184,.09)">{formatCreatedAt(team.created_at || team.createdAt)}</Td>
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)"><Button leftIcon={<FiEdit2 />} size="sm" variant="outline" color="#D4DEE6" borderColor="rgba(148,163,179,.24)" borderRadius="8px" fontSize="xs" onClick={() => openEdit(team)} _hover={{ color: GOLD, borderColor: "rgba(234,197,62,.55)", bg: "rgba(234,197,62,.06)" }}>Editar</Button></Td>
                      </Tr>
                    );
                  })}
                  {visibleTeams.length === 0 && <Tr><Td colSpan={8} py={12} textAlign="center" borderColor="rgba(126,157,184,.09)"><VStack spacing={2}><Icon as={FiUsers} boxSize={6} color="#657B90" /><Text color="#AFC0CF" fontSize="sm">Nenhum time encontrado com esses filtros.</Text></VStack></Td></Tr>}
                </Tbody>
              </Table>
            )}
          </Box>

          {!loading && <Flex direction={{ base: "column", sm: "row" }} align={{ base: "flex-start", sm: "center" }} justify="space-between" gap={3} px={{ base: 4, md: 5 }} py={4} borderTop="1px solid rgba(126,157,184,.13)">
            <Text color="#8296A9" fontSize="xs" fontFamily="'Inter', sans-serif">Exibindo <Text as="span" color="#DCE5EC" fontWeight="600">{firstVisible}–{lastVisible}</Text> de <Text as="span" color="#DCE5EC" fontWeight="600">{filteredTeams.length}</Text> times</Text>
            <HStack spacing={2}>
              <Button size="xs" variant="outline" color="#AFC0CF" borderColor="rgba(148,163,179,.2)" isDisabled={page <= 1} onClick={() => setPage((current) => current - 1)} _hover={{ borderColor: "rgba(234,197,62,.45)", color: GOLD }}>Anterior</Button>
              <Text minW="58px" textAlign="center" color="#AFC0CF" fontSize="xs">{page} / {pageCount}</Text>
              <Button size="xs" variant="outline" color="#AFC0CF" borderColor="rgba(148,163,179,.2)" isDisabled={page >= pageCount} onClick={() => setPage((current) => current + 1)} _hover={{ borderColor: "rgba(234,197,62,.45)", color: GOLD }}>Próxima</Button>
            </HStack>
          </Flex>}
        </Box>

        <EditTimerModal isOpen={isEditOpen} onClose={onClose} selectedPlayer={selectedTeam} setSelectedPlayer={setSelectedTeam} handleSave={handleSave} onDeleteAlertOpen={onDeleteAlertOpen} />
        <AddTimerModal isOpen={isAddOpen} onClose={onAddClose} newPlayer={newTeam} setNewPlayer={setNewTeam} handleAddSave={handleAddSave} />
        <DeleteTimerAlert isOpen={isDeleteAlertOpen} onClose={onDeleteAlertClose} cancelRef={cancelRef} handleDelete={handleDelete} />
        <AddPlayerToTeamModal isOpen={isAssignModalOpen} onClose={() => setIsAssignModalOpen(false)} teamId={selectedTeamId!} onAssign={() => {}} />
        <PlayerManagementModal isOpen={isManagementOpen} onClose={closeManagement} />
      </Box>
    </Sidebar>
  );
};

export default PlayersList;
