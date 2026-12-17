import { useEffect, useMemo, useRef, useState } from "react";
import type { DragEvent, ElementType, FormEvent, KeyboardEvent } from "react";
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
  Avatar,
  Badge,
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Grid,
  Heading,
  HStack,
  Icon,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  SimpleGrid,
  Spinner,
  Stack,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  Tooltip,
  VStack,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import {
  FiAlertCircle,
  FiAward,
  FiCheck,
  FiEdit2,
  FiInfo,
  FiMail,
  FiMove,
  FiSearch,
  FiTarget,
  FiShield,
  FiTrash2,
  FiUpload,
  FiUsers,
  FiUserPlus,
  FiX,
} from "react-icons/fi";
import { api, isAxiosError } from "../../../API";
import { useAuth } from "../../../Context/AuthContext";
import SidebarGamer from "../components/layout/SidebarGamer";
import FederationNameChip from "../components/federation/FederationNameChip";
import {
  TeamDirectoryCard,
  TeamJoinRequestCard,
  type JoinRequestStatus,
  type JoinRequestViewModel,
  type TeamDirectoryItem,
} from "../components/teams/TeamJoinFlowComponents";

type EntityId = number | string;
type CoachPosition = "coach_1" | "coach_2";

const COACH_POSITIONS: { slot: CoachPosition; label: string }[] = [
  { slot: "coach_1", label: "Treinador 1" },
  { slot: "coach_2", label: "Treinador 2" },
];

interface GamerProfile {
  id?: EntityId;
  nickname?: string | null;
  role?: string | null;
  position?: string | number | null;
  user_id?: EntityId | null;
  team_id?: EntityId | null;
  avatar?: string | null;
}

interface OwnProfileResponse {
  user?: {
    id?: EntityId;
    name?: string | null;
    avatar?: string | null;
  };
  gamer: GamerProfile | null;
}

interface Team {
  id: EntityId;
  name: string;
  logo?: string | null;
  captain_id?: EntityId | null;
  captainId?: EntityId | null;
  captain_nickname?: string | null;
  active?: boolean;
  created_at?: string;
}

interface TeamParticipationRequestResponse {
  id: EntityId;
  team_id: EntityId;
  player_id: EntityId;
  requested_by_gamer_id: EntityId;
  request_type: "INVITATION" | "JOIN_REQUEST";
  status: "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED";
  created_at: string;
}

interface ReceivedInvitation {
  request: TeamParticipationRequestResponse;
  team: Team | null;
}

interface GamerDirectoryPlayer {
  id: EntityId;
  nickname?: string | null;
  role?: string | null;
  position?: string | number | null;
  avatar?: string | null;
}

interface Player {
  id: EntityId;
  nickname?: string | null;
  role?: string | null;
  position?: string | number | null;
  user_id?: EntityId | null;
  team_id?: EntityId | null;
  avatar?: string | null;
}

interface TeamMembership {
  id: EntityId;
  player_id?: EntityId | null;
  playerId?: EntityId | null;
  team_id?: EntityId | null;
  teamId?: EntityId | null;
  role?: string | null;
  joined_at?: string | null;
  left_at?: string | null;
}

interface TournamentRegistration {
  id?: EntityId;
  tournament_id: EntityId;
  team_id: EntityId;
  approved?: boolean | string | null;
}

interface Tournament {
  id: EntityId;
  description: string;
  federation?: { name?: string | null } | null;
  type?: string | null;
  platform?: string | null;
  status?: string | null;
  start_date?: string | null;
  end_date?: string | null;
}

interface RosterMember {
  membership: TeamMembership;
  player: Player | null;
}

type FormationAssignments = Record<string, string>;

interface FormationPlayer {
  id: string;
  name: string;
  avatar?: string | null;
}

interface FormationSlot {
  id: string;
  label: string;
  shortLabel: string;
  group: "attack" | "midfield" | "defense" | "goalkeeper";
}

type FormationGroup = FormationSlot["group"];
interface FormationRow {
  label: string;
  group: FormationGroup;
  slots: FormationSlot[];
}
interface FormationDefinition {
  id: string;
  label: string;
  rows: FormationRow[];
}

const slot = (id: string, label: string, shortLabel: string, group: FormationGroup): FormationSlot => ({
  id,
  label,
  shortLabel,
  group,
});

const formationOptions: FormationDefinition[] = [
  {
    id: "4-3-3",
    label: "4–3–3",
    rows: [
      { label: "ATAQUE", group: "attack", slots: [slot("lw", "Ponta esquerda", "PE", "attack"), slot("st", "Centroavante", "CA", "attack"), slot("rw", "Ponta direita", "PD", "attack")] },
      { label: "MEIO-CAMPO", group: "midfield", slots: [slot("lm", "Meia esquerda", "ME", "midfield"), slot("cm", "Meio-campista", "MC", "midfield"), slot("rm", "Meia direita", "MD", "midfield")] },
      { label: "DEFESA", group: "defense", slots: [slot("lb", "Lateral esquerdo", "LE", "defense"), slot("lcb", "Zagueiro esquerdo", "ZC", "defense"), slot("rcb", "Zagueiro direito", "ZC", "defense"), slot("rb", "Lateral direito", "LD", "defense")] },
      { label: "GOL", group: "goalkeeper", slots: [slot("gk", "Goleiro", "GOL", "goalkeeper")] },
    ],
  },
  {
    id: "4-4-2",
    label: "4–4–2",
    rows: [
      { label: "ATAQUE", group: "attack", slots: [slot("st_left", "Atacante esquerdo", "ATA", "attack"), slot("st_right", "Atacante direito", "ATA", "attack")] },
      { label: "MEIO-CAMPO", group: "midfield", slots: [slot("lm", "Meia esquerda", "ME", "midfield"), slot("lcm", "Volante esquerdo", "VOL", "midfield"), slot("rcm", "Volante direito", "VOL", "midfield"), slot("rm", "Meia direita", "MD", "midfield")] },
      { label: "DEFESA", group: "defense", slots: [slot("lb", "Lateral esquerdo", "LE", "defense"), slot("lcb", "Zagueiro esquerdo", "ZC", "defense"), slot("rcb", "Zagueiro direito", "ZC", "defense"), slot("rb", "Lateral direito", "LD", "defense")] },
      { label: "GOL", group: "goalkeeper", slots: [slot("gk", "Goleiro", "GOL", "goalkeeper")] },
    ],
  },
  {
    id: "4-2-3-1",
    label: "4–2–3–1",
    rows: [
      { label: "ATAQUE", group: "attack", slots: [slot("st", "Centroavante", "CA", "attack")] },
      { label: "MEIO-CAMPO OFENSIVO", group: "midfield", slots: [slot("lw", "Meia aberto esquerdo", "ME", "midfield"), slot("cam", "Meia ofensivo central", "MAT", "midfield"), slot("rw", "Meia aberto direito", "MD", "midfield")] },
      { label: "VOLANTES", group: "midfield", slots: [slot("cdm_left", "Volante esquerdo", "VOL", "midfield"), slot("cdm_right", "Volante direito", "VOL", "midfield")] },
      { label: "DEFESA", group: "defense", slots: [slot("lb", "Lateral esquerdo", "LE", "defense"), slot("lcb", "Zagueiro esquerdo", "ZC", "defense"), slot("rcb", "Zagueiro direito", "ZC", "defense"), slot("rb", "Lateral direito", "LD", "defense")] },
      { label: "GOL", group: "goalkeeper", slots: [slot("gk", "Goleiro", "GOL", "goalkeeper")] },
    ],
  },
  {
    id: "3-5-2",
    label: "3–5–2",
    rows: [
      { label: "ATAQUE", group: "attack", slots: [slot("st_left", "Atacante esquerdo", "ATA", "attack"), slot("st_right", "Atacante direito", "ATA", "attack")] },
      { label: "MEIO-CAMPO", group: "midfield", slots: [slot("lwb", "Ala esquerdo", "AE", "midfield"), slot("lcm", "Meio-campista esquerdo", "MC", "midfield"), slot("cm", "Meio-campista central", "MC", "midfield"), slot("rcm", "Meio-campista direito", "MC", "midfield"), slot("rwb", "Ala direito", "AD", "midfield")] },
      { label: "DEFESA", group: "defense", slots: [slot("lcb", "Zagueiro esquerdo", "ZC", "defense"), slot("cb", "Zagueiro central", "ZC", "defense"), slot("rcb", "Zagueiro direito", "ZC", "defense")] },
      { label: "GOL", group: "goalkeeper", slots: [slot("gk", "Goleiro", "GOL", "goalkeeper")] },
    ],
  },
  {
    id: "3-4-3",
    label: "3–4–3",
    rows: [
      { label: "ATAQUE", group: "attack", slots: [slot("lw", "Ponta esquerda", "PE", "attack"), slot("st", "Centroavante", "CA", "attack"), slot("rw", "Ponta direita", "PD", "attack")] },
      { label: "MEIO-CAMPO", group: "midfield", slots: [slot("lm", "Meia esquerda", "ME", "midfield"), slot("lcm", "Meio-campista esquerdo", "MC", "midfield"), slot("rcm", "Meio-campista direito", "MC", "midfield"), slot("rm", "Meia direita", "MD", "midfield")] },
      { label: "DEFESA", group: "defense", slots: [slot("lcb", "Zagueiro esquerdo", "ZC", "defense"), slot("cb", "Zagueiro central", "ZC", "defense"), slot("rcb", "Zagueiro direito", "ZC", "defense")] },
      { label: "GOL", group: "goalkeeper", slots: [slot("gk", "Goleiro", "GOL", "goalkeeper")] },
    ],
  },
  {
    id: "5-3-2",
    label: "5–3–2",
    rows: [
      { label: "ATAQUE", group: "attack", slots: [slot("st_left", "Atacante esquerdo", "ATA", "attack"), slot("st_right", "Atacante direito", "ATA", "attack")] },
      { label: "MEIO-CAMPO", group: "midfield", slots: [slot("lcm", "Meio-campista esquerdo", "MC", "midfield"), slot("cm", "Meio-campista central", "MC", "midfield"), slot("rcm", "Meio-campista direito", "MC", "midfield")] },
      { label: "DEFESA", group: "defense", slots: [slot("lwb", "Ala esquerdo", "AE", "defense"), slot("lcb", "Zagueiro esquerdo", "ZC", "defense"), slot("cb", "Zagueiro central", "ZC", "defense"), slot("rcb", "Zagueiro direito", "ZC", "defense"), slot("rwb", "Ala direito", "AD", "defense")] },
      { label: "GOL", group: "goalkeeper", slots: [slot("gk", "Goleiro", "GOL", "goalkeeper")] },
    ],
  },
];

const DEFAULT_FORMATION_ID = "4-3-3";
const getFormation = (formationId: string) => formationOptions.find((option) => option.id === formationId) ?? formationOptions[0];
const getFormationSlots = (formationId: string) => getFormation(formationId).rows.flatMap((row) => row.slots);
const remapFormationAssignments = (
  assignments: FormationAssignments,
  fromFormationId: string,
  toFormationId: string
): FormationAssignments => {
  const fromSlots = getFormationSlots(fromFormationId);
  const toSlots = getFormationSlots(toFormationId);
  const next: FormationAssignments = {};
  const usedPlayers = new Set<string>();

  toSlots.forEach((slot) => {
    const playerId = assignments[slot.id];
    const previousSlot = fromSlots.find((candidate) => candidate.id === slot.id);
    if (!playerId || !previousSlot || previousSlot.group !== slot.group || usedPlayers.has(playerId)) return;
    next[slot.id] = playerId;
    usedPlayers.add(playerId);
  });

  const remainingPlayers = fromSlots
    .map((slot) => ({ slot, playerId: assignments[slot.id] }))
    .filter((entry): entry is { slot: FormationSlot; playerId: string } => Boolean(entry.playerId) && !usedPlayers.has(entry.playerId));

  remainingPlayers.forEach(({ slot, playerId }) => {
    const availableSlot = toSlots.find((candidate) => !next[candidate.id] && candidate.group === slot.group)
      ?? toSlots.find((candidate) => !next[candidate.id]);
    if (!availableSlot) return;
    next[availableSlot.id] = playerId;
    usedPlayers.add(playerId);
  });

  return next;
};
const formationStorageKey = (teamId: EntityId) => `arena-esports:team-formation:v1:${teamId}`;
const formationTypeStorageKey = (teamId: EntityId) => `arena-esports:team-formation-type:v1:${teamId}`;

const FormationPitch = ({
  rows,
  assignments,
  playersById,
  editable = false,
  selectedPlayerId = null,
  onAssign,
  onRemove,
  onSelectPlayer,
}: {
  rows: FormationRow[];
  assignments: FormationAssignments;
  playersById: Map<string, FormationPlayer>;
  editable?: boolean;
  selectedPlayerId?: string | null;
  onAssign?: (slotId: string, playerId: string) => void;
  onRemove?: (slotId: string) => void;
  onSelectPlayer?: (playerId: string) => void;
}) => {
  const handleDrop = (event: DragEvent<HTMLDivElement>, slotId: string) => {
    event.preventDefault();
    if (!editable) return;
    const playerId = event.dataTransfer.getData("text/plain");
    if (playerId && playersById.has(playerId)) onAssign?.(slotId, playerId);
  };

  return (
    <Box
      position="relative"
      minW={0}
      minH={{ base: "25rem", md: "28rem" }}
      p={{ base: 3, sm: 4 }}
      overflow="hidden"
      bg="linear-gradient(145deg, #123326 0%, #0C2A22 48%, #123326 100%)"
      border="1px solid rgba(137, 203, 157, 0.38)"
      borderRadius="2xl"
      boxShadow="inset 0 0 42px rgba(0,0,0,0.25)"
    >
      <Box position="absolute" inset="10px" border="1px solid rgba(217, 243, 223, 0.22)" borderRadius="lg" pointerEvents="none" />
      <Box position="absolute" left="10px" right="10px" top="50%" borderTop="1px solid rgba(217, 243, 223, 0.2)" pointerEvents="none" />
      <Box
        position="absolute"
        left="50%"
        top="50%"
        boxSize="5rem"
        transform="translate(-50%, -50%)"
        border="1px solid rgba(217, 243, 223, 0.2)"
        borderRadius="full"
        pointerEvents="none"
      />
      <Box position="absolute" left="50%" top="10px" bottom="10px" borderLeft="1px solid rgba(217, 243, 223, 0.16)" pointerEvents="none" />
      <VStack position="relative" zIndex={1} h="full" minH={{ base: "22.5rem", md: "25.5rem" }} justify="space-between" spacing={2}>
        {rows.map((row) => (
          <Box key={row.label} w="full">
            <Text mb={1} color="rgba(221, 241, 225, 0.54)" fontSize="2xs" fontWeight="800" textAlign="center" letterSpacing="0.14em">
              {row.label}
            </Text>
            <Flex justify="center" gap={{ base: 1, sm: 2 }}>
              {row.slots.map((slot) => {
                const playerId = assignments[slot.id];
                const player = playerId ? playersById.get(playerId) : undefined;
                const isSelected = Boolean(player && selectedPlayerId === player.id);
                return (
                  <Box
                    key={slot.id}
                    role={editable ? "button" : undefined}
                    tabIndex={editable ? 0 : undefined}
                    aria-label={`${slot.label}${player ? `: ${player.name}` : ", posição livre"}`}
                    draggable={editable && Boolean(player)}
                    onClick={() => {
                      if (!editable) return;
                      if (selectedPlayerId) onAssign?.(slot.id, selectedPlayerId);
                      else if (player) onSelectPlayer?.(player.id);
                    }}
                    onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
                      if (!editable || (event.key !== "Enter" && event.key !== " ")) return;
                      event.preventDefault();
                      if (selectedPlayerId) onAssign?.(slot.id, selectedPlayerId);
                      else if (player) onSelectPlayer?.(player.id);
                    }}
                    onDragStart={(event) => {
                      if (!editable || !player) return;
                      event.dataTransfer.setData("text/plain", player.id);
                      event.dataTransfer.effectAllowed = "move";
                    }}
                    onDragOver={(event) => {
                      if (editable) event.preventDefault();
                    }}
                    onDrop={(event) => handleDrop(event, slot.id)}
                    position="relative"
                    display="flex"
                    flex="1"
                    maxW={{ base: "5.75rem", sm: "7.5rem" }}
                    minW={0}
                    minH={{ base: "3.5rem", sm: "3.9rem" }}
                    px={{ base: 0.5, sm: 1.5 }}
                    py={1}
                    alignItems="center"
                    justifyContent="center"
                    flexDirection="column"
                    gap={0.5}
                    cursor={editable ? "pointer" : "default"}
                    color={player ? "white" : "rgba(231, 244, 235, 0.68)"}
                    bg={player ? "rgba(7, 17, 29, 0.88)" : "rgba(7, 17, 29, 0.22)"}
                    border="1px solid"
                    borderColor={isSelected ? "#EAC53E" : player ? "rgba(234,197,62,0.52)" : "rgba(231,244,235,0.24)"}
                    borderStyle={player ? "solid" : "dashed"}
                    borderRadius="lg"
                    boxShadow={isSelected ? "0 0 0 2px rgba(234,197,62,0.22)" : "none"}
                    transition="background 160ms ease, border-color 160ms ease, transform 160ms ease"
                    _hover={editable ? { bg: "rgba(7, 17, 29, 0.92)", borderColor: "#EAC53E", transform: "translateY(-1px)" } : undefined}
                  >
                    {player ? (
                      <>
                        <Flex align="center" justify="center" gap={1} minW={0} w="full">
                          <Avatar size="xs" name={player.name} src={player.avatar || undefined} bg="rgba(234,197,62,0.16)" color="#EAC53E" />
                          <Text minW={0} noOfLines={1} color="white" fontSize={{ base: "2xs", sm: "xs" }} fontWeight="700">
                            {player.name}
                          </Text>
                        </Flex>
                        <Badge color="#F5D75E" bg="rgba(234,197,62,0.12)" borderRadius="full" fontSize="2xs" px={1.5}>
                          {slot.shortLabel}
                        </Badge>
                        {editable && (
                          <IconButton
                            aria-label={`Remover ${player.name} da posição ${slot.label}`}
                            icon={<FiX />}
                            size="xs"
                            minW="1.2rem"
                            h="1.2rem"
                            position="absolute"
                            top="-1.5"
                            right="-1.5"
                            zIndex={2}
                            color="#FCA5A5"
                            bg="#07111D"
                            border="1px solid rgba(252,165,165,0.3)"
                            borderRadius="full"
                            onClick={(event) => {
                              event.stopPropagation();
                              onRemove?.(slot.id);
                            }}
                            _hover={{ bg: "#351B22" }}
                          />
                        )}
                      </>
                    ) : (
                      <>
                        <Text color={selectedPlayerId && editable ? "#EAC53E" : "rgba(231,244,235,0.68)"} fontSize="xs" fontWeight="800">
                          {editable && selectedPlayerId ? "+" : slot.shortLabel}
                        </Text>
                        <Text minW={0} noOfLines={1} fontSize="2xs" textAlign="center">
                          {editable && selectedPlayerId ? "Posicionar" : slot.label}
                        </Text>
                      </>
                    )}
                  </Box>
                );
              })}
            </Flex>
          </Box>
        ))}
      </VStack>
    </Box>
  );
};

