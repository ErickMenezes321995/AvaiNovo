import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  Avatar,
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Icon,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  SimpleGrid,
  Spinner,
  Stack,
  Text,
  VStack,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import {
  FiAward,
  FiCalendar,
  FiChevronRight,
  FiClock,
  FiMonitor,
  FiRefreshCw,
  FiShield,
  FiSearch,
  FiUsers,
  FiInfo,
  FiUserPlus,
  FiFileText,
} from "react-icons/fi";
import { FaGamepad } from "react-icons/fa";
import { api, isAxiosError } from "../../../API";
import SidebarGamer from "../components/layout/SidebarGamer";
import { useAuth } from "../../../Context/AuthContext";
import { isTournamentOpenForRegistration, toUiTournamentStatus } from "../../../utils/tournamentStatus";
import {
  getRegistrationAvailabilityMessage,
  type RegistrationStatus,
} from "../../TorneiosGamer/tournamentRegistrationRules";
import {
  getTournamentCategory,
  type Tournament,
} from "../../Campeonatos/Campeonatos";

type TournamentFilter = "todos" | "abertos" | "andamento" | "finalizados";
type EntityId = number | string;
const MODAL_PX = { base: 4, md: 6 };
type RegistrationTournament = Tournament & {
  federation?: { id?: EntityId | null; name?: string | null } | null;
};

interface PlayerTeam {
  id: EntityId;
  name: string;
  logo?: string | null;
  captain_id?: EntityId | null;
  active?: boolean;
}

interface GamerProfile {
  id?: EntityId | null;
  nickname?: string | null;
  team_id?: EntityId | null;
}

interface CaptainRegistration {
  id: EntityId;
  team_id: EntityId;
  tournament_id: EntityId;
  approved?: boolean;
  status?: RegistrationStatus | string | null;
  rejection_reason?: string | null;
}

const normalizeStatus = (status = "") =>
  status
    .trim()
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[_-]/g, " ");

const isFinished = (status: string) =>
  ["encerrado", "encerrada", "finalizado", "finalizada", "finished", "completed"].includes(
    normalizeStatus(status)
  );

const hasId = (value: unknown): value is EntityId =>
  (typeof value === "number" && Number.isFinite(value)) ||
  (typeof value === "string" && value.trim().length > 0);

const sameId = (first: unknown, second: unknown) =>
  hasId(first) && hasId(second) && String(first) === String(second);

const isOpenForRegistration = (tournament: RegistrationTournament) =>
  isTournamentOpenForRegistration(tournament.status) &&
  hasId(tournament.federation?.id);

const registrationKey = (teamId: EntityId, tournamentId: EntityId) =>
  `${String(teamId)}:${String(tournamentId)}`;

const getRegistrationStatus = (registration?: CaptainRegistration): RegistrationStatus | undefined => {
  if (!registration) return undefined;
  const status = registration.status?.trim().toLocaleUpperCase("pt-BR");
  if (status === "PENDING" || status === "APPROVED" || status === "REJECTED") return status;
  return registration.approved === true ? "APPROVED" : undefined;
};

const formatDate = (value?: string) => {
  if (!value) return "Data a definir";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "Data a definir";
  return new Intl.DateTimeFormat("pt-BR").format(date);
};

const getLoadErrorMessage = (error: unknown) => {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (status === 401) {
      return "A API recusou a autenticação (HTTP 401). Entre novamente e tente carregar os torneios.";
    }
    if (status === 403) {
      return "A API não autorizou o acesso aos torneios (HTTP 403).";
    }
    if (status) return `A API respondeu com erro HTTP ${status} ao carregar os torneios.`;
    return "Não foi possível alcançar a API. Verifique a conexão e a configuração de CORS.";
  }

  if (error instanceof Error && error.message) return error.message;
  return "Ocorreu um erro inesperado ao carregar os torneios.";
};

const getActionErrorMessage = (error: unknown) => {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    const serverMessage = (error.response?.data as { message?: string } | undefined)?.message;
    if (serverMessage) return serverMessage;
    if (status === 401) return "Sua sessão expirou. Entre novamente para continuar.";
    if (status === 403) return "Somente o capitão de um time ativo pode solicitar esta inscrição.";
    if (status === 409) return "Este time já possui uma solicitação para o torneio.";
    if (status) return `A API respondeu com erro HTTP ${status} ao solicitar a inscrição.`;
    return "Não foi possível conectar à API. Verifique a conexão e tente novamente.";
  }
  return error instanceof Error ? error.message : "Ocorreu um erro ao solicitar a inscrição.";
};

const getStatusColors = (status: string) => {
  if (getTournamentCategory(status) === "ativos") {
    return { color: "#6EE7B7", bg: "rgba(49, 196, 141, 0.12)", border: "rgba(49, 196, 141, 0.3)" };
  }
  if (getTournamentCategory(status) === "andamento") {
    return { color: "#65CFFF", bg: "rgba(28, 168, 255, 0.12)", border: "rgba(28, 168, 255, 0.32)" };
  }
  if (isFinished(status)) {
    return { color: "#B9C4CE", bg: "rgba(148, 163, 179, 0.1)", border: "rgba(148, 163, 179, 0.18)" };
  }
  return { color: "#DCE5EC", bg: "rgba(255, 255, 255, 0.07)", border: "rgba(255, 255, 255, 0.12)" };
};

interface TournamentCardProps {
  tournament: RegistrationTournament;
  registration?: CaptainRegistration;
  isSubmitting: boolean;
  onOpenDetails: (tournament: RegistrationTournament) => void;
}

