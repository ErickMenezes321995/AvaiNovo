import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert, AlertDescription, AlertIcon, AlertDialog, AlertDialogBody, AlertDialogContent,
  AlertDialogFooter, AlertDialogHeader, AlertDialogOverlay, Avatar, Badge, Box, Button,
  Flex, Grid, Heading, HStack, Icon, IconButton, Input, InputGroup, InputLeftElement,
  Modal, ModalBody, ModalCloseButton, ModalContent, ModalHeader, ModalOverlay, Select,
  SimpleGrid, Skeleton, Spinner, Stack, Table, TableContainer, Tbody, Td, Text, Textarea, Th,
  Thead, Tr, useDisclosure, useToast,
} from "@chakra-ui/react";
import { FiCheck, FiCheckCircle, FiChevronLeft, FiChevronRight, FiClipboard, FiClock, FiEye, FiRefreshCw, FiSearch, FiTrash2, FiUsers, FiXCircle } from "react-icons/fi";
import { Navigate } from "react-router-dom";
import { api, isAxiosError } from "../../API";
import SidebarFederacao from "../../components/Sidebar/sidebarFederacao";
import { useAuth } from "../../Context/AuthContext";

interface FederationRegistration {
  id: number | string;
  team_id: number | string;
  team_name: string;
  team_logo?: string | null;
  captain_nickname?: string | null;
  approved: boolean;
  status?: "PENDING" | "APPROVED" | "REJECTED" | string | null;
  group_label?: string | null;
  tournament_id: number | string;
  tournament_name: string;
  tournament_status?: string | null;
  tournament_type?: string | null;
  tournament_start_date?: string | null;
  requested_at?: string | null;
  rejection_reason?: string | null;
}

interface Tournament {
  id: number | string;
  description: string;
}

const panelStyles = {
  bg: "linear-gradient(150deg, #06234D 0%, #04172E 100%)",
  border: "1px solid rgba(23, 103, 184, 0.46)",
  borderRadius: "16px",
  boxShadow: "0 14px 36px rgba(0, 0, 0, 0.14)",
} as const;

const normalize = (value: string) => value.trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const registrationOrder = (first: FederationRegistration, second: FederationRegistration) => {
  const firstRequestedAt = first.requested_at ? new Date(first.requested_at).getTime() : Number.NaN;
  const secondRequestedAt = second.requested_at ? new Date(second.requested_at).getTime() : Number.NaN;
  if (Number.isFinite(firstRequestedAt) && Number.isFinite(secondRequestedAt) && firstRequestedAt !== secondRequestedAt) {
    return secondRequestedAt - firstRequestedAt;
  }
  const firstId = Number(first.id);
  const secondId = Number(second.id);
  if (Number.isFinite(firstId) && Number.isFinite(secondId)) return secondId - firstId;
  return String(second.id).localeCompare(String(first.id), "pt-BR", { numeric: true });
};

type RegistrationStatus = "PENDING" | "APPROVED" | "REJECTED";

const getRegistrationStatus = (registration: FederationRegistration): RegistrationStatus => {
  const status = registration.status?.trim().toLocaleUpperCase("pt-BR");
  if (status === "PENDING" || status === "APPROVED" || status === "REJECTED") return status;
  return registration.approved ? "APPROVED" : "PENDING";
};

const getRegistrationStatusLabel = (status: RegistrationStatus) => ({
  PENDING: "Pendente",
  APPROVED: "Confirmada",
  REJECTED: "Recusada",
}[status]);

const formatRequestedAt = (value?: string | null) => {
  if (!value) return "Não informada";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Não informada";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(date);
};

const registrationStatusStyles = (status: RegistrationStatus) => {
  if (status === "APPROVED") return { color: "#6EE7B7", bg: "rgba(49, 196, 141, 0.12)", border: "rgba(49, 196, 141, 0.3)" };
  if (status === "REJECTED") return { color: "#FCA5A5", bg: "rgba(220, 38, 38, 0.12)", border: "rgba(220, 38, 38, 0.32)" };
  return { color: "#F6D365", bg: "rgba(255, 193, 7, 0.12)", border: "rgba(255, 193, 7, 0.3)" };
};