interface ListResult<T> {
  data: T[] | null;
  error: string | null;
  status?: number;
}

type DeleteTarget =
  | { kind: "team" }
  | { kind: "member"; member: RosterMember }
  | { kind: "coach"; slot: CoachPosition };

const invitationStatusLabels: Record<TeamParticipationRequestResponse["status"], string> = {
  PENDING: "Pendente",
  ACCEPTED: "Aceito",
  REJECTED: "Recusado",
  CANCELLED: "Cancelado",
};

const invitationStatusColors: Record<TeamParticipationRequestResponse["status"], { color: string; bg: string; border: string }> = {
  PENDING: { color: "#F5D75E", bg: "rgba(234,197,62,0.1)", border: "rgba(234,197,62,0.28)" },
  ACCEPTED: { color: "#91E0B5", bg: "rgba(68,193,133,0.1)", border: "rgba(68,193,133,0.24)" },
  REJECTED: { color: "#FCA5A5", bg: "rgba(248,113,113,0.1)", border: "rgba(248,113,113,0.24)" },
  CANCELLED: { color: "#AAB8C5", bg: "rgba(148,163,179,0.1)", border: "rgba(148,163,179,0.18)" },
};

const getApiErrorMessage = (error: unknown) => {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (status === 401) return "Sua sessão expirou. Entre novamente e tente de novo.";
    if (status === 403) return "A API não autorizou esta ação para sua conta.";
    if (status === 404) return "O recurso solicitado não foi encontrado.";
    if (status) return `A API respondeu com erro HTTP ${status}.`;
    return "Não foi possível alcançar a API. Verifique a conexão e tente novamente.";
  }
  if (error instanceof Error && error.message) return error.message;
  return "Ocorreu um erro inesperado. Tente novamente.";
};

const loadList = async <T,>(path: string, token: string): Promise<ListResult<T>> => {
  try {
    const { data } = await api.get<T[]>(path, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!Array.isArray(data)) {
      return { data: null, error: "A API retornou um formato inesperado." };
    }
    return { data, error: null };
  } catch (error) {
    return {
      data: null,
      error: getApiErrorMessage(error),
      status: isAxiosError(error) ? error.response?.status : undefined,
    };
  }
};

const sameId = (first?: EntityId | null, second?: EntityId | null) =>
  first !== undefined && first !== null && second !== undefined && second !== null && String(first) === String(second);

const normalizeTeam = (team: Team): Team => ({
  ...team,
  captain_id: team.captain_id ?? team.captainId,
});

const formatDate = (value?: string | null) => {
  if (!value) return "Data não informada";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "Data não informada";
  return new Intl.DateTimeFormat("pt-BR").format(date);
};

const getRegistrationStatus = (approved?: boolean | string | null) => {
  if (typeof approved === "boolean") return approved ? "Aprovada" : "Pendente";
  if (typeof approved === "string") {
    const value = approved.trim().toLowerCase();
    if (value === "true") return "Aprovada";
    if (value === "false") return "Pendente";
  }
  return "Registrada";
};

const PanelHeading = ({
  icon,
  title,
  description,
}: {
  icon: ElementType;
  title: string;
  description?: string;
}) => (
  <Flex align="flex-start" gap={3} mb={4}>
    <Flex
      flexShrink={0}
      boxSize="2.5rem"
      align="center"
      justify="center"
      color="#EAC53E"
      bg="rgba(234, 197, 62, 0.1)"
      border="1px solid rgba(234, 197, 62, 0.2)"
      borderRadius="xl"
    >
      <Icon as={icon} boxSize="1.1rem" />
    </Flex>
    <Box minW={0}>
      <Heading color="white" fontSize="lg" lineHeight="1.25">{title}</Heading>
      {description && (
        <Text mt={1} color="#91A0AE" fontSize="sm" lineHeight="1.5">{description}</Text>
      )}
    </Box>
  </Flex>
);

const panelStyles = {
  minW: 0,
  p: { base: 4, md: 5 },
  bg: "linear-gradient(145deg, rgba(17, 40, 59, 0.72), rgba(9, 25, 40, 0.88))",
  border: "1px solid rgba(148, 163, 179, 0.17)",
  borderRadius: "2xl",
  boxShadow: "0 14px 34px rgba(0, 0, 0, 0.15)",
};

const EmptyMessage = ({ message }: { message: string }) => (
  <Flex
    minH="5rem"
    align="center"
    gap={3}
    px={4}
    py={3}
    color="#91A0AE"
    bg="rgba(255, 255, 255, 0.025)"
    border="1px dashed rgba(148, 163, 179, 0.2)"
    borderRadius="xl"
  >
    <Icon as={FiAlertCircle} flexShrink={0} color="#8291A1" />
    <Text fontSize="sm" lineHeight="1.55">{message}</Text>
  </Flex>
);

