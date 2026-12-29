import React, { useEffect, useMemo, useRef, useState } from "react";
import { api, isAxiosError } from "../../../../API";
import {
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
import { FiActivity, FiCalendar, FiCheckCircle, FiEdit2, FiSearch, FiUsers } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../../../components/Sidebar/Sidebar";
import { EditTournamentModal, AddTournamentModal, DeleteTournamentAlert } from "../../components/tournaments/modalTorneio/index";
import { isTournamentOpenForRegistration, toApiTournamentStatus, toUiTournamentStatus } from "../../../../utils/tournamentStatus";

interface Tournament {
  id: number;
  created_at?: string | null;
  createdAt?: string | null;
  description: string;
  start_date?: string | null;
  end_date?: string | null;
  type: string;
  status: string;
  platform: string;
  federation_name?: string | null;
  federationName?: string | null;
  federation?: { id?: number | string | null; name?: string | null } | null;
}

const GOLD = "#EAC53E";
const MUTED = "#91A4B8";
const PANEL_BG = "linear-gradient(145deg, rgba(15, 34, 52, 0.96), rgba(7, 19, 32, 0.98))";
const PANEL_BORDER = "1px solid rgba(126, 157, 184, 0.16)";
const PAGE_SIZE = 10;
const normalize = (value?: string | null) => (value || "").trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const getFederationName = (tournament: Tournament) =>
  tournament.federation?.name?.trim() || tournament.federationName?.trim() || tournament.federation_name?.trim() || "";

const formatDate = (value?: string | null) => {
  if (!value) return "—";
  const trimmed = value.trim();
  const isoDate = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoDate) return `${isoDate[3]}/${isoDate[2]}/${isoDate[1]}`;
  const brDate = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (brDate) return `${brDate[1]}/${brDate[2]}/${brDate[3]}`;
  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }).format(date);
};

const getStatusColors = (status: string) => {
  const value = normalize(status);
  if (["ativo", "ativa", "active", "open"].includes(value)) return { color: "#74E0B8", bg: "rgba(50,190,140,.12)", border: "rgba(50,190,140,.28)" };
  if (["em andamento", "andamento", "in progress", "ongoing"].includes(value)) return { color: "#83C8FA", bg: "rgba(68,158,225,.14)", border: "rgba(68,158,225,.3)" };
  if (["encerrado", "encerrada", "finalizado", "finalizada", "finished", "completed", "closed"].includes(value)) return { color: "#B4C0CC", bg: "rgba(148,163,179,.12)", border: "rgba(148,163,179,.24)" };
  if (["pendente", "pending", "inscricoes abertas", "scheduled", "agendado", "agendada"].includes(value)) return { color: "#F7DC74", bg: "rgba(234,197,62,.12)", border: "rgba(234,197,62,.28)" };
  return { color: "#C3D0DB", bg: "rgba(148,163,179,.12)", border: "rgba(148,163,179,.2)" };
};

const MetricCard = ({ label, value, icon, color, highlight = false }: { label: string; value: number | null; icon: React.ElementType; color: string; highlight?: boolean }) => (
  <Flex minW={0} minH={{ base: "94px", md: "108px" }} align="center" gap={{ base: 3, md: 4 }} p={{ base: 3.5, md: 4 }} bg={highlight ? "linear-gradient(145deg, rgba(234,197,62,.13), rgba(15,34,52,.96) 58%, rgba(7,19,32,.98))" : PANEL_BG} border="1px solid" borderColor={highlight ? "rgba(234,197,62,.34)" : "rgba(126,157,184,.16)"} borderRadius="14px" boxShadow="0 12px 28px rgba(0,0,0,.14)">
    <Flex flexShrink={0} align="center" justify="center" boxSize={{ base: "40px", md: "46px" }} borderRadius="13px" bg={`${color}16`} border="1px solid" borderColor={`${color}45`}><Icon as={icon} boxSize={{ base: 4, md: 5 }} color={color} /></Flex>
    <Box minW={0}>
      <Text color={MUTED} fontSize={{ base: "xs", md: "sm" }} lineHeight="1.3" noOfLines={2}>{label}</Text>
      <Text mt={1} color="white" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="800" lineHeight="1">{value === null ? "—" : value}</Text>
    </Box>
  </Flex>
);

