import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Badge,
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Grid,
  GridItem,
  Heading,
  HStack,
  Icon,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  SimpleGrid,
  Skeleton,
  Spinner,
  Stack,
  Table,
  TableContainer,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import {
  FiAward,
  FiCalendar,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiEdit2,
  FiEye,
  FiMoreHorizontal,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
  FiUsers,
} from "react-icons/fi";
import { Navigate } from "react-router-dom";
import { api, isAxiosError } from "../../../API";
import SidebarFederacao from "../components/layout/SidebarFederacao";
import { useAuth } from "../../../Context/AuthContext";
import { toApiTournamentStatus, toUiTournamentStatus } from "../../../utils/tournamentStatus";

interface Tournament {
  id: number | string;
  description: string;
  start_date: string;
  end_date: string;
  type: string;
  status: string;
  platform: string;
  federation?: { id?: number | string; name?: string | null } | null;
}

interface TournamentRegistration {
  id?: number | string;
  tournament_id?: number | string | null;
  tournamentId?: number | string | null;
  team_id?: number | string | null;
  teamId?: number | string | null;
}

type TournamentForm = Omit<Tournament, "id" | "federation">;
type StatusCategory = "open" | "ongoing" | "finished" | "other";

const knownStatuses = [
  { value: "ativo", label: "Ativo" },
  { value: "em andamento", label: "Em andamento" },
  { value: "encerrado", label: "Encerrado" },
];

const emptyForm: TournamentForm = {
  description: "",
  start_date: "",
  end_date: "",
  type: "",
  status: "",
  platform: "",
};

const panelStyles = {
  bg: "linear-gradient(150deg, #06234D 0%, #04172E 100%)",
  border: "1px solid rgba(23, 103, 184, 0.46)",
  borderRadius: "16px",
  boxShadow: "0 14px 36px rgba(0, 0, 0, 0.14)",
} as const;

const normalizeStatus = (status = "") =>
  status
    .trim()
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[_-]/g, " ");

const categorizeStatus = (status = ""): StatusCategory => {
  const normalized = normalizeStatus(status);
  if (["ativo", "ativa", "active", "open", "inscricoes abertas", "aberto", "aberta"].includes(normalized)) {
    return "open";
  }
  if (["em andamento", "andamento", "in progress", "ongoing"].includes(normalized)) {
    return "ongoing";
  }
  if (["encerrado", "encerrada", "finalizado", "finalizada", "finished", "completed", "closed"].includes(normalized)) {
    return "finished";
  }
  return "other";
};

const statusColors = (status: string) => {
  const category = categorizeStatus(status);
  if (category === "open") {
    return { color: "#6EE7B7", bg: "rgba(49, 196, 141, 0.12)", border: "rgba(49, 196, 141, 0.3)" };
  }
  if (category === "ongoing") {
    return { color: "#65CFFF", bg: "rgba(28, 168, 255, 0.12)", border: "rgba(28, 168, 255, 0.32)" };
  }
  if (category === "finished") {
    return { color: "#B9C4CE", bg: "rgba(148, 163, 179, 0.1)", border: "rgba(148, 163, 179, 0.22)" };
  }
  return { color: "#DCE5EC", bg: "rgba(255, 255, 255, 0.07)", border: "rgba(255, 255, 255, 0.14)" };
};

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR").format(date);
};

const getErrorMessage = (error: unknown, action: string) => {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    const serverMessage = (error.response?.data as { message?: string } | undefined)?.message;
    if (status === 401) return "Sua sessão expirou. Entre novamente para continuar.";
    if (status === 403) return "A API não autorizou esta operação para a sessão atual.";
    if (status === 404) return "O torneio não está disponível para esta federação.";
    if (status === 409) return "Os dados enviados entraram em conflito com um registro existente.";
    if (serverMessage) return serverMessage;
    if (status) return `A API respondeu com erro HTTP ${status} ao ${action}.`;
    return `Não foi possível conectar à API para ${action}. Verifique a conexão e tente novamente.`;
  }
  if (error instanceof Error && error.message) return error.message;
  return `Ocorreu um erro inesperado ao ${action}.`;
};

const MetricCard = ({
  label,
  value,
  icon,
  loading,
}: {
  label: string;
  value: number | string;
  icon: typeof FiAward;
  loading: boolean;
}) => (
  <Flex
    align="center"
    minW={0}
    minH="118px"
    p={{ base: 4, md: 5 }}
    gap={4}
    {...panelStyles}
  >
    <Flex
      align="center"
      justify="center"
      w="46px"
      h="46px"
      flexShrink={0}
      bg="rgba(255, 208, 0, 0.08)"
      border="1px solid rgba(255, 208, 0, 0.2)"
      borderRadius="14px"
    >
      <Icon as={icon} boxSize="1.3rem" color="#FFD700" />
    </Flex>
    <Box minW={0} flex={1} pl={4} borderLeft="1px solid rgba(181, 196, 216, 0.2)">
      <Text color="#B5C4D8" fontSize="xs" fontWeight="semibold" noOfLines={1}>
        {label}
      </Text>
      <Skeleton mt={1} isLoaded={!loading} startColor="#0B315E" endColor="#1767B8" borderRadius="md">
        <Text color="#F5F7FA" fontSize="2xl" fontWeight="800" lineHeight="1.15">
          {loading ? " " : value}
        </Text>
      </Skeleton>
    </Box>
  </Flex>
);

