import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert, AlertDescription, AlertIcon, AlertDialog, AlertDialogBody, AlertDialogContent,
  AlertDialogFooter, AlertDialogHeader, AlertDialogOverlay, Avatar, Badge, Box, Button,
  Drawer, DrawerContent, DrawerOverlay, Flex, Grid, Heading, HStack, Icon, IconButton,
  Input, InputGroup, InputLeftElement, Select, Skeleton, Spinner, Stack, Table,
  TableContainer, Text, Textarea, Th, Thead, Tr, Tbody, Td,
  useBreakpointValue, useDisclosure, useToast,
} from "@chakra-ui/react";
import {
  FiCheck, FiChevronLeft, FiChevronRight, FiClipboard, FiClock, FiEye,
  FiRefreshCw, FiSearch, FiShield, FiUser, FiUsers, FiXCircle,
} from "react-icons/fi";
import { Navigate } from "react-router-dom";
import { api, isAxiosError } from "../../../API";
import SidebarFederacao from "../components/layout/SidebarFederacao";
import { useAuth } from "../../../Context/AuthContext";
import {
  selectFederationTournaments,
  selectRecordsForTournamentIds,
} from "../../DashFederacao/federationDashboardSelectors";
import FederationParticipantsDetails from "../components/registrations/FederationParticipantsDetails";
import type {
  EntityId,
  FederationGamer,
  FederationPlayerView,
  FederationRegistration,
  FederationRosterPlayer,
  FederationTeam,
  FederationTeamMembership,
  FederationTeamView,
  FederationTournament,
} from "../../DashFederacao/federationParticipantsTypes";

type RegistrationStatus = "PENDING" | "APPROVED" | "REJECTED";
type PageTab = "registrations" | "teams" | "players";

interface FederationAccount {
  id: EntityId;
  name?: string | null;
}

const panelStyles = {
  bg: "linear-gradient(150deg, #06234D 0%, #04172E 100%)",
  border: "1px solid rgba(23, 103, 184, 0.46)",
  borderRadius: "16px",
  boxShadow: "0 14px 36px rgba(0, 0, 0, 0.14)",
} as const;

const normalize = (value: string) => value.trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const hasId = (value: unknown): value is EntityId =>
  (typeof value === "number" && Number.isFinite(value)) ||
  (typeof value === "string" && value.trim().length > 0);
const sameId = (first: unknown, second: unknown) => hasId(first) && hasId(second) && String(first) === String(second);

const registrationOrder = (first: FederationRegistration, second: FederationRegistration) => {
  const firstDate = first.requested_at ? new Date(first.requested_at).getTime() : Number.NaN;
  const secondDate = second.requested_at ? new Date(second.requested_at).getTime() : Number.NaN;
  if (Number.isFinite(firstDate) && Number.isFinite(secondDate) && firstDate !== secondDate) return secondDate - firstDate;
  return String(second.id).localeCompare(String(first.id), "pt-BR", { numeric: true });
};

const getRegistrationStatus = (registration: FederationRegistration): RegistrationStatus => {
  const status = registration.status?.trim().toLocaleUpperCase("pt-BR");
  if (status === "PENDING" || status === "APPROVED" || status === "REJECTED") return status;
  return registration.approved ? "APPROVED" : "PENDING";
};

const statusLabel: Record<RegistrationStatus, string> = {
  PENDING: "Pendente",
  APPROVED: "Aprovada",
  REJECTED: "Recusada",
};

const statusStyle: Record<RegistrationStatus, { color: string; bg: string; border: string }> = {
  PENDING: { color: "#F6D365", bg: "rgba(255, 193, 7, 0.12)", border: "rgba(255, 193, 7, 0.3)" },
  APPROVED: { color: "#6EE7B7", bg: "rgba(49, 196, 141, 0.12)", border: "rgba(49, 196, 141, 0.3)" },
  REJECTED: { color: "#FCA5A5", bg: "rgba(220, 38, 38, 0.12)", border: "rgba(220, 38, 38, 0.32)" },
};

const readList = <T,>(data: unknown, endpoint: string): T[] => {
  if (!Array.isArray(data) || data.some((item) => !item || typeof item !== "object" || Array.isArray(item))) {
    throw new Error("A API retornou uma lista inválida para " + endpoint + ".");
  }
  return data as T[];
};

const getErrorMessage = (error: unknown, action: string) => {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    const message = (error.response?.data as { message?: string } | undefined)?.message;
    if (status === 401) return "Sua sessão expirou. Entre novamente para continuar.";
    if (status === 403) return "A API não autorizou esta operação para a sessão atual.";
    if (status === 404) return "A API não encontrou os dados necessários para " + action + ".";
    if (message) return message;
    if (status) return "A API respondeu com erro HTTP " + status + " ao " + action + ".";
    return "Não foi possível conectar à API para " + action + ". Verifique a conexão e tente novamente.";
  }
  return error instanceof Error ? error.message : "Ocorreu um erro ao " + action + ".";
};