const TournamentsList: React.FC = () => {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [registrationsCount, setRegistrationsCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [federationFilter, setFederationFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [newTournament, setNewTournament] = useState<Omit<Tournament, "id" | "created_at" | "createdAt">>({
    description: "", start_date: "", end_date: "", type: "", status: "", platform: "",
  });

  const { isOpen: isEditModalOpen, onOpen: onEditOpen, onClose: onEditClose } = useDisclosure();
  const { isOpen: isAddModalOpen, onOpen: onAddOpen, onClose: onAddClose } = useDisclosure();
  const { isOpen: isDeleteAlertOpen, onOpen: onDeleteAlertOpen, onClose: onDeleteAlertClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const toast = useToast();
  const navigate = useNavigate();

  const loadRegistrationsCount = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await api.get<unknown>("/api/tournament_registrations/active", { headers: { Authorization: `Bearer ${token}` } });
      if (Array.isArray(response.data)) setRegistrationsCount(response.data.length);
      else setRegistrationsCount(null);
    } catch (error) {
      console.error("Erro ao buscar inscrições dos torneios:", error);
      setRegistrationsCount(null);
    }
  };

  useEffect(() => {
    let active = true;
    const fetchPageData = async () => {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [tournamentResult] = await Promise.allSettled([
        api.get<unknown>("/api/tournaments", config),
        loadRegistrationsCount(),
      ]);
      if (!active) return;
      if (tournamentResult.status === "fulfilled" && Array.isArray(tournamentResult.value.data)) {
        setTournaments((tournamentResult.value.data as Tournament[]).map((tournament) => ({ ...tournament, status: toUiTournamentStatus(tournament.status) })));
      } else if (tournamentResult.status === "rejected") {
        console.error("Erro ao buscar torneios:", tournamentResult.reason);
      }
      setLoading(false);
    };
    void fetchPageData();
    return () => { active = false; };
  }, []);

  const statuses = useMemo(() => Array.from(new Set(tournaments.map((item) => item.status?.trim()).filter((value): value is string => Boolean(value)))).sort((a, b) => a.localeCompare(b, "pt-BR")), [tournaments]);
  const types = useMemo(() => Array.from(new Set(tournaments.map((item) => item.type?.trim()).filter((value): value is string => Boolean(value)))).sort((a, b) => a.localeCompare(b, "pt-BR")), [tournaments]);
  const federations = useMemo(() => Array.from(new Set(tournaments.map(getFederationName).filter(Boolean))).sort((a, b) => a.localeCompare(b, "pt-BR")), [tournaments]);
  const metrics = useMemo(() => ({
    total: tournaments.length,
    active: tournaments.filter((item) => isTournamentOpenForRegistration(item.status)).length,
    inactive: tournaments.filter((item) => !isTournamentOpenForRegistration(item.status)).length,
  }), [tournaments]);

  const filteredTournaments = useMemo(() => {
    const query = normalize(search);
    return tournaments.filter((tournament) => {
      const federation = getFederationName(tournament);
      const matchesSearch = !query || normalize(tournament.description).includes(query) || normalize(federation).includes(query);
      const matchesStatus = !statusFilter || normalize(tournament.status) === normalize(statusFilter);
      const matchesType = !typeFilter || normalize(tournament.type) === normalize(typeFilter);
      const matchesFederation = !federationFilter || federation === federationFilter;
      return matchesSearch && matchesStatus && matchesType && matchesFederation;
    });
  }, [tournaments, search, statusFilter, typeFilter, federationFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredTournaments.length / PAGE_SIZE));
  const visibleTournaments = filteredTournaments.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const firstVisible = filteredTournaments.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const lastVisible = Math.min(page * PAGE_SIZE, filteredTournaments.length);

  useEffect(() => { setPage(1); }, [search, statusFilter, typeFilter, federationFilter]);
  useEffect(() => { if (page > pageCount) setPage(pageCount); }, [page, pageCount]);

  const handleAddSave = async () => {
    if (!newTournament.description || !newTournament.start_date || !newTournament.end_date || !newTournament.type || !newTournament.status || !newTournament.platform) {
      toast({ title: "Campos obrigatórios", description: "Preencha todos os campos antes de adicionar.", status: "warning", duration: 4000, isClosable: true });
      return;
    }
    const formatToISODate = (dateStr: string) => {
      if (dateStr.includes("/")) {
        const [day, month, year] = dateStr.split("/");
        return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
      }
      return dateStr;
    };
    const cleanPayload = { ...newTournament, start_date: formatToISODate(newTournament.start_date), end_date: formatToISODate(newTournament.end_date), status: toApiTournamentStatus(newTournament.status) };
    try {
      const token = localStorage.getItem("token");
      const response = await api.post<Tournament>("/api/tournaments", cleanPayload, { headers: { Authorization: `Bearer ${token}` } });
      toast({ title: "Torneio adicionado com sucesso!", description: `${newTournament.description} foi registrado.`, status: "success", duration: 4000, isClosable: true });
      setTournaments((previous) => [...previous, { ...response.data, status: toUiTournamentStatus(response.data.status) }]);
      setNewTournament({ description: "", start_date: "", end_date: "", type: "", status: "", platform: "" });
      onAddClose();
    } catch (error) {
      if (isAxiosError(error)) {
        console.error("Erro ao adicionar Torneio:", error);
        toast({ title: "Erro ao adicionar Torneio", description: error.response?.status === 409 ? "Conflito: dados já existentes." : "Verifique sua conexão ou tente novamente.", status: "error", duration: 4000, isClosable: true });
      } else {
        console.error("Erro desconhecido:", error);
        toast({ title: "Erro inesperado", description: "Tente novamente mais tarde.", status: "error", duration: 4000, isClosable: true });
      }
    }
  };

  const handleEdit = async (id: number, updatedData: Partial<Tournament>) => {
    try {
      const token = localStorage.getItem("token");
      const response = await api.put<Tournament>(`/api/tournaments/${id}`, { ...updatedData, ...(updatedData.status ? { status: toApiTournamentStatus(updatedData.status) } : {}) }, { headers: { Authorization: `Bearer ${token}` } });
      toast({ title: "Torneio atualizado!", description: "As informações foram salvas.", status: "success", duration: 4000, isClosable: true });
      setTournaments((previous) => previous.map((item) => item.id === id ? { ...response.data, status: toUiTournamentStatus(response.data.status) } : item));
      onEditClose();
    } catch (error) {
      console.error("Erro ao editar torneio:", error);
      toast({ title: "Erro ao editar torneio", description: "Verifique sua conexão ou tente novamente.", status: "error", duration: 4000, isClosable: true });
    }
  };

  const handleEditWrapper = async () => {
    if (!selectedTournament) return;
    await handleEdit(selectedTournament.id, selectedTournament);
  };

  const handleDelete = async () => {
    if (!selectedTournament) return;
    try {
      const token = localStorage.getItem("token");
      await api.delete(`/api/tournaments/${selectedTournament.id}`, { headers: { Authorization: `Bearer ${token}` } });
      setTournaments((previous) => previous.filter((item) => item.id !== selectedTournament.id));
      setSelectedTournament(null);
      onDeleteAlertClose();
      void loadRegistrationsCount();
      toast({ title: "Torneio excluído", status: "success", duration: 3000, isClosable: true });
    } catch (error) {
      console.error("Erro ao excluir torneio:", error);
      toast({ title: "Erro ao excluir", status: "error", duration: 4000, isClosable: true });
    }
  };

  return (
    <Sidebar>
      <Box width="100%" maxW="1500px" mx="auto" px={{ base: 0, sm: 1, lg: 2 }} py={{ base: 5, md: 7 }} color="white" fontFamily="'Orbitron', sans-serif">
        <Box position="relative" overflow="hidden" minH={{ base: "140px", md: "160px" }} display="flex" alignItems="center" px={{ base: 5, md: 9 }} py={{ base: 3, md: 4 }} border="1px solid rgba(234, 197, 62, 0.22)" borderRadius={{ base: "16px", md: "20px" }} boxShadow="0 18px 36px rgba(0,0,0,.18)">
          <Flex position="relative" zIndex={1} align="stretch" gap={{ base: 3, md: 4 }}>
            <Box w="4px" flexShrink={0} borderRadius="full" bg={GOLD} boxShadow="0 0 16px rgba(234,197,62,.42)" />
            <Box>
              <Text color={GOLD} fontSize={{ base: "9px", md: "10px" }} letterSpacing="0.25em" fontWeight="bold" mb={2}>REAL DEAL ARENA E-SPORTS</Text>
              <Heading fontSize={{ base: "xl", sm: "2xl", md: "3xl", xl: "4xl" }} lineHeight="1.15" letterSpacing={{ base: ".06em", md: ".1em" }} fontWeight="800" textShadow="0 3px 18px rgba(0,0,0,.5)">GESTÃO DE CAMPEONATOS</Heading>
              <Text mt={3} color="#B9C7D4" fontFamily="'Inter', sans-serif" fontSize={{ base: "sm", md: "md" }}>Gerencie os torneios da plataforma.</Text>
            </Box>
          </Flex>
        </Box>

        <SimpleGrid columns={{ base: 2, xl: 4 }} spacing={{ base: 3, md: 4 }} mt={{ base: 4, md: 5 }}>
          <MetricCard label="Total de torneios" value={metrics.total} icon={FiCalendar} color={GOLD} highlight />
          <MetricCard label="Torneios ativos" value={metrics.active} icon={FiActivity} color="#57D6B3" />
          <MetricCard label="Torneios inativos" value={metrics.inactive} icon={FiCheckCircle} color="#8FA4B7" />
          <MetricCard label="Total de inscrições" value={registrationsCount} icon={FiUsers} color="#83C8FA" />
        </SimpleGrid>

        <Box mt={{ base: 4, md: 5 }} bg={PANEL_BG} border={PANEL_BORDER} borderRadius="16px" overflow="hidden" boxShadow="0 18px 40px rgba(0,0,0,.17)">
          <Flex direction={{ base: "column", xl: "row" }} align={{ base: "stretch", xl: "center" }} justify="space-between" gap={3} p={{ base: 4, md: 5 }} borderBottom="1px solid rgba(126,157,184,.14)">
            <Grid templateColumns={{ base: "1fr", md: "repeat(2, minmax(0, 1fr))", xl: "minmax(220px, 1.5fr) repeat(3, minmax(145px, .8fr))" }} gap={3} flex="1" maxW={{ xl: "1050px" }}>
              <InputGroup size="md">
                <InputLeftElement pointerEvents="none" color="#71869A"><FiSearch /></InputLeftElement>
                <Input type="search" name="global-admin-tournament-search" autoComplete="off" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Pesquisar descrição ou federação" aria-label="Pesquisar por descrição ou federação" color="white" bg="rgba(4,14,25,.72)" borderColor="rgba(126,157,184,.2)" borderRadius="10px" fontFamily="'Inter', sans-serif" _placeholder={{ color: "#71869A" }} _hover={{ borderColor: "rgba(234,197,62,.38)" }} _focusVisible={{ borderColor: GOLD, boxShadow: `0 0 0 1px ${GOLD}` }} />
              </InputGroup>
              <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filtrar por status" placeholder="Todos os status" color="white" bg="rgba(4,14,25,.72)" borderColor="rgba(126,157,184,.2)" borderRadius="10px" fontFamily="'Inter', sans-serif" _hover={{ borderColor: "rgba(234,197,62,.38)" }} sx={{ option: { bg: "#0B1D2D", color: "white" } }}>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</Select>
              <Select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} aria-label="Filtrar por tipo" placeholder="Todos os tipos" color="white" bg="rgba(4,14,25,.72)" borderColor="rgba(126,157,184,.2)" borderRadius="10px" fontFamily="'Inter', sans-serif" _hover={{ borderColor: "rgba(234,197,62,.38)" }} sx={{ option: { bg: "#0B1D2D", color: "white" } }}>{types.map((type) => <option key={type} value={type}>{type}</option>)}</Select>
              <Select value={federationFilter} onChange={(event) => setFederationFilter(event.target.value)} aria-label="Filtrar por federação" placeholder="Todas as federações" color="white" bg="rgba(4,14,25,.72)" borderColor="rgba(126,157,184,.2)" borderRadius="10px" fontFamily="'Inter', sans-serif" _hover={{ borderColor: "rgba(234,197,62,.38)" }} sx={{ option: { bg: "#0B1D2D", color: "white" } }}>{federations.map((federation) => <option key={federation} value={federation}>{federation}</option>)}</Select>
            </Grid>
            <Button leftIcon={<AddIcon />} onClick={onAddOpen} alignSelf={{ base: "stretch", xl: "auto" }} bg={GOLD} color="#101820" borderRadius="10px" px={5} h="42px" fontWeight="800" boxShadow="0 0 16px rgba(234,197,62,.18)" _hover={{ bg: "#F5D75E", transform: "translateY(-1px)" }}>Novo Torneio</Button>
          </Flex>

          <Box overflowX="auto">
            {loading ? <Flex justify="center" align="center" minH="260px"><Spinner size="xl" color={GOLD} thickness="3px" /></Flex> : (
              <Table variant="simple" minW="1180px" fontFamily="'Inter', sans-serif">
                <Thead bg="rgba(234,197,62,.055)">
                  <Tr borderBottom="1px solid rgba(234,197,62,.18)">
                    {[{ label: "ID", width: "6%" }, { label: "Descrição", width: "20%" }, { label: "Federação", width: "13%" }, { label: "Data de início", width: "11%" }, { label: "Data de término", width: "11%" }, { label: "Tipo", width: "10%" }, { label: "Status", width: "11%" }, { label: "Plataforma", width: "9%" }, { label: "Ações", width: "19%" }].map((column) => <Th key={column.label} w={column.width} py={4} color="#9BACBC" fontSize="10px" letterSpacing=".12em" fontWeight="700" borderColor="rgba(126,157,184,.12)">{column.label}</Th>)}
                  </Tr>
                </Thead>
                <Tbody>
                  {visibleTournaments.map((tournament, index) => {
                    const statusColors = getStatusColors(tournament.status);
                    return <Tr key={tournament.id} bg={index % 2 === 0 ? "rgba(20,43,63,.32)" : "rgba(4,15,26,.16)"} borderBottom="1px solid rgba(126,157,184,.09)" _hover={{ bg: "rgba(234,197,62,.045)" }} transition="background .16s ease">
                      <Td py={3.5} color="#8FA4B7" fontSize="xs" borderColor="rgba(126,157,184,.09)">{tournament.id}</Td>
                      <Td py={3.5} borderColor="rgba(126,157,184,.09)"><Text color="#F0F4F7" fontSize="sm" fontWeight="600" noOfLines={2} cursor="pointer" _hover={{ color: GOLD }} onClick={() => navigate(`/chaveamento/${tournament.id}`)}>{tournament.description || "—"}</Text></Td>
                      <Td py={3.5} color="#AFC0CF" fontSize="sm" borderColor="rgba(126,157,184,.09)">{getFederationName(tournament) || "—"}</Td>
                      <Td py={3.5} color="#AFC0CF" fontSize="xs" whiteSpace="nowrap" borderColor="rgba(126,157,184,.09)">{formatDate(tournament.start_date)}</Td>
                      <Td py={3.5} color="#AFC0CF" fontSize="xs" whiteSpace="nowrap" borderColor="rgba(126,157,184,.09)">{formatDate(tournament.end_date)}</Td>
                      <Td py={3.5} color="#C7D3DD" fontSize="sm" borderColor="rgba(126,157,184,.09)">{tournament.type || "—"}</Td>
                      <Td py={3.5} borderColor="rgba(126,157,184,.09)">{tournament.status ? <Badge px={2.5} py={1} borderRadius="6px" fontSize="10px" color={statusColors.color} bg={statusColors.bg} border="1px solid" borderColor={statusColors.border}>{tournament.status}</Badge> : <Text color="#8296A9">—</Text>}</Td>
                      <Td py={3.5} color="#AFC0CF" fontSize="sm" borderColor="rgba(126,157,184,.09)">{tournament.platform || "—"}</Td>
                      <Td py={3.5} borderColor="rgba(126,157,184,.09)"><HStack spacing={2}>
                        <Button leftIcon={<FiEdit2 />} size="sm" variant="outline" color="#D4DEE6" borderColor="rgba(148,163,179,.24)" borderRadius="8px" fontSize="xs" onClick={() => { setSelectedTournament(tournament); onEditOpen(); }} _hover={{ color: GOLD, borderColor: "rgba(234,197,62,.48)", bg: "rgba(234,197,62,.05)" }}>Editar</Button>
                        <Button leftIcon={<FiUsers />} size="sm" variant="outline" color="#F2D875" borderColor="rgba(234,197,62,.42)" borderRadius="8px" fontSize="xs" onClick={() => navigate(`/inscricao/${tournament.id}`)} _hover={{ color: "#FFF0AA", borderColor: GOLD, bg: "rgba(234,197,62,.07)" }}>Inscrições</Button>
                      </HStack></Td>
                    </Tr>;
                  })}
                  {visibleTournaments.length === 0 && <Tr><Td colSpan={9} py={12} textAlign="center" borderColor="rgba(126,157,184,.09)"><VStack spacing={2}><Icon as={FiCalendar} boxSize={6} color="#657B90" /><Text color="#AFC0CF" fontSize="sm">Nenhum torneio encontrado com esses filtros.</Text></VStack></Td></Tr>}
                </Tbody>
              </Table>
            )}
          </Box>

          {!loading && <Flex direction={{ base: "column", sm: "row" }} align={{ base: "flex-start", sm: "center" }} justify="space-between" gap={3} px={{ base: 4, md: 5 }} py={4} borderTop="1px solid rgba(126,157,184,.13)">
            <Text color="#8296A9" fontSize="xs" fontFamily="'Inter', sans-serif">Exibindo <Text as="span" color="#DCE5EC" fontWeight="600">{firstVisible}–{lastVisible}</Text> de <Text as="span" color="#DCE5EC" fontWeight="600">{filteredTournaments.length}</Text> torneios</Text>
            <HStack spacing={2}><Button size="xs" variant="outline" color="#AFC0CF" borderColor="rgba(148,163,179,.2)" isDisabled={page <= 1} onClick={() => setPage((current) => current - 1)} _hover={{ borderColor: "rgba(234,197,62,.45)", color: GOLD }}>Anterior</Button><Text minW="58px" textAlign="center" color="#AFC0CF" fontSize="xs">{page} / {pageCount}</Text><Button size="xs" variant="outline" color="#AFC0CF" borderColor="rgba(148,163,179,.2)" isDisabled={page >= pageCount} onClick={() => setPage((current) => current + 1)} _hover={{ borderColor: "rgba(234,197,62,.45)", color: GOLD }}>Próxima</Button></HStack>
          </Flex>}
        </Box>

        <EditTournamentModal isOpen={isEditModalOpen} onClose={onEditClose} selectedTournament={selectedTournament} setSelectedTournament={setSelectedTournament} handleSave={handleEditWrapper} onDeleteAlertOpen={onDeleteAlertOpen} />
        <AddTournamentModal isOpen={isAddModalOpen} onClose={onAddClose} newTournament={newTournament} setNewTournament={setNewTournament} handleAddSave={handleAddSave} />
        <DeleteTournamentAlert isOpen={isDeleteAlertOpen} onClose={onDeleteAlertClose} cancelRef={cancelRef} handleDelete={handleDelete} />
      </Box>
    </Sidebar>
  );
};

export default TournamentsList;