const TimesGamer = () => {
  const { token } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState<OwnProfileResponse | null>(null);
  const [team, setTeam] = useState<Team | null>(null);
  const [managedTeams, setManagedTeams] = useState<Team[]>([]);
  const [managedTeamsError, setManagedTeamsError] = useState<string | null>(null);
  const [managedTeamsLoaded, setManagedTeamsLoaded] = useState(false);
  const [roster, setRoster] = useState<RosterMember[]>([]);
  const [formation, setFormation] = useState<FormationAssignments>({});
  const [formationId, setFormationId] = useState(DEFAULT_FORMATION_ID);
  const [lineupDraft, setLineupDraft] = useState<FormationAssignments>({});
  const [lineupFormationId, setLineupFormationId] = useState(DEFAULT_FORMATION_ID);
  const [selectedLineupPlayerId, setSelectedLineupPlayerId] = useState<string | null>(null);
  const [memberCount, setMemberCount] = useState<number | null>(null);
  const [registrations, setRegistrations] = useState<TournamentRegistration[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [rosterError, setRosterError] = useState<string | null>(null);
  const [tournamentsError, setTournamentsError] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [teamModalMode, setTeamModalMode] = useState<"create" | "edit">("create");
  const [teamName, setTeamName] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [savingTeam, setSavingTeam] = useState(false);
  const [coachSelections, setCoachSelections] = useState<Record<CoachPosition, string>>({ coach_1: "", coach_2: "" });
  const [savingCoaches, setSavingCoaches] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<DeleteTarget | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [availableTeams, setAvailableTeams] = useState<TeamDirectoryItem[]>([]);
  const [loadingAvailableTeams, setLoadingAvailableTeams] = useState(false);
  const [availableTeamsError, setAvailableTeamsError] = useState<string | null>(null);
  const [sentRequestsError, setSentRequestsError] = useState<string | null>(null);
  const [sentRequestsLoaded, setSentRequestsLoaded] = useState(false);
  const [teamJoinRequests, setTeamJoinRequests] = useState<JoinRequestViewModel[]>([]);
  const [loadingTeamJoinRequests, setLoadingTeamJoinRequests] = useState(false);
  const [teamJoinRequestsError, setTeamJoinRequestsError] = useState<string | null>(null);
  const [invitePlayers, setInvitePlayers] = useState<GamerDirectoryPlayer[]>([]);
  const [teamInvitations, setTeamInvitations] = useState<TeamParticipationRequestResponse[]>([]);
  const [loadingTeamInvitations, setLoadingTeamInvitations] = useState(true);
  const [teamInvitationsError, setTeamInvitationsError] = useState<string | null>(null);
  const [invitedPlayerDetails, setInvitedPlayerDetails] = useState<Record<string, GamerDirectoryPlayer>>({});
  const [loadingInviteData, setLoadingInviteData] = useState(false);
  const [inviteDataError, setInviteDataError] = useState<string | null>(null);
  const [inviteSearch, setInviteSearch] = useState("");
  const [inviteRefreshKey, setInviteRefreshKey] = useState(0);
  const [sendingInvitationPlayerId, setSendingInvitationPlayerId] = useState<EntityId | null>(null);
  const [respondingRequestId, setRespondingRequestId] = useState<string | null>(null);
  const [deletingRequestId, setDeletingRequestId] = useState<string | null>(null);
  const [teamSearch, setTeamSearch] = useState("");
  const [teamFinderRefreshKey, setTeamFinderRefreshKey] = useState(0);
  const [outgoingRequests, setOutgoingRequests] = useState<JoinRequestViewModel[]>([]);
  const [receivedInvitations, setReceivedInvitations] = useState<ReceivedInvitation[]>([]);
  const [loadingReceivedInvitations, setLoadingReceivedInvitations] = useState(false);
  const [receivedInvitationsError, setReceivedInvitationsError] = useState<string | null>(null);
  const [respondingInvitation, setRespondingInvitation] = useState<{
    id: string;
    decision: "ACCEPTED" | "REJECTED";
  } | null>(null);
  const [submittingTeamIds, setSubmittingTeamIds] = useState<string[]>([]);
  const submittingTeamIdsRef = useRef(new Set<string>());
  const cancelRef = useRef<HTMLButtonElement>(null);
  const {
    isOpen: isTeamModalOpen,
    onOpen: onTeamModalOpen,
    onClose: onTeamModalClose,
  } = useDisclosure();
  const {
    isOpen: isTeamFinderOpen,
    onOpen: onTeamFinderOpen,
    onClose: onTeamFinderClose,
  } = useDisclosure();
  const {
    isOpen: isInvitePlayersOpen,
    onOpen: onInvitePlayersOpen,
    onClose: onInvitePlayersClose,
  } = useDisclosure();
  const {
    isOpen: isLineupManagerOpen,
    onOpen: onLineupManagerOpen,
    onClose: onLineupManagerClose,
  } = useDisclosure();
  const {
    isOpen: isCoachManagerOpen,
    onOpen: onCoachManagerOpen,
    onClose: onCoachManagerClose,
  } = useDisclosure();

  useEffect(() => {
    if (!logoFile) {
      setLogoPreview(null);
      return;
    }
    const objectUrl = URL.createObjectURL(logoFile);
    setLogoPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [logoFile]);

  useEffect(() => {
    if (!isTeamFinderOpen) return;

    let cancelled = false;
    const loadAvailableTeams = async () => {
      if (!token) {
        setAvailableTeamsError("Sua sessão não foi encontrada. Entre novamente para consultar os times.");
        setAvailableTeams([]);
        return;
      }

      setLoadingAvailableTeams(true);
      setAvailableTeamsError(null);
      try {
        const { data } = await api.get<TeamDirectoryItem[]>("/api/team/active", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!Array.isArray(data)) throw new Error("A API retornou um formato inesperado para a lista de times.");
        if (!cancelled) setAvailableTeams(data.filter((item) => item.active !== false));
      } catch (error) {
        if (!cancelled) {
          setAvailableTeams([]);
          setAvailableTeamsError(getApiErrorMessage(error));
        }
      } finally {
        if (!cancelled) setLoadingAvailableTeams(false);
      }
    };

    void loadAvailableTeams();
    return () => {
      cancelled = true;
    };
  }, [isTeamFinderOpen, teamFinderRefreshKey, token]);

  useEffect(() => {
    let cancelled = false;

    const loadTeamPage = async () => {
      setLoading(true);
      setPageError(null);
      setRosterError(null);
      setTournamentsError(null);
      setProfile(null);
      setTeam(null);
      setManagedTeams([]);
      setManagedTeamsError(null);
      setManagedTeamsLoaded(false);
      setTeamJoinRequests([]);
      setRoster([]);
      setMemberCount(null);
      setRegistrations([]);
      setTournaments([]);

      if (!token) {
        setPageError("Sua sessão não foi encontrada. Entre novamente para acessar seu time.");
        setLoading(false);
        return;
      }

      try {
        const { data: profileData } = await api.get<OwnProfileResponse>("/api/me/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (cancelled) return;
        setProfile(profileData);

        const profileTeamId = profileData.gamer?.team_id;
        const managedTeamsResult = await loadList<Team>("/api/team/managed", token);
        if (cancelled) return;
        const managedTeams = (managedTeamsResult.data ?? []).map(normalizeTeam);
        setManagedTeams(managedTeams);
        setManagedTeamsError(managedTeamsResult.error);
        setManagedTeamsLoaded(true);
        let ownTeam = managedTeams.find((managedTeam) => sameId(managedTeam.id, profileTeamId));
        let ownTeamDetailsLoaded = false;

        if (!ownTeam && profileTeamId !== undefined && profileTeamId !== null) {
          const { data: linkedTeamData } = await api.get<Team>(
            `/api/team/${encodeURIComponent(String(profileTeamId))}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const linkedTeam = normalizeTeam(linkedTeamData);
          if (!sameId(linkedTeam.id, profileTeamId)) {
            throw new Error("A API retornou um time diferente do vínculo informado no perfil.");
          }
          ownTeam = linkedTeam;
          ownTeamDetailsLoaded = true;
        } else if (!ownTeam) {
          ownTeam = managedTeams.find((managedTeam) => sameId(managedTeam.captain_id, profileData.gamer?.id));
          if (!ownTeam && managedTeams.length === 1) ownTeam = managedTeams[0];
          if (!ownTeam) {
            const teamsResult = await loadList<Team>("/api/team", token);
            if (!teamsResult.data) {
              throw new Error(teamsResult.error || managedTeamsResult.error || "Não foi possível carregar os times vinculados ao perfil.");
            }
            ownTeam = teamsResult.data
              .map(normalizeTeam)
              .find((item) => sameId(item.captain_id, profileData.gamer?.id));
          }
        }
        if (ownTeam && !ownTeamDetailsLoaded) {
          const { data: teamDetailsData } = await api.get<Team>(
            `/api/team/${encodeURIComponent(String(ownTeam.id))}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const teamDetails = normalizeTeam(teamDetailsData);
          if (!sameId(teamDetails.id, ownTeam.id)) {
            throw new Error("A API retornou um time diferente do time selecionado.");
          }
          ownTeam = teamDetails;
        }

        if (!ownTeam && managedTeamsResult.error) {
          throw new Error(`Não foi possível consultar os times gerenciáveis: ${managedTeamsResult.error}`);
        }
        if (!ownTeam && managedTeams.length > 1) {
          throw new Error("Não foi possível identificar o time atual: o jogador gerencia mais de um time e o perfil não informou qual está vinculado.");
        }
        if (cancelled) return;
        setTeam(ownTeam ?? null);
        if (!ownTeam) return;
        const ownTeamId = ownTeam.id;

        const [membershipsResult, playersResult, registrationsResult, tournamentsResult] = await Promise.all([
          loadList<TeamMembership>(`/api/team_memberships?team_id=${encodeURIComponent(String(ownTeam.id))}`, token),
          loadList<Player>("/api/gamer", token),
          loadList<TournamentRegistration>("/api/tournament_registrations/active", token),
          loadList<Tournament>("/api/tournaments", token),
        ]);
        if (cancelled) return;
        setInvitedPlayerDetails((playersResult.data ?? []).reduce<Record<string, GamerDirectoryPlayer>>((details, player) => {
          details[String(player.id)] = { id: player.id, nickname: player.nickname, avatar: player.avatar };
          return details;
        }, {}));

        const memberships = membershipsResult.data;
        if (!memberships) {
          setMemberCount(null);
          setRosterError(membershipsResult.error || "Não foi possível carregar o elenco.");
        } else {
          const activeMemberships = memberships.filter((membership) =>
            sameId(membership.team_id ?? membership.teamId, ownTeamId) && membership.left_at == null
          );
          setMemberCount(activeMemberships.length);
          const playersById = new Map<string, Player>(
            (playersResult.data ?? []).map((player) => [String(player.id), player])
          );
          const missingPlayerIds = Array.from(new Set(activeMemberships
            .map((membership) => membership.player_id ?? membership.playerId)
            .filter((playerId): playerId is EntityId => playerId !== undefined && playerId !== null)
            .map(String)))
            .filter((playerId) => !playersById.has(playerId));
          const playerDetailsResults = await Promise.allSettled(missingPlayerIds.map((playerId) =>
            api.get<GamerDirectoryPlayer>(`/api/gamer/${encodeURIComponent(playerId)}`, {
              headers: { Authorization: `Bearer ${token}` },
            })
          ));
          if (cancelled) return;
          playerDetailsResults.forEach((result) => {
            if (result.status === "fulfilled" && result.value.data?.id !== undefined) {
              playersById.set(String(result.value.data.id), result.value.data);
            }
          });

          const rosterData = activeMemberships.map((membership) => {
            const playerId = membership.player_id ?? membership.playerId;
            return {
              membership,
              player: playerId === undefined || playerId === null
                ? null
                : playersById.get(String(playerId)) ?? null,
            };
          });
          const missingPlayers = rosterData.some((member) => !member.player);
          setRoster(rosterData);
          if (missingPlayers) {
            setRosterError(!playersResult.data && playersResult.error
              ? playersResult.error
              : "Alguns vínculos não possuem um cadastro de jogador correspondente na API.");
          } else {
            setRosterError(null);
          }
        }

        const tournamentErrors = [registrationsResult.error, tournamentsResult.error].filter(Boolean);
        if (tournamentErrors.length) {
          setTournamentsError(tournamentErrors.join(" "));
        } else {
          setRegistrations(registrationsResult.data ?? []);
          setTournaments(tournamentsResult.data ?? []);
        }
      } catch (error) {
        console.error("Erro ao carregar a área do time do jogador:", error);
        if (!cancelled) setPageError(getApiErrorMessage(error));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadTeamPage();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, token]);

  useEffect(() => {
    if (!token || !profile) return;

    let cancelled = false;
    const loadSentRequests = async () => {
      setSentRequestsLoaded(false);
      setSentRequestsError(null);
      try {
        const { data } = await api.get<TeamParticipationRequestResponse[]>("/api/team-participation/requests/sent", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!Array.isArray(data)) throw new Error("A API retornou um formato inesperado para suas solicitações.");
        if (cancelled) return;

        const teamNames = new Map(availableTeams.map((item) => [String(item.id), item.name]));
        if (team) teamNames.set(String(team.id), team.name);
        const profileGamerId = profile.gamer?.id;
        setOutgoingRequests(data
          .filter((request) => request.request_type === "JOIN_REQUEST"
            && request.status === "PENDING"
            && (profileGamerId === undefined || sameId(request.requested_by_gamer_id, profileGamerId)))
          .map((request) => ({
            id: String(request.id),
            teamId: request.team_id,
            teamName: teamNames.get(String(request.team_id)) || `Equipe #${request.team_id}`,
            nickname: profile.gamer?.nickname?.trim() || profile.user?.name?.trim() || "Jogador",
            avatar: profile.gamer?.avatar ?? profile.user?.avatar,
            requestedAt: request.created_at,
            status: request.status,
          })));
      } catch (error) {
        if (!cancelled) {
          setOutgoingRequests([]);
          setSentRequestsError(getApiErrorMessage(error));
        }
      } finally {
        if (!cancelled) setSentRequestsLoaded(true);
      }
    };

    void loadSentRequests();
    return () => {
      cancelled = true;
    };
  }, [availableTeams, profile, team, token]);

  useEffect(() => {
    if (!token) {
      setReceivedInvitations([]);
      setLoadingReceivedInvitations(false);
      return;
    }

    let cancelled = false;
    const loadReceivedInvitations = async () => {
      setLoadingReceivedInvitations(true);
      setReceivedInvitationsError(null);
      try {
        const { data } = await api.get<TeamParticipationRequestResponse[]>(
          "/api/team-participation/invitations/received",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!Array.isArray(data)) {
          throw new Error("A API retornou um formato inesperado para os convites recebidos.");
        }
        const invitations = data.filter((request) =>
          request.request_type === "INVITATION" && request.status === "PENDING"
        );
        const teamIds = Array.from(new Set(invitations.map((request) => String(request.team_id))));
        const teamResults = await Promise.allSettled(teamIds.map((teamId) =>
          api.get<Team>(`/api/team/${encodeURIComponent(teamId)}`, {
            headers: { Authorization: `Bearer ${token}` },
          })
        ));

        if (cancelled) return;
        const teamsById = new Map<string, Team>();
        teamResults.forEach((result, index) => {
          if (result.status === "fulfilled" && result.value.data) {
            teamsById.set(teamIds[index], result.value.data);
          }
        });
        setReceivedInvitations(invitations.map((request) => ({
          request,
          team: teamsById.get(String(request.team_id)) ?? null,
        })));
      } catch (error) {
        if (!cancelled) {
          setReceivedInvitations([]);
          setReceivedInvitationsError(getApiErrorMessage(error));
        }
      } finally {
        if (!cancelled) setLoadingReceivedInvitations(false);
      }
    };

    void loadReceivedInvitations();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, token]);

  const authenticatedPlayerId = profile?.gamer?.id;
  const isManagedTeam = Boolean(team && managedTeams.some((managedTeam) => sameId(managedTeam.id, team.id)));
  const isCaptain = Boolean(team && sameId(team.captain_id, authenticatedPlayerId));
  const currentMembership = roster.find(({ membership }) =>
    sameId(membership.player_id ?? membership.playerId, authenticatedPlayerId)
      && sameId(membership.team_id ?? membership.teamId, team?.id)
      && membership.left_at == null
  );
  const membershipRole = currentMembership?.membership.role?.trim().toLowerCase();
  const isCoach = Boolean(
    !isCaptain
      && isManagedTeam
      && (membershipRole === "coach_1" || membershipRole === "coach_2")
  );
  const canManageTeam = isCaptain || isManagedTeam;
  const canManageCommission = isCaptain || isManagedTeam;
  const managedTeamPermissionError = managedTeamsError || (
    managedTeamsLoaded
      && team
      && !isManagedTeam
      && (isCaptain || membershipRole === "coach_1" || membershipRole === "coach_2")
      ? "O time atual não foi retornado por /api/team/managed; as permissões compartilhadas não puderam ser confirmadas."
      : null
  );
  useEffect(() => {
    if (!managedTeamsLoaded || loading || !managedTeamPermissionError || !team) return;
    toast({
      title: "Não foi possível confirmar as permissões do time",
      description: managedTeamPermissionError,
      status: "warning",
      duration: 6500,
      isClosable: true,
    });
  }, [loading, managedTeamPermissionError, managedTeamsLoaded, team, toast]);
  const canRemoveRosterMember = (_member: RosterMember) => canManageTeam;
  const playerName = profile?.gamer?.nickname?.trim() || profile?.user?.name?.trim() || "Jogador";
  const captainName = useMemo(() => {
    if (!team?.captain_id) return "Não informado";
    const apiCaptainName = team.captain_nickname?.trim();
    if (apiCaptainName) return apiCaptainName;
    const captain = roster.find((member) =>
      sameId(
        member.player?.id ?? member.membership.player_id ?? member.membership.playerId,
        team.captain_id
      )
    )?.player;
    if (captain?.nickname) return captain.nickname;
    if (sameId(authenticatedPlayerId, team.captain_id)) return playerName;
    return "Não identificado";
  }, [authenticatedPlayerId, playerName, roster, team]);

  const availableCoachPlayers = useMemo(() => roster.flatMap(({ membership, player }) => {
    const playerId = membership.player_id ?? membership.playerId ?? player?.id;
    if (playerId === undefined || playerId === null || sameId(playerId, team?.captain_id)) return [];
    return [{
      value: String(playerId),
      playerId,
      nickname: player?.nickname?.trim() || "Jogador indisponível",
    }];
  }), [roster, team]);

  const formationPlayers = useMemo<FormationPlayer[]>(() => roster.flatMap(({ membership, player }) => {
    const playerId = player?.id ?? membership.player_id ?? membership.playerId;
    if (playerId === undefined || playerId === null) return [];
    const isMemberCaptain = sameId(playerId, team?.captain_id);
    return [{
      id: String(playerId),
      name: player?.nickname?.trim() || (isMemberCaptain ? captainName : "Jogador"),
      avatar: player?.avatar,
    }];
  }), [captainName, roster, team]);

  const formationPlayersById = useMemo(
    () => new Map<string, FormationPlayer>(formationPlayers.map((player) => [player.id, player])),
    [formationPlayers]
  );
  const selectedFormation = getFormation(formationId);
  const selectedFormationSlots = getFormationSlots(formationId);
  const lineupFormation = getFormation(lineupFormationId);
  const lineupFormationSlots = getFormationSlots(lineupFormationId);

  useEffect(() => {
    if (loading) return;
    if (!team) {
      setFormation({});
      setFormationId(DEFAULT_FORMATION_ID);
      return;
    }

    let storedAssignments: unknown = {};
    let storedFormationId = DEFAULT_FORMATION_ID;
    try {
      const storedValue = window.localStorage.getItem(formationStorageKey(team.id));
      storedAssignments = storedValue ? JSON.parse(storedValue) : {};
      const storedType = window.localStorage.getItem(formationTypeStorageKey(team.id));
      if (storedType && formationOptions.some((option) => option.id === storedType)) storedFormationId = storedType;
    } catch {
      storedAssignments = {};
    }

    const stored = storedAssignments && typeof storedAssignments === "object"
      ? storedAssignments as Record<string, unknown>
      : {};
    const validPlayerIds = new Set(formationPlayers.map((player) => player.id));
    const usedPlayerIds = new Set<string>();
    const restoredFormation: FormationAssignments = {};

    getFormationSlots(storedFormationId).forEach((slot) => {
      const playerId = stored[slot.id];
      if (typeof playerId !== "string" || !validPlayerIds.has(playerId) || usedPlayerIds.has(playerId)) return;
      restoredFormation[slot.id] = playerId;
      usedPlayerIds.add(playerId);
    });

    setFormation(restoredFormation);
    setFormationId(storedFormationId);
  }, [formationPlayers, loading, team]);

  const openLineupManager = () => {
    if (!canManageTeam) return;
    setLineupDraft({ ...formation });
    setLineupFormationId(formationId);
    setSelectedLineupPlayerId(null);
    onLineupManagerOpen();
  };

  const getCoachPlayerId = (position: CoachPosition, rosterSource = roster) => {
    const coach = rosterSource.find((member) => member.membership.role === position);
    const playerId = coach?.membership.player_id ?? coach?.membership.playerId ?? coach?.player?.id;
    return playerId === undefined || playerId === null ? "" : String(playerId);
  };

  const openCoachManager = () => {
    if (!canManageCommission) return;
    const nextSelections: Record<CoachPosition, string> = { coach_1: "", coach_2: "" };
    COACH_POSITIONS.forEach(({ slot }) => {
      const currentPlayerId = getCoachPlayerId(slot);
      const isSelectable = availableCoachPlayers.some((player) => player.value === currentPlayerId);
      const isAlreadySelected = Object.values(nextSelections).includes(currentPlayerId);
      if (currentPlayerId && isSelectable && !isAlreadySelected) nextSelections[slot] = currentPlayerId;
    });
    setCoachSelections(nextSelections);
    onCoachManagerOpen();
  };

  const updateCoachSelection = (position: CoachPosition, playerId: string) => {
    const otherPosition = position === "coach_1" ? "coach_2" : "coach_1";
    setCoachSelections((current) => {
      if (playerId && current[otherPosition] === playerId) return current;
      return { ...current, [position]: playerId };
    });
  };

  const refreshCoachMemberships = async (teamId: EntityId, accessToken: string) => {
    const { data } = await api.get<TeamMembership[]>(
      `/api/team_memberships?team_id=${encodeURIComponent(String(teamId))}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    if (!Array.isArray(data)) throw new Error("A API retornou um formato inesperado para os vínculos do time.");

    const activeMemberships = data.filter((membership) =>
      sameId(membership.team_id ?? membership.teamId, teamId) && membership.left_at == null
    );
    const playersById = new Map<string, Player | null>();
    roster.forEach(({ membership, player }) => {
      const playerId = membership.player_id ?? membership.playerId ?? player?.id;
      if (playerId !== undefined && playerId !== null) playersById.set(String(playerId), player);
    });
    const refreshedRoster = activeMemberships.map((membership) => {
      const playerId = membership.player_id ?? membership.playerId;
      return {
        membership,
        player: playerId === undefined || playerId === null
          ? null
          : playersById.get(String(playerId)) ?? null,
      };
    });

    setRoster(refreshedRoster);
    return refreshedRoster;
  };

  const saveCoachAssignments = async () => {
    if (savingCoaches) return;
    if (!canManageCommission || !team || !token) {
      toast({ title: "Não foi possível salvar os treinadores", description: "O time ou a sessão não está disponível.", status: "error", duration: 4500, isClosable: true });
      return;
    }

    const selectedPlayerIds = COACH_POSITIONS
      .map(({ slot }) => coachSelections[slot])
      .filter(Boolean);
    if (new Set(selectedPlayerIds).size !== selectedPlayerIds.length) {
      toast({ title: "Seleção duplicada", description: "Escolha jogadores diferentes para cada posição.", status: "warning", duration: 4000, isClosable: true });
      return;
    }

    const updates: { slot: CoachPosition; label: string; playerId: EntityId }[] = [];
    for (const { slot, label } of COACH_POSITIONS) {
      const selectedId = coachSelections[slot];
      if (!selectedId || selectedId === getCoachPlayerId(slot)) continue;
      const selectedPlayer = availableCoachPlayers.find((player) => player.value === selectedId);
      if (!selectedPlayer) {
        toast({ title: "Jogador inválido", description: "Selecione um integrante ativo do elenco.", status: "error", duration: 4000, isClosable: true });
        return;
      }
      updates.push({ slot, label, playerId: selectedPlayer.playerId });
    }

    if (updates.length === 0) {
      toast({ title: "Nenhuma alteração para salvar", status: "info", duration: 3000, isClosable: true });
      onCoachManagerClose();
      return;
    }

    setSavingCoaches(true);
    try {
      const results = await Promise.allSettled(updates.map(({ slot, playerId }) =>
        api.put(
          `/api/team/${encodeURIComponent(String(team.id))}/coaches/${slot}`,
          { player_id: playerId },
          { headers: { Authorization: `Bearer ${token}` } }
        )
      ));
      const successfulUpdates: typeof updates = [];
      const failedUpdates: (typeof updates[number] & { error: unknown })[] = [];
      results.forEach((result, index) => {
        const update = updates[index];
        if (!update) return;
        if (result.status === "fulfilled") successfulUpdates.push(update);
        else failedUpdates.push({ ...update, error: result.reason });
      });

      if (successfulUpdates.length === 0) {
        toast({
          title: "Não foi possível salvar os treinadores",
          description: failedUpdates.map(({ label, error }) => `${label}: ${getApiErrorMessage(error)}`).join(" "),
          status: "error",
          duration: 6000,
          isClosable: true,
        });
        return;
      }

      let refreshedRoster: RosterMember[];
      try {
        refreshedRoster = await refreshCoachMemberships(team.id, token);
      } catch (error) {
        const successfulLabels = successfulUpdates.map(({ label }) => label).join(" e ");
        const failedDescription = failedUpdates.map(({ label, error: updateError }) => `${label}: ${getApiErrorMessage(updateError)}`).join(" ");
        toast({
          title: failedUpdates.length ? "Atualização parcial" : "Treinadores salvos",
          description: [
            `${successfulLabels} foi atualizado, mas não foi possível recarregar os vínculos do time.`,
            failedDescription,
            getApiErrorMessage(error),
          ].filter(Boolean).join(" "),
          status: "warning",
          duration: 7000,
          isClosable: true,
        });
        onCoachManagerClose();
        return;
      }

      setCoachSelections((current) => {
        const next = { ...current };
        successfulUpdates.forEach(({ slot }) => {
          next[slot] = getCoachPlayerId(slot, refreshedRoster);
        });
        return next;
      });

      if (failedUpdates.length > 0) {
        toast({
          title: "Atualização parcial",
          description: [
            `${successfulUpdates.map(({ label }) => label).join(" e ")} atualizado(s).`,
            failedUpdates.map(({ label, error }) => `${label}: ${getApiErrorMessage(error)}`).join(" "),
          ].join(" "),
          status: "warning",
          duration: 6500,
          isClosable: true,
        });
        return;
      }

      toast({ title: "Comissão técnica atualizada", description: "Os treinadores foram salvos com sucesso.", status: "success", duration: 4000, isClosable: true });
      onCoachManagerClose();
    } catch (error) {
      toast({ title: "Não foi possível salvar os treinadores", description: getApiErrorMessage(error), status: "error", duration: 5000, isClosable: true });
    } finally {
      setSavingCoaches(false);
    }
  };

  const changeLineupFormation = (nextFormationId: string) => {
    if (!canManageTeam || nextFormationId === lineupFormationId) return;
    setLineupDraft((current) => remapFormationAssignments(current, lineupFormationId, nextFormationId));
    setLineupFormationId(nextFormationId);
    setSelectedLineupPlayerId(null);
  };

  const closeLineupManager = () => {
    setSelectedLineupPlayerId(null);
    onLineupManagerClose();
  };

  const assignFormationPlayer = (slotId: string, playerId: string) => {
    if (!canManageTeam || !team || !lineupFormationSlots.some((slot) => slot.id === slotId) || !formationPlayersById.has(playerId)) return;

    setLineupDraft((current) => {
      const next = Object.fromEntries(
        Object.entries(current).filter(([currentSlotId, assignedPlayerId]) => currentSlotId !== slotId && assignedPlayerId !== playerId)
      ) as FormationAssignments;
      next[slotId] = playerId;
      return next;
    });
    setSelectedLineupPlayerId(null);
  };

  const removeFormationPlayer = (slotId: string) => {
    if (!canManageTeam) return;
    setLineupDraft((current) => {
      const next = { ...current };
      delete next[slotId];
      return next;
    });
  };

  const saveFormation = () => {
    if (!canManageTeam || !team) return;

    const validPlayerIds = new Set(formationPlayers.map((player) => player.id));
    const usedPlayerIds = new Set<string>();
    const savedFormation: FormationAssignments = {};
    lineupFormationSlots.forEach((slot) => {
      const playerId = lineupDraft[slot.id];
      if (!playerId || !validPlayerIds.has(playerId) || usedPlayerIds.has(playerId)) return;
      savedFormation[slot.id] = playerId;
      usedPlayerIds.add(playerId);
    });

    setFormation(savedFormation);
    setFormationId(lineupFormationId);
    setSelectedLineupPlayerId(null);
    try {
      window.localStorage.setItem(formationStorageKey(team.id), JSON.stringify(savedFormation));
      window.localStorage.setItem(formationTypeStorageKey(team.id), lineupFormationId);
      toast({
        title: "Escalação salva neste dispositivo",
        description: "Esta alteração ainda não é sincronizada com os demais jogadores.",
        status: "success",
        duration: 3500,
        isClosable: true,
      });
    } catch {
      toast({
        title: "Escalação atualizada nesta sessão",
        description: "O navegador não permitiu salvar a formação neste dispositivo.",
        status: "warning",
        duration: 4500,
        isClosable: true,
      });
    }
    onLineupManagerClose();
  };

  const registeredTournaments = useMemo(() => {
    if (!team) return [];
    const tournamentById = new Map<string, Tournament>(
      tournaments.map((tournament) => [String(tournament.id), tournament])
    );
    return registrations
      .filter((registration) => sameId(registration.team_id, team.id))
      .map((registration) => ({
        registration,
        tournament: tournamentById.get(String(registration.tournament_id)) ?? null,
      }));
  }, [registrations, team, tournaments]);

  useEffect(() => {
    if (!token || !team || !canManageTeam) {
      setTeamJoinRequests([]);
      setTeamJoinRequestsError(null);
      setLoadingTeamJoinRequests(false);
      return;
    }

    let cancelled = false;
    const loadTeamJoinRequests = async () => {
      setLoadingTeamJoinRequests(true);
      setTeamJoinRequestsError(null);
      const headers = { Authorization: `Bearer ${token}` };
      const [requestsResult, playersResult] = await Promise.allSettled([
        api.get<TeamParticipationRequestResponse[]>(`/api/team-participation/teams/${encodeURIComponent(String(team.id))}/requests`, { headers }),
        api.get<GamerDirectoryPlayer[]>(`/api/gamer/available?team_id=${encodeURIComponent(String(team.id))}`, { headers }),
      ]);
      if (cancelled) return;

      if (requestsResult.status === "rejected") {
        setTeamJoinRequests([]);
        setTeamJoinRequestsError(getApiErrorMessage(requestsResult.reason));
      } else if (!Array.isArray(requestsResult.value.data)) {
        setTeamJoinRequests([]);
        setTeamJoinRequestsError("A API retornou um formato inesperado para as solicitações do time.");
      } else {
        const playersById = new Map<string, GamerDirectoryPlayer>();
        if (playersResult.status === "fulfilled" && Array.isArray(playersResult.value.data)) {
          playersResult.value.data.forEach((player) => playersById.set(String(player.id), player));
        }
        setTeamJoinRequests(requestsResult.value.data
          .filter((request) => request.request_type === "JOIN_REQUEST" && request.status === "PENDING")
          .map((request) => ({
            id: String(request.id),
            teamId: request.team_id,
            teamName: team.name,
            nickname: playersById.get(String(request.player_id))?.nickname?.trim() || `Jogador #${request.player_id}`,
            requestedAt: request.created_at,
            status: request.status,
          })));
      }
      setLoadingTeamJoinRequests(false);
    };

    void loadTeamJoinRequests();
    return () => {
      cancelled = true;
    };
  }, [canManageTeam, reloadKey, team, token]);

  useEffect(() => {
    if (!team || !canManageTeam || !token) {
      setTeamInvitations([]);
      setTeamInvitationsError(null);
      setLoadingTeamInvitations(false);
      return;
    }

    let cancelled = false;
    const loadTeamInvitations = async () => {
      setLoadingTeamInvitations(true);
      setTeamInvitationsError(null);
      try {
        const { data } = await api.get<TeamParticipationRequestResponse[]>(
          `/api/team-participation/teams/${encodeURIComponent(String(team.id))}/invitations`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!Array.isArray(data)) throw new Error("A API retornou um formato inesperado para os convites enviados.");
        if (!cancelled) setTeamInvitations(data.filter((request) => request.request_type === "INVITATION"));
      } catch (error) {
        if (!cancelled) {
          setTeamInvitations([]);
          setTeamInvitationsError(getApiErrorMessage(error));
        }
      } finally {
        if (!cancelled) setLoadingTeamInvitations(false);
      }
    };

    void loadTeamInvitations();
    return () => {
      cancelled = true;
    };
  }, [canManageTeam, inviteRefreshKey, team, token]);

  useEffect(() => {
    if (!isInvitePlayersOpen || !team || !canManageTeam || !token) return;

    let cancelled = false;
    const loadInviteData = async () => {
      setLoadingInviteData(true);
      setInviteDataError(null);
      const headers = { Authorization: `Bearer ${token}` };
      try {
        const playersResponse = await api.get<GamerDirectoryPlayer[]>(
          `/api/gamer/available?team_id=${encodeURIComponent(String(team.id))}`,
          { headers }
        );
        if (!Array.isArray(playersResponse.data)) {
          throw new Error("A API retornou um formato inesperado para a lista de jogadores.");
        }
        if (cancelled) return;
        setInvitePlayers(playersResponse.data);
        setInvitedPlayerDetails((current) => ({
          ...current,
          ...playersResponse.data.reduce<Record<string, GamerDirectoryPlayer>>((details, player) => {
            details[String(player.id)] = player;
            return details;
          }, {}),
        }));
      } catch (error) {
        if (!cancelled) {
          setInvitePlayers([]);
          setInviteDataError(getApiErrorMessage(error));
        }
      } finally {
        if (!cancelled) setLoadingInviteData(false);
      }
    };

    void loadInviteData();
    return () => {
      cancelled = true;
    };
  }, [canManageTeam, inviteRefreshKey, isInvitePlayersOpen, team, token]);

  const normalizedSearch = teamSearch.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
  const filteredAvailableTeams = useMemo(() => availableTeams.filter((item) => {
    if (!normalizedSearch) return true;
    return item.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").includes(normalizedSearch);
  }), [availableTeams, normalizedSearch]);
  const teamMemberIds = useMemo(() => {
    const ids = new Set<string>();
    if (team?.captain_id !== undefined && team.captain_id !== null) ids.add(String(team.captain_id));
    roster.forEach(({ membership }) => {
      const playerId = membership.player_id ?? membership.playerId;
      if (playerId !== undefined && playerId !== null) ids.add(String(playerId));
    });
    return ids;
  }, [roster, team]);
  const invitationsByPlayerId = useMemo(() => {
    const invitations = new Map<string, TeamParticipationRequestResponse>();
    teamInvitations.forEach((invitation) => {
      const playerId = String(invitation.player_id);
      if (!invitations.has(playerId)) invitations.set(playerId, invitation);
    });
    return invitations;
  }, [teamInvitations]);
  const filteredInvitePlayers = useMemo(() => {
    const search = inviteSearch.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
    return invitePlayers
      .filter((player) => !teamMemberIds.has(String(player.id)))
      .filter((player) => !search || (player.nickname ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").includes(search));
  }, [invitePlayers, inviteSearch, teamMemberIds]);

  const handleRequestEntry = async (requestedTeam: TeamDirectoryItem) => {
    const teamKey = String(requestedTeam.id);
    if (!token) {
      toast({ title: "Sessão não encontrada", description: "Entre novamente para solicitar entrada.", status: "error" });
      return;
    }
    if (submittingTeamIdsRef.current.has(teamKey)) return;
    if (outgoingRequests.some((request) => sameId(request.teamId, requestedTeam.id) && request.status === "PENDING")) return;

    submittingTeamIdsRef.current.add(teamKey);
    setSubmittingTeamIds((current) => [...current, teamKey]);
    try {
      const { data } = await api.post<TeamParticipationRequestResponse>(
        `/api/team-participation/teams/${encodeURIComponent(teamKey)}/requests`,
        undefined,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!data || data.request_type !== "JOIN_REQUEST") {
        throw new Error("A API confirmou o envio, mas não retornou os dados da solicitação.");
      }

      setOutgoingRequests((current) => [
        ...current.filter((request) => !sameId(request.teamId, requestedTeam.id)),
        {
          id: String(data.id),
          teamId: data.team_id,
          teamName: requestedTeam.name,
          nickname: playerName,
          avatar: profile?.gamer?.avatar ?? profile?.user?.avatar,
          requestedAt: data.created_at,
          status: data.status,
        },
      ]);
      toast({
        title: "Solicitação enviada",
        description: "O pedido foi recebido pelo servidor e aguarda aprovação do time.",
        status: "success",
        duration: 4500,
        isClosable: true,
      });
    } catch (error) {
      const errorDescription = isAxiosError(error) && error.response?.status === 409
        ? "Já existe uma solicitação pendente ou um vínculo incompatível com este time."
        : getApiErrorMessage(error);
      toast({
        title: "Não foi possível enviar a solicitação",
        description: errorDescription,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      submittingTeamIdsRef.current.delete(teamKey);
      setSubmittingTeamIds((current) => current.filter((id) => id !== teamKey));
    }
  };

  const handleTeamJoinRequestDecision = async (
    requestId: string,
    status: Extract<JoinRequestStatus, "ACCEPTED" | "REJECTED">
  ) => {
    if (!team || !canManageTeam || !token || respondingRequestId) return;
    setRespondingRequestId(requestId);
    try {
      await api.patch<TeamParticipationRequestResponse>(
        `/api/team-participation/requests/${encodeURIComponent(requestId)}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTeamJoinRequests((current) => current.filter((request) => request.id !== requestId));
      toast({
        title: status === "ACCEPTED" ? "Solicitação aprovada" : "Solicitação recusada",
        description: status === "ACCEPTED"
          ? "O servidor confirmou a entrada do jogador no elenco."
          : "O servidor confirmou a recusa da solicitação.",
        status: "success",
        duration: 4500,
        isClosable: true,
      });
      if (status === "ACCEPTED") setReloadKey((key) => key + 1);
    } catch (error) {
      toast({
        title: "Não foi possível atualizar a solicitação",
        description: getApiErrorMessage(error),
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setRespondingRequestId(null);
    }
  };

  const handleSendInvitation = async (player: GamerDirectoryPlayer) => {
    if (!team || !canManageTeam || !token || sendingInvitationPlayerId !== null) return;
    const currentInvitation = invitationsByPlayerId.get(String(player.id));
    if (currentInvitation?.status === "PENDING" || currentInvitation?.status === "ACCEPTED") return;

    setSendingInvitationPlayerId(player.id);
    try {
      const { data } = await api.post<TeamParticipationRequestResponse>(
        `/api/team-participation/teams/${encodeURIComponent(String(team.id))}/invitations`,
        { player_id: player.id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!data || data.request_type !== "INVITATION") {
        throw new Error("A API nÃ£o retornou os dados do convite enviado.");
      }

      setTeamInvitations((current) => [
        data,
        ...current.filter((invitation) => !sameId(invitation.player_id, player.id)),
      ]);
      setTeamInvitationsError(null);
      setInvitedPlayerDetails((current) => ({ ...current, [String(player.id)]: player }));
      toast({
        title: "Convite enviado",
        description: `O convite para ${player.nickname?.trim() || "o jogador"} foi registrado pelo servidor.`,
        status: "success",
        duration: 4500,
        isClosable: true,
      });
    } catch (error) {
      const description = isAxiosError(error) && error.response?.status === 409
        ? "JÃ¡ existe um convite pendente ou o jogador jÃ¡ pertence ao time."
        : getApiErrorMessage(error);
      toast({
        title: "NÃ£o foi possÃ­vel enviar o convite",
        description,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setSendingInvitationPlayerId(null);
    }
  };

  const handleDeleteRejectedRequest = async (request: JoinRequestViewModel) => {
    if (!token || request.status !== "REJECTED" || deletingRequestId) return;
    setDeletingRequestId(request.id);
    try {
      await api.delete(`/api/team-participation/requests/${encodeURIComponent(request.id)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOutgoingRequests((current) => current.filter((item) => item.id !== request.id));
      toast({ title: "Solicitação excluída", description: "O pedido recusado foi removido.", status: "success" });
    } catch (error) {
      toast({
        title: "Não foi possível excluir a solicitação",
        description: getApiErrorMessage(error),
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setDeletingRequestId(null);
    }
  };

  const handleReceivedInvitationDecision = async (
    invitation: ReceivedInvitation,
    decision: "ACCEPTED" | "REJECTED"
  ) => {
    const request = invitation.request;
    const requestId = String(request.id);
    if (!token || request.status !== "PENDING" || respondingInvitation) return;

    setRespondingInvitation({ id: requestId, decision });
    try {
      const { data } = await api.patch<TeamParticipationRequestResponse>(
        `/api/team-participation/invitations/${encodeURIComponent(requestId)}`,
        { status: decision },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!data || data.request_type !== "INVITATION") {
        throw new Error("A API não confirmou a resposta ao convite.");
      }

      setReceivedInvitations((current) => current.filter(
        (item) => !sameId(item.request.id, data.id)
      ));
      toast({
        title: decision === "ACCEPTED" ? "Convite aceito" : "Convite recusado",
        description: decision === "ACCEPTED"
          ? "A entrada foi confirmada pelo servidor e o time está sendo atualizado."
          : "A recusa foi confirmada pelo servidor.",
        status: "success",
        duration: 4500,
        isClosable: true,
      });
      if (decision === "ACCEPTED") setReloadKey((key) => key + 1);
    } catch (error) {
      toast({
        title: decision === "ACCEPTED" ? "Não foi possível aceitar o convite" : "Não foi possível recusar o convite",
        description: getApiErrorMessage(error),
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setRespondingInvitation(null);
    }
  };

  const openTeamFinder = () => {
    setTeamSearch("");
    onTeamFinderOpen();
  };

  const openCreateTeam = () => {
    setTeamModalMode("create");
    setTeamName("");
    setLogoFile(null);
    onTeamModalOpen();
  };

  const openEditTeam = () => {
    if (!team || !canManageTeam) return;
    setTeamModalMode("edit");
    setTeamName(team.name);
    setLogoFile(null);
    onTeamModalOpen();
  };

  const handleSaveTeam = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) {
      toast({ title: "Sessão não encontrada", description: "Entre novamente para continuar.", status: "error" });
      return;
    }
    if (!teamName.trim()) {
      toast({ title: "Informe o nome do time", status: "warning" });
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };
    setSavingTeam(true);
    try {
      if (teamModalMode === "create") {
        if (!logoFile) {
          throw new Error("Selecione uma logo para criar o time.");
        }

        const formData = new FormData();
        formData.append(
          "data",
          new Blob([JSON.stringify({ name: teamName.trim(), logo: null, active: false })], {
            type: "application/json",
          })
        );
        formData.append("logo", logoFile);
        await api.post<Team>("/api/team", formData, { headers });
        toast({ title: "Time criado", description: "A equipe foi cadastrada com sua conta como capitão.", status: "success" });
      } else {
        if (!team || !canManageTeam) return;
        const payload = {
          name: teamName.trim(),
          logo: logoFile ? null : team.logo,
          captain_id: team.captain_id,
          active: team.active,
        };
        if (logoFile) {
          const formData = new FormData();
          formData.append("data", new Blob([JSON.stringify(payload)], { type: "application/json" }));
          formData.append("logo", logoFile);
          await api.put(`/api/team/${team.id}`, formData, { headers });
        } else {
          await api.put(`/api/team/${team.id}`, payload, {
            headers: { ...headers, "Content-Type": "application/json" },
          });
        }
        toast({ title: "Time atualizado", description: "Nome e informações da equipe foram salvos.", status: "success" });
      }

      onTeamModalClose();
      setReloadKey((key) => key + 1);
    } catch (error) {
      toast({ title: "Não foi possível salvar o time", description: getApiErrorMessage(error), status: "error", duration: 5000, isClosable: true });
    } finally {
      setSavingTeam(false);
    }
  };

  const handleDelete = async () => {
    if (!team || !pendingDelete || !token) return;
    if (pendingDelete.kind === "coach" && deleting) return;
    if (pendingDelete.kind === "team" && !canManageTeam) return;
    if (pendingDelete.kind === "member" && !canRemoveRosterMember(pendingDelete.member)) return;
    if (pendingDelete.kind === "coach" && !canManageCommission) return;
    setDeleting(true);
    try {
      if (pendingDelete.kind === "team") {
        await api.delete(`/api/team/${team.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTeam(null);
        setRoster([]);
        setMemberCount(0);
        setRegistrations([]);
        setTournaments([]);
        setProfile((current) => current
          ? { ...current, gamer: current.gamer ? { ...current.gamer, team_id: null } : null }
          : current
        );
        toast({ title: "Time excluído", description: "A equipe foi removida.", status: "success" });
      } else if (pendingDelete.kind === "member") {
        await api.delete(`/api/team_memberships/${pendingDelete.member.membership.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setRoster((current) => current.filter(
          (member) => !sameId(member.membership.id, pendingDelete.member.membership.id)
        ));
        setMemberCount((current) => current === null ? null : Math.max(0, current - 1));
        toast({ title: "Integrante removido", status: "success" });
      } else {
        const { slot } = pendingDelete;
        await api.delete(
          `/api/team/${encodeURIComponent(String(team.id))}/coaches/${slot}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setRoster((current) => current.map((member) =>
          member.membership.role === slot
            ? { ...member, membership: { ...member.membership, role: null } }
            : member
        ));
        setPendingDelete(null);
        try {
          await refreshCoachMemberships(team.id, token);
        } catch (error) {
          toast({
            title: "Função de treinador removida com sucesso.",
            description: `A remoção foi concluída, mas não foi possível sincronizar os vínculos: ${getApiErrorMessage(error)}`,
            status: "warning",
            duration: 6500,
            isClosable: true,
          });
          return;
        }
        toast({ title: "Função de treinador removida com sucesso.", status: "success", duration: 4500, isClosable: true });
      }
      setPendingDelete(null);
    } catch (error) {
      toast({ title: "Não foi possível concluir a remoção", description: getApiErrorMessage(error), status: "error", duration: 5000, isClosable: true });
    } finally {
      setDeleting(false);
    }
  };

  const retry = () => setReloadKey((key) => key + 1);

  const receivedInvitationsContent = (
    <Box>
      {receivedInvitationsError ? (
        <Stack spacing={3}>
          <Alert status="error" bg="rgba(180,52,52,0.12)" color="#F2C5C5" borderRadius="lg">
            <AlertIcon color="#F87171" />
            <AlertDescription fontSize="sm">{receivedInvitationsError}</AlertDescription>
          </Alert>
          <Button alignSelf="flex-start" size="sm" variant="outline" color="#EAC53E" borderColor="rgba(234,197,62,0.38)" onClick={retry}>
            Tentar novamente
          </Button>
        </Stack>
      ) : loadingReceivedInvitations ? (
        <Flex minH="3.5rem" align="center" gap={3} color="#AAB8C5">
          <Spinner size="sm" color="#EAC53E" />
          <Text fontSize="sm">Carregando convites recebidos...</Text>
        </Flex>
      ) : receivedInvitations.length > 0 ? (
        <Stack spacing={2.5}>
          {receivedInvitations.map((invitation) => {
            const { request, team: invitationTeam } = invitation;
            const requestId = String(request.id);
            const statusColors = invitationStatusColors[request.status];
            const isResponding = respondingInvitation?.id === requestId;
            const requestedAt = new Date(request.created_at);
            const formattedDate = !request.created_at || Number.isNaN(requestedAt.getTime())
              ? "Data não informada"
              : new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short" }).format(requestedAt);
            return (
              <Flex
                key={requestId}
                align={{ base: "stretch", sm: "center" }}
                direction={{ base: "column", sm: "row" }}
                gap={{ base: 3, sm: 4 }}
                minW={0}
                p={{ base: 3, sm: 3.5 }}
                bg="linear-gradient(110deg, rgba(16,34,56,0.82), rgba(12,27,43,0.94))"
                border="1px solid rgba(148,163,179,0.15)"
                borderRadius="xl"
              >
                <Flex align="center" gap={3} minW={0} flex="1">
                  <Flex
                    boxSize={{ base: "2.875rem", sm: "3.125rem" }}
                    flexShrink={0}
                    align="center"
                    justify="center"
                    overflow="hidden"
                    bg="rgba(234,197,62,0.08)"
                    border="1px solid rgba(234,197,62,0.18)"
                    borderRadius="xl"
                  >
                    {invitationTeam?.logo ? (
                      <Image src={invitationTeam.logo} alt={`Logo de ${invitationTeam.name}`} boxSize="full" p={1} objectFit="contain" />
                    ) : (
                      <Icon as={FiShield} boxSize="1.25rem" color="#EAC53E" />
                    )}
                  </Flex>
                  <Box minW={0} flex="1">
                    <Flex align="center" gap={2} flexWrap="wrap">
                      <Text color="white" fontSize="sm" fontWeight="700" noOfLines={1}>
                        {invitationTeam?.name || `Equipe #${request.team_id}`}
                      </Text>
                      <Badge
                        flexShrink={0}
                        color={statusColors.color}
                        bg={statusColors.bg}
                        border="1px solid"
                        borderColor={statusColors.border}
                        borderRadius="full"
                        px={2}
                      >
                        {invitationStatusLabels[request.status]}
                      </Badge>
                    </Flex>
                    <Text mt={1} color="#91A0AE" fontSize="xs" noOfLines={1}>
                      Capitão: {invitationTeam?.captain_nickname?.trim() || "Não informado"}
                    </Text>
                    <Text mt={0.5} color="#8291A1" fontSize="xs" noOfLines={1}>
                      {formattedDate}
                    </Text>
                  </Box>
                </Flex>

                {request.status === "PENDING" && (
                  <Flex direction={{ base: "column", sm: "row" }} gap={2} w={{ base: "full", sm: "auto" }} flexShrink={0}>
                    <Button
                      minH="2.75rem"
                      minW={{ sm: "9.5rem" }}
                      flex={{ base: 1, sm: "initial" }}
                      size="sm"
                      color="#07111D"
                      bg="#EAC53E"
                      border="1px solid #EAC53E"
                      isLoading={isResponding && respondingInvitation?.decision === "ACCEPTED"}
                      isDisabled={respondingInvitation !== null}
                      onClick={() => void handleReceivedInvitationDecision(invitation, "ACCEPTED")}
                      _hover={{ bg: "#F5D75E", borderColor: "#F5D75E" }}
                    >
                      Aceitar convite
                    </Button>
                    <Button
                      minH="2.75rem"
                      minW={{ sm: "7rem" }}
                      flex={{ base: 1, sm: "initial" }}
                      size="sm"
                      variant="outline"
                      color="#FCA5A5"
                      borderColor="rgba(248,113,113,0.34)"
                      isLoading={isResponding && respondingInvitation?.decision === "REJECTED"}
                      isDisabled={respondingInvitation !== null}
                      onClick={() => void handleReceivedInvitationDecision(invitation, "REJECTED")}
                      _hover={{ bg: "rgba(248,113,113,0.08)" }}
                    >
                      Recusar
                    </Button>
                  </Flex>
                )}
              </Flex>
            );
          })}
        </Stack>
      ) : (
        <Flex align="center" gap={3} p={3} bg="rgba(255,255,255,0.025)" border="1px dashed rgba(148,163,179,0.18)" borderRadius="xl">
          <Flex boxSize="2.5rem" flexShrink={0} align="center" justify="center" color="#8291A1" bg="rgba(148,163,179,0.08)" borderRadius="lg">
            <Icon as={FiMail} />
          </Flex>
          <Box minW={0}>
            <Text color="#D8E0E7" fontSize="sm" fontWeight="600">Nenhum convite recebido</Text>
            <Text mt={0.5} color="#8291A1" fontSize="xs" lineHeight="1.45">Quando um capitão convidar você, o convite aparecerá aqui.</Text>
          </Box>
        </Flex>
      )}
    </Box>
  );

  const sentTeamInvitationsContent = (
    <Box p={{ base: 3, sm: 4 }} bg="rgba(255,255,255,0.025)" border="1px solid rgba(148,163,179,0.13)" borderRadius="2xl">
      <Flex align="center" justify="space-between" gap={3} mb={3}>
        <Flex align="center" gap={2.5} minW={0}>
          <Flex boxSize="2rem" flexShrink={0} align="center" justify="center" color="#EAC53E" bg="rgba(234,197,62,0.09)" border="1px solid rgba(234,197,62,0.16)" borderRadius="lg">
            <Icon as={FiMail} boxSize="0.95rem" />
          </Flex>
          <Text color="white" fontSize="sm" fontWeight="700" noOfLines={1}>Convites enviados</Text>
        </Flex>
        <Badge color="#AAB8C5" bg="rgba(148,163,179,0.08)" border="1px solid rgba(148,163,179,0.14)" borderRadius="full" px={2}>
          {teamInvitations.length}
        </Badge>
      </Flex>

      {loadingTeamInvitations ? (
        <Flex minH="3.5rem" align="center" gap={3} color="#AAB8C5">
          <Spinner size="sm" color="#EAC53E" />
          <Text fontSize="sm">Carregando convites enviados...</Text>
        </Flex>
      ) : teamInvitationsError ? (
        <Stack spacing={3}>
          <Alert status="error" bg="rgba(180,52,52,0.12)" color="#F2C5C5" borderRadius="lg">
            <AlertIcon color="#F87171" />
            <AlertDescription fontSize="sm">{teamInvitationsError}</AlertDescription>
          </Alert>
          <Button alignSelf="flex-start" size="sm" variant="outline" color="#EAC53E" borderColor="rgba(234,197,62,0.38)" onClick={() => setInviteRefreshKey((key) => key + 1)}>
            Tentar novamente
          </Button>
        </Stack>
      ) : teamInvitations.length === 0 ? (
        <Flex align="center" gap={3} p={{ base: 3, sm: 3.5 }} bg="rgba(7,17,29,0.55)" border="1px dashed rgba(148,163,179,0.18)" borderRadius="xl">
          <Flex boxSize="2.375rem" flexShrink={0} align="center" justify="center" color="#8291A1" bg="rgba(148,163,179,0.08)" borderRadius="lg">
            <Icon as={FiMail} />
          </Flex>
          <Box minW={0}>
            <Text color="#D8E0E7" fontSize="sm" fontWeight="600">Nenhum convite enviado</Text>
            <Text mt={0.5} color="#8291A1" fontSize="xs" lineHeight="1.45">Os convites e seus status aparecerão aqui.</Text>
          </Box>
        </Flex>
      ) : (
        <Stack spacing={2}>
          {teamInvitations.map((invitation) => {
            const playerId = String(invitation.player_id);
            const player = invitedPlayerDetails[playerId]
              ?? invitePlayers.find((item) => sameId(item.id, invitation.player_id));
            const playerName = player?.nickname?.trim() || `Jogador #${playerId}`;
            const statusColors = invitationStatusColors[invitation.status];
            return (
              <Flex
                key={String(invitation.id)}
                align="center"
                gap={3}
                minW={0}
                p={{ base: 2.5, sm: 3 }}
                bg="rgba(7,17,29,0.55)"
                border="1px solid rgba(148,163,179,0.11)"
                borderRadius="lg"
              >
                <Avatar size="sm" name={playerName} src={player?.avatar || undefined} bg="rgba(234,197,62,0.12)" color="#EAC53E" />
                <Text minW={0} flex="1" color="#D8E0E7" fontSize="sm" noOfLines={1}>{playerName}</Text>
                <Badge
                  flexShrink={0}
                  color={statusColors.color}
                  bg={statusColors.bg}
                  border="1px solid"
                  borderColor={statusColors.border}
                  borderRadius="full"
                  px={{ base: 2, sm: 2.5 }}
                  py={0.5}
                  fontSize="xs"
                >
                  {invitationStatusLabels[invitation.status]}
                </Badge>
              </Flex>
            );
          })}
        </Stack>
      )}
    </Box>
  );

  const sentRequestsContent = (
    <Stack spacing={3}>
      {sentRequestsError ? (
        <Alert status="warning" bg="rgba(234,197,62,0.07)" color="#D7C77B" borderRadius="lg">
          <AlertIcon color="#EAC53E" />
          <AlertDescription fontSize="sm">Não foi possível consultar pedidos anteriores: {sentRequestsError}</AlertDescription>
        </Alert>
      ) : !sentRequestsLoaded ? (
        <Flex minH="3.5rem" align="center" gap={3} color="#AAB8C5">
          <Spinner size="sm" color="#EAC53E" />
          <Text fontSize="sm">Carregando suas solicitações...</Text>
        </Flex>
      ) : null}
      {outgoingRequests.length > 0 ? (
        <Stack spacing={2.5}>
          {outgoingRequests.map((request) => (
            <TeamJoinRequestCard
              key={request.id}
              request={request}
              showDecisions={false}
              isDemo={false}
              allowRejectedDelete
              isDeleting={deletingRequestId === request.id}
              onDelete={() => void handleDeleteRejectedRequest(request)}
              onApprove={() => undefined}
              onReject={() => undefined}
            />
          ))}
        </Stack>
      ) : sentRequestsLoaded && !sentRequestsError && !loadingTeamInvitations && !teamInvitationsError && teamInvitations.length === 0 ? (
        <EmptyMessage message="Você ainda não enviou solicitações de entrada." />
      ) : null}
      {canManageTeam && sentTeamInvitationsContent}
    </Stack>
  );

  const myTeamRequestsContent = !team ? (
    <EmptyMessage message="Entre em um time para acompanhar as solicitações da equipe." />
  ) : !canManageTeam ? (
    <EmptyMessage message="As solicitações do time ficam disponíveis para o capitão e os treinadores." />
  ) : (
    <Stack spacing={3}>
      <Button
        alignSelf={{ base: "stretch", sm: "flex-start" }}
        w={{ base: "full", sm: "auto" }}
        minH="2.75rem"
        leftIcon={<FiUsers />}
        color="#07111D"
        bg="#EAC53E"
        onClick={onInvitePlayersOpen}
        _hover={{ bg: "#F5D75E" }}
      >
        Convidar jogadores
      </Button>
      {loadingTeamJoinRequests ? (
        <Flex minH="3.5rem" align="center" gap={3} color="#AAB8C5">
          <Spinner size="sm" color="#EAC53E" />
          <Text fontSize="sm">Carregando solicitações do time...</Text>
        </Flex>
      ) : teamJoinRequestsError ? (
        <Stack spacing={3}>
          <Alert status="error" bg="rgba(180,52,52,0.12)" color="#F2C5C5" borderRadius="lg">
            <AlertIcon color="#F87171" />
            <AlertDescription fontSize="sm">{teamJoinRequestsError}</AlertDescription>
          </Alert>
          <Button alignSelf="flex-start" size="sm" variant="outline" color="#EAC53E" borderColor="rgba(234,197,62,0.38)" onClick={retry}>
            Tentar novamente
          </Button>
        </Stack>
      ) : teamJoinRequests.length > 0 ? (
        <Stack spacing={2.5}>
          {teamJoinRequests.map((request) => (
            <TeamJoinRequestCard
              key={request.id}
              request={request}
              showDecisions={request.status === "PENDING"}
              isDemo={false}
              isResponding={respondingRequestId === request.id}
              onApprove={() => void handleTeamJoinRequestDecision(request.id, "ACCEPTED")}
              onReject={() => void handleTeamJoinRequestDecision(request.id, "REJECTED")}
            />
          ))}
        </Stack>
      ) : (
        <EmptyMessage message="Não há solicitações de entrada para este time." />
      )}
    </Stack>
  );

  const requestsSection = (
    <Box {...panelStyles}>
      <PanelHeading icon={FiMail} title="Solicitações" description="Acompanhe convites e pedidos de entrada." />
      <Tabs variant="unstyled" isLazy>
        <TabList
          display="grid"
          gridTemplateColumns="repeat(3, minmax(0, 1fr))"
          gap={{ base: 1, sm: 1.5 }}
          p={1}
          bg="#081521"
          border="1px solid rgba(148,163,179,0.14)"
          borderRadius="xl"
        >
          {[
            { label: "Recebidos", count: receivedInvitations.length },
            { label: "Enviados", count: outgoingRequests.length + teamInvitations.length },
            { label: "Meu Time", count: canManageTeam ? teamJoinRequests.length : null },
          ].map((tab) => (
            <Tab
              key={tab.label}
              minW={0}
              minH="2.75rem"
              px={{ base: 1, sm: 3 }}
              color="#AAB8C5"
              fontSize={{ base: "xs", sm: "sm" }}
              fontWeight="600"
              borderRadius="lg"
              _hover={{ color: "white", bg: "rgba(255,255,255,0.04)" }}
              _selected={{ color: "#07111D", bg: "#EAC53E", fontWeight: "700" }}
            >
              <Flex align="center" justify="center" gap={{ base: 1, sm: 2 }} minW={0}>
                <Text noOfLines={1}>{tab.label}</Text>
                {tab.count !== null && (
                  <Badge
                    flexShrink={0}
                    color="#EAC53E"
                    bg="#07111D"
                    borderRadius="full"
                    px={1.5}
                    fontSize="2xs"
                  >
                    {tab.count}
                  </Badge>
                )}
              </Flex>
            </Tab>
          ))}
        </TabList>
        <TabPanels mt={4}>
          <TabPanel p={0} minW={0}>{receivedInvitationsContent}</TabPanel>
          <TabPanel p={0} minW={0}>{sentRequestsContent}</TabPanel>
          <TabPanel p={0} minW={0}>{myTeamRequestsContent}</TabPanel>
        </TabPanels>
      </Tabs>
    </Box>
  );

  return (
    <SidebarGamer>
      <Box w="100%" maxW="1360px" mx="auto" minW={0} color="white">
        <Flex align="center" gap={3.5} mb={{ base: 5, md: 7 }}>
          <Flex
            flexShrink={0}
            boxSize={{ base: "2.9rem", sm: "3.25rem" }}
            align="center"
            justify="center"
            color="#EAC53E"
            bg="rgba(234, 197, 62, 0.1)"
            border="1px solid rgba(234, 197, 62, 0.22)"
            borderRadius="xl"
          >
            <Icon as={FiUsers} boxSize={{ base: "1.4rem", sm: "1.6rem" }} />
          </Flex>
          <Box minW={0}>
            <Heading color="white" fontSize={{ base: "xl", sm: "2xl", lg: "3xl" }} lineHeight="1.15">
              Meu Time
            </Heading>
            <Text mt={1.5} color="#AAB8C5" fontSize={{ base: "sm", md: "md" }} lineHeight="1.5">
              Gerencie sua equipe e prepare-se para as competições
            </Text>
          </Box>
        </Flex>

        {loading ? (
          <Flex minH="45vh" align="center" justify="center" direction="column" gap={3}>
            <Spinner size="xl" color="#EAC53E" thickness="3px" />
            <Text color="#AAB8C5">Carregando os dados do seu time...</Text>
          </Flex>
        ) : pageError ? (
          <VStack align="stretch" spacing={4} {...panelStyles}>
            <Alert status="error" bg="rgba(180, 52, 52, 0.12)" color="#F2C5C5" borderRadius="xl">
              <AlertIcon color="#F87171" />
              <AlertDescription>{pageError}</AlertDescription>
            </Alert>
            <Button alignSelf="flex-start" color="#07111D" bg="#EAC53E" onClick={retry} _hover={{ bg: "#F5D75E" }}>
              Tentar novamente
            </Button>
          </VStack>
        ) : !team ? (
          <VStack align="stretch" spacing={5}>
            <Box {...panelStyles}>
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                <Flex direction="column" align={{ base: "center", md: "flex-start" }} textAlign={{ base: "center", md: "left" }} justify="center" minH="13rem">
                  <Flex boxSize="3.5rem" align="center" justify="center" color="#EAC53E" bg="rgba(234,197,62,0.1)" borderRadius="2xl" mb={4}>
                    <Icon as={FiShield} boxSize="1.65rem" />
                  </Flex>
                  <Heading color="white" fontSize="xl">Você ainda não tem um time</Heading>
                  <Text mt={2} maxW="30rem" color="#AAB8C5" fontSize="sm" lineHeight="1.65">
                    Crie sua equipe para organizar o elenco e acompanhar as inscrições em campeonatos.
                  </Text>
                  <Button mt={5} leftIcon={<FiUsers />} color="#07111D" bg="#EAC53E" onClick={openCreateTeam} _hover={{ bg: "#F5D75E" }}>
                    Criar time
                  </Button>
                </Flex>

                <Box p={{ base: 4, md: 5 }} bg="rgba(255,255,255,0.025)" border="1px solid rgba(148,163,179,0.15)" borderRadius="2xl">
                  <PanelHeading icon={FiMail} title="Encontrar um time" />
                  <Text color="#AAB8C5" fontSize="sm" lineHeight="1.65">
                    Explore os times ativos e envie uma solicitação de entrada para a equipe desejada.
                  </Text>
                  <Button mt={4} leftIcon={<FiUsers />} color="#07111D" bg="#EAC53E" onClick={openTeamFinder} _hover={{ bg: "#F5D75E" }}>
                    Encontrar um time
                  </Button>
                </Box>
              </SimpleGrid>
            </Box>
            {requestsSection}
          </VStack>
        ) : (
          <VStack align="stretch" spacing={5}>
            <Box
              {...panelStyles}
              overflow="hidden"
              bg="radial-gradient(circle at 90% 0%, rgba(234, 197, 62, 0.09), transparent 34%), linear-gradient(140deg, rgba(17, 40, 59, 0.94), rgba(7, 17, 29, 0.98))"
            >
              <Grid templateColumns={{ base: "1fr", lg: "minmax(0, 1.35fr) minmax(16rem, 0.65fr)" }} gap={{ base: 5, lg: 7 }}>
                <Flex align="center" gap={{ base: 4, md: 5 }} minW={0}>
                  <Flex
                    flexShrink={0}
                    boxSize={{ base: "5.25rem", sm: "6.25rem" }}
                    align="center"
                    justify="center"
                    bg="rgba(255,255,255,0.04)"
                    border="1px solid rgba(234,197,62,0.22)"
                    borderRadius="2xl"
                    overflow="hidden"
                  >
                    {team.logo ? (
                      <Image src={team.logo} alt={`Logo de ${team.name}`} boxSize="full" p={2} objectFit="contain" />
                    ) : (
                      <Icon as={FiShield} boxSize="2.2rem" color="#EAC53E" />
                    )}
                  </Flex>
                  <Box minW={0}>
                    <HStack mb={2} spacing={2} flexWrap="wrap">
                      <Badge color="#F5D75E" bg="rgba(234,197,62,0.1)" border="1px solid rgba(234,197,62,0.22)" borderRadius="full" px={2.5} py={1}>
                        {isCaptain
                          ? "Capitão"
                          : membershipRole === "coach_1"
                            ? "Treinador 1"
                            : membershipRole === "coach_2"
                              ? "Treinador 2"
                              : "Integrante"}
                      </Badge>
                      {typeof team.active === "boolean" && (
                        <Badge color={team.active ? "#91E0B5" : "#AAB8C5"} bg={team.active ? "rgba(68,193,133,0.1)" : "rgba(148,163,179,0.1)"} borderRadius="full" px={2.5} py={1}>
                          {team.active ? "Ativo" : "Inativo"}
                        </Badge>
                      )}
                    </HStack>
                    <Heading color="white" fontSize={{ base: "xl", sm: "2xl" }} lineHeight="1.2" noOfLines={2}>
                      {team.name}
                    </Heading>
                    <HStack mt={2} color="#AAB8C5" spacing={2} fontSize="sm">
                      <Icon as={FiAward} color="#EAC53E" />
                      <Text noOfLines={1}>Capitão: {captainName}</Text>
                    </HStack>
                  </Box>
                </Flex>

                <SimpleGrid columns={2} spacing={3} alignContent="center">
                  <Box p={4} bg="rgba(255,255,255,0.035)" border="1px solid rgba(148,163,179,0.14)" borderRadius="xl">
                    <Text color="#91A0AE" fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.06em">Integrantes</Text>
                    <Text mt={2} color="white" fontSize="2xl" fontWeight="800" lineHeight="1">
                      {memberCount === null ? "—" : memberCount}
                    </Text>
                  </Box>
                  <Box p={4} bg="rgba(255,255,255,0.035)" border="1px solid rgba(148,163,179,0.14)" borderRadius="xl">
                    <Text color="#91A0AE" fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.06em">Campeonatos</Text>
                    <Text mt={2} color="white" fontSize="2xl" fontWeight="800" lineHeight="1">
                      {tournamentsError ? "—" : registeredTournaments.length}
                    </Text>
                  </Box>
                </SimpleGrid>
              </Grid>

              {canManageTeam && (
                <Flex mt={5} pt={4} borderTop="1px solid rgba(148,163,179,0.15)" gap={3} flexWrap="wrap">
                  <Button size="sm" leftIcon={<FiEdit2 />} variant="outline" color="#EAC53E" borderColor="rgba(234,197,62,0.35)" onClick={openEditTeam} _hover={{ bg: "rgba(234,197,62,0.08)" }}>
                    Editar time
                  </Button>
                  {isCaptain && (
                    <Button size="sm" leftIcon={<FiTrash2 />} variant="ghost" color="#FCA5A5" onClick={() => setPendingDelete({ kind: "team" })} _hover={{ bg: "rgba(248,113,113,0.1)" }}>
                      Excluir time
                    </Button>
                  )}
                </Flex>
              )}
            </Box>

            <Box {...panelStyles}>
              <Flex align={{ base: "stretch", sm: "flex-start" }} justify="space-between" direction={{ base: "column", sm: "row" }} gap={3}>
                <Box minW={0}>
                  <PanelHeading
                    icon={FiTarget}
                    title="Escalação"
                    description="Formação atual do elenco no campo."
                  />
                </Box>
                {canManageTeam && (
                  <Button
                    flexShrink={0}
                    w={{ base: "full", sm: "auto" }}
                    minH="2.75rem"
                    size="sm"
                    leftIcon={<FiEdit2 />}
                    color="#07111D"
                    bg="#EAC53E"
                    onClick={openLineupManager}
                    _hover={{ bg: "#F5D75E", transform: "translateY(-1px)" }}
                  >
                    Gerenciar escalação
                  </Button>
                )}
              </Flex>
              {Object.values(formation).some((playerId) => formationPlayersById.has(playerId)) ? (
                <>
                  <Flex align="center" justify="space-between" gap={3} mb={3}>
                    <Text color="#91A0AE" fontSize="xs">Formação {selectedFormation.label}</Text>
                    <Badge color="#F5D75E" bg="rgba(234,197,62,0.1)" border="1px solid rgba(234,197,62,0.22)" borderRadius="full" px={2.5} py={1}>
                      {Object.values(formation).filter((playerId) => formationPlayersById.has(playerId)).length}/{selectedFormationSlots.length} posições
                    </Badge>
                  </Flex>
                  <FormationPitch rows={selectedFormation.rows} assignments={formation} playersById={formationPlayersById} />
                </>
              ) : (
                <EmptyMessage
                  message={canManageTeam
                    ? "A escalação ainda não foi definida. Use o gerenciamento para posicionar os jogadores no campo."
                    : "O capitão ainda não definiu a escalação deste time."}
                />
              )}
            </Box>

            <SimpleGrid
              templateColumns={{
                base: "minmax(0, 1fr)",
                md: "repeat(2, minmax(0, 1fr))",
                xl: "minmax(0, 28fr) minmax(0, 40fr) minmax(0, 32fr)",
              }}
              spacing={5}
              alignItems="start"
            >
              <Box {...panelStyles}>
                <PanelHeading icon={FiUsers} title="Elenco" description="Jogadores vinculados à equipe." />
                {rosterError && (
                  <Alert mb={4} status="warning" bg="rgba(234,197,62,0.08)" color="#F5D75E" borderRadius="lg">
                    <AlertIcon color="#EAC53E" />
                    <AlertDescription fontSize="sm">{rosterError}</AlertDescription>
                  </Alert>
                )}
                {rosterError && roster.length === 0 ? (
                  <EmptyMessage message="Os dados do elenco não puderam ser confirmados." />
                ) : roster.length > 0 ? (
                  <Stack spacing={2.5}>
                    {roster.map((member) => {
                      const player = member.player;
                      const memberGamerId = player?.id ?? member.membership.player_id ?? member.membership.playerId;
                      const isMemberCaptain = sameId(memberGamerId, team.captain_id);
                      const memberRole = member.membership.role?.trim().toLowerCase();
                      const memberFunction = isMemberCaptain
                        ? "Capitão"
                        : memberRole === "coach_1"
                          ? "Treinador 1"
                          : memberRole === "coach_2"
                            ? "Treinador 2"
                            : "Integrante";
                      const memberFormationSlot = selectedFormationSlots.find((slot) => formation[slot.id] === String(memberGamerId));
                      const memberName = player?.nickname || (isMemberCaptain ? captainName : null)
                        || "Cadastro de jogador indisponível";
                      return (
                        <Flex
                          key={String(member.membership.id)}
                          align="center"
                          gap={3}
                          minW={0}
                          p={3}
                          bg="rgba(255,255,255,0.03)"
                          border="1px solid rgba(148,163,179,0.13)"
                          borderRadius="xl"
                        >
                          <Avatar
                            size="md"
                            name={player?.nickname || (isMemberCaptain ? captainName : "Jogador")}
                            src={player?.avatar || undefined}
                            bg="rgba(234,197,62,0.12)"
                            color="#EAC53E"
                          />
                          <Box minW={0} flex="1">
                            <Flex align="center" gap={2} flexWrap="wrap">
                              <Text color="white" fontSize="sm" fontWeight="700" noOfLines={1}>
                                {memberName}
                              </Text>
                              <Badge color={memberFunction !== "Integrante" ? "#F5D75E" : "#AAB8C5"} bg="rgba(255,255,255,0.06)" borderRadius="full" px={2}>
                                {memberFunction}
                              </Badge>
                            </Flex>
                            <Text mt={1} color="#91A0AE" fontSize="xs" noOfLines={1}>
                              {memberFormationSlot
                                ? `Escalação: ${memberFormationSlot.label}`
                                : player?.position ? `Posição: ${player.position}` : "Posição não informada"}
                              {player?.role ? ` · ${player.role}` : ""}
                            </Text>
                          </Box>
                          {canRemoveRosterMember(member) && (
                            <IconButton
                              aria-label={`Remover ${player?.nickname || "integrante"} do time`}
                              icon={<FiTrash2 />}
                              size="sm"
                              variant="ghost"
                              color="#FCA5A5"
                              onClick={() => setPendingDelete({ kind: "member", member })}
                              _hover={{ bg: "rgba(248,113,113,0.1)" }}
                            />
                          )}
                        </Flex>
                      );
                    })}
                  </Stack>
                ) : (
                  <EmptyMessage message="Ainda não há integrantes ativos vinculados ao time." />
                )}
              </Box>

              <Box {...panelStyles}>
                <Stack spacing={3} mb={4}>
                  <Flex align="flex-start" gap={3} minW={0}>
                    <Flex
                      flexShrink={0}
                      boxSize="2.5rem"
                      align="center"
                      justify="center"
                      color="#EAC53E"
                      bg="rgba(234, 197, 62, 0.1)"
                      border="1px solid rgba(234, 197, 62, 0.2)"
                      borderRadius="xl"
                    >
                      <Icon as={FiUsers} boxSize="1.1rem" />
                    </Flex>
                    <Box minW={0}>
                      <Heading color="white" fontSize="lg" lineHeight="1.25" noOfLines={1}>
                        Comissão técnica
                      </Heading>
                      <Text mt={1} color="#91A0AE" fontSize="sm" lineHeight="1.5" noOfLines={1}>
                        Treinadores escolhidos pelo capitão.
                      </Text>
                    </Box>
                  </Flex>
                  {canManageCommission && (
                    <Button
                      w="full"
                      minH="2.5rem"
                      size="sm"
                      leftIcon={<FiUserPlus />}
                      color="#07111D"
                      bg="#EAC53E"
                      onClick={openCoachManager}
                      _hover={{ bg: "#F5D75E", transform: "translateY(-1px)" }}
                    >
                      Gerenciar treinadores
                    </Button>
                  )}
                </Stack>

                <Stack spacing={2}>
                  {COACH_POSITIONS.map(({ slot, label }) => {
                    const coach = roster.find((member) => member.membership.role === slot);
                    const player = coach?.player;

                    return (
                      <Box
                        key={slot}
                        minW={0}
                        p={2.5}
                        bg="#07111D"
                        border="1px solid rgba(148, 163, 179, 0.15)"
                        borderRadius="10px"
                      >
                        <Text mb={2} color="#91A0AE" fontSize="xs" fontWeight="700">
                          {label}
                        </Text>
                        {coach ? (
                          <Flex align="center" gap={2.5} minW={0}>
                            <Avatar
                              size="sm"
                              name={player?.nickname || "Jogador indisponível"}
                              src={player?.avatar || undefined}
                              bg="rgba(234,197,62,0.12)"
                              color="#EAC53E"
                            />
                            <Text flex="1" minW={0} color="white" fontSize="sm" fontWeight="700" noOfLines={1}>
                              {player?.nickname || "Jogador indisponível"}
                            </Text>
                            <Badge
                              flexShrink={0}
                              ml="auto"
                              color="#F5D75E"
                              bg="rgba(234,197,62,0.06)"
                              border="1px solid rgba(234,197,62,0.32)"
                              borderRadius="full"
                              px={2.5}
                              py={1}
                            >
                              Treinador
                            </Badge>
                            {canManageCommission && (
                              <Tooltip label="Remover função de treinador" hasArrow>
                                <IconButton
                                  aria-label={`Remover função de ${label.toLowerCase()}`}
                                  icon={<FiTrash2 />}
                                  size="sm"
                                  variant="ghost"
                                  color="#FCA5A5"
                                  bg="transparent"
                                  isDisabled={deleting}
                                  onClick={() => setPendingDelete({ kind: "coach", slot })}
                                  _hover={{ bg: "rgba(248,113,113,0.1)" }}
                                />
                              </Tooltip>
                            )}
                          </Flex>
                        ) : (
                          <Text color="#8291A1" fontSize="sm">
                            Nenhum treinador definido
                          </Text>
                        )}
                      </Box>
                    );
                  })}
                </Stack>
              </Box>

              <Box {...panelStyles}>
                <PanelHeading icon={FiAward} title="Campeonatos" description="Inscrições registradas para este time." />
                {tournamentsError ? (
                  <Alert status="error" bg="rgba(180,52,52,0.12)" color="#F2C5C5" borderRadius="xl">
                    <AlertIcon color="#F87171" />
                    <AlertDescription fontSize="sm">{tournamentsError}</AlertDescription>
                  </Alert>
                ) : registeredTournaments.length > 0 ? (
                  <Stack spacing={2.5}>
                    {registeredTournaments.map(({ registration, tournament }) => (
                      <Flex
                        key={String(registration.id ?? `${registration.tournament_id}-${registration.team_id}`)}
                        align="center"
                        justify="space-between"
                        gap={3}
                        p={3}
                        bg="rgba(255,255,255,0.03)"
                        border="1px solid rgba(148,163,179,0.13)"
                        borderRadius="xl"
                      >
                        <Box minW={0}>
                          <Text color="white" fontSize="sm" fontWeight="700" noOfLines={1}>
                            {tournament?.description || `Campeonato ${registration.tournament_id}`}
                          </Text>
                          {tournament?.federation?.name && (
                            <Box mt={1}>
                              <FederationNameChip name={tournament.federation.name} />
                            </Box>
                          )}
                          <Text mt={1} color="#91A0AE" fontSize="xs" noOfLines={1}>
                            {[tournament?.type, tournament?.platform, tournament?.start_date ? formatDate(tournament.start_date) : null]
                              .filter(Boolean)
                              .join(" · ") || "Informações adicionais não disponíveis"}
                          </Text>
                        </Box>
                        <Badge
                          flexShrink={0}
                          color={getRegistrationStatus(registration.approved) === "Aprovada" ? "#91E0B5" : "#F5D75E"}
                          bg={getRegistrationStatus(registration.approved) === "Aprovada" ? "rgba(68,193,133,0.1)" : "rgba(234,197,62,0.1)"}
                          borderRadius="full"
                          px={2.5}
                          py={1}
                        >
                          {getRegistrationStatus(registration.approved)}
                        </Badge>
                      </Flex>
                    ))}
                  </Stack>
                ) : (
                  <EmptyMessage message="Este time ainda não possui inscrições ativas em campeonatos." />
                )}
              </Box>
            </SimpleGrid>

            {requestsSection}
          </VStack>
        )}
      </Box>

      <Modal isOpen={isTeamFinderOpen} onClose={onTeamFinderClose} isCentered scrollBehavior="inside">
        <ModalOverlay bg="rgba(2, 8, 15, 0.82)" backdropFilter="blur(7px)" />
        <ModalContent
          p={0}
          sx={{ padding: "0 !important" }}
          display="flex"
          flexDirection="column"
          w={{ base: "calc(100% - 24px)", sm: "calc(100% - 32px)" }}
          maxW="720px"
          maxH="90dvh"
          m={{ base: "12px", sm: "16px", md: 0 }}
          overflow="hidden"
          bg="#07111D"
          color="white"
          border="1px solid rgba(234,197,62,0.2)"
          borderRadius={{ base: "xl", sm: "2xl" }}
          boxShadow="0 24px 80px rgba(0,0,0,0.48)"
        >
          <Flex align="center" gap={3} px={{ base: 4, sm: 5 }} py={{ base: 3.5, sm: 4 }} borderBottom="1px solid rgba(148,163,179,0.14)">
            <Flex boxSize="2.75rem" flexShrink={0} align="center" justify="center" color="#EAC53E" bg="rgba(234,197,62,0.09)" border="1px solid rgba(234,197,62,0.18)" borderRadius="lg">
              <Icon as={FiUsers} boxSize="1.25rem" />
            </Flex>
            <Box minW={0} flex="1">
              <ModalHeader p={0} pr={10} color="white" fontSize={{ base: "lg", sm: "xl" }} lineHeight="1.2">
                Encontre sua equipe
              </ModalHeader>
              <Text mt={1} color="#8291A1" fontSize="xs">Times ativos disponíveis para jogadores</Text>
            </Box>
          </Flex>
          <ModalCloseButton top={{ base: 3, sm: 3.5 }} right={{ base: 3, sm: 4 }} boxSize="2.25rem" color="#8291A1" borderRadius="lg" _hover={{ color: "white", bg: "rgba(255,255,255,0.07)" }} />
          <ModalBody flex="1" minH={0} overflowY="auto" overflowX="hidden" px={{ base: 3, sm: 5 }} py={{ base: 3, sm: 4 }}>
            <Stack spacing={{ base: 3, sm: 3.5 }}>
              <InputGroup>
                <InputLeftElement pointerEvents="none" h="full" pl={1}>
                  <Icon as={FiSearch} color="#8291A1" />
                </InputLeftElement>
                <Input
                  aria-label="Pesquisar times por nome"
                  placeholder="Pesquisar time por nome"
                  value={teamSearch}
                  onChange={(event) => setTeamSearch(event.target.value)}
                  pl={10}
                  h="3rem"
                  color="white"
                  bg="#0C1B2B"
                  borderColor="rgba(148,163,179,0.18)"
                  borderRadius="xl"
                  _placeholder={{ color: "#718196" }}
                  _hover={{ borderColor: "rgba(234,197,62,0.38)" }}
                  _focus={{ borderColor: "#EAC53E", boxShadow: "0 0 0 1px rgba(234,197,62,0.55)" }}
                />
              </InputGroup>
              <HStack align="flex-start" spacing={2} color="#8291A1" fontSize="xs" px={1}>
                <Icon as={FiInfo} mt="1px" flexShrink={0} color="#B99F46" />
                <Text lineHeight="1.45">As solicitações são enviadas ao servidor e ficam aguardando aprovação do time.</Text>
              </HStack>
              {loadingAvailableTeams ? (
                <Flex minH="7rem" align="center" justify="center" direction="column" gap={2}>
                  <Spinner color="#EAC53E" />
                  <Text color="#AAB8C5" fontSize="sm">Carregando times e solicitações...</Text>
                </Flex>
              ) : availableTeamsError ? (
                <Stack spacing={3}>
                  <Alert status="error" bg="rgba(180,52,52,0.12)" color="#F2C5C5" borderRadius="lg">
                    <AlertIcon color="#F87171" />
                    <AlertDescription fontSize="sm">{availableTeamsError}</AlertDescription>
                  </Alert>
                  <Button alignSelf="flex-start" size="sm" variant="outline" color="#EAC53E" borderColor="rgba(234,197,62,0.38)" onClick={() => setTeamFinderRefreshKey((key) => key + 1)}>
                    Tentar novamente
                  </Button>
                </Stack>
              ) : availableTeams.length === 0 ? (
                <EmptyMessage message="Não há times ativos disponíveis no momento." />
              ) : filteredAvailableTeams.length === 0 ? (
                <EmptyMessage message="Nenhum time ativo corresponde à pesquisa." />
              ) : (
                <Stack spacing={2.5}>
                  {filteredAvailableTeams.map((availableTeam) => {
                    const request = outgoingRequests.find((item) => sameId(item.teamId, availableTeam.id));
                    return (
                      <TeamDirectoryCard
                        key={String(availableTeam.id)}
                        team={availableTeam}
                        requestStatus={request?.status}
                        onRequest={() => void handleRequestEntry(availableTeam)}
                        isLoading={submittingTeamIds.includes(String(availableTeam.id))}
                      />
                    );
                  })}
                </Stack>
              )}
            </Stack>
          </ModalBody>
        </ModalContent>
      </Modal>

      <Modal isOpen={isInvitePlayersOpen && canManageTeam} onClose={onInvitePlayersClose} isCentered scrollBehavior="inside">
        <ModalOverlay bg="rgba(2, 8, 15, 0.82)" backdropFilter="blur(7px)" />
        <ModalContent
          p={0}
          sx={{ padding: "0 !important" }}
          display="flex"
          flexDirection="column"
          w={{ base: "calc(100% - 24px)", sm: "calc(100% - 32px)" }}
          maxW="720px"
          maxH="90dvh"
          m={{ base: "12px", sm: "16px", md: 0 }}
          overflow="hidden"
          bg="#07111D"
          color="white"
          border="1px solid rgba(234,197,62,0.2)"
          borderRadius={{ base: "xl", sm: "2xl" }}
          boxShadow="0 24px 80px rgba(0,0,0,0.48)"
        >
          <Flex
            align="center"
            gap={3}
            px={{ base: 4, sm: 5 }}
            py={{ base: 3, sm: 3.5 }}
            bg="linear-gradient(110deg, rgba(234,197,62,0.07), rgba(12,27,43,0.35) 44%, transparent)"
            borderBottom="1px solid rgba(148,163,179,0.14)"
          >
            <Flex
              boxSize={{ base: "2.625rem", sm: "2.875rem" }}
              flexShrink={0}
              align="center"
              justify="center"
              color="#EAC53E"
              bg="rgba(234,197,62,0.1)"
              border="1px solid rgba(234,197,62,0.22)"
              borderRadius="xl"
              boxShadow="0 6px 20px rgba(234,197,62,0.08)"
            >
              <Icon as={FiUsers} boxSize="1.25rem" />
            </Flex>
            <Box minW={0} flex="1">
              <Text mb={0.5} color="#C3A83F" fontSize="9px" fontWeight="800" letterSpacing="0.16em">
                REAL DEAL ARENA E-SPORTS · EQUIPE
              </Text>
              <ModalHeader p={0} pr={10} color="white" fontSize={{ base: "lg", sm: "xl" }} lineHeight="1.2">
                Convidar jogadores
              </ModalHeader>
              <Text mt={1} color="#91A0AE" fontSize="xs" noOfLines={1}>
                Convide jogadores para o elenco de <Text as="span" color="#DCE4EC" fontWeight="600">{team?.name || "seu time"}</Text>
              </Text>
            </Box>
          </Flex>
          <ModalCloseButton top={{ base: 3, sm: 3.5 }} right={{ base: 3, sm: 4 }} boxSize="2.25rem" color="#8291A1" borderRadius="lg" _hover={{ color: "white", bg: "rgba(255,255,255,0.07)" }} />
          <ModalBody flex="1" minH={0} overflowY="auto" overflowX="hidden" px={{ base: 3, sm: 5 }} py={{ base: 3, sm: 4 }}>
            <Stack spacing={{ base: 3, sm: 4 }} minW={0}>
              <InputGroup>
                <InputLeftElement pointerEvents="none" h="full" pl={1}>
                  <Icon as={FiSearch} color="#8291A1" />
                </InputLeftElement>
                <Input
                  aria-label="Pesquisar jogadores pelo nickname"
                  placeholder="Pesquisar pelo nickname"
                  value={inviteSearch}
                  onChange={(event) => setInviteSearch(event.target.value)}
                  pl={10}
                  h="3.125rem"
                  color="white"
                  bg="#0B1B2B"
                  borderColor="rgba(148,163,179,0.2)"
                  borderRadius="xl"
                  boxShadow="inset 0 1px 0 rgba(255,255,255,0.025)"
                  transition="border-color 160ms ease, box-shadow 160ms ease"
                  _placeholder={{ color: "#718196" }}
                  _hover={{ borderColor: "rgba(234,197,62,0.38)" }}
                  _focus={{ borderColor: "#EAC53E", boxShadow: "0 0 0 1px rgba(234,197,62,0.55)" }}
                />
              </InputGroup>
              <Flex align="center" justify="space-between" gap={3} px={1}>
                <Text color="#C5D0DA" fontSize="xs" fontWeight="700" letterSpacing="0.04em">
                  JOGADORES DISPONÍVEIS
                </Text>
                {!loadingInviteData && !inviteDataError && (
                  <Badge color="#D6C16B" bg="rgba(234,197,62,0.08)" border="1px solid rgba(234,197,62,0.18)" borderRadius="full" px={2}>
                    {filteredInvitePlayers.length} {filteredInvitePlayers.length === 1 ? "jogador" : "jogadores"}
                  </Badge>
                )}
              </Flex>
              <Text mt={-2} px={1} color="#718196" fontSize="xs" lineHeight="1.45">
                Jogadores que já pertencem ao time não aparecem na lista.
              </Text>

              {loadingInviteData || loadingTeamInvitations ? (
                <Flex minH="5rem" align="center" justify="center" gap={3} color="#AAB8C5">
                  <Spinner size="sm" color="#EAC53E" />
                  <Text fontSize="sm">Carregando jogadores e convites...</Text>
                </Flex>
              ) : inviteDataError || teamInvitationsError ? (
                <Stack spacing={3}>
                  <Alert status="error" bg="rgba(180,52,52,0.12)" color="#F2C5C5" borderRadius="lg">
                    <AlertIcon color="#F87171" />
                    <AlertDescription fontSize="sm">{inviteDataError || teamInvitationsError}</AlertDescription>
                  </Alert>
                  <Button alignSelf="flex-start" size="sm" variant="outline" color="#EAC53E" borderColor="rgba(234,197,62,0.38)" onClick={() => setInviteRefreshKey((key) => key + 1)}>
                    Tentar novamente
                  </Button>
                </Stack>
              ) : filteredInvitePlayers.length === 0 ? (
                <Flex
                  align="center"
                  gap={3}
                  p={{ base: 3.5, sm: 4 }}
                  bg="rgba(255,255,255,0.025)"
                  border="1px dashed rgba(148,163,179,0.22)"
                  borderRadius="xl"
                >
                  <Flex boxSize="2.5rem" flexShrink={0} align="center" justify="center" color="#C3A83F" bg="rgba(234,197,62,0.08)" borderRadius="lg">
                    <Icon as={inviteSearch.trim() ? FiSearch : FiUsers} />
                  </Flex>
                  <Box minW={0}>
                    <Text color="#DCE4EC" fontSize="sm" fontWeight="700">
                      {inviteSearch.trim() ? "Nenhum jogador encontrado" : "Nenhum jogador disponível"}
                    </Text>
                    <Text mt={0.5} color="#8291A1" fontSize="xs" lineHeight="1.45">
                      {inviteSearch.trim()
                        ? "Tente outro nickname para encontrar jogadores."
                        : "Novos jogadores disponíveis aparecerão aqui."}
                    </Text>
                  </Box>
                </Flex>
              ) : (
                <Stack spacing={2} minW={0}>
                  {filteredInvitePlayers.map((player) => {
                    const invitation = invitationsByPlayerId.get(String(player.id));
                    const statusColors = invitation ? invitationStatusColors[invitation.status] : null;
                    const invitationIsFinal = invitation?.status === "PENDING" || invitation?.status === "ACCEPTED";
                    return (
                      <Flex
                        key={String(player.id)}
                        align={{ base: "stretch", sm: "center" }}
                        direction={{ base: "column", sm: "row" }}
                        gap={{ base: 3, sm: 4 }}
                        minW={0}
                        p={{ base: 3, sm: 3.5 }}
                        bg="linear-gradient(110deg, rgba(16,34,56,0.85), rgba(12,27,43,0.92))"
                        border="1px solid rgba(148,163,179,0.14)"
                        borderRadius="xl"
                        transition="border-color 160ms ease, transform 160ms ease, background-color 160ms ease"
                        _hover={{ borderColor: "rgba(234,197,62,0.34)", bg: "#102238", transform: "translateY(-1px)" }}
                      >
                        <Flex align="center" gap={3} minW={0} flex="1">
                          <Avatar
                            size="md"
                            name={player.nickname?.trim() || "Jogador"}
                            src={player.avatar || undefined}
                            bg="rgba(234,197,62,0.12)"
                            color="#EAC53E"
                          />
                          <Box minW={0} flex="1">
                            <Text color="white" fontSize="sm" fontWeight="700" noOfLines={1}>
                              {player.nickname?.trim() || "Nickname não informado"}
                            </Text>
                            {invitation && statusColors ? (
                              <Badge
                                mt={1}
                                color={statusColors.color}
                                bg={statusColors.bg}
                                border="1px solid"
                                borderColor={statusColors.border}
                                borderRadius="full"
                                px={2}
                              >
                                {invitationStatusLabels[invitation.status]}
                              </Badge>
                            ) : (
                              <Text mt={1} color="#8291A1" fontSize="xs">Sem convite enviado</Text>
                            )}
                          </Box>
                        </Flex>
                        <Button
                          w={{ base: "full", sm: "auto" }}
                          minW={{ sm: "10rem" }}
                          minH="2.75rem"
                          size="sm"
                          fontWeight="700"
                          color={invitationIsFinal ? "#AAB8C5" : "#07111D"}
                          bg={invitationIsFinal ? "rgba(148,163,179,0.1)" : "#EAC53E"}
                          border="1px solid"
                          borderColor={invitationIsFinal ? "rgba(148,163,179,0.18)" : "#EAC53E"}
                          isLoading={sameId(sendingInvitationPlayerId, player.id)}
                          isDisabled={!canManageTeam || invitationIsFinal || sendingInvitationPlayerId !== null}
                          onClick={() => void handleSendInvitation(player)}
                          _hover={invitationIsFinal ? undefined : { bg: "#F5D75E", borderColor: "#F5D75E" }}
                        >
                          {invitation?.status === "PENDING"
                            ? "Convite pendente"
                            : invitation?.status === "ACCEPTED"
                              ? "Aceito"
                              : "Convidar"}
                        </Button>
                      </Flex>
                    );
                  })}
                </Stack>
              )}

            </Stack>
          </ModalBody>
        </ModalContent>
      </Modal>

      <Modal
        isOpen={isLineupManagerOpen && canManageTeam}
        onClose={closeLineupManager}
        isCentered
        size="6xl"
        scrollBehavior="inside"
      >
        <ModalOverlay bg="blackAlpha.800" backdropFilter="blur(7px)" />
        <ModalContent
          p={0}
          sx={{ padding: "0 !important" }}
          mx={{ base: 3, md: 6 }}
          maxW="74rem"
          maxH="90dvh"
          overflow="hidden"
          bg="#0B1D2D"
          color="white"
          border="1px solid rgba(234,197,62,0.24)"
          borderRadius="2xl"
        >
          <ModalHeader p={{ base: 4, md: 5 }} borderBottom="1px solid rgba(148,163,179,0.14)">
            <Flex align="center" gap={3} pr={8}>
              <Flex
                flexShrink={0}
                boxSize="2.8rem"
                align="center"
                justify="center"
                color="#EAC53E"
                bg="rgba(234,197,62,0.1)"
                border="1px solid rgba(234,197,62,0.2)"
                borderRadius="xl"
              >
                <Icon as={FiTarget} boxSize="1.25rem" />
              </Flex>
              <Box minW={0}>
                <Heading color="white" fontSize={{ base: "md", sm: "lg" }}>Gerenciar escalação</Heading>
                <Text mt={1} color="#91A0AE" fontSize="xs" fontWeight="normal">
                  {team?.name || "Meu time"} · formação {lineupFormation.label}
                </Text>
              </Box>
            </Flex>
          </ModalHeader>
          <ModalCloseButton color="#AAB8C5" top={4} right={4} />

          <ModalBody p={{ base: 3, sm: 4, md: 5 }}>
            <Flex align="center" gap={2} mb={4} px={3} py={2.5} color="#B7C5D2" bg="rgba(234,197,62,0.06)" border="1px solid rgba(234,197,62,0.14)" borderRadius="lg">
              <Icon as={FiInfo} flexShrink={0} color="#EAC53E" />
              <Text fontSize="xs" lineHeight="1.5">
                A formação fica salva neste dispositivo e ainda não é sincronizada com o restante do time.
              </Text>
            </Flex>

            <Box mb={4}>
              <Text mb={2} color="#B7C5D2" fontSize="xs" fontWeight="700">FORMAÇÕES</Text>
              <SimpleGrid columns={{ base: 3, sm: 6 }} spacing={2}>
                {formationOptions.map((option) => {
                  const isActive = lineupFormationId === option.id;
                  return (
                    <Button
                      key={option.id}
                      minH="2.75rem"
                      px={2}
                      color={isActive ? "#07111D" : "#D4DEE7"}
                      bg={isActive ? "#EAC53E" : "rgba(255,255,255,0.04)"}
                      border="1px solid"
                      borderColor={isActive ? "#EAC53E" : "rgba(148,163,179,0.2)"}
                      borderRadius="lg"
                      fontSize="sm"
                      fontWeight="800"
                      aria-pressed={isActive}
                      onClick={() => changeLineupFormation(option.id)}
                      _hover={{ bg: isActive ? "#F5D75E" : "rgba(234,197,62,0.1)", borderColor: "rgba(234,197,62,0.55)" }}
                    >
                      {option.label}
                    </Button>
                  );
                })}
              </SimpleGrid>
              <Text mt={2} color="#8192A2" fontSize="xs">Ao trocar a formação, os jogadores são reorganizados nas posições disponíveis.</Text>
            </Box>

            <Grid templateColumns={{ base: "1fr", lg: "minmax(0, 1.25fr) minmax(17rem, 0.75fr)" }} gap={{ base: 4, lg: 5 }} alignItems="start">
              <Box minW={0} p={{ base: 2.5, sm: 4 }} bg="rgba(255,255,255,0.025)" border="1px solid rgba(148,163,179,0.14)" borderRadius="2xl">
                <Flex align="center" justify="space-between" gap={3} mb={3}>
                  <Text color="white" fontSize="sm" fontWeight="700">Campo</Text>
                  <Badge color="#F5D75E" bg="rgba(234,197,62,0.1)" border="1px solid rgba(234,197,62,0.2)" borderRadius="full" px={2}>
                    {lineupFormation.label}
                  </Badge>
                </Flex>
                <FormationPitch
                  rows={lineupFormation.rows}
                  assignments={lineupDraft}
                  playersById={formationPlayersById}
                  editable
                  selectedPlayerId={selectedLineupPlayerId}
                  onAssign={assignFormationPlayer}
                  onRemove={removeFormationPlayer}
                  onSelectPlayer={setSelectedLineupPlayerId}
                />
                <Flex align="flex-start" gap={2} mt={3} color="#91A0AE">
                  <Icon as={FiMove} flexShrink={0} mt="2px" color="#EAC53E" />
                  <Text fontSize="xs" lineHeight="1.5">
                    Arraste um jogador para o campo. No celular, selecione-o na lista e toque em uma posição. Uma posição ocupada será substituída.
                  </Text>
                </Flex>
              </Box>

              <Box minW={0} p={{ base: 3, sm: 4 }} bg="rgba(255,255,255,0.025)" border="1px solid rgba(148,163,179,0.14)" borderRadius="2xl">
                <Flex align="center" justify="space-between" gap={3} mb={1}>
                  <Heading color="white" fontSize="sm">Elenco</Heading>
                  <Badge color="#AAB8C5" bg="rgba(255,255,255,0.06)" borderRadius="full" px={2}>
                    {formationPlayers.length}
                  </Badge>
                </Flex>
                <Text mb={3} color="#91A0AE" fontSize="xs">Selecione ou arraste um jogador.</Text>
                {formationPlayers.length ? (
                  <Stack maxH={{ base: "15rem", lg: "30rem" }} spacing={2} overflowY="auto" pr={1}>
                    {formationPlayers.map((player) => {
                      const assignedSlot = lineupFormationSlots.find((slot) => lineupDraft[slot.id] === player.id);
                      const isSelected = selectedLineupPlayerId === player.id;
                      return (
                        <Button
                          key={player.id}
                          draggable
                          variant="outline"
                          justifyContent="flex-start"
                          h="auto"
                          minH="3.75rem"
                          px={3}
                          py={2}
                          whiteSpace="normal"
                          textAlign="left"
                          cursor="grab"
                          bg={isSelected ? "rgba(234,197,62,0.1)" : "rgba(7,17,29,0.55)"}
                          borderColor={isSelected ? "#EAC53E" : "rgba(148,163,179,0.16)"}
                          _hover={{ borderColor: "rgba(234,197,62,0.55)", bg: "rgba(234,197,62,0.07)" }}
                          _active={{ cursor: "grabbing" }}
                          onClick={() => setSelectedLineupPlayerId(isSelected ? null : player.id)}
                          onDragStart={(event) => {
                            event.dataTransfer.setData("text/plain", player.id);
                            event.dataTransfer.effectAllowed = "move";
                          }}
                        >
                          <Avatar size="sm" flexShrink={0} name={player.name} src={player.avatar || undefined} bg="rgba(234,197,62,0.12)" color="#EAC53E" />
                          <Box minW={0} flex="1" ml={2}>
                            <Text color="white" fontSize="sm" fontWeight="700" noOfLines={1}>{player.name}</Text>
                            <Text color="#91A0AE" fontSize="xs" noOfLines={1}>
                              {assignedSlot ? `Posição: ${assignedSlot.label}` : "Sem posição definida"}
                            </Text>
                          </Box>
                          {assignedSlot ? (
                            <Badge flexShrink={0} color="#F5D75E" bg="rgba(234,197,62,0.12)" borderRadius="full" px={2}>
                              {assignedSlot.shortLabel}
                            </Badge>
                          ) : isSelected ? (
                            <Badge flexShrink={0} color="#07111D" bg="#EAC53E" borderRadius="full" px={2}>
                              Selecionado
                            </Badge>
                          ) : null}
                        </Button>
                      );
                    })}
                  </Stack>
                ) : (
                  <EmptyMessage message="Não há jogadores disponíveis no elenco para montar a escalação." />
                )}
              </Box>
            </Grid>
          </ModalBody>

          <ModalFooter gap={3} p={{ base: 3, sm: 4 }} borderTop="1px solid rgba(148,163,179,0.14)">
            <Button flex={{ base: 1, sm: "initial" }} minH="2.75rem" variant="ghost" color="#AAB8C5" onClick={closeLineupManager}>
              Cancelar
            </Button>
            <Button
              flex={{ base: 1, sm: "initial" }}
              minH="2.75rem"
              leftIcon={<FiCheck />}
              color="#07111D"
              bg="#EAC53E"
              onClick={saveFormation}
              _hover={{ bg: "#F5D75E" }}
            >
              Salvar escalação
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={isCoachManagerOpen && canManageCommission} onClose={onCoachManagerClose} isCentered>
        <ModalOverlay bg="rgba(2, 8, 15, 0.82)" backdropFilter="blur(7px)" />
        <ModalContent
          p={0}
          sx={{ padding: "0 !important" }}
          mx={4}
          maxW="460px"
          overflow="hidden"
          bg="#0B1D2D"
          color="white"
          border="1px solid rgba(234,197,62,0.22)"
          borderRadius="2xl"
          boxShadow="0 24px 80px rgba(0,0,0,0.48)"
        >
          <Box px={{ base: 4, sm: 5 }} py={4} borderBottom="1px solid rgba(148,163,179,0.14)">
            <ModalHeader p={0} pr={10} color="white" fontSize="lg" lineHeight="1.25">
              Gerenciar treinadores
            </ModalHeader>
            <Text mt={1} color="#91A0AE" fontSize="sm">
              Selecione os integrantes da comissão técnica.
            </Text>
          </Box>
          <ModalCloseButton top={3} right={3} color="#AAB8C5" borderRadius="lg" _hover={{ bg: "rgba(255,255,255,0.07)", color: "white" }} />

          <ModalBody p={{ base: 4, sm: 5 }}>
            <Stack spacing={4}>
              {COACH_POSITIONS.map(({ slot, label }) => {
                const otherSlot = slot === "coach_1" ? "coach_2" : "coach_1";

                return (
                  <FormControl key={slot}>
                    <FormLabel mb={2} color="#C4CFD8" fontSize="sm" fontWeight="600">
                      {label}
                    </FormLabel>
                    <Select
                      value={coachSelections[slot]}
                      onChange={(event) => updateCoachSelection(slot, event.target.value)}
                      minH="2.75rem"
                      color="white"
                      bg="#0C1B2B"
                      borderColor="rgba(148,163,179,0.22)"
                      borderRadius="lg"
                      _hover={{ borderColor: "rgba(234,197,62,0.42)" }}
                      _focus={{ borderColor: "#EAC53E", boxShadow: "0 0 0 1px #EAC53E" }}
                      sx={{ "option": { color: "#07111D" } }}
                    >
                      {!coachSelections[slot] && <option value="">Selecione um integrante</option>}
                      {availableCoachPlayers.map((player) => (
                        <option key={player.value} value={player.value} disabled={coachSelections[otherSlot] === player.value}>
                          {player.nickname}
                        </option>
                      ))}
                    </Select>
                  </FormControl>
                );
              })}
            </Stack>
          </ModalBody>

          <ModalFooter gap={3} p={{ base: 4, sm: 5 }} borderTop="1px solid rgba(148,163,179,0.14)">
            <Button flex={{ base: 1, sm: "initial" }} minH="2.75rem" variant="ghost" color="#AAB8C5" isDisabled={savingCoaches} onClick={onCoachManagerClose}>
              Cancelar
            </Button>
            <Button
              flex={{ base: 1, sm: "initial" }}
              minH="2.75rem"
              isLoading={savingCoaches}
              isDisabled={savingCoaches}
              color="#07111D"
              bg="#EAC53E"
              onClick={() => void saveCoachAssignments()}
              _hover={{ bg: "#F5D75E" }}
            >
              Salvar alterações
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={isTeamModalOpen && (teamModalMode === "create" || canManageTeam)} onClose={onTeamModalClose} isCentered size="md">
        <ModalOverlay bg="blackAlpha.700" backdropFilter="blur(6px)" />
        <ModalContent p={0} sx={{ padding: "0 !important" }} mx={4} overflow="hidden" bg="#0B1D2D" color="white" border="1px solid rgba(234,197,62,0.22)" borderRadius="2xl">
          <ModalHeader borderBottom="1px solid rgba(148,163,179,0.14)">
            {teamModalMode === "create" ? "Criar time" : "Editar time"}
          </ModalHeader>
          <ModalCloseButton />
          <form id="team-form" onSubmit={handleSaveTeam}>
            <ModalBody py={5}>
              <Stack spacing={4}>
                <FormControl isRequired>
                  <FormLabel color="#C4CFD8">Nome do time</FormLabel>
                  <Input
                    value={teamName}
                    onChange={(event) => setTeamName(event.target.value)}
                    maxLength={100}
                    bg="rgba(255,255,255,0.04)"
                    borderColor="rgba(148,163,179,0.25)"
                    _hover={{ borderColor: "rgba(234,197,62,0.5)" }}
                    _focus={{ borderColor: "#EAC53E", boxShadow: "0 0 0 1px #EAC53E" }}
                  />
                </FormControl>
                <FormControl isRequired={teamModalMode === "create" || !team?.logo}>
                  <FormLabel color="#C4CFD8">Logo do time</FormLabel>
                  <Input
                    id="times-gamer-logo"
                    type="file"
                    accept="image/*"
                    display="none"
                    onChange={(event) => {
                      setLogoFile(event.target.files?.[0] ?? null);
                      event.currentTarget.value = "";
                    }}
                  />
                  <Button as="label" htmlFor="times-gamer-logo" leftIcon={<FiUpload />} variant="outline" color="#EAC53E" borderColor="rgba(234,197,62,0.35)" cursor="pointer" _hover={{ bg: "rgba(234,197,62,0.08)" }}>
                    Escolher imagem
                  </Button>
                  {logoFile && <Text mt={2} color="#AAB8C5" fontSize="xs" noOfLines={1}>{logoFile.name}</Text>}
                  {(logoPreview || (teamModalMode === "edit" ? team?.logo : null)) && (
                    <Image
                      mt={3}
                      src={logoPreview || team?.logo || undefined}
                      alt="Prévia da logo do time"
                      boxSize="4.5rem"
                      p={1}
                      objectFit="contain"
                      bg="rgba(255,255,255,0.04)"
                      border="1px solid rgba(148,163,179,0.16)"
                      borderRadius="xl"
                    />
                  )}
                </FormControl>
              </Stack>
            </ModalBody>
            <ModalFooter gap={3} borderTop="1px solid rgba(148,163,179,0.14)">
              <Button variant="ghost" color="#AAB8C5" onClick={onTeamModalClose}>Cancelar</Button>
              <Button type="submit" isLoading={savingTeam} color="#07111D" bg="#EAC53E" _hover={{ bg: "#F5D75E" }}>
                {teamModalMode === "create" ? "Criar time" : "Salvar alterações"}
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>

      <AlertDialog
        isOpen={Boolean(
          pendingDelete && (
            pendingDelete.kind === "team"
              ? canManageTeam
              : pendingDelete.kind === "member"
                ? canRemoveRosterMember(pendingDelete.member)
                : canManageCommission
          )
        )}
        leastDestructiveRef={cancelRef}
        onClose={() => setPendingDelete(null)}
        isCentered
      >
        <AlertDialogOverlay bg="blackAlpha.700" backdropFilter="blur(4px)">
          <AlertDialogContent mx={4} bg="#0B1D2D" color="white" border="1px solid rgba(148,163,179,0.2)" borderRadius="2xl">
            <AlertDialogHeader fontSize="lg" fontWeight="bold">
              {pendingDelete?.kind === "team"
                ? "Excluir time definitivamente?"
                : pendingDelete?.kind === "coach"
                  ? "Remover treinador"
                  : "Remover integrante?"}
            </AlertDialogHeader>
            <AlertDialogBody color="#AAB8C5">
              {pendingDelete?.kind === "team"
                ? "A exclusão será feita pelo endpoint existente e não poderá ser desfeita."
                : pendingDelete?.kind === "coach"
                  ? "Deseja retirar a função de treinador deste jogador? Ele continuará fazendo parte do elenco."
                  : `O vínculo de ${pendingDelete?.kind === "member" ? pendingDelete.member.player?.nickname || "um integrante" : "um integrante"} com este time será removido.`}
            </AlertDialogBody>
            <AlertDialogFooter gap={3}>
              <Button ref={cancelRef} variant="ghost" color="#AAB8C5" onClick={() => setPendingDelete(null)}>
                Cancelar
              </Button>
              <Button isLoading={deleting} color="white" bg="#A83E3E" onClick={handleDelete} _hover={{ bg: "#BF4848" }}>
                {pendingDelete?.kind === "team"
                  ? "Confirmar exclusão"
                  : pendingDelete?.kind === "coach"
                    ? "Remover"
                    : "Remover integrante"}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </SidebarGamer>
  );
};

export default TimesGamer;