const TournamentCard = ({
  tournament,
  registration,
  isSubmitting,
  onOpenDetails,
}: TournamentCardProps) => {
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc = tournament.image || tournament.logo;
  const status = toUiTournamentStatus(tournament.status) || "Status não informado";
  const statusColors = getStatusColors(tournament.status);
  const registrationStatus = getRegistrationStatus(registration);
  const registrationButtonStyles = registrationStatus === "APPROVED"
    ? { color: "#06351F", bg: "#6EE7B7", label: "Inscrição confirmada" }
    : registrationStatus === "REJECTED"
      ? { color: "#FFF1F2", bg: "#B42332", label: "Inscrição recusada" }
      : registrationStatus === "PENDING"
        ? { color: "#07111D", bg: "#F5D75E", label: "Aguardando aprovação" }
        : registration
          ? { color: "#07111D", bg: "#F5D75E", label: "Solicitação registrada" }
          : { color: "#07111D", bg: "#EAC53E", label: "Inscrever-se" };

  return (
    <Box
      as="article"
      position="relative"
      display="flex"
      flexDirection="column"
      h="100%"
      minW={0}
      overflow="hidden"
      bg="linear-gradient(145deg, #0C2034 0%, #07111D 58%, #050B13 100%)"
      border="1px solid rgba(39, 157, 255, 0.42)"
      borderRadius="20px"
      boxShadow="0 12px 30px rgba(0, 0, 0, 0.28), 0 0 16px rgba(0, 128, 255, 0.1)"
      transition="transform 220ms ease, border-color 220ms ease, box-shadow 220ms ease"
      _hover={{
        transform: "translateY(-5px)",
        borderColor: "rgba(63, 177, 255, 0.8)",
        boxShadow: "0 18px 36px rgba(0, 0, 0, 0.38), 0 0 25px rgba(0, 128, 255, 0.22)",
      }}
    >
      <Flex
        position="relative"
        overflow="hidden"
        minH="136px"
        align="center"
        px={4}
        py={4}
        bg="linear-gradient(115deg, rgba(7, 17, 29, 0.98) 0%, rgba(13, 39, 63, 0.96) 66%, rgba(7, 17, 29, 0.9) 100%)"
        borderBottom="1px solid rgba(42, 151, 230, 0.2)"
      >
        <Box
          position="absolute"
          top="-32px"
          right="-28px"
          w="170px"
          h="170px"
          borderRadius="full"
          bg="radial-gradient(circle, rgba(0, 140, 255, 0.32) 0%, rgba(0, 109, 220, 0.12) 42%, transparent 72%)"
          filter="blur(5px)"
          pointerEvents="none"
        />
        <Image
          src={`${process.env.PUBLIC_URL}assets/images/controle-ps5.png`}
          alt=""
          aria-hidden="true"
          position="absolute"
          right="-22px"
          bottom="-38px"
          w="155px"
          h="130px"
          objectFit="contain"
          opacity={0.3}
          filter="drop-shadow(0 0 16px rgba(0, 137, 255, 0.85))"
          pointerEvents="none"
        />
        <Flex position="relative" zIndex={1} align="flex-start" minW={0} w="100%" pr="76px" gap={2.5}>
          <Flex
            align="center"
            justify="center"
            w="2.75rem"
            h="2.75rem"
            mt="1px"
            flexShrink={0}
            bg="rgba(234, 197, 62, 0.1)"
            border="1px solid rgba(234, 197, 62, 0.22)"
            borderRadius="12px"
          >
            {imageSrc && !imageFailed ? (
              <Image
                src={imageSrc}
                alt={`Logo de ${tournament.description}`}
                w="100%"
                h="100%"
                p={1}
                objectFit="contain"
                onError={() => setImageFailed(true)}
              />
            ) : (
              <Icon as={FiAward} boxSize="1.35rem" color="#EAC53E" opacity={0.9} />
            )}
          </Flex>
          <Box minW={0}>
            <Heading
              as="h2"
              minW={0}
              color="#F4F7FA"
              fontSize="md"
              fontWeight="bold"
              lineHeight="1.3"
              noOfLines={2}
              title={tournament.description}
            >
              {tournament.description}
            </Heading>
            {tournament.type && (
              <Text mt={1.5} color="#9EB1C3" fontSize="xs" noOfLines={1}>
                Competição · {tournament.type}
              </Text>
            )}
          </Box>
        </Flex>
        <Badge
          position="absolute"
          top={3}
          right={3}
          zIndex={2}
          maxW="55%"
          overflow="hidden"
          textOverflow="ellipsis"
          whiteSpace="nowrap"
          px={2.5}
          py={1}
          color={statusColors.color}
          bg={statusColors.bg}
          border="1px solid"
          borderColor={statusColors.border}
          borderRadius="full"
          fontSize="10px"
          fontWeight="700"
          letterSpacing="0.04em"
          textTransform="uppercase"
        >
          {status}
        </Badge>
      </Flex>

      <Flex direction="column" flex="1" p={{ base: 4, sm: 4.5 }} gap={3}>
        {tournament.federation?.name && (
          <Flex
            align="center"
            minW={0}
            gap={2.5}
            px={3}
            py={2.5}
            bg="rgba(18, 23, 28, 0.78)"
            border="1px solid rgba(234, 197, 62, 0.28)"
            borderRadius="12px"
            aria-label={`Federação: ${tournament.federation.name}`}
          >
            <Flex
              align="center"
              justify="center"
              w="2rem"
              h="2rem"
              flexShrink={0}
              bg="rgba(234, 197, 62, 0.1)"
              borderRadius="9px"
            >
              <Icon as={FiShield} boxSize="1rem" color="#EAC53E" />
            </Flex>
            <Box minW={0}>
              <Text color="#B7A66B" fontSize="9px" fontWeight="bold" letterSpacing="0.1em" textTransform="uppercase">
                Federação
              </Text>
              <Text color="#F4F7FA" fontSize="sm" fontWeight="semibold" noOfLines={1} title={tournament.federation.name}>
                {tournament.federation.name}
              </Text>
            </Box>
          </Flex>
        )}

        <Flex
          direction={{ base: "column", sm: "row" }}
          minW={0}
          bg="rgba(8, 26, 43, 0.82)"
          border="1px solid rgba(55, 117, 164, 0.26)"
          borderRadius="14px"
          overflow="hidden"
        >
          <Box
            flex={1}
            minW={0}
            px={3}
            py={{ base: 2.5, sm: 3 }}
            borderBottom={{ base: "1px solid rgba(105, 142, 170, 0.16)", sm: "none" }}
            borderRight={{ base: "none", sm: "1px solid rgba(105, 142, 170, 0.2)" }}
          >
            <Flex align="center" gap={1.5} color="#94A9BA" mb={{ base: 0, sm: 1 }}>
              <Icon as={FaGamepad} boxSize="0.85rem" flexShrink={0} color="#3DAEFF" />
              <Text fontSize="10px" fontWeight="medium">Modalidade</Text>
            </Flex>
            <Text
              pl={{ base: "1.35rem", sm: 0 }}
              color="#F4F7FA"
              fontSize="xs"
              fontWeight="semibold"
              lineHeight="1.35"
              noOfLines={2}
              title={tournament.type || "Modalidade não informada"}
            >
              {tournament.type || "Modalidade não informada"}
            </Text>
          </Box>

          <Box
            flex={1}
            minW={0}
            px={3}
            py={{ base: 2.5, sm: 3 }}
            borderBottom={{ base: "1px solid rgba(105, 142, 170, 0.16)", sm: "none" }}
            borderRight={{ base: "none", sm: "1px solid rgba(105, 142, 170, 0.2)" }}
          >
            <Flex align="center" gap={1.5} color="#94A9BA" mb={{ base: 0, sm: 1 }}>
              <Icon as={FiMonitor} boxSize="0.85rem" flexShrink={0} color="#3DAEFF" />
              <Text fontSize="10px" fontWeight="medium">Plataforma</Text>
            </Flex>
            <Text
              pl={{ base: "1.35rem", sm: 0 }}
              color="#F4F7FA"
              fontSize="xs"
              fontWeight="semibold"
              lineHeight="1.35"
              noOfLines={2}
              title={tournament.platform || "Plataforma não informada"}
            >
              {tournament.platform || "Plataforma não informada"}
            </Text>
          </Box>

          <Box flex={1} minW={0} px={3} py={{ base: 2.5, sm: 3 }}>
            <Flex align="center" gap={1.5} color="#94A9BA" mb={{ base: 0, sm: 1 }}>
              <Icon as={FiCalendar} boxSize="0.85rem" flexShrink={0} color="#3DAEFF" />
              <Text fontSize="10px" fontWeight="medium">Período</Text>
            </Flex>
            <Text
              pl={{ base: "1.35rem", sm: 0 }}
              color="#F4F7FA"
              fontSize="xs"
              fontWeight="semibold"
              lineHeight="1.35"
              overflowWrap="anywhere"
              noOfLines={3}
              title={`${formatDate(tournament.start_date)} – ${formatDate(tournament.end_date)}`}
            >
              {formatDate(tournament.start_date)} – {formatDate(tournament.end_date)}
            </Text>
          </Box>
        </Flex>

        {registrationStatus === "REJECTED" && registration?.rejection_reason?.trim() && (
          <Text color="#FCA5A5" fontSize="xs" lineHeight="1.45">
            Motivo da recusa: {registration.rejection_reason.trim()}
          </Text>
        )}
        <SimpleGrid columns={2} spacing={2} mt="auto" pt={1}>
          <Button
            type="button"
            size="sm"
            h="2.5rem"
            minW={0}
            px={2}
            whiteSpace="normal"
            fontSize="sm"
            color="#DCE5EC"
            bg="rgba(255, 255, 255, 0.035)"
            border="1px solid rgba(148, 163, 179, 0.24)"
            borderRadius="lg"
            rightIcon={<FiChevronRight />}
            onClick={() => onOpenDetails(tournament)}
            _hover={{ bg: "rgba(255, 255, 255, 0.08)", borderColor: "rgba(234, 197, 62, 0.38)" }}
            _focusVisible={{ outline: "2px solid #EAC53E", outlineOffset: "2px" }}
          >
            Ver detalhes
          </Button>
          <Button
            type="button"
            size="sm"
            h="2.5rem"
            minW={0}
            px={2}
            whiteSpace="normal"
            textAlign="center"
            lineHeight="1.15"
            fontSize="xs"
            color={registrationButtonStyles.color}
            bg={registrationButtonStyles.bg}
            borderRadius="lg"
            fontWeight="bold"
            isLoading={isSubmitting}
            onClick={() => onOpenDetails(tournament)}
            _hover={{ bg: registrationStatus === "REJECTED" ? "#B42332" : "#F5D75E", transform: "translateY(-1px)" }}
            _focusVisible={{ outline: "2px solid #F5D75E", outlineOffset: "2px" }}
          >
            {registrationButtonStyles.label}
          </Button>
        </SimpleGrid>
      </Flex>
    </Box>
  );
};