const errorMessage = (error: unknown, action: string) => {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    const message = (error.response?.data as { message?: string } | undefined)?.message;
    if (status === 401) return "Sua sessão expirou. Entre novamente para continuar.";
    if (status === 403) return "A API não autorizou esta operação para a sessão atual.";
    if (status === 404) return "A inscrição não está disponível para esta federação.";
    if (message) return message;
    if (status) return `A API respondeu com erro HTTP ${status} ao ${action}.`;
    return `Não foi possível conectar à API para ${action}. Verifique a conexão e tente novamente.`;
  }
  return error instanceof Error ? error.message : `Ocorreu um erro ao ${action}.`;
};

const MetricCard = ({ label, value, icon, loading, unavailable = false }: {
  label: string; value: number | string; icon: typeof FiClipboard; loading: boolean; unavailable?: boolean;
}) => (
  <Flex align="center" minW={0} minH="110px" p={{ base: 4, md: 5 }} gap={4} {...panelStyles}>
    <Flex align="center" justify="center" w="44px" h="44px" flexShrink={0} bg="rgba(255, 208, 0, 0.08)" border="1px solid rgba(255, 208, 0, 0.2)" borderRadius="14px">
      <Icon as={icon} boxSize="1.25rem" color="#FFD700" />
    </Flex>
    <Box minW={0} flex={1} pl={4} borderLeft="1px solid rgba(181, 196, 216, 0.2)">
      <Text color="#B5C4D8" fontSize="xs" fontWeight="semibold" noOfLines={1}>{label}</Text>
      <Skeleton mt={1} isLoaded={!loading} startColor="#0B315E" endColor="#1767B8" borderRadius="md">
        <Text color={unavailable ? "#8298B2" : "#F5F7FA"} fontSize="2xl" fontWeight="800" lineHeight="1.15">{loading ? " " : value}</Text>
      </Skeleton>
    </Box>
  </Flex>
);