const MetricCard = ({ label, value, icon, color, loading }: {
  label: string;
  value: number | string;
  icon: typeof FiClipboard;
  color: string;
  loading: boolean;
}) => (
  <Flex align="center" minW={0} minH="106px" p={{ base: 4, md: 5 }} gap={4} {...panelStyles}>
    <Flex align="center" justify="center" w="46px" h="46px" flexShrink={0} bg={color + "18"} border="1px solid" borderColor={color + "45"} borderRadius="14px">
      <Icon as={icon} boxSize="1.3rem" color={color} />
    </Flex>
    <Box minW={0} flex={1} pl={4} borderLeft="1px solid rgba(181, 196, 216, 0.2)">
      <Text color="#B5C4D8" fontSize="xs" fontWeight="semibold" noOfLines={1}>{label}</Text>
      <Skeleton mt={1} isLoaded={!loading} startColor="#0B315E" endColor="#1767B8" borderRadius="md">
        <Text color="#F5F7FA" fontSize="2xl" fontWeight="800" lineHeight="1.15">{loading ? " " : value}</Text>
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
  const isCompactDetails = useBreakpointValue({ base: true, xl: false }) ?? true;
  const { isOpen: isApprovalOpen, onOpen: openApproval, onClose: closeApproval } = useDisclosure();
  const { isOpen: isRejectionOpen, onOpen: openRejection, onClose: closeRejection } = useDisclosure();
  const { isOpen: isRemovalOpen, onOpen: openRemoval, onClose: closeRemoval } = useDisclosure();
  const { isOpen: isMobileDetailsOpen, onOpen: openMobileDetails, onClose: closeMobileDetails } = useDisclosure();

  const [registrations, setRegistrations] = useState<FederationRegistration[]>([]);
  const [tournaments, setTournaments] = useState<FederationTournament[]>([]);
  const [teams, setTeams] = useState<FederationTeamView[]>([]);
  const [loading, setLoading] = useState(true);
  const [rosterLoading, setRosterLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [rosterError, setRosterError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<PageTab>("registrations");
  const [search, setSearch] = useState("");
  const [tournamentFilter, setTournamentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selectedRegistrationId, setSelectedRegistrationId] = useState<string | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const federationId = user?.federation_id;
  const hasFederationId = hasId(federationId);
  const isFederationAdmin = user?.role === "admin" && hasFederationId && Boolean(token);

  const loadData = useCallback(async () => {
    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    setLoading(true);
    setRosterLoading(true);
    setLoadError(null);
    setRosterError(null);

    if (!token || !hasId(federationId)) {
      setLoadError("Sua sessão federativa não foi encontrada. Entre novamente para continuar.");
      setRegistrations([]);
      setTournaments([]);
      setTeams([]);
      setLoading(false);
      setRosterLoading(false);
      return;
    }

    const config = { headers: { Authorization: "Bearer " + token }, signal: controller.signal };
    try {
      const [registrationResponse, tournamentResponse] = await Promise.all([
        api.get<unknown>("/api/tournament_registrations/federation", config),
        api.get<unknown>("/api/tournaments", config),
      ]);
      const apiRegistrations = readList<FederationRegistration>(registrationResponse.data, "/api/tournament_registrations/federation");
      const apiTournaments = readList<FederationTournament>(tournamentResponse.data, "/api/tournaments");
      const federationTournaments = selectFederationTournaments(apiTournaments, federationId);
      const tournamentIds = new Set(federationTournaments.map((tournament) => String(tournament.id)));
      const federationRegistrations = selectRecordsForTournamentIds(apiRegistrations, tournamentIds).sort(registrationOrder);
      setTournaments(federationTournaments);
      setRegistrations(federationRegistrations);
      setLoading(false);

      const teamIds = Array.from(new Set(federationRegistrations.map((registration) => String(registration.team_id))));
      if (!teamIds.length) {
        setTeams([]);
        setRosterLoading(false);
        return;
      }

      const [teamResults, membershipResults] = [
        await Promise.allSettled(teamIds.map((teamId) => api.get<unknown>("/api/team/" + encodeURIComponent(teamId), config))),
        await Promise.allSettled(teamIds.map((teamId) => api.get<unknown>("/api/team_memberships?team_id=" + encodeURIComponent(teamId), config))),
      ];
      if (controller.signal.aborted) return;

      const apiTeams: FederationTeam[] = [];
      let auxiliaryErrors: string[] = [];
      teamResults.forEach((result, index) => {
        const teamId = teamIds[index];
        if (result.status !== "fulfilled") {
          auxiliaryErrors.push(getErrorMessage(result.reason, "carregar os dados do time " + teamId));
          return;
        }
        const data = result.value.data;
        if (!data || typeof data !== "object" || Array.isArray(data)) {
          auxiliaryErrors.push("A API retornou um formato inválido para /api/team/{id}.");
          return;
        }
        const team = data as FederationTeam;
        if (!sameId(team.id, teamId)) {
          auxiliaryErrors.push("A API retornou um time diferente do ID associado à inscrição.");
          return;
        }
        apiTeams.push(team);
      });

      const teamById = new Map(apiTeams.map((team) => [String(team.id), team]));
      const membershipsByTeam = new Map<string, FederationTeamMembership[]>();
      const unavailableTeamIds = new Set<string>();
      membershipResults.forEach((result, index) => {
        const teamId = teamIds[index];
        if (result.status !== "fulfilled") {
          unavailableTeamIds.add(teamId);
          auxiliaryErrors.push(getErrorMessage(result.reason, "carregar o elenco do time " + teamId));
          return;
        }
        try {
          membershipsByTeam.set(teamId, readList<FederationTeamMembership>(result.value.data, "/api/team_memberships"));
        } catch (error) {
          unavailableTeamIds.add(teamId);
          auxiliaryErrors.push(getErrorMessage(error, "carregar o elenco do time " + teamId));
        }
      });

      const gamerIds = new Set<string>();
      membershipsByTeam.forEach((memberships, teamId) => {
        memberships.forEach((membership) => {
          const membershipTeamId = membership.team_id ?? membership.teamId;
          const playerId = membership.player_id ?? membership.playerId;
          if (sameId(membershipTeamId, teamId) && hasId(playerId) && !(membership.left_at ?? membership.leftAt)) gamerIds.add(String(playerId));
        });
      });
      teamById.forEach((team) => {
        const captainId = team.captain_id ?? team.captainId;
        if (hasId(captainId)) gamerIds.add(String(captainId));
      });

      const gamersById = new Map<string, FederationGamer>();
      try {
        const gamerResponse = await api.get<unknown>("/api/gamer", config);
        readList<FederationGamer>(gamerResponse.data, "/api/gamer").forEach((gamer) => {
          if (hasId(gamer.id) && gamerIds.has(String(gamer.id))) gamersById.set(String(gamer.id), gamer);
        });
      } catch {
        // Perfil individual abaixo é o fallback já usado pelo fluxo de elenco do jogador.
      }
      if (controller.signal.aborted) return;

      const missingGamerIds = Array.from(gamerIds).filter((gamerId) => !gamersById.has(gamerId));
      const gamerResults = await Promise.allSettled(missingGamerIds.map((gamerId) =>
        api.get<unknown>("/api/gamer/" + encodeURIComponent(gamerId), config)
      ));
      gamerResults.forEach((result, index) => {
        if (result.status !== "fulfilled") {
          auxiliaryErrors.push(getErrorMessage(result.reason, "carregar os dados de um jogador"));
          return;
        }
        const data = result.value.data;
        if (!data || typeof data !== "object" || Array.isArray(data)) {
          auxiliaryErrors.push("A API retornou um formato inválido para /api/gamer/{id}.");
          return;
        }
        const gamer = data as FederationGamer;
        if (sameId(gamer.id, missingGamerIds[index])) gamersById.set(String(gamer.id), gamer);
        else auxiliaryErrors.push("A API retornou um jogador diferente do identificador solicitado.");
      });

      const accountIds = new Set(Array.from(gamersById.values())
        .map((gamer) => gamer.user_id)
        .filter(hasId)
        .map(String));
      const accountNamesById = new Map<string, string>();
      if (accountIds.size) {
        try {
          const accountResponse = await api.get<unknown>("/users", config);
          const accounts = readList<FederationAccount>(accountResponse.data, "/users");
          accounts.forEach((account) => {
            if (accountIds.has(String(account.id)) && account.name?.trim()) {
              accountNamesById.set(String(account.id), account.name.trim());
            }
          });
        } catch (error) {
          if (controller.signal.aborted) return;
          auxiliaryErrors.push(getErrorMessage(error, "carregar os nomes dos jogadores"));
        }
      }
      if (controller.signal.aborted) return;

      const registrationsByTeam = new Map<string, FederationRegistration[]>();
      federationRegistrations.forEach((registration) => {
        const teamKey = String(registration.team_id);
        const teamRegistrations = registrationsByTeam.get(teamKey) || [];
        teamRegistrations.push(registration);
        registrationsByTeam.set(teamKey, teamRegistrations);
      });

      const nextTeams = teamIds.map((teamId): FederationTeamView => {
        const apiTeam = teamById.get(teamId);
        const teamRegistrations = registrationsByTeam.get(teamId) || [];
        const captainId = apiTeam?.captain_id ?? apiTeam?.captainId;
        const activeMemberships = (membershipsByTeam.get(teamId) || []).filter((membership) =>
          sameId(membership.team_id ?? membership.teamId, teamId) &&
          hasId(membership.player_id ?? membership.playerId) &&
          !(membership.left_at ?? membership.leftAt)
        );
        const rosterById = new Map<string, FederationRosterPlayer>();
        activeMemberships.forEach((membership) => {
          const playerId = membership.player_id ?? membership.playerId;
          if (!hasId(playerId)) return;
          const gamer = gamersById.get(String(playerId));
          rosterById.set(String(playerId), {
            id: playerId,
            nickname: gamer?.nickname ?? null,
            avatar: gamer?.avatar ?? null,
            user_id: gamer?.user_id ?? null,
            name: gamer?.user_id ? accountNamesById.get(String(gamer.user_id)) ?? null : null,
            isCaptain: sameId(playerId, captainId),
          });
        });
        if (hasId(captainId) && !rosterById.has(String(captainId))) {
          const captain = gamersById.get(String(captainId));
          rosterById.set(String(captainId), {
            id: captainId,
            nickname: captain?.nickname ?? apiTeam?.captain_nickname ?? teamRegistrations.find((item) => item.captain_nickname)?.captain_nickname ?? null,
            avatar: captain?.avatar ?? null,
            user_id: captain?.user_id ?? null,
            name: captain?.user_id ? accountNamesById.get(String(captain.user_id)) ?? null : null,
            isCaptain: true,
          });
        }
        const captain = hasId(captainId) ? gamersById.get(String(captainId)) : undefined;
        const captainNickname = captain?.nickname ?? apiTeam?.captain_nickname ?? teamRegistrations.find((item) => item.captain_nickname)?.captain_nickname ?? null;
        return {
          teamId: apiTeam?.id ?? teamRegistrations[0]?.team_id ?? teamId,
          name: apiTeam?.name?.trim() || teamRegistrations[0]?.team_name || "Time " + teamId,
          logo: apiTeam?.logo ?? teamRegistrations.find((item) => item.team_logo)?.team_logo ?? null,
          captainId,
          captainNickname,
          registrations: teamRegistrations,
          roster: Array.from(rosterById.values()).sort((first, second) => Number(second.isCaptain) - Number(first.isCaptain) || (first.nickname || "").localeCompare(second.nickname || "", "pt-BR")),
          rosterUnavailable: unavailableTeamIds.has(teamId),
        };
      });
      setTeams(nextTeams);
      if (auxiliaryErrors.length) setRosterError(Array.from(new Set(auxiliaryErrors)).join(" "));
    } catch (error) {
      if (controller.signal.aborted) return;
      setLoadError(getErrorMessage(error, "carregar os dados da federação"));
      setRegistrations([]);
      setTournaments([]);
      setTeams([]);
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        setRosterLoading(false);
      }
    }
  }, [federationId, token]);

  useEffect(() => {
    void loadData();
    return () => requestController.current?.abort();
  }, [loadData]);

  const registrationsForTournament = useMemo(() => registrations.filter((registration) =>
    !tournamentFilter || String(registration.tournament_id) === tournamentFilter
  ), [registrations, tournamentFilter]);
  const approvedTeams = useMemo(() => teams.filter((team) =>
    team.registrations.some((registration) => getRegistrationStatus(registration) === "APPROVED" && (!tournamentFilter || String(registration.tournament_id) === tournamentFilter))
  ), [teams, tournamentFilter]);
  const players = useMemo(() => {
    const playerMap = new Map<string, FederationPlayerView>();
    approvedTeams.forEach((team) => {
      const visibleRegistrations = team.registrations.filter((registration) =>
        getRegistrationStatus(registration) === "APPROVED" && (!tournamentFilter || String(registration.tournament_id) === tournamentFilter)
      );
      team.roster.forEach((member) => {
        const key = String(member.id);
        const existing = playerMap.get(key);
        const teamNames = new Set(existing?.teamNames || []);
        teamNames.add(team.name);
        const tournamentNames = new Set(existing?.tournamentNames || []);
        visibleRegistrations.forEach((registration) => tournamentNames.add(registration.tournament_name));
        playerMap.set(key, {
          id: member.id,
          nickname: member.nickname,
          avatar: member.avatar,
          user_id: member.user_id,
          name: member.name ?? existing?.name ?? null,
          isCaptain: Boolean(existing?.isCaptain || member.isCaptain),
          teamNames: Array.from(teamNames),
          tournamentNames: Array.from(tournamentNames),
        });
      });
    });
    return Array.from(playerMap.values()).sort((first, second) => (first.nickname || "").localeCompare(second.nickname || "", "pt-BR"));
  }, [approvedTeams, tournamentFilter]);

  const pendingCount = registrationsForTournament.filter((registration) => getRegistrationStatus(registration) === "PENDING").length;
  const approvedPlayerIds = new Set(approvedTeams.flatMap((team) => team.roster.map((member) => String(member.id))));
  const playerCountUnavailable = approvedTeams.some((team) => team.rosterUnavailable);
  const counts = { registrations: registrationsForTournament.length, teams: approvedTeams.length, players: approvedPlayerIds.size };

  const normalizedQuery = normalize(search);
  const filteredRegistrations = useMemo(() => registrationsForTournament.filter((registration) => {
    const team = teams.find((item) => sameId(item.teamId, registration.team_id));
    const matchesQuery = !normalizedQuery || normalize(registration.team_name + " " + (team?.captainNickname || registration.captain_nickname || "")).includes(normalizedQuery);
    return matchesQuery && (!statusFilter || getRegistrationStatus(registration) === statusFilter);
  }).sort(registrationOrder), [registrationsForTournament, normalizedQuery, statusFilter, teams]);
  const filteredTeams = useMemo(() => approvedTeams.filter((team) =>
    !normalizedQuery || normalize(team.name + " " + (team.captainNickname || "")).includes(normalizedQuery)
  ), [approvedTeams, normalizedQuery]);
  const filteredPlayers = useMemo(() => players.filter((player) =>
    !normalizedQuery || normalize((player.nickname || "") + " " + player.teamNames.join(" ")).includes(normalizedQuery)
  ), [players, normalizedQuery]);

  const pageSize = 8;
  const currentRowsCount = activeTab === "registrations" ? filteredRegistrations.length : activeTab === "teams" ? filteredTeams.length : filteredPlayers.length;
  const pageCount = Math.max(1, Math.ceil(currentRowsCount / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleRegistrations = filteredRegistrations.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const visibleTeams = filteredTeams.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const visiblePlayers = filteredPlayers.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  useEffect(() => setPage(1), [activeTab, search, tournamentFilter, statusFilter]);

  const selectedRegistration = registrations.find((registration) => String(registration.id) === selectedRegistrationId) || null;
  const selectedTeam = approvedTeams.find((team) => String(team.teamId) === selectedTeamId) || null;
  const selectedTeamForDetails = selectedTeam ? {
    ...selectedTeam,
    registrations: selectedTeam.registrations.filter((registration) =>
      getRegistrationStatus(registration) === "APPROVED" && (!tournamentFilter || String(registration.tournament_id) === tournamentFilter)
    ),
  } : null;
  const selectedPlayer = players.find((player) => String(player.id) === selectedPlayerId) || null;
  const selectedRegistrationTeam = selectedRegistration
    ? teams.find((team) => sameId(team.teamId, selectedRegistration.team_id)) || null
    : null;

  const selectRegistration = (registration: FederationRegistration) => {
    setSelectedRegistrationId(String(registration.id));
    setSelectedTeamId(null);
    setSelectedPlayerId(null);
    if (isCompactDetails) openMobileDetails();
  };
  const selectTeam = (team: FederationTeamView) => {
    setSelectedRegistrationId(null);
    setSelectedTeamId(String(team.teamId));
    setSelectedPlayerId(null);
    if (isCompactDetails) openMobileDetails();
  };
  const selectPlayer = (player: FederationPlayerView) => {
    setSelectedRegistrationId(null);
    setSelectedTeamId(null);
    setSelectedPlayerId(String(player.id));
    if (isCompactDetails) openMobileDetails();
  };
  const clearSelection = () => {
    setSelectedRegistrationId(null);
    setSelectedTeamId(null);
    setSelectedPlayerId(null);
    closeMobileDetails();
  };

  const confirmApproval = async () => {
    if (!selectedRegistration || getRegistrationStatus(selectedRegistration) !== "PENDING" || processingId !== null || !token) return;
    const registration = selectedRegistration;
    setProcessingId(String(registration.id));
    try {
      await api.patch("/api/tournament_registrations/" + encodeURIComponent(String(registration.id)) + "/approve", undefined, {
        headers: { Authorization: "Bearer " + token },
      });
      closeApproval();
      clearSelection();
      toast({ title: "Inscrição aprovada", description: registration.team_name + " foi confirmado no torneio.", status: "success", duration: 4500, isClosable: true });
      await loadData();
    } catch (error) {
      toast({ title: "Não foi possível aprovar", description: getErrorMessage(error, "aprovar a inscrição"), status: "error", duration: 5500, isClosable: true });
    } finally {
      setProcessingId(null);
    }
  };

  const confirmRejection = async () => {
    if (!selectedRegistration || getRegistrationStatus(selectedRegistration) !== "PENDING" || processingId !== null || !token) return;
    const reason = rejectionReason.trim();
    if (!reason || reason.length > 1000) return;
    const registration = selectedRegistration;
    setProcessingId(String(registration.id));
    try {
      await api.patch(
        "/api/tournament_registrations/" + encodeURIComponent(String(registration.id)) + "/reject",
        { reason },
        { headers: { Authorization: "Bearer " + token } }
      );
      closeRejection();
      setRejectionReason("");
      clearSelection();
      toast({ title: "Inscrição recusada", description: "A solicitação de " + registration.team_name + " foi recusada.", status: "success", duration: 4500, isClosable: true });
      await loadData();
    } catch (error) {
      toast({ title: "Não foi possível recusar", description: getErrorMessage(error, "recusar a inscrição"), status: "error", duration: 5500, isClosable: true });
    } finally {
      setProcessingId(null);
    }
  };

  const confirmRemoval = async () => {
    if (!selectedRegistration || getRegistrationStatus(selectedRegistration) !== "APPROVED" || processingId !== null || !token) return;
    const registration = selectedRegistration;
    setProcessingId(String(registration.id));
    try {
      await api.delete("/api/tournament_registrations/" + encodeURIComponent(String(registration.id)), {
        headers: { Authorization: "Bearer " + token },
      });
      closeRemoval();
      clearSelection();
      toast({ title: "Time retirado do torneio", description: registration.team_name + " foi removido do torneio " + registration.tournament_name + ".", status: "success", duration: 4500, isClosable: true });
      await loadData();
    } catch (error) {
      toast({ title: "Não foi possível retirar o time", description: getErrorMessage(error, "retirar o time do torneio"), status: "error", duration: 5500, isClosable: true });
    } finally {
      setProcessingId(null);
    }
  };

  if (!isFederationAdmin) return <Navigate to="/" replace />;

  const detailActions = selectedRegistration ? (
    <HStack mt={1} spacing={2}>
      {getRegistrationStatus(selectedRegistration) === "PENDING" && <>
        <Button flex={1} minH="44px" leftIcon={<FiXCircle />} variant="outline" color="#FCA5A5" borderColor="rgba(248, 113, 113, 0.45)" _hover={{ bg: "rgba(220, 38, 38, 0.14)" }} isDisabled={Boolean(processingId)} onClick={() => { setRejectionReason(""); openRejection(); }}>Recusar</Button>
        <Button flex={1} minH="44px" leftIcon={<FiCheck />} color="#03132B" bg="#FFD700" _hover={{ bg: "#FFE45E" }} isDisabled={Boolean(processingId)} onClick={openApproval}>Aprovar inscrição</Button>
      </>}
      {getRegistrationStatus(selectedRegistration) === "APPROVED" && <Button w="full" minH="44px" leftIcon={<FiXCircle />} variant="outline" color="#FCA5A5" borderColor="rgba(248, 113, 113, 0.45)" _hover={{ bg: "rgba(220, 38, 38, 0.14)" }} isDisabled={Boolean(processingId)} onClick={openRemoval}>Retirar time do torneio</Button>}
    </HStack>
  ) : null;

  const detailPanel = (
    <FederationParticipantsDetails
      key={activeTab + ":" + (selectedRegistrationId || selectedTeamId || selectedPlayerId || "empty")}
      registration={activeTab === "registrations" ? selectedRegistration : null}
      team={activeTab === "teams" ? selectedTeamForDetails : activeTab === "registrations" ? selectedRegistrationTeam : null}
      player={activeTab === "players" ? selectedPlayer : null}
      rosterLoading={rosterLoading}
      actions={activeTab === "registrations" ? detailActions : undefined}
    />
  );

  const noRowsMessage = loadError
    ? "A lista não foi carregada."
    : activeTab === "registrations"
      ? (registrations.length ? "Nenhuma inscrição corresponde aos filtros." : "Ainda não há inscrições nos torneios da federação.")
      : activeTab === "teams"
        ? (approvedTeams.length ? "Nenhum time corresponde à pesquisa." : "Ainda não há times com inscrições aprovadas.")
        : (players.length ? "Nenhum jogador corresponde à pesquisa." : "Ainda não há jogadores vinculados a times aprovados.");

  return (
    <SidebarFederacao>
      <Stack spacing={{ base: 5, lg: 6 }} maxW="1600px" mx="auto">
        <Flex direction={{ base: "column", lg: "row" }} align={{ base: "stretch", lg: "center" }} justify="space-between" gap={5}>
          <Box minW={0}>
            <Heading as="h1" color="#F5F7FA" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="800" lineHeight="1.2">Inscrições e participantes</Heading>
            <Text mt={2} color="#B5C4D8" fontSize={{ base: "sm", md: "md" }} lineHeight="1.6">Gerencie as solicitações, equipes e jogadores dos seus torneios.</Text>
          </Box>
          <HStack align={{ base: "stretch", lg: "center" }} spacing={2}>
            <Select aria-label="Filtrar por torneio" value={tournamentFilter} onChange={(event) => { setTournamentFilter(event.target.value); clearSelection(); }} minW={{ base: 0, sm: "240px" }} h="44px" color="#F5F7FA" bg="rgba(3, 19, 43, 0.74)" borderColor="rgba(92, 139, 190, 0.32)" borderRadius="11px" _focus={{ borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }}>
              <option value="" style={{ color: "#03132B" }}>Todos os torneios</option>
              {tournaments.map((tournament) => <option key={String(tournament.id)} value={tournament.id} style={{ color: "#03132B" }}>{tournament.description || "Torneio " + tournament.id}</option>)}
            </Select>
            <IconButton aria-label="Atualizar dados" icon={<FiRefreshCw />} minW="44px" h="44px" variant="outline" color="#FFD700" borderColor="rgba(255, 215, 0, 0.42)" borderRadius="12px" isLoading={loading || rosterLoading} onClick={() => void loadData()} _hover={{ bg: "rgba(255, 215, 0, 0.08)", borderColor: "#FFD700" }} />
          </HStack>
        </Flex>

        {loadError && <Alert status="error" alignItems="flex-start" bg="rgba(106, 28, 38, 0.24)" color="#F9D5D8" border="1px solid rgba(240, 93, 105, 0.38)" borderRadius="14px">
          <AlertIcon mt="1px" />
          <Flex flex={1} align={{ base: "flex-start", sm: "center" }} justify="space-between" gap={4} direction={{ base: "column", sm: "row" }}>
            <AlertDescription fontSize="sm" lineHeight="1.6">{loadError}</AlertDescription>
            <Button size="sm" variant="outline" borderColor="rgba(249, 213, 216, 0.45)" color="#F9D5D8" leftIcon={<FiRefreshCw />} onClick={() => void loadData()}>Tentar novamente</Button>
          </Flex>
        </Alert>}
        {rosterError && <Alert status="error" alignItems="flex-start" bg="rgba(106, 72, 20, 0.2)" color="#FDE68A" border="1px solid rgba(245, 158, 11, 0.35)" borderRadius="14px">
          <AlertIcon mt="1px" color="#F6D365" />
          <AlertDescription fontSize="sm" lineHeight="1.6">Não foi possível carregar todos os elencos. Os dados disponíveis permanecem listados. {rosterError}</AlertDescription>
        </Alert>}

        <Grid templateColumns={{ base: "1fr", sm: "repeat(3, minmax(0, 1fr))" }} gap={{ base: 3, md: 4 }}>
          <MetricCard label="Pendentes" value={loadError ? "—" : pendingCount} icon={FiClock} color="#FFD700" loading={loading} />
          <MetricCard label="Times aprovados" value={loadError ? "—" : approvedTeams.length} icon={FiShield} color="#55D6A3" loading={loading} />
          <MetricCard label="Jogadores" value={loadError || playerCountUnavailable ? "—" : counts.players} icon={FiUser} color="#55A8FF" loading={loading || rosterLoading} />
        </Grid>

        <Box borderBottom="1px solid rgba(92, 139, 190, 0.24)">
          <Flex role="tablist" aria-label="Gerenciar participantes da federação" gap={{ base: 4, md: 7 }} overflowX="auto">
            {([
              ["registrations", "Inscrições", counts.registrations, FiClipboard],
              ["teams", "Times", counts.teams, FiShield],
              ["players", "Jogadores", playerCountUnavailable ? "—" : counts.players, FiUsers],
            ] as const).map(([tab, label, count, icon]) => {
              const active = activeTab === tab;
              return <Button key={tab} role="tab" aria-selected={active} onClick={() => { setActiveTab(tab); setSelectedRegistrationId(null); setSelectedTeamId(null); setSelectedPlayerId(null); closeMobileDetails(); }} position="relative" flexShrink={0} minH="48px" px={1} gap={2} color={active ? "#FFD700" : "#91A8C2"} bg="transparent" border="0" borderBottom="2px solid" borderColor={active ? "#FFD700" : "transparent"} borderRadius="0" fontSize="sm" fontWeight={active ? "bold" : "medium"} _hover={{ color: "#F5F7FA", bg: "transparent" }}>
                <Icon as={icon} boxSize="1rem" /><Text>{label}</Text><Badge color={active ? "#FFD700" : "#91A8C2"} bg={active ? "rgba(255, 215, 0, 0.1)" : "rgba(145, 168, 194, 0.1)"} borderRadius="full" px={2} fontSize="10px">{count}</Badge>
              </Button>;
            })}
          </Flex>
        </Box>

        <Grid templateColumns={{ base: "minmax(0, 1fr)", xl: "minmax(0, 1.7fr) minmax(340px, 1fr)" }} alignItems="start" gap={4}>
          <Stack spacing={4} minW={0}>
            <Box p={{ base: 3, md: 4 }} {...panelStyles}>
              <Grid templateColumns={{ base: "1fr", md: activeTab === "registrations" ? "minmax(0, 1fr) 210px" : "1fr" }} gap={3}>
                <InputGroup minW={0}>
                  <InputLeftElement pointerEvents="none" h="44px"><Icon as={FiSearch} color="#8298B2" /></InputLeftElement>
                  <Input aria-label={activeTab === "registrations" ? "Pesquisar por time ou capitão" : activeTab === "teams" ? "Pesquisar por time ou capitão" : "Pesquisar por nickname ou time"} placeholder={activeTab === "registrations" ? "Pesquisar por time ou capitão" : activeTab === "teams" ? "Pesquisar por time ou capitão" : "Pesquisar por nickname ou time"} value={search} onChange={(event) => setSearch(event.target.value)} h="44px" color="#F5F7FA" bg="rgba(3, 19, 43, 0.74)" borderColor="rgba(92, 139, 190, 0.32)" borderRadius="11px" _placeholder={{ color: "#8298B2" }} _focus={{ borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }} />
                </InputGroup>
                {activeTab === "registrations" && <Select aria-label="Filtrar por status" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); clearSelection(); }} h="44px" color="#F5F7FA" bg="rgba(3, 19, 43, 0.74)" borderColor="rgba(92, 139, 190, 0.32)" borderRadius="11px" _focus={{ borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }}>
                  <option value="" style={{ color: "#03132B" }}>Todos os status</option>
                  <option value="PENDING" style={{ color: "#03132B" }}>Pendente</option>
                  <option value="APPROVED" style={{ color: "#03132B" }}>Aprovada</option>
                  <option value="REJECTED" style={{ color: "#03132B" }}>Recusada</option>
                </Select>}
              </Grid>
            </Box>

            <Box overflow="hidden" {...panelStyles}>
              <Flex align="center" justify="space-between" gap={3} px={{ base: 4, md: 5 }} py={4} borderBottom="1px solid rgba(92, 139, 190, 0.2)">
                <Box><Heading as="h2" size="sm" color="#F5F7FA">{activeTab === "registrations" ? "Solicitações de inscrição" : activeTab === "teams" ? "Times aprovados" : "Jogadores inscritos"}</Heading><Text mt={1} color="#8298B2" fontSize="xs">{loading ? "Carregando dados…" : currentRowsCount + (currentRowsCount === 1 ? " registro" : " registros")}</Text></Box>
                <Icon as={activeTab === "registrations" ? FiClipboard : activeTab === "teams" ? FiShield : FiUsers} color="#FFD700" boxSize="1.15rem" />
              </Flex>
              <TableContainer overflowX="auto">
                {activeTab === "registrations" ? <Table variant="simple" minW="700px">
                  <Thead bg="rgba(3, 19, 43, 0.28)"><Tr>{["Time e capitão", "Torneio", "Jogadores", "Status", ""].map((heading, index) => <Th key={heading || "details" + index} py={3.5} color="#8298B2" borderColor="rgba(92, 139, 190, 0.18)" fontSize="10px" letterSpacing="0.08em">{heading}</Th>)}</Tr></Thead>
                  <Tbody>
                    {loading ? <Tr><Td colSpan={5} py={12}><Flex justify="center"><Spinner color="#FFD700" /></Flex></Td></Tr>
                      : loadError ? <Tr><Td colSpan={5} py={10}><Text color="#B5C4D8" textAlign="center">{noRowsMessage}</Text></Td></Tr>
                        : visibleRegistrations.length === 0 ? <Tr><Td colSpan={5} py={12}><Stack align="center" spacing={3}><Icon as={FiClipboard} boxSize="1.8rem" color="#8298B2" /><Text color="#DCE5EC" fontWeight="semibold" textAlign="center">{noRowsMessage}</Text></Stack></Td></Tr>
                          : visibleRegistrations.map((registration) => {
                            const selected = selectedRegistrationId === String(registration.id);
                            const status = getRegistrationStatus(registration);
                            const colors = statusStyle[status];
                            const team = teams.find((item) => sameId(item.teamId, registration.team_id));
                            return <Tr key={String(registration.id)} bg={selected ? "rgba(255, 215, 0, 0.065)" : undefined} borderLeft="3px solid" borderLeftColor={selected ? "#FFD700" : "transparent"} cursor="pointer" onClick={() => selectRegistration(registration)} _hover={{ bg: "rgba(23, 103, 184, 0.08)" }}>
                              <Td py={3.5} borderColor="rgba(92, 139, 190, 0.14)"><HStack spacing={3} minW={0}><Avatar name={registration.team_name} src={registration.team_logo || team?.logo || undefined} size="sm" bg="rgba(255, 215, 0, 0.1)" color="#FFD700" /><Box minW={0}><Text color="#F5F7FA" fontWeight="semibold" noOfLines={1}>{registration.team_name}</Text><Text mt={0.5} color="#8298B2" fontSize="xs" noOfLines={1}>{team?.captainNickname || registration.captain_nickname || "Capitão não informado"}</Text></Box></HStack></Td>
                              <Td py={3.5} color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.14)"><Text maxW="180px" fontWeight="medium" noOfLines={1}>{registration.tournament_name}</Text></Td>
                              <Td py={3.5} color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.14)">{team?.rosterUnavailable ? "—" : team?.roster.length ?? "—"}</Td>
                              <Td py={3.5} borderColor="rgba(92, 139, 190, 0.14)"><Badge px={2.5} py={1} color={colors.color} bg={colors.bg} border="1px solid" borderColor={colors.border} borderRadius="full" textTransform="none" fontSize="xs">{statusLabel[status]}</Badge></Td>
                              <Td py={3.5} borderColor="rgba(92, 139, 190, 0.14)"><IconButton aria-label={"Ver detalhes da inscrição de " + registration.team_name} icon={<FiEye />} size="sm" variant="ghost" color={selected ? "#FFD700" : "#B5C4D8"} _hover={{ bg: "rgba(255, 215, 0, 0.1)", color: "#FFD700" }} onClick={(event) => { event.stopPropagation(); selectRegistration(registration); }} /></Td>
                            </Tr>;
                          })}
                  </Tbody>
                </Table> : activeTab === "teams" ? <Table variant="simple" minW="690px">
                  <Thead bg="rgba(3, 19, 43, 0.28)"><Tr>{["Time", "Capitão", "Jogadores", "Torneios", ""].map((heading, index) => <Th key={heading || "details" + index} py={3.5} color="#8298B2" borderColor="rgba(92, 139, 190, 0.18)" fontSize="10px" letterSpacing="0.08em">{heading}</Th>)}</Tr></Thead>
                  <Tbody>
                    {loading ? <Tr><Td colSpan={5} py={12}><Flex justify="center"><Spinner color="#FFD700" /></Flex></Td></Tr>
                      : loadError ? <Tr><Td colSpan={5} py={10}><Text color="#B5C4D8" textAlign="center">{noRowsMessage}</Text></Td></Tr>
                        : visibleTeams.length === 0 ? <Tr><Td colSpan={5} py={12}><Text color="#DCE5EC" textAlign="center">{noRowsMessage}</Text></Td></Tr>
                          : visibleTeams.map((team) => <Tr key={String(team.teamId)} bg={selectedTeamId === String(team.teamId) ? "rgba(255, 215, 0, 0.065)" : undefined} borderLeft="3px solid" borderLeftColor={selectedTeamId === String(team.teamId) ? "#FFD700" : "transparent"} cursor="pointer" onClick={() => selectTeam(team)} _hover={{ bg: "rgba(23, 103, 184, 0.08)" }}>
                            <Td py={3.5} borderColor="rgba(92, 139, 190, 0.14)"><HStack spacing={3} minW={0}><Avatar name={team.name} src={team.logo || undefined} size="sm" bg="rgba(255, 215, 0, 0.1)" color="#FFD700" /><Text color="#F5F7FA" fontWeight="semibold" noOfLines={1}>{team.name}</Text></HStack></Td>
                            <Td py={3.5} color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.14)">{team.captainNickname || "—"}</Td>
                            <Td py={3.5} color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.14)">{team.rosterUnavailable ? "—" : team.roster.length}</Td>
                            <Td py={3.5} borderColor="rgba(92, 139, 190, 0.14)"><HStack spacing={1} flexWrap="wrap">{Array.from(new Set(team.registrations.filter((registration) => getRegistrationStatus(registration) === "APPROVED" && (!tournamentFilter || String(registration.tournament_id) === tournamentFilter)).map((registration) => registration.tournament_name))).map((name) => <Badge key={name} color="#A9CEFF" bg="rgba(70, 133, 204, 0.13)" borderRadius="full" textTransform="none">{name}</Badge>)}</HStack></Td>
                            <Td py={3.5} borderColor="rgba(92, 139, 190, 0.14)"><IconButton aria-label={"Ver elenco de " + team.name} icon={<FiEye />} size="sm" variant="ghost" color="#B5C4D8" _hover={{ bg: "rgba(255, 215, 0, 0.1)", color: "#FFD700" }} onClick={(event) => { event.stopPropagation(); selectTeam(team); }} /></Td>
                          </Tr>)}
                  </Tbody>
                </Table> : <Table variant="simple" minW="720px">
                  <Thead bg="rgba(3, 19, 43, 0.28)"><Tr>{["Jogador", "Nickname", "Time", "Torneios", ""].map((heading, index) => <Th key={heading || "details" + index} py={3.5} color="#8298B2" borderColor="rgba(92, 139, 190, 0.18)" fontSize="10px" letterSpacing="0.08em">{heading}</Th>)}</Tr></Thead>
                  <Tbody>
                    {loading || rosterLoading ? <Tr><Td colSpan={5} py={12}><Flex justify="center"><Spinner color="#FFD700" /></Flex></Td></Tr>
                      : loadError ? <Tr><Td colSpan={5} py={10}><Text color="#B5C4D8" textAlign="center">{noRowsMessage}</Text></Td></Tr>
                        : visiblePlayers.length === 0 ? <Tr><Td colSpan={5} py={12}><Text color="#DCE5EC" textAlign="center">{noRowsMessage}</Text></Td></Tr>
                          : visiblePlayers.map((player) => <Tr key={String(player.id)} bg={selectedPlayerId === String(player.id) ? "rgba(255, 215, 0, 0.065)" : undefined} borderLeft="3px solid" borderLeftColor={selectedPlayerId === String(player.id) ? "#FFD700" : "transparent"} cursor="pointer" onClick={() => selectPlayer(player)} _hover={{ bg: "rgba(23, 103, 184, 0.08)" }}>
                            <Td py={3.5} borderColor="rgba(92, 139, 190, 0.14)"><HStack spacing={3}><Avatar name={player.name || player.nickname || "Jogador " + player.id} src={player.avatar || undefined} size="sm" bg="#0A2B59" color="#A9CEFF" /><Box><Text color="#F5F7FA" fontWeight="semibold">{player.name || player.nickname || "Nome não informado"}</Text><Text color="#8298B2" fontSize="xs">ID {player.id}</Text></Box></HStack></Td>
                            <Td py={3.5} color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.14)">{player.nickname || "—"}{player.isCaptain && <Badge ml={2} color="#FFD700" bg="rgba(255, 215, 0, 0.1)" borderRadius="full" textTransform="none">Capitão</Badge>}</Td>
                            <Td py={3.5} color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.14)">{player.teamNames.join(", ")}</Td>
                            <Td py={3.5} color="#B5C4D8" borderColor="rgba(92, 139, 190, 0.14)">{player.tournamentNames.join(", ")}</Td>
                            <Td py={3.5} borderColor="rgba(92, 139, 190, 0.14)"><IconButton aria-label={"Ver detalhes do jogador " + (player.nickname || player.id)} icon={<FiEye />} size="sm" variant="ghost" color="#B5C4D8" _hover={{ bg: "rgba(255, 215, 0, 0.1)", color: "#FFD700" }} onClick={(event) => { event.stopPropagation(); selectPlayer(player); }} /></Td>
                          </Tr>)}
                  </Tbody>
                </Table>}
              </TableContainer>
              {!loading && !loadError && currentRowsCount > 0 && <Flex align="center" justify="space-between" gap={3} px={{ base: 4, md: 5 }} py={4} borderTop="1px solid rgba(92, 139, 190, 0.18)">
                <Text color="#8298B2" fontSize="sm">Página {currentPage} de {pageCount}</Text><HStack spacing={2}><IconButton aria-label="Página anterior" icon={<FiChevronLeft />} size="sm" variant="outline" color="#B5C4D8" borderColor="rgba(92, 139, 190, 0.32)" isDisabled={currentPage <= 1} onClick={() => setPage((previous) => Math.max(1, previous - 1))} /><IconButton aria-label="Próxima página" icon={<FiChevronRight />} size="sm" variant="outline" color="#B5C4D8" borderColor="rgba(92, 139, 190, 0.32)" isDisabled={currentPage >= pageCount} onClick={() => setPage((previous) => Math.min(pageCount, previous + 1))} /></HStack>
              </Flex>}
            </Box>
          </Stack>

          {!isCompactDetails && <Box position="sticky" top={0} minW={0}>{detailPanel}</Box>}
        </Grid>
      </Stack>

      <Drawer isOpen={isMobileDetailsOpen} placement="right" onClose={closeMobileDetails} size="sm">
        <DrawerOverlay bg="rgba(0, 8, 19, 0.72)" />
        <DrawerContent maxW="min(440px, 94vw)" p={4} bg="#03132B" borderLeft="1px solid rgba(92, 139, 190, 0.34)" overflowY="auto">
          {detailPanel}
        </DrawerContent>
      </Drawer>

      <AlertDialog isOpen={isApprovalOpen} leastDestructiveRef={cancelApprovalRef} onClose={closeApproval} isCentered>
        <AlertDialogOverlay bg="rgba(0, 8, 19, 0.72)"><AlertDialogContent bg="#061B38" color="#F5F7FA" border="1px solid rgba(92, 139, 190, 0.34)" borderRadius="16px" mx={3}>
          <AlertDialogHeader fontSize="lg" fontWeight="bold">Aprovar inscrição</AlertDialogHeader>
          <AlertDialogBody color="#B5C4D8">Confirma a inscrição de <Text as="span" color="#F5F7FA" fontWeight="semibold">{selectedRegistration?.team_name}</Text> no torneio <Text as="span" color="#F5F7FA" fontWeight="semibold">{selectedRegistration?.tournament_name}</Text>?</AlertDialogBody>
          <AlertDialogFooter gap={3}><Button ref={cancelApprovalRef} variant="outline" color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.35)" isDisabled={Boolean(processingId)} onClick={closeApproval}>Cancelar</Button><Button color="#03132B" bg="#FFD700" _hover={{ bg: "#FFE45E" }} isLoading={Boolean(processingId)} onClick={() => void confirmApproval()}>Confirmar aprovação</Button></AlertDialogFooter>
        </AlertDialogContent></AlertDialogOverlay>
      </AlertDialog>

      <AlertDialog isOpen={isRemovalOpen} leastDestructiveRef={cancelRemovalRef} onClose={() => { if (!processingId) closeRemoval(); }} isCentered>
        <AlertDialogOverlay bg="rgba(0, 8, 19, 0.72)"><AlertDialogContent bg="#061B38" color="#F5F7FA" border="1px solid rgba(92, 139, 190, 0.34)" borderRadius="16px" mx={3}>
          <AlertDialogHeader fontSize="lg" fontWeight="bold">Retirar time do torneio</AlertDialogHeader>
          <AlertDialogBody color="#B5C4D8">Confirma a retirada de <Text as="span" color="#F5F7FA" fontWeight="semibold">{selectedRegistration?.team_name}</Text> do torneio <Text as="span" color="#F5F7FA" fontWeight="semibold">{selectedRegistration?.tournament_name}</Text>?</AlertDialogBody>
          <AlertDialogFooter gap={3}><Button ref={cancelRemovalRef} variant="outline" color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.35)" isDisabled={Boolean(processingId)} onClick={closeRemoval}>Cancelar</Button><Button color="#FFF1F2" bg="#9F2632" _hover={{ bg: "#B42332" }} isLoading={Boolean(processingId)} onClick={() => void confirmRemoval()}>Confirmar retirada</Button></AlertDialogFooter>
        </AlertDialogContent></AlertDialogOverlay>
      </AlertDialog>

      <AlertDialog isOpen={isRejectionOpen} leastDestructiveRef={cancelRejectionRef} onClose={() => { if (processingId) return; closeRejection(); setRejectionReason(""); }} isCentered>
        <AlertDialogOverlay bg="rgba(0, 8, 19, 0.72)"><AlertDialogContent bg="#061B38" color="#F5F7FA" border="1px solid rgba(92, 139, 190, 0.34)" borderRadius="16px" mx={3}>
          <AlertDialogHeader fontSize="lg" fontWeight="bold">Recusar inscrição</AlertDialogHeader>
          <AlertDialogBody color="#B5C4D8">
            <Text>Informe o motivo da recusa de <Text as="span" color="#F5F7FA" fontWeight="semibold">{selectedRegistration?.team_name}</Text> no torneio <Text as="span" color="#F5F7FA" fontWeight="semibold">{selectedRegistration?.tournament_name}</Text>.</Text>
            <Textarea mt={3} value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} placeholder="Descreva o motivo" maxLength={1000} minH="100px" resize="vertical" color="#F5F7FA" bg="rgba(3, 19, 43, 0.74)" borderColor="rgba(92, 139, 190, 0.35)" _placeholder={{ color: "#8298B2" }} _focus={{ borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }} aria-label="Motivo da recusa" />
            <Text mt={1} textAlign="right" color="#8298B2" fontSize="xs">{rejectionReason.length}/1000</Text>
          </AlertDialogBody>
          <AlertDialogFooter gap={3}><Button ref={cancelRejectionRef} variant="outline" color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.35)" isDisabled={Boolean(processingId)} onClick={() => { closeRejection(); setRejectionReason(""); }}>Cancelar</Button><Button color="#FFF1F2" bg="#9F2632" _hover={{ bg: "#B42332" }} isLoading={Boolean(processingId)} isDisabled={!rejectionReason.trim() || rejectionReason.trim().length > 1000} onClick={() => void confirmRejection()}>Confirmar recusa</Button></AlertDialogFooter>
        </AlertDialogContent></AlertDialogOverlay>
      </AlertDialog>
    </SidebarFederacao>
  );
};

export default InscricoesFederacao;