const filterOptions: { id: TournamentFilter; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "abertos", label: "Inscrições abertas" },
  { id: "andamento", label: "Em andamento" },
  { id: "finalizados", label: "Finalizados" },
];

const TorneiosGamer = () => {
  const { token } = useAuth();
  const toast = useToast();
  const [tournaments, setTournaments] = useState<RegistrationTournament[]>([]);
  const [playerTeam, setPlayerTeam] = useState<PlayerTeam | null>(null);
  const [playerGamerId, setPlayerGamerId] = useState<EntityId | null>(null);
  const [teamLoading, setTeamLoading] = useState(true);
  const [teamError, setTeamError] = useState<string | null>(null);
  const [registrations, setRegistrations] = useState<CaptainRegistration[]>([]);
  const [registrationsLoading, setRegistrationsLoading] = useState(true);
  const [registrationError, setRegistrationError] = useState<string | null>(null);
  const [selectedTournament, setSelectedTournament] = useState<RegistrationTournament | null>(null);
  const [submittingKey, setSubmittingKey] = useState<string | null>(null);
  const submittingKeyRef = useRef<string | null>(null);
  const registrationControllerRef = useRef<AbortController | null>(null);
  const teamControllerRef = useRef<AbortController | null>(null);
  const { isOpen: isRequestModalOpen, onOpen: openRequestModal, onClose: closeRequestModal } = useDisclosure();
  const [filter, setFilter] = useState<TournamentFilter>("todos");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const refreshMyRegistrations = useCallback(async () => {
    registrationControllerRef.current?.abort();
    const controller = new AbortController();
    registrationControllerRef.current = controller;
    setRegistrationsLoading(true);
    setRegistrationError(null);

    if (!token) {
      setRegistrationError("Sua sessão não foi encontrada. Entre novamente para consultar suas inscrições.");
      setRegistrationsLoading(false);
      return;
    }

    try {
      const response = await api.get<unknown>("/api/tournament_registrations/mine", {
        headers: { Authorization: `Bearer ${token}` },
        signal: controller.signal,
      });
      if (!Array.isArray(response.data) || response.data.some((item) => !item || typeof item !== "object")) {
        throw new Error("A API retornou um formato inesperado para suas inscrições.");
      }
      if (!controller.signal.aborted) setRegistrations(response.data as CaptainRegistration[]);
    } catch (loadError) {
      if (!controller.signal.aborted) setRegistrationError(getActionErrorMessage(loadError));
    } finally {
      if (!controller.signal.aborted) setRegistrationsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void refreshMyRegistrations();
    return () => registrationControllerRef.current?.abort();
  }, [refreshMyRegistrations]);

  useEffect(() => {
    teamControllerRef.current?.abort();
    const controller = new AbortController();
    teamControllerRef.current = controller;
    setPlayerTeam(null);
    setPlayerGamerId(null);
    setTeamError(null);
    setTeamLoading(true);

    const loadPlayerTeam = async () => {
      if (!token) {
        setTeamError("Sua sessão não foi encontrada. Entre novamente para solicitar inscrição.");
        setTeamLoading(false);
        return;
      }

      try {
        const gamerResponse = await api.get<unknown>("/api/gamer", {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        if (!Array.isArray(gamerResponse.data) || gamerResponse.data.length === 0) {
          throw new Error("A API não retornou o jogador autenticado para validar o time.");
        }
        const gamer = gamerResponse.data[0] as GamerProfile;
        if (!hasId(gamer.id)) throw new Error("A API retornou um jogador sem identificador válido.");
        setPlayerGamerId(gamer.id);

        let team: PlayerTeam | null = null;
        if (hasId(gamer.team_id)) {
          const teamResponse = await api.get<PlayerTeam>(
            `/api/team/${encodeURIComponent(String(gamer.team_id))}`,
            { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal }
          );
          team = teamResponse.data;
        } else {
          const teamsResponse = await api.get<unknown>("/api/team", {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          });
          if (!Array.isArray(teamsResponse.data)) {
            throw new Error("A API retornou um formato inesperado para os times vinculados ao perfil.");
          }
          const matchingTeams = (teamsResponse.data as PlayerTeam[])
            .filter((item) => sameId(item.captain_id, gamer.id));
          team = matchingTeams.find((item) => item.active === true) ?? matchingTeams[0] ?? null;
        }

        if (controller.signal.aborted) return;
        setPlayerTeam(team ?? null);
      } catch (loadError) {
        if (!controller.signal.aborted) setTeamError(getActionErrorMessage(loadError));
      } finally {
        if (!controller.signal.aborted) setTeamLoading(false);
      }
    };

    void loadPlayerTeam();
    return () => controller.abort();
  }, [reloadKey, token]);

  useEffect(() => {
    let cancelled = false;

    const loadTournaments = async () => {
      setLoading(true);
      setError(null);
      if (!token) {
        setTournaments([]);
        setError("Sua sessão não foi encontrada. Entre novamente para acessar os torneios.");
        setLoading(false);
        return;
      }

      try {
        const response = await api.get<RegistrationTournament[]>("/api/tournaments", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!Array.isArray(response.data)) {
          throw new Error("A API retornou um formato inesperado para a lista de torneios.");
        }
        if (!cancelled) setTournaments(response.data);
      } catch (loadError) {
        if (!cancelled) {
          setTournaments([]);
          setError(getLoadErrorMessage(loadError));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadTournaments();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, token]);

  const filteredTournaments = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("pt-BR");
    return tournaments.filter((tournament) => {
      const statusCategory = getTournamentCategory(tournament.status);
      const matchesFilter =
        filter === "todos" ||
        (filter === "abertos" && isOpenForRegistration(tournament)) ||
        (filter === "andamento" && statusCategory === "andamento") ||
        (filter === "finalizados" && isFinished(tournament.status));
      const matchesSearch = tournament.description
        .toLocaleLowerCase("pt-BR")
        .includes(normalizedSearch);
      return matchesFilter && matchesSearch;
    });
  }, [filter, search, tournaments]);

  const filterCounts = useMemo(
    () => ({
      todos: tournaments.length,
      abertos: tournaments.filter(isOpenForRegistration).length,
      andamento: tournaments.filter(
        (tournament) => getTournamentCategory(tournament.status) === "andamento"
      ).length,
      finalizados: tournaments.filter((tournament) => isFinished(tournament.status)).length,
    }),
    [tournaments]
  );

  const registrationByKey = useMemo(() => new Map(registrations.map((registration) => [
    registrationKey(registration.team_id, registration.tournament_id),
    registration,
  ])), [registrations]);

  const isCaptain = Boolean(playerTeam && sameId(playerTeam.captain_id, playerGamerId));
  const teamEligible = Boolean(playerTeam && playerTeam.active === true && isCaptain);
  const registrationStatusKnown = !registrationsLoading && !registrationError && !teamLoading && !teamError;

  const handleOpenTournament = (tournament: RegistrationTournament) => {
    setSelectedTournament(tournament);
    openRequestModal();
  };

  const selectedRegistration = selectedTournament && playerTeam
    ? registrationByKey.get(registrationKey(playerTeam.id, selectedTournament.id))
    : undefined;
  const selectedRegistrationStatus = getRegistrationStatus(selectedRegistration);

  const requestBlocker = selectedTournament
    ? getRegistrationAvailabilityMessage({
        isChecking: teamLoading || registrationsLoading,
        error: teamError || registrationError,
        hasActiveTeam: Boolean(playerTeam && playerTeam.active === true),
        isCaptain,
        hasExistingRegistration: Boolean(selectedRegistration),
        registrationStatus: selectedRegistrationStatus,
        rejectionReason: selectedRegistration?.rejection_reason,
        tournamentStatus: selectedTournament.status,
        hasFederation: hasId(selectedTournament.federation?.id),
      })
    : null;

  const closeRegistrationModal = () => {
    if (submittingKeyRef.current) return;
    closeRequestModal();
    setSelectedTournament(null);
  };

  const submitRegistration = async () => {
    if (!selectedTournament || !playerTeam || submittingKeyRef.current || requestBlocker) return;
    const key = registrationKey(playerTeam.id, selectedTournament.id);
    if (registrationByKey.has(key)) {
      toast({
        title: "Este time já possui uma solicitação para o torneio.",
        description: "Atualize os dados da página para consultar o status atual.",
        status: "warning",
        duration: 4500,
        isClosable: true,
      });
      return;
    }
    if (!teamEligible || !isOpenForRegistration(selectedTournament) || !registrationStatusKnown || !token) return;

    submittingKeyRef.current = key;
    setSubmittingKey(key);
    try {
      const response = await api.post<CaptainRegistration>(
        `/api/tournament_registrations/tournaments/${encodeURIComponent(String(selectedTournament.id))}/request`,
        { team_id: playerTeam.id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const createdRegistration = response.data;
      if (!createdRegistration || !sameId(createdRegistration.team_id, playerTeam.id) ||
        !sameId(createdRegistration.tournament_id, selectedTournament.id)) {
        throw new Error("A API confirmou a solicitação, mas retornou dados inválidos.");
      }

      setRegistrations((current) => [
        ...current.filter((registration) => registrationKey(registration.team_id, registration.tournament_id) !== key),
        createdRegistration,
      ]);
      closeRequestModal();
      setSelectedTournament(null);
      toast({ title: "Solicitação enviada com sucesso!", status: "success", duration: 4500, isClosable: true });
      await refreshMyRegistrations();
    } catch {
      toast({ title: "Não foi possível solicitar a inscrição", description: "Não foi possível enviar sua solicitação agora. Tente novamente em instantes.", status: "error", duration: 5500, isClosable: true });
    } finally {
      submittingKeyRef.current = null;
      setSubmittingKey(null);
    }
  };

  return (
    <SidebarGamer>
      <Box minW={0} color="white">
        <Box
          maxW="1240px"
          mx="auto"
          p={{ base: 4, sm: 5, lg: 7 }}
          bg="linear-gradient(145deg, rgba(17, 40, 59, 0.44), rgba(7, 17, 29, 0.3))"
          border="1px solid rgba(148, 163, 179, 0.14)"
          borderRadius={{ base: "2xl", md: "3xl" }}
        >
          <Flex align="center" gap={3.5} mb={{ base: 5, md: 6 }}>
            <Flex
              flexShrink={0}
              boxSize={{ base: "2.85rem", sm: "3.2rem" }}
              align="center"
              justify="center"
              color="#EAC53E"
              bg="rgba(234, 197, 62, 0.1)"
              border="1px solid rgba(234, 197, 62, 0.24)"
              borderRadius="xl"
            >
              <Icon as={FiAward} boxSize={{ base: "1.4rem", sm: "1.6rem" }} />
            </Flex>
            <Box minW={0}>
              <Heading color="white" fontSize={{ base: "xl", sm: "2xl", lg: "3xl" }} lineHeight="1.15">
                Explore os Torneios
              </Heading>
              <Text mt={1.5} color="#AAB8C5" fontSize={{ base: "sm", md: "md" }} lineHeight="1.5">
                Encontre sua próxima competição e entre na disputa
              </Text>
            </Box>
          </Flex>

          {(registrationError || teamError) && (
            <Alert
              status="error"
              alignItems="flex-start"
              mb={4}
              bg="rgba(180, 52, 52, 0.12)"
              color="#F2C5C5"
              border="1px solid rgba(248, 113, 113, 0.25)"
              borderRadius="xl"
            >
              <AlertIcon color="#F87171" mt={0.5} />
              <Flex flex={1} align={{ base: "flex-start", sm: "center" }} justify="space-between" gap={3} direction={{ base: "column", sm: "row" }}>
                <AlertDescription fontSize="sm" lineHeight="1.6">
                  {[teamError, registrationError].filter(Boolean).join(" ")}
                </AlertDescription>
                <Button
                  size="sm"
                  flexShrink={0}
                  color="#07111D"
                  bg="#EAC53E"
                  borderRadius="lg"
                  onClick={() => {
                    setReloadKey((value) => value + 1);
                    void refreshMyRegistrations();
                  }}
                  _hover={{ bg: "#F5D75E" }}
                >
                  Tentar novamente
                </Button>
              </Flex>
            </Alert>
          )}

          <Stack spacing={4} mb={5}>
            <SimpleGrid columns={{ base: 2, sm: 4 }} spacing={2}>
              {filterOptions.map((option) => {
                const selected = filter === option.id;
                return (
                  <Button
                    key={option.id}
                    minW={0}
                    h={{ base: "2.65rem", sm: "2.8rem" }}
                    px={{ base: 2, sm: 3 }}
                    whiteSpace="normal"
                    textAlign="center"
                    lineHeight="1.2"
                    fontSize={{ base: "xs", sm: "sm" }}
                    fontWeight={selected ? "bold" : "medium"}
                    color={selected ? "#07111D" : "#B8C5D1"}
                    bg={selected ? "#EAC53E" : "rgba(255, 255, 255, 0.035)"}
                    border="1px solid"
                    borderColor={selected ? "#EAC53E" : "rgba(148, 163, 179, 0.2)"}
                    borderRadius="lg"
                    onClick={() => setFilter(option.id)}
                    _hover={{
                      bg: selected ? "#F5D75E" : "rgba(234, 197, 62, 0.08)",
                      borderColor: "rgba(234, 197, 62, 0.58)",
                      color: selected ? "#07111D" : "white",
                    }}
                    _focusVisible={{ outline: "2px solid #EAC53E", outlineOffset: "2px" }}
                    aria-pressed={selected}
                  >
                    {option.label}
                    <Text as="span" ml={1} opacity={0.72}>
                      {filterCounts[option.id]}
                    </Text>
                  </Button>
                );
              })}
            </SimpleGrid>

            <InputGroup maxW={{ base: "100%", md: "26rem" }}>
              <InputLeftElement pointerEvents="none" h="full">
                <Icon as={FiSearch} color="#8291A1" />
              </InputLeftElement>
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar torneio pelo nome"
                color="white"
                bg="rgba(255, 255, 255, 0.035)"
                borderColor="rgba(148, 163, 179, 0.22)"
                borderRadius="xl"
                _placeholder={{ color: "#8291A1" }}
                _hover={{ borderColor: "rgba(234, 197, 62, 0.4)" }}
                _focus={{ borderColor: "#EAC53E", boxShadow: "0 0 0 1px #EAC53E" }}
                aria-label="Buscar torneios pelo nome"
              />
            </InputGroup>
          </Stack>

          {loading ? (
            <VStack minH="15rem" justify="center" spacing={3} color="#B8C5D1">
              <Spinner size="lg" thickness="3px" color="#EAC53E" />
              <Text fontSize="sm">Carregando torneios...</Text>
            </VStack>
          ) : error ? (
            <VStack minH="15rem" align="stretch" justify="center" spacing={4}>
              <Alert
                status="error"
                alignItems="flex-start"
                bg="rgba(180, 52, 52, 0.12)"
                color="#F2C5C5"
                border="1px solid rgba(248, 113, 113, 0.25)"
                borderRadius="xl"
              >
                <AlertIcon color="#F87171" mt={0.5} />
                <AlertDescription fontSize="sm" lineHeight="1.6">{error}</AlertDescription>
              </Alert>
              <Button
                alignSelf="flex-start"
                leftIcon={<FiRefreshCw />}
                color="#07111D"
                bg="#EAC53E"
                borderRadius="lg"
                onClick={() => setReloadKey((value) => value + 1)}
                _hover={{ bg: "#F5D75E" }}
              >
                Tentar novamente
              </Button>
            </VStack>
          ) : tournaments.length === 0 ? (
            <VStack minH="15rem" justify="center" spacing={3} textAlign="center">
              <Icon as={FiClock} boxSize="1.7rem" color="#EAC53E" />
              <Heading color="white" fontSize="md">Nenhum torneio disponível no momento</Heading>
              <Text maxW="28rem" color="#91A0AE" fontSize="sm" lineHeight="1.6">
                Quando novos campeonatos forem cadastrados, eles aparecerão aqui.
              </Text>
            </VStack>
          ) : filteredTournaments.length > 0 ? (
            <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={{ base: 3, md: 4 }}>
              {filteredTournaments.map((tournament) => {
                const key = playerTeam ? registrationKey(playerTeam.id, tournament.id) : "";
                return (
                  <TournamentCard
                    key={tournament.id}
                    tournament={tournament}
                    registration={key ? registrationByKey.get(key) : undefined}
                    isSubmitting={submittingKey === key && Boolean(key)}
                    onOpenDetails={handleOpenTournament}
                  />
                );
              })}
            </SimpleGrid>
          ) : (
            <VStack minH="13rem" justify="center" spacing={2} textAlign="center">
              <Icon as={FiSearch} boxSize="1.5rem" color="#8291A1" />
              <Heading color="white" fontSize="md">Nenhum torneio encontrado</Heading>
              <Text color="#91A0AE" fontSize="sm">
                Ajuste a pesquisa ou selecione outro filtro.
              </Text>
            </VStack>
          )}
        </Box>
      </Box>

      <Modal isOpen={isRequestModalOpen} onClose={closeRegistrationModal} isCentered size="full">
        <ModalOverlay bg="rgba(1, 7, 15, 0.82)" backdropFilter="blur(3px)" />
        <ModalContent
          p={0}
          sx={{ padding: "0 !important" }}
          minH="auto"
          display="flex"
          flexDirection="column"
          mx={{ base: 2, md: 5 }}
          my={{ base: 2, md: 6 }}
          width="min(1100px, calc(100vw - 32px))"
          maxW="1100px"
          maxH="calc(100dvh - 48px)"
          overflow="hidden"
          bg="#081625"
          color="#F8FAFC"
          border="1px solid #263648"
          borderRadius="16px"
          boxShadow="0 24px 70px rgba(0, 0, 0, 0.55)"
        >
          {selectedTournament && (
            <>
              <ModalHeader
                position="relative"
                flex="0 0 auto"
                display="flex"
                alignItems="center"
                minH={{ base: "150px", md: "165px" }}
                px={MODAL_PX}
                py={{ base: 4, md: 5 }}
                overflow="hidden"
                bgColor="#300c2d"
                backgroundImage={`linear-gradient(90deg, rgba(5, 15, 27, 0.94) 0%, rgba(5, 15, 27, 0.76) 52%, rgba(5, 15, 27, 0.34) 100%), linear-gradient(0deg, rgba(5, 15, 27, 0.74), transparent 72%), url("${selectedTournament.image || "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=85&w=1800"}")`}
                backgroundPosition="center"
                backgroundSize="cover"
                borderBottom="1px solid #263648"
              >
                <Box position="absolute" right={{ base: 4, md: 10 }} bottom={{ base: -5, md: -7 }} opacity={0.12} color="#F4C542" pointerEvents="none">
                  <Icon as={FiAward} boxSize={{ base: "8rem", md: "13rem" }} />
                </Box>
                <Stack position="relative" zIndex={1} spacing={3} maxW="780px" pr={{ base: 8, md: 12 }}>
                  <Flex align="center" wrap="wrap" gap={2}>
                    <Badge
                      display="inline-flex"
                      alignItems="center"
                      gap={2}
                      px={3}
                      py={1.5}
                      color={isTournamentOpenForRegistration(selectedTournament.status) ? "#BBF7D0" : "#CBD5E1"}
                      bg={isTournamentOpenForRegistration(selectedTournament.status) ? "rgba(34, 197, 94, 0.14)" : "rgba(148, 163, 184, 0.14)"}
                      border="1px solid"
                      borderColor={isTournamentOpenForRegistration(selectedTournament.status) ? "rgba(34, 197, 94, 0.36)" : "rgba(148, 163, 184, 0.28)"}
                      borderRadius="full"
                      fontSize="10px"
                      letterSpacing="0.08em"
                      textTransform="uppercase"
                    >
                      <Box boxSize="7px" borderRadius="full" bg={isTournamentOpenForRegistration(selectedTournament.status) ? "#22C55E" : "#94A3B8"} />
                      Inscrições {isTournamentOpenForRegistration(selectedTournament.status) ? "abertas" : "fechadas"}
                    </Badge>
                    <Text color="#E2B93F" fontSize="10px" fontWeight="bold" letterSpacing="0.18em">
                      DETALHES DO TORNEIO
                    </Text>
                  </Flex>
                  <Heading as="h2" color="#F8FAFC" fontSize={{ base: "2xl", md: "4xl" }} lineHeight="1.08" fontWeight="bold" overflowWrap="anywhere">
                    {selectedTournament.description || "Torneio"}
                  </Heading>
                  <Flex align="center" gap={2} color="#D6DFE9" minW={0}>
                    <Icon as={FiShield} flexShrink={0} color="#F4C542" />
                    <Text fontSize="sm" noOfLines={1}>
                      {selectedTournament.federation?.name || "Federação organizadora não informada"}
                    </Text>
                  </Flex>
                </Stack>
              </ModalHeader>
              <ModalCloseButton
                top={{ base: 3, md: 4 }}
                right={{ base: 3, md: 4 }}
                zIndex={2}
                color="white"
                bg="rgba(5, 15, 27, 0.62)"
                border="1px solid rgba(255,255,255,0.2)"
                borderRadius="full"
                _hover={{ bg: "rgba(5, 15, 27, 0.88)" }}
                isDisabled={Boolean(submittingKey)}
                aria-label="Fechar detalhes do torneio"
              />

              <SimpleGrid
                columns={{ base: 1, sm: 3 }}
                flex="0 0 auto"
                px={MODAL_PX}
                py={{ base: 2.5, md: 3 }}
                bg="#0A1929"
                borderBottom="1px solid #263648"
                spacing={0}
              >
                {[
                  { label: "Modalidade", value: selectedTournament.type || "Não informada", icon: FaGamepad },
                  { label: "Plataforma", value: selectedTournament.platform || "Não informada", icon: FiMonitor },
                  { label: "Período", value: `${formatDate(selectedTournament.start_date)} — ${formatDate(selectedTournament.end_date)}`, icon: FiCalendar },
                ].map((item, index) => (
                  <Flex
                    key={item.label}
                    align="center"
                    justify="center"
                    gap={3}
                    py={{ base: 2.5, sm: 1 }}
                    borderLeft={{ base: "none", sm: index === 0 ? "none" : "1px solid #263648" }}
                  >
                    <Icon as={item.icon} boxSize="1.15rem" color="#F4C542" flexShrink={0} />
                    <Box minW={0}>
                      <Text color="#94A3B8" fontSize="xs">{item.label}</Text>
                      <Text mt={0.5} color="#F8FAFC" fontSize="sm" fontWeight="semibold" noOfLines={1} title={item.value}>
                        {item.value}
                      </Text>
                    </Box>
                  </Flex>
                ))}
              </SimpleGrid>

              <ModalBody
                flex="1 1 auto"
                minH={0}
                overflowY="auto"
                px={MODAL_PX}
                py={{ base: 4, md: 4 }}
                sx={{
                  "&::-webkit-scrollbar": { width: "6px" },
                  "&::-webkit-scrollbar-track": { background: "#081625" },
                  "&::-webkit-scrollbar-thumb": { background: "#34475B", borderRadius: "full" },
                }}
              >
                <SimpleGrid templateColumns={{ base: "1fr", md: "1.85fr 1fr" }} gap={{ base: 4, md: 6 }} alignItems="start">
                  <Stack spacing={6}>
                    <Box>
                      <Flex align="center" gap={2.5} mb={3}>
                        <Box w="3px" h="22px" bg="#F4C542" borderRadius="full" />
                        <Heading as="h3" fontSize="lg" color="#F8FAFC">Sobre o torneio</Heading>
                      </Flex>
                      <Text color="#94A3B8" fontSize="sm" lineHeight="1.8">
                        Informações adicionais sobre este torneio ainda não estão disponíveis.
                      </Text>
                    </Box>

                    <Box>
                      <Flex align="center" gap={2.5} mb={3}>
                        <Box w="3px" h="22px" bg="#F4C542" borderRadius="full" />
                        <Heading as="h3" fontSize="lg" color="#F8FAFC">Regulamento</Heading>
                      </Flex>
                      <Flex align="flex-start" gap={2.5} color="#94A3B8" fontSize="sm" lineHeight="1.7">
                        <Icon as={FiFileText} mt="3px" color="#64748B" flexShrink={0} />
                        <Text>O regulamento deste torneio não está disponível.</Text>
                      </Flex>
                    </Box>
                  </Stack>

                  <Box
                    p={{ base: 3, md: 4 }}
                    bg="linear-gradient(160deg, rgba(244, 197, 66, 0.08), rgba(12, 29, 48, 0.72) 42%)"
                    border="1px solid rgba(244, 197, 66, 0.48)"
                    borderRadius="14px"
                  >
                    <Text color="#F8FAFC" fontSize="sm" fontWeight="bold">Sua inscrição</Text>
                    <Flex direction="row" align="center" gap={3} py={3}>
                      <Avatar
                        name={playerTeam?.name || "Seu time"}
                        src={playerTeam?.logo ?? undefined}
                        icon={<Icon as={FiShield} boxSize="1.3rem" />}
                        boxSize="64px"
                        flexShrink={0}
                        borderRadius="full"
                        overflow="hidden"
                        bg={playerTeam?.logo ? "transparent" : "rgba(244, 197, 66, 0.12)"}
                        color="#F4C542"
                        border="1px solid rgba(244, 197, 66, 0.3)"
                        sx={{ "& img": { objectFit: "contain", padding: "3px", backgroundColor: "#FFFFFF" } }}
                      />
                      <Box minW={0} flex={1} textAlign="left">
                        <Text mt={0} minW={0} color="#F8FAFC" fontWeight="bold" noOfLines={1}>
                          {teamLoading ? "Verificando time..." : playerTeam?.name || "Nenhum time vinculado"}
                        </Text>
                        <Flex align="center" gap={2} mt={0.5} wrap="wrap">
                          <Text color="#94A3B8" fontSize="xs">Seu time</Text>
                          {playerTeam && !teamLoading && (
                            <Badge color={playerTeam.active ? "#BBF7D0" : "#FDE68A"} bg={playerTeam.active ? "rgba(34,197,94,0.12)" : "rgba(244,197,66,0.12)"} borderRadius="full" px={2.5} py={1}>
                              {playerTeam.active ? (isCaptain ? "Capitão" : "Integrante") : "Time inativo"}
                            </Badge>
                          )}
                        </Flex>
                      </Box>
                    </Flex>

                    {(() => {
                      const statusColor = selectedRegistrationStatus === "APPROVED"
                        ? "#22C55E"
                        : selectedRegistrationStatus === "REJECTED"
                          ? "#F87171"
                          : selectedRegistrationStatus === "PENDING" || requestBlocker
                            ? "#F4C542"
                            : "#94A3B8";
                      const statusLabel = selectedRegistrationStatus === "APPROVED"
                        ? "Inscrição confirmada"
                        : selectedRegistrationStatus === "REJECTED"
                          ? "Inscrição recusada"
                          : selectedRegistrationStatus === "PENDING"
                            ? "Aguardando aprovação"
                            : teamLoading || registrationsLoading
                              ? "Verificando inscrição"
                              : teamError || registrationError
                                ? "Consulta indisponível"
                                : selectedRegistration
                                  ? "Solicitação registrada"
                                  : !playerTeam
                                    ? "Sem time vinculado"
                                    : !playerTeam.active
                                      ? "Time inativo"
                                      : !isCaptain
                                        ? "Ação do capitão"
                                        : requestBlocker
                                          ? "Inscrição indisponível"
                                          : "Pronto para solicitar";
                      const friendlyBlocker = teamError || registrationError
                        ? "Não foi possível consultar os dados da inscrição agora. Tente novamente mais tarde."
                        : requestBlocker?.includes("A API não informou o status")
                          ? "Já existe uma solicitação para este time e torneio, mas o status ainda não está disponível."
                          : requestBlocker?.includes("federação vinculada")
                            ? "A inscrição não está disponível neste momento."
                            : requestBlocker;
                      return (
                        <Stack spacing={2}>
                          <Flex align="center" justify="space-between" gap={2} p={2.5} bg="rgba(4, 14, 25, 0.58)" border="1px solid #263648" borderRadius="10px">
                            <Text color="#94A3B8" fontSize="xs">Status da inscrição</Text>
                            <Flex align="center" gap={1.5} color={statusColor} fontSize="xs" fontWeight="bold" textAlign="right">
                              <Box boxSize="7px" flexShrink={0} borderRadius="full" bg={statusColor} />
                              {statusLabel}
                            </Flex>
                          </Flex>
                          {selectedRegistrationStatus === "REJECTED" && selectedRegistration?.rejection_reason?.trim() && (
                            <Box p={2.5} bg="rgba(127, 29, 29, 0.16)" border="1px solid rgba(248, 113, 113, 0.25)" borderRadius="10px">
                              <Text color="#FCA5A5" fontSize="xs" fontWeight="semibold">Motivo da recusa</Text>
                              <Text mt={1} color="#FEE2E2" fontSize="sm" overflowWrap="anywhere">{selectedRegistration.rejection_reason}</Text>
                            </Box>
                          )}
                          <Text color={friendlyBlocker ? "#CBD5E1" : "#94A3B8"} fontSize="xs" lineHeight="1.5">
                            {friendlyBlocker || "Sua solicitação será enviada para análise da federação."}
                          </Text>
                        </Stack>
                      );
                    })()}
                  </Box>
                </SimpleGrid>
              </ModalBody>

              <ModalFooter
                flex="0 0 auto"
                flexDirection={{ base: "column-reverse", sm: "row" }}
                justifyContent="space-between"
                alignItems="center"
                gap={4}
                px={MODAL_PX}
                py={{ base: 4, md: 5 }}
                borderTop="1px solid #263648"
                bg="#081625"
              >
                <Flex align="center" justify={{ base: "center", sm: "flex-start" }} gap={2.5} color="#94A3B8" fontSize="xs" lineHeight="1.5" textAlign={{ base: "center", sm: "left" }}>
                  <Icon as={FiInfo} color="#F4C542" boxSize="1rem" flexShrink={0} />
                  Confira as informações antes de solicitar sua inscrição.
                </Flex>
                <Button
                  w={{ base: "100%", sm: "auto" }}
                  minW={{ sm: "230px" }}
                  h="48px"
                  px={6}
                  color="#081625"
                  bg="#F4C542"
                  fontWeight="bold"
                  rightIcon={<Icon as={FiUserPlus} boxSize="1.05rem" />}
                  _hover={{ bg: "#FFD95A", transform: "translateY(-1px)" }}
                  _active={{ bg: "#E7B92F", transform: "translateY(0)" }}
                  _disabled={{ bg: "#756735", color: "#D8D0B2", cursor: "not-allowed", opacity: 0.75 }}
                  transition="all 180ms ease"
                  isLoading={Boolean(submittingKey)}
                  isDisabled={Boolean(requestBlocker) || !selectedTournament || !teamEligible}
                  onClick={() => void submitRegistration()}
                >
                  Solicitar inscrição
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </SidebarGamer>
  );
};

export default TorneiosGamer;