const TorneiosFederacao = () => {
  const { user } = useAuth();
  const toast = useToast();
  const cancelDeleteRef = useRef<HTMLButtonElement>(null);
  const { isOpen: isFormOpen, onOpen: openForm, onClose: closeForm } = useDisclosure();
  const { isOpen: isDetailsOpen, onOpen: openDetailsModal, onClose: closeDetailsModal } = useDisclosure();
  const { isOpen: isDeleteOpen, onOpen: openDelete, onClose: closeDelete } = useDisclosure();

  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [registrations, setRegistrations] = useState<TournamentRegistration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingRegistrations, setIsLoadingRegistrations] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [registrationError, setRegistrationError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [modalityFilter, setModalityFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [form, setForm] = useState<TournamentForm>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const hasFederationId = user?.federation_id !== undefined && user?.federation_id !== null && String(user.federation_id).trim() !== "";
  const isFederationAdmin = user?.role === "admin" && hasFederationId;

  const loadData = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const { data } = await api.get<unknown>("/api/tournaments", { signal });
      if (!Array.isArray(data)) throw new Error("A API retornou uma lista de torneios em formato inválido.");
      setTournaments((data as Tournament[]).map((tournament) => ({
        ...tournament,
        status: toUiTournamentStatus(tournament.status),
      })));
    } catch (error) {
      if (signal?.aborted) return;
      setLoadError(getErrorMessage(error, "carregar os torneios"));
      setIsLoading(false);
      return;
    }

    setIsLoading(false);
    setIsLoadingRegistrations(true);
    setRegistrationError(null);
    try {
      const { data } = await api.get<unknown>("/api/tournament_registrations/active", { signal });
      if (!Array.isArray(data)) throw new Error("A API retornou inscrições em formato inválido.");
      setRegistrations(data as TournamentRegistration[]);
    } catch (error) {
      if (signal?.aborted) return;
      setRegistrationError(getErrorMessage(error, "carregar as inscrições"));
      setRegistrations([]);
    } finally {
      if (!signal?.aborted) setIsLoadingRegistrations(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const statuses = useMemo(
    () => Array.from(new Set(tournaments.map((tournament) => tournament.status).filter(Boolean))).sort((a, b) => a.localeCompare(b, "pt-BR")),
    [tournaments]
  );
  const modalities = useMemo(
    () => Array.from(new Set(tournaments.map((tournament) => tournament.type).filter(Boolean))).sort((a, b) => a.localeCompare(b, "pt-BR")),
    [tournaments]
  );

  const filteredTournaments = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("pt-BR");
    return tournaments.filter((tournament) => {
      const nameMatches = (tournament.description || "").toLocaleLowerCase("pt-BR").includes(normalizedSearch);
      const statusMatches = !statusFilter || tournament.status === statusFilter;
      const modalityMatches = !modalityFilter || tournament.type === modalityFilter;
      return nameMatches && statusMatches && modalityMatches;
    });
  }, [tournaments, search, statusFilter, modalityFilter]);

  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(filteredTournaments.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleTournaments = filteredTournaments.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => setPage(1), [search, statusFilter, modalityFilter]);

  const registrationCounts = useMemo(() => {
    const tournamentIds = new Set(tournaments.map((tournament) => String(tournament.id)));
    const counts = new Map<string, Set<string>>();
    registrations.forEach((registration, index) => {
      const tournamentId = registration.tournament_id ?? registration.tournamentId;
      if (tournamentId === undefined || tournamentId === null || !tournamentIds.has(String(tournamentId))) return;
      const key = String(tournamentId);
      const teamId = registration.team_id ?? registration.teamId;
      const registrationKey = teamId !== undefined && teamId !== null
        ? String(teamId)
        : String(registration.id ?? `registration-${index}`);
      if (!counts.has(key)) counts.set(key, new Set<string>());
      counts.get(key)?.add(registrationKey);
    });
    return counts;
  }, [registrations, tournaments]);

  const metrics = useMemo(() => ({
    total: tournaments.length,
    open: tournaments.filter((tournament) => categorizeStatus(tournament.status) === "open").length,
    ongoing: tournaments.filter((tournament) => categorizeStatus(tournament.status) === "ongoing").length,
    finished: tournaments.filter((tournament) => categorizeStatus(tournament.status) === "finished").length,
  }), [tournaments]);

  const startCreate = () => {
    setSelectedTournament(null);
    setForm(emptyForm);
    setFormError(null);
    openForm();
  };

  const startEdit = (tournament: Tournament) => {
    setSelectedTournament(tournament);
    setForm({
      description: tournament.description || "",
      start_date: tournament.start_date?.slice(0, 10) || "",
      end_date: tournament.end_date?.slice(0, 10) || "",
      type: tournament.type || "",
      status: toUiTournamentStatus(tournament.status),
      platform: tournament.platform || "",
    });
    setFormError(null);
    openForm();
  };

  const openTournamentDetails = (tournament: Tournament) => {
    setSelectedTournament(tournament);
    openDetailsModal();
  };

  const editSelectedTournament = () => {
    if (!selectedTournament) return;
    closeDetailsModal();
    startEdit(selectedTournament);
  };

  const handleFormClose = () => {
    if (isSaving) return;
    closeForm();
    setFormError(null);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;
    const cleanForm: TournamentForm = {
      description: form.description.trim(),
      start_date: form.start_date,
      end_date: form.end_date,
      type: form.type.trim(),
      status: toApiTournamentStatus(form.status),
      platform: form.platform.trim(),
    };
    const missingField = Object.values(cleanForm).some((value) => !value);
    if (missingField) {
      setFormError("Preencha todos os campos para salvar o torneio.");
      return;
    }

    setFormError(null);
    setIsSaving(true);
    try {
      if (selectedTournament) {
        await api.put(`/api/tournaments/${selectedTournament.id}`, cleanForm);
        toast({ title: "Torneio atualizado", description: "As informações foram salvas.", status: "success", duration: 4000, isClosable: true });
      } else {
        await api.post("/api/tournaments", cleanForm);
        toast({ title: "Torneio criado", description: `${cleanForm.description} foi cadastrado.`, status: "success", duration: 4000, isClosable: true });
      }
      closeForm();
      await loadData();
    } catch (error) {
      const message = getErrorMessage(error, selectedTournament ? "atualizar o torneio" : "cadastrar o torneio");
      setFormError(message);
      toast({ title: "Não foi possível salvar", description: message, status: "error", duration: 5000, isClosable: true });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedTournament || isDeleting) return;
    setIsDeleting(true);
    try {
      await api.delete(`/api/tournaments/${selectedTournament.id}`);
      toast({ title: "Torneio excluído", status: "success", duration: 3500, isClosable: true });
      closeDelete();
      setSelectedTournament(null);
      await loadData();
    } catch (error) {
      const message = getErrorMessage(error, "excluir o torneio");
      toast({ title: "Não foi possível excluir", description: message, status: "error", duration: 5000, isClosable: true });
    } finally {
      setIsDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("");
    setModalityFilter("");
    setPage(1);
  };

  if (!isFederationAdmin) return <Navigate to="/" replace />;

  return (
    <SidebarFederacao>
      <Stack spacing={{ base: 5, lg: 6 }} maxW="1600px" mx="auto">
        <Flex direction={{ base: "column", lg: "row" }} align={{ base: "stretch", lg: "center" }} justify="space-between" gap={5}>
          <Box minW={0}>
            <Heading as="h1" color="#F5F7FA" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="800" lineHeight="1.2">
              Torneios da federação
            </Heading>
            <Text mt={2} color="#B5C4D8" fontSize={{ base: "sm", md: "md" }} lineHeight="1.6">
              Crie e gerencie os torneios da sua federação.
            </Text>
          </Box>
          <Button
            alignSelf={{ base: "stretch", lg: "center" }}
            flexShrink={0}
            minH="46px"
            px={5}
            leftIcon={<FiPlus />}
            bgGradient="linear(to-r, #FFE15C, #FFC400)"
            color="#03132B"
            borderRadius="12px"
            fontWeight="800"
            boxShadow="0 8px 24px rgba(255, 196, 0, 0.14)"
            _hover={{ bgGradient: "linear(to-r, #FFE987, #FFD129)", transform: "translateY(-1px)" }}
            onClick={startCreate}
          >
            Novo torneio
          </Button>
        </Flex>

        {loadError && (
          <Alert status="error" alignItems="flex-start" bg="rgba(106, 28, 38, 0.24)" color="#F9D5D8" border="1px solid rgba(240, 93, 105, 0.38)" borderRadius="14px">
            <AlertIcon mt="1px" />
            <Flex flex={1} align={{ base: "flex-start", sm: "center" }} justify="space-between" gap={4} direction={{ base: "column", sm: "row" }}>
              <AlertDescription fontSize="sm" lineHeight="1.6">{loadError}</AlertDescription>
              <Button size="sm" variant="outline" borderColor="rgba(249, 213, 216, 0.45)" color="#F9D5D8" leftIcon={<FiRefreshCw />} onClick={() => void loadData()}>
                Tentar novamente
              </Button>
            </Flex>
          </Alert>
        )}

        {registrationError && !loadError && (
          <Alert status="warning" alignItems="flex-start" bg="rgba(94, 70, 12, 0.2)" color="#F8E9B0" border="1px solid rgba(255, 204, 77, 0.32)" borderRadius="14px">
            <AlertIcon mt="1px" />
            <AlertDescription fontSize="sm" lineHeight="1.6">
              Não foi possível carregar as inscrições. Os torneios permanecem disponíveis, mas a quantidade de inscritos está temporariamente indisponível. {registrationError}
            </AlertDescription>
          </Alert>
        )}

        <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} spacing={{ base: 3, md: 4 }}>
          <MetricCard label="Total de torneios" value={loadError ? "—" : metrics.total} icon={FiAward} loading={isLoading} />
          <MetricCard label="Inscrições abertas" value={loadError ? "—" : metrics.open} icon={FiUsers} loading={isLoading} />
          <MetricCard label="Em andamento" value={loadError ? "—" : metrics.ongoing} icon={FiClock} loading={isLoading} />
          <MetricCard label="Finalizados" value={loadError ? "—" : metrics.finished} icon={FiCheckCircle} loading={isLoading} />
        </SimpleGrid>

        <Box p={{ base: 4, md: 5 }} {...panelStyles}>
          <Flex align={{ base: "stretch", lg: "center" }} direction={{ base: "column", lg: "row" }} gap={3}>
            <InputGroup flex={1} minW={0}>
              <InputLeftElement pointerEvents="none" h="44px">
                <Icon as={FiSearch} color="#8298B2" />
              </InputLeftElement>
              <Input
                aria-label="Pesquisar torneio pelo nome"
                placeholder="Pesquisar torneio pelo nome"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                h="44px"
                color="#F5F7FA"
                bg="rgba(3, 19, 43, 0.74)"
                borderColor="rgba(92, 139, 190, 0.32)"
                borderRadius="11px"
                _placeholder={{ color: "#8298B2" }}
                _hover={{ borderColor: "rgba(92, 153, 217, 0.58)" }}
                _focus={{ borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }}
              />
            </InputGroup>
            <Select
              aria-label="Filtrar por status"
              placeholder="Todos os status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              maxW={{ base: "100%", lg: "220px" }}
              h="44px"
              color="#F5F7FA"
              bg="rgba(3, 19, 43, 0.74)"
              borderColor="rgba(92, 139, 190, 0.32)"
              borderRadius="11px"
              _focus={{ borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }}
            >
              {statuses.map((status) => <option key={status} value={status} style={{ color: "#03132B" }}>{status}</option>)}
            </Select>
            <Select
              aria-label="Filtrar por modalidade"
              placeholder="Todas as modalidades"
              value={modalityFilter}
              onChange={(event) => setModalityFilter(event.target.value)}
              maxW={{ base: "100%", lg: "240px" }}
              h="44px"
              color="#F5F7FA"
              bg="rgba(3, 19, 43, 0.74)"
              borderColor="rgba(92, 139, 190, 0.32)"
              borderRadius="11px"
              _focus={{ borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }}
            >
              {modalities.map((modality) => <option key={modality} value={modality} style={{ color: "#03132B" }}>{modality}</option>)}
            </Select>
          </Flex>
        </Box>

        <Box overflow="hidden" {...panelStyles}>
          <Flex align="center" justify="space-between" gap={3} px={{ base: 4, md: 5 }} py={4} borderBottom="1px solid rgba(92, 139, 190, 0.2)">
            <Box>
              <Heading as="h2" color="#F5F7FA" fontSize="lg" fontWeight="750">Torneios</Heading>
              <Text mt={1} color="#8298B2" fontSize="sm">
                {isLoading ? "Carregando torneios" : `${filteredTournaments.length} ${filteredTournaments.length === 1 ? "torneio encontrado" : "torneios encontrados"}`}
              </Text>
            </Box>
            <IconButton
              aria-label="Atualizar lista de torneios"
              icon={isLoading ? <Spinner size="sm" /> : <FiRefreshCw />}
              variant="ghost"
              color="#B5C4D8"
              borderRadius="10px"
              isDisabled={isLoading}
              _hover={{ bg: "rgba(23, 103, 184, 0.18)", color: "#FFD700" }}
              onClick={() => void loadData()}
            />
          </Flex>

          <TableContainer overflowX="auto">
            <Table variant="simple" minW="850px" size="sm">
              <Thead bg="rgba(3, 19, 43, 0.48)">
                <Tr>
                  {["Torneio", "Modalidade", "Inscritos", "Data de início", "Status", "Ações"].map((heading) => (
                    <Th key={heading} py={4} color="#8298B2" borderColor="rgba(92, 139, 190, 0.18)" fontSize="10px" letterSpacing="0.1em">{heading}</Th>
                  ))}
                </Tr>
              </Thead>
              <Tbody>
                {isLoading ? (
                  <Tr><Td colSpan={6} py={12} borderColor="rgba(92, 139, 190, 0.14)"><Flex justify="center"><Spinner color="#FFD700" /></Flex></Td></Tr>
                ) : loadError ? (
                  <Tr><Td colSpan={6} py={10} borderColor="rgba(92, 139, 190, 0.14)"><Text color="#B5C4D8" textAlign="center">A lista não foi carregada.</Text></Td></Tr>
                ) : visibleTournaments.length === 0 ? (
                  <Tr>
                    <Td colSpan={6} py={12} borderColor="rgba(92, 139, 190, 0.14)">
                      <Stack align="center" spacing={3}>
                        <Icon as={FiAward} boxSize="1.8rem" color="#8298B2" />
                        <Text color="#DCE5EC" fontWeight="semibold">
                          {tournaments.length === 0 ? "Sua federação ainda não tem torneios." : "Nenhum torneio corresponde aos filtros."}
                        </Text>
                        {tournaments.length > 0 && (search || statusFilter || modalityFilter) && (
                          <Button variant="link" color="#FFD700" onClick={resetFilters}>Limpar filtros</Button>
                        )}
                      </Stack>
                    </Td>
                  </Tr>
                ) : visibleTournaments.map((tournament) => {
                  const badge = statusColors(tournament.status || "");
                  const registrationCount = registrationCounts.get(String(tournament.id))?.size;
                  return (
                    <Tr key={tournament.id} _hover={{ bg: "rgba(23, 103, 184, 0.08)" }}>
                      <Td py={4} borderColor="rgba(92, 139, 190, 0.14)">
                        <HStack spacing={3} minW={0}>
                          <Flex align="center" justify="center" flexShrink={0} w="40px" h="40px" color="#FFD700" bg="rgba(255, 215, 0, 0.08)" border="1px solid rgba(255, 215, 0, 0.2)" borderRadius="12px">
                            <Icon as={FiAward} boxSize="1.15rem" />
                          </Flex>
                          <Box minW={0}>
                            <Text color="#F5F7FA" fontWeight="semibold" noOfLines={1}>{tournament.description || "Torneio sem nome"}</Text>
                            <Text mt={0.5} color="#8298B2" fontSize="xs" noOfLines={1}>{tournament.platform || "Plataforma não informada"}</Text>
                          </Box>
                        </HStack>
                      </Td>
                      <Td py={4} color="#C8D5E4" borderColor="rgba(92, 139, 190, 0.14)">{tournament.type || "—"}</Td>
                      <Td py={4} borderColor="rgba(92, 139, 190, 0.14)">
                        <HStack spacing={2} color="#C8D5E4">
                          <Icon as={FiUsers} color="#8298B2" />
                          <Text>{isLoadingRegistrations || registrationError ? "—" : registrationCount ?? 0}</Text>
                        </HStack>
                      </Td>
                      <Td py={4} color="#C8D5E4" borderColor="rgba(92, 139, 190, 0.14)">
                        <HStack spacing={2}><Icon as={FiCalendar} color="#8298B2" /><Text>{formatDate(tournament.start_date)}</Text></HStack>
                      </Td>
                      <Td py={4} borderColor="rgba(92, 139, 190, 0.14)">
                        <Badge px={2.5} py={1} color={badge.color} bg={badge.bg} border="1px solid" borderColor={badge.border} borderRadius="full" textTransform="none" fontSize="xs">
                          {tournament.status || "Status não informado"}
                        </Badge>
                      </Td>
                      <Td py={4} borderColor="rgba(92, 139, 190, 0.14)">
                        <HStack spacing={1}>
                          <Button
                            size="xs"
                            leftIcon={<FiEye />}
                            variant="outline"
                            color="#DCE5EC"
                            borderColor="rgba(92, 139, 190, 0.35)"
                            _hover={{ bg: "rgba(23, 103, 184, 0.18)", borderColor: "rgba(92, 153, 217, 0.64)" }}
                            onClick={() => openTournamentDetails(tournament)}
                          >
                            Gerenciar
                          </Button>
                          <IconButton aria-label={`Editar ${tournament.description}`} icon={<FiEdit2 />} size="xs" variant="ghost" color="#FFD700" _hover={{ bg: "rgba(255, 215, 0, 0.1)" }} onClick={() => startEdit(tournament)} />
                          <Menu placement="bottom-end">
                            <MenuButton as={IconButton} aria-label={`Mais opções para ${tournament.description}`} icon={<FiMoreHorizontal />} size="xs" variant="ghost" color="#B5C4D8" _hover={{ bg: "rgba(23, 103, 184, 0.18)" }} />
                            <MenuList minW="150px" p={1.5} color="#F5F7FA" bg="#061B38" border="1px solid rgba(92, 139, 190, 0.28)">
                              <MenuItem
                                icon={<FiTrash2 color="#F38A92" />}
                                bg="transparent"
                                borderRadius="md"
                                _hover={{ bg: "rgba(240, 93, 105, 0.12)" }}
                                onClick={() => { setSelectedTournament(tournament); openDelete(); }}
                              >
                                Excluir torneio
                              </MenuItem>
                            </MenuList>
                          </Menu>
                        </HStack>
                      </Td>
                    </Tr>
                  );
                })}
              </Tbody>
            </Table>
          </TableContainer>

          {!isLoading && !loadError && filteredTournaments.length > 0 && (
            <Flex align="center" justify="space-between" gap={3} px={{ base: 4, md: 5 }} py={4} borderTop="1px solid rgba(92, 139, 190, 0.18)">
              <Text color="#8298B2" fontSize="sm">Página {currentPage} de {pageCount}</Text>
              <HStack spacing={2}>
                <IconButton aria-label="Página anterior" icon={<FiChevronLeft />} size="sm" variant="outline" color="#B5C4D8" borderColor="rgba(92, 139, 190, 0.32)" isDisabled={currentPage <= 1} onClick={() => setPage((previous) => Math.max(1, previous - 1))} />
                <IconButton aria-label="Próxima página" icon={<FiChevronRight />} size="sm" variant="outline" color="#B5C4D8" borderColor="rgba(92, 139, 190, 0.32)" isDisabled={currentPage >= pageCount} onClick={() => setPage((previous) => Math.min(pageCount, previous + 1))} />
              </HStack>
            </Flex>
          )}
        </Box>
      </Stack>

      <Modal isOpen={isDetailsOpen} onClose={closeDetailsModal} isCentered size="lg">
        <ModalOverlay bg="rgba(0, 7, 20, 0.74)" backdropFilter="blur(3px)" />
        <ModalContent p={0} mx={3} overflow="hidden" color="#F5F7FA" bg="#061B38" border="1px solid rgba(92, 139, 190, 0.34)" borderRadius="18px" boxShadow="0 24px 70px rgba(0, 0, 0, 0.45)">
          <ModalHeader py={5} borderBottom="1px solid rgba(92, 139, 190, 0.18)">
            <HStack align="flex-start" spacing={3} pr={6}>
              <Flex align="center" justify="center" flexShrink={0} w="42px" h="42px" color="#FFD700" bg="rgba(255, 215, 0, 0.08)" border="1px solid rgba(255, 215, 0, 0.2)" borderRadius="12px">
                <Icon as={FiAward} boxSize="1.2rem" />
              </Flex>
              <Box minW={0}>
                <Text color="#F5F7FA" fontSize="lg" fontWeight="800" noOfLines={2}>{selectedTournament?.description || "Gerenciar torneio"}</Text>
                <Text mt={1} color="#8298B2" fontSize="sm" fontWeight="normal">Detalhes do torneio da federação</Text>
              </Box>
            </HStack>
          </ModalHeader>
          <ModalCloseButton mt={2} color="#B5C4D8" />
          <ModalBody py={5}>
            <SimpleGrid w="100%" minW={0} columns={{ base: 1, sm: 2 }} spacing={3}>
              {[
                { label: "Modalidade", value: selectedTournament?.type || "—" },
                { label: "Plataforma", value: selectedTournament?.platform || "—" },
                { label: "Data de início", value: formatDate(selectedTournament?.start_date) },
                { label: "Data de término", value: formatDate(selectedTournament?.end_date) },
                { label: "Inscritos", value: isLoadingRegistrations || registrationError ? "Indisponível" : registrationCounts.get(String(selectedTournament?.id))?.size ?? 0 },
                { label: "Status", value: selectedTournament?.status || "Não informado" },
              ].map(({ label, value }) => (
                <Box key={label} p={3.5} bg="rgba(3, 19, 43, 0.54)" border="1px solid rgba(92, 139, 190, 0.2)" borderRadius="12px">
                  <Text color="#8298B2" fontSize="xs" fontWeight="semibold">{label}</Text>
                  <Text mt={1} color="#F5F7FA" fontSize="sm" fontWeight="semibold">{value}</Text>
                </Box>
              ))}
            </SimpleGrid>
          </ModalBody>
          <ModalFooter gap={3} borderTop="1px solid rgba(92, 139, 190, 0.18)">
            <Button variant="ghost" color="#B5C4D8" onClick={closeDetailsModal}>Fechar</Button>
            <Button leftIcon={<FiEdit2 />} color="#03132B" bg="#FFD700" borderRadius="10px" fontWeight="800" _hover={{ bg: "#FFE15C" }} onClick={editSelectedTournament}>
              Editar torneio
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={isFormOpen} onClose={handleFormClose} isCentered size="2xl" closeOnOverlayClick={!isSaving} closeOnEsc={!isSaving}>
        <ModalOverlay bg="rgba(0, 7, 20, 0.82)" backdropFilter="blur(5px)" />
        <ModalContent
          p={0}
          w="640px"
          maxW="calc(100vw - 32px)"
          maxH="calc(100vh - 32px)"
          display="flex"
          flexDirection="column"
          overflow="hidden"
          color="#F5F7FA"
          bg="#061B38"
          border="1px solid rgba(103, 157, 214, 0.3)"
          borderRadius="16px"
          boxShadow="0 28px 80px rgba(0, 0, 0, 0.55)"
        >
          <Box as="form" onSubmit={handleSave} display="flex" flex="1" minH={0} flexDirection="column">
            <ModalHeader flexShrink={0} px={6} pt={3} pb={3} borderBottom="1px solid rgba(92, 139, 190, 0.22)">
              <HStack align="center" spacing={3}>
                <Icon as={FiAward} flexShrink={0} boxSize="1.45rem" color="#FFD700" />
                <Box minW={0}>
                  <Text fontSize="22px" fontWeight="800" lineHeight="1.2">
                    {selectedTournament ? "Editar torneio" : "Novo torneio"}
                  </Text>
                  <Text mt={1} color="#9FB2C9" fontSize="14px" fontWeight="normal" lineHeight="1.4">
                    {selectedTournament ? "Atualize os dados do torneio." : "Preencha os dados para criar um novo torneio."}
                  </Text>
                </Box>
              </HStack>
            </ModalHeader>
            <ModalCloseButton
              top={4}
              right={4}
              w="32px"
              h="32px"
              color="#AFC2D8"
              bg="rgba(3, 19, 43, 0.48)"
              border="1px solid rgba(128, 157, 190, 0.2)"
              borderRadius="10px"
              isDisabled={isSaving}
              _hover={{ color: "#FFFFFF", bg: "rgba(255, 255, 255, 0.1)" }}
            />
            <ModalBody flex="1" overflowY="auto" px={0} py={2}>
              {formError && (
                <Alert mx={6} mb={4} status="error" bg="rgba(106, 28, 38, 0.24)" color="#F9D5D8" border="1px solid rgba(240, 93, 105, 0.38)" borderRadius="10px">
                  <AlertIcon />
                  <AlertDescription fontSize="sm">{formError}</AlertDescription>
                </Alert>
              )}
              <Grid templateColumns={{ base: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))" }} columnGap={4} rowGap={4}>
                <GridItem colSpan={{ base: 1, md: 2 }} minW={0}>
                  <FormControl isRequired w="100%">
                    <FormLabel mb={1.5} color="#C4D1E0" fontSize="xs" fontWeight="700" letterSpacing="0.025em">Nome do torneio</FormLabel>
                    <Input value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} placeholder="Nome do torneio" w="100%" mx={0} minW={0} h="44px" px={3} fontSize="sm" color="#F5F7FA" bg="#03152D" borderColor="rgba(105, 146, 190, 0.34)" borderRadius="10px" _placeholder={{ color: "#8298B2" }} _hover={{ borderColor: "rgba(105, 168, 224, 0.58)" }} _focus={{ bg: "#041A35", borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }} />
                  </FormControl>
                </GridItem>
                <GridItem minW={0}>
                  <FormControl isRequired w="100%">
                    <FormLabel mb={1.5} color="#C4D1E0" fontSize="xs" fontWeight="700" letterSpacing="0.025em">Data de início</FormLabel>
                    <Input type="date" value={form.start_date} onChange={(event) => setForm((current) => ({ ...current, start_date: event.target.value }))} w="100%" mx={0} minW={0} h="44px" px={3} fontSize="sm" color="#F5F7FA" bg="#03152D" borderColor="rgba(105, 146, 190, 0.34)" borderRadius="10px" sx={{ colorScheme: "dark", "&::-webkit-calendar-picker-indicator": { filter: "invert(83%) sepia(91%) saturate(1118%) hue-rotate(359deg) brightness(101%) contrast(104%)", opacity: 0.95, cursor: "pointer" } }} _hover={{ borderColor: "rgba(105, 168, 224, 0.58)" }} _focus={{ bg: "#041A35", borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }} />
                  </FormControl>
                </GridItem>
                <GridItem minW={0}>
                  <FormControl isRequired w="100%">
                    <FormLabel mb={1.5} color="#C4D1E0" fontSize="xs" fontWeight="700" letterSpacing="0.025em">Data de término</FormLabel>
                    <Input type="date" value={form.end_date} onChange={(event) => setForm((current) => ({ ...current, end_date: event.target.value }))} w="100%" mx={0} minW={0} h="44px" px={3} fontSize="sm" color="#F5F7FA" bg="#03152D" borderColor="rgba(105, 146, 190, 0.34)" borderRadius="10px" sx={{ colorScheme: "dark", "&::-webkit-calendar-picker-indicator": { filter: "invert(83%) sepia(91%) saturate(1118%) hue-rotate(359deg) brightness(101%) contrast(104%)", opacity: 0.95, cursor: "pointer" } }} _hover={{ borderColor: "rgba(105, 168, 224, 0.58)" }} _focus={{ bg: "#041A35", borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }} />
                  </FormControl>
                </GridItem>
                <GridItem minW={0}>
                  <FormControl isRequired w="100%">
                    <FormLabel mb={1.5} color="#C4D1E0" fontSize="xs" fontWeight="700" letterSpacing="0.025em">Modalidade</FormLabel>
                    <Input value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))} placeholder="Modalidade" w="100%" mx={0} minW={0} h="44px" px={3} fontSize="sm" color="#F5F7FA" bg="#03152D" borderColor="rgba(105, 146, 190, 0.34)" borderRadius="10px" _placeholder={{ color: "#8298B2" }} _hover={{ borderColor: "rgba(105, 168, 224, 0.58)" }} _focus={{ bg: "#041A35", borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }} />
                  </FormControl>
                </GridItem>
                <GridItem minW={0}>
                  <FormControl isRequired w="100%">
                    <FormLabel mb={1.5} color="#C4D1E0" fontSize="xs" fontWeight="700" letterSpacing="0.025em">Plataforma</FormLabel>
                    <Input value={form.platform} onChange={(event) => setForm((current) => ({ ...current, platform: event.target.value }))} placeholder="Plataforma" w="100%" mx={0} minW={0} h="44px" px={3} fontSize="sm" color="#F5F7FA" bg="#03152D" borderColor="rgba(105, 146, 190, 0.34)" borderRadius="10px" _placeholder={{ color: "#8298B2" }} _hover={{ borderColor: "rgba(105, 168, 224, 0.58)" }} _focus={{ bg: "#041A35", borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }} />
                  </FormControl>
                </GridItem>
                <GridItem colSpan={{ base: 1, md: 2 }} minW={0}>
                  <FormControl isRequired w="100%">
                    <FormLabel mb={1.5} color="#C4D1E0" fontSize="xs" fontWeight="700" letterSpacing="0.025em">Status</FormLabel>
                    <Select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))} placeholder="Selecione" w="100%" mx={0} minW={0} h="44px" px={3} fontSize="sm" color="#F5F7FA" bg="#03152D" borderColor="rgba(105, 146, 190, 0.34)" borderRadius="10px" _hover={{ borderColor: "rgba(105, 168, 224, 0.58)" }} _focus={{ bg: "#041A35", borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }}>
                      {form.status && !knownStatuses.some(({ value }) => value === form.status) && <option value={form.status} style={{ color: "#03132B" }}>{form.status}</option>}
                      {knownStatuses.map(({ value, label }) => <option key={value} value={value} style={{ color: "#03132B" }}>{label}</option>)}
                    </Select>
                  </FormControl>
                </GridItem>
              </Grid>
            </ModalBody>
            <ModalFooter flexShrink={0} justifyContent="flex-end" px={6} pt={3} pb={3} gap={3} bg="rgba(2, 15, 31, 0.32)" borderTop="1px solid rgba(92, 139, 190, 0.2)">
              <Button h="42px" minW="110px" variant="outline" color="#B5C4D8" bg="transparent" borderColor="rgba(128, 157, 190, 0.32)" borderRadius="10px" _hover={{ bg: "rgba(255, 255, 255, 0.06)", borderColor: "rgba(128, 157, 190, 0.55)" }} onClick={handleFormClose} isDisabled={isSaving}>Cancelar</Button>
              <Button type="submit" h="42px" minW="154px" color="#03132B" bg="#FFD700" borderRadius="10px" fontWeight="800" _hover={{ bg: "#FFE15C" }} isLoading={isSaving} loadingText="Salvando">
                {selectedTournament ? "Salvar alterações" : "Criar torneio"}
              </Button>
            </ModalFooter>
          </Box>
        </ModalContent>
      </Modal>

      <AlertDialog isOpen={isDeleteOpen} leastDestructiveRef={cancelDeleteRef} onClose={closeDelete} isCentered>
        <AlertDialogOverlay bg="rgba(0, 7, 20, 0.74)">
          <AlertDialogContent mx={3} color="#F5F7FA" bg="#061B38" border="1px solid rgba(92, 139, 190, 0.34)" borderRadius="16px">
            <AlertDialogHeader fontSize="lg" fontWeight="800">Excluir torneio</AlertDialogHeader>
            <AlertDialogBody color="#B5C4D8">
              Deseja excluir <Text as="span" color="#F5F7FA" fontWeight="semibold">{selectedTournament?.description}</Text>? Esta operação será processada pelo backend.
            </AlertDialogBody>
            <AlertDialogFooter gap={3}>
              <Button ref={cancelDeleteRef} variant="ghost" color="#B5C4D8" onClick={closeDelete} isDisabled={isDeleting}>Cancelar</Button>
              <Button color="#FFF" bg="#B83240" _hover={{ bg: "#9B2C36" }} onClick={handleDelete} isLoading={isDeleting} loadingText="Excluindo">Excluir torneio</Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </SidebarFederacao>
  );
};

export default TorneiosFederacao;