const InscricoesFederacao = () => {
  const { user, token } = useAuth();
  const toast = useToast();
  const cancelApprovalRef = useRef<HTMLButtonElement>(null);
  const cancelRejectionRef = useRef<HTMLButtonElement>(null);
  const cancelRemovalRef = useRef<HTMLButtonElement>(null);
  const requestController = useRef<AbortController | null>(null);
  const { isOpen: isDetailsOpen, onOpen: openDetails, onClose: closeDetails } = useDisclosure();
  const { isOpen: isApprovalOpen, onOpen: openApproval, onClose: closeApproval } = useDisclosure();
  const { isOpen: isRejectionOpen, onOpen: openRejection, onClose: closeRejection } = useDisclosure();
  const { isOpen: isRemovalOpen, onOpen: openRemoval, onClose: closeRemoval } = useDisclosure();
  const [registrations, setRegistrations] = useState<FederationRegistration[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [selected, setSelected] = useState<FederationRegistration | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [tournamentFilter, setTournamentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const hasFederationId = user?.federation_id !== undefined && user?.federation_id !== null && String(user.federation_id).trim() !== "";
  const isFederationAdmin = user?.role === "admin" && hasFederationId && Boolean(token);

  const loadData = useCallback(async () => {
    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    setLoading(true);
    setLoadError(null);
    if (!token) {
      setLoadError("Sua sessão expirou. Entre novamente para continuar.");
      setRegistrations([]);
      setTournaments([]);
      setLoading(false);
      return;
    }
    try {
      const [registrationsResponse, tournamentsResponse] = await Promise.all([
        api.get<unknown>("/api/tournament_registrations/federation", {
          headers: { Authorization: `Bearer ${token}` }, signal: controller.signal,
        }),
        api.get<unknown>("/api/tournaments", {
          headers: { Authorization: `Bearer ${token}` }, signal: controller.signal,
        }),
      ]);
      if (!Array.isArray(registrationsResponse.data)) throw new Error("A API retornou inscrições em formato inválido.");
      if (!Array.isArray(tournamentsResponse.data)) throw new Error("A API retornou torneios em formato inválido.");
      setRegistrations((registrationsResponse.data as FederationRegistration[]).sort(registrationOrder));
      setTournaments(tournamentsResponse.data as Tournament[]);
    } catch (error) {
      if (controller.signal.aborted) return;
      setLoadError(errorMessage(error, "carregar as inscrições"));
      setRegistrations([]);
      setTournaments([]);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadData();
    return () => requestController.current?.abort();
  }, [loadData]);

  const metrics = useMemo(() => ({
    total: registrations.length,
    pending: registrations.filter((registration) => getRegistrationStatus(registration) === "PENDING").length,
    confirmed: registrations.filter((registration) => getRegistrationStatus(registration) === "APPROVED").length,
    rejected: registrations.filter((registration) => getRegistrationStatus(registration) === "REJECTED").length,
  }), [registrations]);

  const filteredRegistrations = useMemo(() => {
    const query = normalize(search);
    return registrations.filter((registration) => {
      const participantMatches = !query || normalize(`${registration.team_name} ${registration.captain_nickname ?? ""}`).includes(query);
      const tournamentMatches = !tournamentFilter || String(registration.tournament_id) === tournamentFilter;
      const statusMatches = !statusFilter || getRegistrationStatus(registration) === statusFilter;
      return participantMatches && tournamentMatches && statusMatches;
    }).sort(registrationOrder);
  }, [registrations, search, tournamentFilter, statusFilter]);

  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(filteredRegistrations.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleRegistrations = filteredRegistrations.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  useEffect(() => setPage(1), [search, tournamentFilter, statusFilter]);

  const confirmApproval = async () => {
    if (!selected || getRegistrationStatus(selected) !== "PENDING" || processingId !== null || !token) return;
    const registration = selected;
    setProcessingId(String(registration.id));
    try {
      await api.patch(`/api/tournament_registrations/${encodeURIComponent(String(registration.id))}/approve`, undefined, {
        headers: { Authorization: `Bearer ${token}` },
      });
      closeApproval();
      setSelected(null);
      toast({ title: "Inscrição aprovada", description: `${registration.team_name} foi confirmado no torneio.`, status: "success", duration: 4500, isClosable: true });
      await loadData();
    } catch (error) {
      toast({ title: "Não foi possível aprovar", description: errorMessage(error, "aprovar a inscrição"), status: "error", duration: 5500, isClosable: true });
    } finally {
      setProcessingId(null);
    }
  };

  const confirmRejection = async () => {
    if (!selected || getRegistrationStatus(selected) !== "PENDING" || processingId !== null || !token) return;
    const reason = rejectionReason.trim();
    if (!reason || reason.length > 1000) return;
    const registration = selected;
    setProcessingId(String(registration.id));
    try {
      await api.patch(
        `/api/tournament_registrations/${encodeURIComponent(String(registration.id))}/reject`,
        { reason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      closeRejection();
      setSelected(null);
      setRejectionReason("");
      toast({ title: "Inscrição recusada", description: `A solicitação de ${registration.team_name} foi recusada.`, status: "success", duration: 4500, isClosable: true });
      await loadData();
    } catch (error) {
      toast({ title: "Não foi possível recusar", description: errorMessage(error, "recusar a inscrição"), status: "error", duration: 5500, isClosable: true });
    } finally {
      setProcessingId(null);
    }
  };

  const confirmRemoval = async () => {
    if (!selected || getRegistrationStatus(selected) !== "APPROVED" || processingId !== null || !token) return;
    const registration = selected;
    setProcessingId(String(registration.id));
    try {
      await api.delete(`/api/tournament_registrations/${encodeURIComponent(String(registration.id))}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      closeRemoval();
      setSelected(null);
      toast({ title: "Time retirado do torneio", description: `${registration.team_name} foi removido do torneio ${registration.tournament_name}.`, status: "success", duration: 4500, isClosable: true });
      await loadData();
    } catch (error) {
      toast({ title: "NÃ£o foi possÃ­vel retirar o time", description: errorMessage(error, "retirar o time do torneio"), status: "error", duration: 5500, isClosable: true });
    } finally {
      setProcessingId(null);
    }
  };

  if (!isFederationAdmin) return <Navigate to="/" replace />;

  return (
    <SidebarFederacao>
      <Stack spacing={{ base: 5, lg: 6 }} maxW="1600px" mx="auto">
        <Flex direction={{ base: "column", lg: "row" }} align={{ base: "stretch", lg: "center" }} justify="space-between" gap={5}>
          <Box minW={0}>
            <Heading as="h1" color="#F5F7FA" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="800" lineHeight="1.2">Inscrições da federação</Heading>
            <Text mt={2} color="#B5C4D8" fontSize={{ base: "sm", md: "md" }} lineHeight="1.6">Acompanhe e gerencie as inscrições nos torneios da sua federação.</Text>
          </Box>
          <Button alignSelf={{ base: "stretch", lg: "center" }} flexShrink={0} minH="44px" px={5} leftIcon={<FiRefreshCw />} variant="outline" color="#FFD700" borderColor="rgba(255, 215, 0, 0.42)" borderRadius="12px" isLoading={loading} onClick={() => void loadData()} _hover={{ bg: "rgba(255, 215, 0, 0.08)", borderColor: "#FFD700" }}>Atualizar</Button>
        </Flex>

        {loadError && <Alert status="error" alignItems="flex-start" bg="rgba(106, 28, 38, 0.24)" color="#F9D5D8" border="1px solid rgba(240, 93, 105, 0.38)" borderRadius="14px">
          <AlertIcon mt="1px" />
          <Flex flex={1} align={{ base: "flex-start", sm: "center" }} justify="space-between" gap={4} direction={{ base: "column", sm: "row" }}>
            <AlertDescription fontSize="sm" lineHeight="1.6">{loadError}</AlertDescription>
            <Button size="sm" variant="outline" borderColor="rgba(249, 213, 216, 0.45)" color="#F9D5D8" leftIcon={<FiRefreshCw />} onClick={() => void loadData()}>Tentar novamente</Button>
          </Flex>
        </Alert>}

        <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} spacing={{ base: 3, md: 4 }}>
          <MetricCard label="Total de inscrições" value={loadError ? "—" : metrics.total} icon={FiClipboard} loading={loading} />
          <MetricCard label="Pendentes" value={loadError ? "—" : metrics.pending} icon={FiClock} loading={loading} />
          <MetricCard label="Confirmadas" value={loadError ? "—" : metrics.confirmed} icon={FiCheckCircle} loading={loading} />
          <MetricCard label="Recusadas" value={loadError ? "—" : metrics.rejected} icon={FiXCircle} loading={loading} />
        </SimpleGrid>

        {!loadError && !loading && <Alert status="info" bg="rgba(8, 48, 82, 0.42)" color="#B5C4D8" border="1px solid rgba(92, 139, 190, 0.22)" borderRadius="12px" py={2}>
          <AlertIcon color="#76BDF2" />
          <AlertDescription fontSize="sm">Os status e datas exibidos são os retornados pelo backend para as solicitações da federação.</AlertDescription>
        </Alert>}

        <Box p={{ base: 4, md: 5 }} {...panelStyles}>
          <Grid templateColumns={{ base: "1fr", lg: "minmax(260px, 1fr) 240px 200px" }} gap={3}>
            <InputGroup minW={0}>
              <InputLeftElement pointerEvents="none" h="44px"><Icon as={FiSearch} color="#8298B2" /></InputLeftElement>
              <Input aria-label="Pesquisar por time ou jogador" placeholder="Pesquisar por time ou jogador" value={search} onChange={(event) => setSearch(event.target.value)} h="44px" color="#F5F7FA" bg="rgba(3, 19, 43, 0.74)" borderColor="rgba(92, 139, 190, 0.32)" borderRadius="11px" _placeholder={{ color: "#8298B2" }} _hover={{ borderColor: "rgba(92, 153, 217, 0.58)" }} _focus={{ borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }} />
            </InputGroup>
            <Select aria-label="Filtrar por torneio" placeholder="Todos os torneios" value={tournamentFilter} onChange={(event) => setTournamentFilter(event.target.value)} h="44px" color="#F5F7FA" bg="rgba(3, 19, 43, 0.74)" borderColor="rgba(92, 139, 190, 0.32)" borderRadius="11px" _focus={{ borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }}>
              {tournaments.map((tournament) => <option key={tournament.id} value={tournament.id} style={{ color: "#03132B" }}>{tournament.description}</option>)}
            </Select>
            <Select aria-label="Filtrar por status da inscrição" placeholder="Todos os status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} h="44px" color="#F5F7FA" bg="rgba(3, 19, 43, 0.74)" borderColor="rgba(92, 139, 190, 0.32)" borderRadius="11px" _focus={{ borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }}>
              <option value="PENDING" style={{ color: "#03132B" }}>Pendente</option>
              <option value="APPROVED" style={{ color: "#03132B" }}>Confirmada</option>
              <option value="REJECTED" style={{ color: "#03132B" }}>Recusada</option>
            </Select>
          </Grid>
        </Box>

        <Box overflow="hidden" {...panelStyles}>
          <Flex align="center" justify="space-between" gap={3} px={{ base: 4, md: 5 }} py={4} borderBottom="1px solid rgba(92, 139, 190, 0.2)">
            <Box><Heading as="h2" size="sm" color="#F5F7FA">Inscrições</Heading><Text mt={1} color="#8298B2" fontSize="xs">{loading ? "Carregando dados..." : `${filteredRegistrations.length} registro${filteredRegistrations.length === 1 ? "" : "s"}`}</Text></Box>
            <Icon as={FiUsers} color="#FFD700" boxSize="1.15rem" />
          </Flex>
          <TableContainer overflowX="auto">
            <Table variant="simple" minW="900px">
              <Thead bg="rgba(3, 19, 43, 0.28)"><Tr>{["Participante", "Torneio", "Data da inscrição", "Status", "Ações"].map((heading) => <Th key={heading} py={3.5} color="#8298B2" borderColor="rgba(92, 139, 190, 0.18)" fontSize="10px" letterSpacing="0.1em">{heading}</Th>)}</Tr></Thead>
              <Tbody>
                {loading ? <Tr><Td colSpan={5} py={12} borderColor="rgba(92, 139, 190, 0.14)"><Flex justify="center"><Spinner color="#FFD700" /></Flex></Td></Tr>
                  : loadError ? <Tr><Td colSpan={5} py={10} borderColor="rgba(92, 139, 190, 0.14)"><Text color="#B5C4D8" textAlign="center">A lista não foi carregada.</Text></Td></Tr>
                    : visibleRegistrations.length === 0 ? <Tr><Td colSpan={5} py={12} borderColor="rgba(92, 139, 190, 0.14)">
                      <Stack align="center" spacing={3}><Icon as={FiClipboard} boxSize="1.8rem" color="#8298B2" /><Text color="#DCE5EC" fontWeight="semibold">{registrations.length === 0 ? "Ainda não há inscrições nos torneios da federação." : "Nenhuma inscrição corresponde aos filtros."}</Text>
                        {registrations.length > 0 && (search || tournamentFilter || statusFilter) && <Button variant="link" color="#FFD700" onClick={() => { setSearch(""); setTournamentFilter(""); setStatusFilter(""); }}>Limpar filtros</Button>}
                      </Stack>
                    </Td></Tr>
                      : visibleRegistrations.map((registration) => <Tr key={registration.id} _hover={{ bg: "rgba(23, 103, 184, 0.08)" }}>
                        <Td py={4} borderColor="rgba(92, 139, 190, 0.14)"><HStack spacing={3} minW={0}><Avatar name={registration.team_name} src={registration.team_logo ?? undefined} size="sm" bg="rgba(255, 215, 0, 0.1)" color="#FFD700" /><Box minW={0}><Text color="#F5F7FA" fontWeight="semibold" noOfLines={1}>{registration.team_name}</Text><Text mt={0.5} color="#8298B2" fontSize="xs" noOfLines={1}>{registration.captain_nickname ? `Time · ${registration.captain_nickname}` : `Time · ID ${registration.team_id}`}</Text></Box></HStack></Td>
                        <Td py={4} color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.14)"><Text fontWeight="medium" noOfLines={1}>{registration.tournament_name}</Text><Text mt={0.5} color="#8298B2" fontSize="xs">{registration.tournament_type || "Modalidade não informada"}</Text></Td>
                        <Td py={4} color="#8298B2" borderColor="rgba(92, 139, 190, 0.14)">{formatRequestedAt(registration.requested_at)}</Td>
                        <Td py={4} borderColor="rgba(92, 139, 190, 0.14)">
                          {(() => {
                            const status = getRegistrationStatus(registration);
                            const colors = registrationStatusStyles(status);
                            return <Badge px={2.5} py={1} color={colors.color} bg={colors.bg} border="1px solid" borderColor={colors.border} borderRadius="full" textTransform="none" fontSize="xs">{getRegistrationStatusLabel(status)}</Badge>;
                          })()}
                        </Td>
                        <Td py={4} borderColor="rgba(92, 139, 190, 0.14)"><HStack spacing={1}>
                          <Button size="xs" leftIcon={<FiEye />} variant="outline" color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.35)" _hover={{ bg: "rgba(23, 103, 184, 0.18)" }} onClick={() => { setSelected(registration); openDetails(); }}>Ver detalhes</Button>
                          {getRegistrationStatus(registration) === "PENDING" && <>
                            <Button size="xs" leftIcon={<FiCheck />} color="#03132B" bg="#FFD700" _hover={{ bg: "#FFE45E" }} isDisabled={processingId !== null} onClick={() => { setSelected(registration); openApproval(); }}>Aprovar</Button>
                            <Button size="xs" leftIcon={<FiXCircle />} color="#FFF1F2" bg="#9F2632" _hover={{ bg: "#B42332" }} isDisabled={processingId !== null} onClick={() => { setSelected(registration); setRejectionReason(""); openRejection(); }}>Recusar</Button>
                          </>}
                          {getRegistrationStatus(registration) === "APPROVED" && <Button size="xs" leftIcon={<FiTrash2 />} color="#FFF1F2" bg="#9F2632" _hover={{ bg: "#B42332" }} isDisabled={processingId !== null} onClick={() => { setSelected(registration); openRemoval(); }}>Retirar</Button>}
                        </HStack></Td>
                      </Tr>)}
              </Tbody>
            </Table>
          </TableContainer>
          {!loading && !loadError && filteredRegistrations.length > 0 && <Flex align="center" justify="space-between" gap={3} px={{ base: 4, md: 5 }} py={4} borderTop="1px solid rgba(92, 139, 190, 0.18)">
            <Text color="#8298B2" fontSize="sm">Página {currentPage} de {pageCount}</Text><HStack spacing={2}><IconButton aria-label="Página anterior" icon={<FiChevronLeft />} size="sm" variant="outline" color="#B5C4D8" borderColor="rgba(92, 139, 190, 0.32)" isDisabled={currentPage <= 1} onClick={() => setPage((previous) => Math.max(1, previous - 1))} /><IconButton aria-label="Próxima página" icon={<FiChevronRight />} size="sm" variant="outline" color="#B5C4D8" borderColor="rgba(92, 139, 190, 0.32)" isDisabled={currentPage >= pageCount} onClick={() => setPage((previous) => Math.min(pageCount, previous + 1))} /></HStack>
          </Flex>}
        </Box>
      </Stack>

      <Modal isOpen={isDetailsOpen} onClose={closeDetails} isCentered size="lg">
        <ModalOverlay bg="rgba(0, 8, 19, 0.72)" /><ModalContent bg="#061B38" color="#F5F7FA" border="1px solid rgba(92, 139, 190, 0.34)" borderRadius="16px" mx={3}>
          <ModalHeader borderBottom="1px solid rgba(92, 139, 190, 0.2)" fontSize="lg">Detalhes da inscrição</ModalHeader><ModalCloseButton color="#B5C4D8" />
          <ModalBody py={5}>{selected && <Stack spacing={4}>
            <HStack spacing={3}><Avatar name={selected.team_name} src={selected.team_logo ?? undefined} bg="rgba(255, 215, 0, 0.1)" color="#FFD700" /><Box minW={0}><Text fontWeight="bold">{selected.team_name}</Text><Text color="#8298B2" fontSize="sm">Time · ID {selected.team_id}</Text></Box></HStack>
            <Grid templateColumns={{ base: "1fr", sm: "1fr 1fr" }} gap={3}>{[
              ["Torneio", selected.tournament_name], ["Modalidade", selected.tournament_type || "Não informada"],
              ["Data de início", selected.tournament_start_date || "Não informada"], ["Grupo", selected.group_label || "Não definido"],
              ["Data da inscrição", formatRequestedAt(selected.requested_at)], ["Status", getRegistrationStatusLabel(getRegistrationStatus(selected))],
            ].map(([label, value]) => <Box key={label} p={3} bg="rgba(3, 19, 43, 0.48)" border="1px solid rgba(92, 139, 190, 0.2)" borderRadius="11px"><Text color="#8298B2" fontSize="xs">{label}</Text><Text mt={1} color="#E5EDF6" fontSize="sm" fontWeight="medium">{value}</Text></Box>)}</Grid>
            {getRegistrationStatus(selected) === "REJECTED" && selected.rejection_reason && <Box p={3} bg="rgba(127, 29, 29, 0.16)" border="1px solid rgba(220, 38, 38, 0.28)" borderRadius="11px"><Text color="#FCA5A5" fontSize="xs">Motivo da recusa</Text><Text mt={1} color="#FEE2E2" fontSize="sm">{selected.rejection_reason}</Text></Box>}
            {selected.captain_nickname && <Text color="#B5C4D8" fontSize="sm">Capitão: {selected.captain_nickname}</Text>}
          </Stack>}</ModalBody>
        </ModalContent>
      </Modal>

      <AlertDialog isOpen={isApprovalOpen} leastDestructiveRef={cancelApprovalRef} onClose={closeApproval} isCentered>
        <AlertDialogOverlay bg="rgba(0, 8, 19, 0.72)"><AlertDialogContent bg="#061B38" color="#F5F7FA" border="1px solid rgba(92, 139, 190, 0.34)" borderRadius="16px" mx={3}>
          <AlertDialogHeader fontSize="lg" fontWeight="bold">Aprovar inscrição</AlertDialogHeader>
          <AlertDialogBody color="#B5C4D8">Confirma a inscrição de <Text as="span" color="#F5F7FA" fontWeight="semibold">{selected?.team_name}</Text> no torneio <Text as="span" color="#F5F7FA" fontWeight="semibold">{selected?.tournament_name}</Text>?</AlertDialogBody>
          <AlertDialogFooter gap={3}><Button ref={cancelApprovalRef} variant="outline" color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.35)" isDisabled={Boolean(processingId)} onClick={closeApproval}>Cancelar</Button><Button color="#03132B" bg="#FFD700" _hover={{ bg: "#FFE45E" }} isLoading={Boolean(processingId)} onClick={() => void confirmApproval()}>Confirmar aprovação</Button></AlertDialogFooter>
        </AlertDialogContent></AlertDialogOverlay>
      </AlertDialog>

      <AlertDialog
        isOpen={isRemovalOpen}
        leastDestructiveRef={cancelRemovalRef}
        onClose={() => {
          if (processingId) return;
          closeRemoval();
          setSelected(null);
        }}
        isCentered
      >
        <AlertDialogOverlay bg="rgba(0, 8, 19, 0.72)">
          <AlertDialogContent bg="#061B38" color="#F5F7FA" border="1px solid rgba(92, 139, 190, 0.34)" borderRadius="16px" mx={3}>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">Retirar time do torneio</AlertDialogHeader>
            <AlertDialogBody color="#B5C4D8">
              Confirma a retirada de <Text as="span" color="#F5F7FA" fontWeight="semibold">{selected?.team_name}</Text> do torneio <Text as="span" color="#F5F7FA" fontWeight="semibold">{selected?.tournament_name}</Text>?
            </AlertDialogBody>
            <AlertDialogFooter gap={3}>
              <Button ref={cancelRemovalRef} variant="outline" color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.35)" isDisabled={Boolean(processingId)} onClick={() => { closeRemoval(); setSelected(null); }}>Cancelar</Button>
              <Button color="#FFF1F2" bg="#9F2632" _hover={{ bg: "#B42332" }} isLoading={Boolean(processingId)} onClick={() => void confirmRemoval()}>Confirmar retirada</Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>

      <AlertDialog
        isOpen={isRejectionOpen}
        leastDestructiveRef={cancelRejectionRef}
        onClose={() => {
          if (processingId) return;
          closeRejection();
          setRejectionReason("");
          setSelected(null);
        }}
        isCentered
      >
        <AlertDialogOverlay bg="rgba(0, 8, 19, 0.72)">
          <AlertDialogContent bg="#061B38" color="#F5F7FA" border="1px solid rgba(92, 139, 190, 0.34)" borderRadius="16px" mx={3}>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">Recusar inscrição</AlertDialogHeader>
            <AlertDialogBody color="#B5C4D8">
              <Text>Informe o motivo da recusa de <Text as="span" color="#F5F7FA" fontWeight="semibold">{selected?.team_name}</Text> no torneio <Text as="span" color="#F5F7FA" fontWeight="semibold">{selected?.tournament_name}</Text>.</Text>
              <Textarea
                mt={3}
                value={rejectionReason}
                onChange={(event) => setRejectionReason(event.target.value)}
                placeholder="Descreva o motivo"
                maxLength={1000}
                minH="100px"
                resize="vertical"
                color="#F5F7FA"
                bg="rgba(3, 19, 43, 0.74)"
                borderColor="rgba(92, 139, 190, 0.35)"
                _placeholder={{ color: "#8298B2" }}
                _focus={{ borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }}
                aria-label="Motivo da recusa"
              />
              <Text mt={1} textAlign="right" color="#8298B2" fontSize="xs">{rejectionReason.length}/1000</Text>
            </AlertDialogBody>
            <AlertDialogFooter gap={3}>
              <Button
                ref={cancelRejectionRef}
                variant="outline"
                color="#DCE5EC"
                borderColor="rgba(92, 139, 190, 0.35)"
                isDisabled={Boolean(processingId)}
                onClick={() => {
                  closeRejection();
                  setRejectionReason("");
                  setSelected(null);
                }}
              >
                Cancelar
              </Button>
              <Button
                color="#FFF1F2"
                bg="#9F2632"
                _hover={{ bg: "#B42332" }}
                isLoading={Boolean(processingId)}
                isDisabled={!rejectionReason.trim() || rejectionReason.trim().length > 1000}
                onClick={() => void confirmRejection()}
              >
                Confirmar recusa
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </SidebarFederacao>
  );
};

export default InscricoesFederacao;
