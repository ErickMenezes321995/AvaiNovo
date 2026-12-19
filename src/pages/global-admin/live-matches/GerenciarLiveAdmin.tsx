import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  AlertIcon,
  Avatar,
  Badge,
  Box,
  Button,
  Flex,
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
  Skeleton,
  Stack,
  Text,
  Tooltip,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { FaFutbol, FaYoutube } from "react-icons/fa";
import { FiArrowLeft, FiCheck, FiClock, FiExternalLink, FiFlag, FiMinus, FiPlus, FiSearch, FiVideo } from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";
import { api, isAxiosError } from "../../../API";
import Sidebar from "../../../components/Sidebar/Sidebar";
import {
  extractYouTubeVideoId,
  getFederationName,
  getMatchStatusKind,
  getRoundName,
  getStatusLabel,
  sameLiveId,
  type LiveGoal,
  type LiveEntityId,
  type LiveMatch,
  type LiveMembership,
  type LivePlayer,
  type LiveRound,
  type LiveTeam,
  type LiveTournament,
  type MatchStatusKind,
} from "./liveTypes";

type GoalSide = "home" | "away";

interface RecordedGoal {
  id: string;
  side: GoalSide;
  playerId: string | number;
  nickname: string;
  minute: number;
}

const panelProps = {
  bg: "linear-gradient(145deg, rgba(10, 30, 50, 0.98), rgba(6, 19, 33, 0.98))",
  border: "1px solid rgba(92, 139, 190, 0.2)",
  borderRadius: "16px",
  boxShadow: "0 14px 36px rgba(0, 0, 0, 0.14)",
} as const;

const asList = <T,>(data: unknown, endpoint: string): T[] => {
  if (!Array.isArray(data)) throw new Error(`A resposta de ${endpoint} não contém uma lista válida.`);
  return data as T[];
};

const getRequestError = (error: unknown, action: string) => {
  if (isAxiosError(error)) {
    const axiosResponse = (error as { response?: { status?: number; data?: { message?: string } } }).response;
    const status = axiosResponse?.status;
    const message = axiosResponse?.data?.message;
    if (status === 401) return "Sua sessão expirou. Entre novamente para continuar.";
    if (status === 403) return "A API não autorizou esta operação para sua conta.";
    if (status === 404) return "A partida ou os dados associados não foram encontrados.";
    if (message) return message;
    if (status) return `A API respondeu com erro HTTP ${status}.`;
  }
  return error instanceof Error ? error.message : `Não foi possível ${action}.`;
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "Data e horário não informados";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Data e horário não informados";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "full", timeStyle: "short" }).format(date);
};

const statusColors: Record<MatchStatusKind, { color: string; bg: string; border: string }> = {
  scheduled: { color: "#75CFFF", bg: "rgba(28, 168, 255, 0.1)", border: "rgba(28, 168, 255, 0.28)" },
  in_progress: { color: "#4ADE80", bg: "rgba(74, 222, 128, 0.1)", border: "rgba(74, 222, 128, 0.28)" },
  paused: { color: "#F5D75E", bg: "rgba(234, 197, 62, 0.1)", border: "rgba(234, 197, 62, 0.28)" },
  finished: { color: "#AAB8C5", bg: "rgba(148, 163, 179, 0.1)", border: "rgba(148, 163, 179, 0.22)" },
  cancelled: { color: "#FCA5A5", bg: "rgba(248, 113, 113, 0.1)", border: "rgba(248, 113, 113, 0.25)" },
  unknown: { color: "#AAB8C5", bg: "rgba(148, 163, 179, 0.1)", border: "rgba(148, 163, 179, 0.22)" },
};

const TeamScorePanel = ({
  team,
  goals,
}: {
  team?: LiveTeam;
  goals: RecordedGoal[];
}) => (
  <Stack align="center" spacing={3} minW={0} textAlign="center">
    {team?.logo ? (
      <Image src={team.logo} alt={`Escudo de ${team.name || "time"}`} boxSize={{ base: "76px", md: "112px" }} objectFit="contain" />
    ) : (
      <Avatar name={team?.name || "Time"} size={{ base: "xl", md: "2xl" }} borderRadius="16px" bg="#102A43" color="#FFD600" border="1px solid rgba(92, 139, 190, 0.26)" />
    )}
    <Text color="white" fontSize={{ base: "md", md: "lg" }} fontWeight="800" noOfLines={2}>{team?.name || "Time não informado"}</Text>
    {goals.length ? (
      <Stack spacing={1} align="center">
        {goals.map((goal) => <HStack key={goal.id} spacing={1.5} color="#DCE5EC" fontSize="sm"><Icon as={FaFutbol} color="#FFD600" /><Text>{goal.nickname}</Text><Text color="#FFD600" fontWeight="700">{goal.minute}'</Text></HStack>)}
      </Stack>
    ) : (
      <Text minH="20px" color="#8298B2" fontSize="xs">Autores dos gols não informados</Text>
    )}
  </Stack>
);

const GerenciarLiveAdmin = () => {
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const [match, setMatch] = useState<LiveMatch | null>(null);
  const [tournament, setTournament] = useState<LiveTournament | null>(null);
  const [round, setRound] = useState<LiveRound | null>(null);
  const [teams, setTeams] = useState<LiveTeam[]>([]);
  const [rosters, setRosters] = useState<Record<string, LivePlayer[]>>({});
  const [rosterLoading, setRosterLoading] = useState(false);
  const [rosterError, setRosterError] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [score1, setScore1] = useState("0");
  const [score2, setScore2] = useState("0");
  const [savingScore, setSavingScore] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [goalSide, setGoalSide] = useState<GoalSide>("home");
  const [goalSearch, setGoalSearch] = useState("");
  const [selectedPlayerId, setSelectedPlayerId] = useState("");
  const [goalMinute, setGoalMinute] = useState("");
  const [selectedGoalId, setSelectedGoalId] = useState("");
  const [savingGoal, setSavingGoal] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [savingYoutube, setSavingYoutube] = useState(false);
  const [previewVideoId, setPreviewVideoId] = useState<string | null>(null);
  const [testingVideo, setTestingVideo] = useState(false);
  const [removingGoal, setRemovingGoal] = useState(false);
  const { isOpen: isGoalOpen, onOpen: openGoal, onClose: closeGoal } = useDisclosure();
  const { isOpen: isRemoveGoalOpen, onOpen: openRemoveGoal, onClose: closeRemoveGoal } = useDisclosure();
  const { isOpen: isFinalizeOpen, onOpen: openFinalize, onClose: closeFinalize } = useDisclosure();

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setLoadError("");
      try {
        const [matchResponse, tournamentsResponse, roundsResponse, teamsResponse] = await Promise.all([
          api.get<LiveMatch>(`/api/matches/${encodeURIComponent(String(matchId))}`),
          api.get<unknown>("/api/tournaments"),
          api.get<unknown>("/api/rounds"),
          api.get<unknown>("/api/team"),
        ]);
        const selectedMatch = matchResponse.data;
        const tournaments = asList<LiveTournament>(tournamentsResponse.data, "/api/tournaments");
        const rounds = asList<LiveRound>(roundsResponse.data, "/api/rounds");
        const fetchedTeams = asList<LiveTeam>(teamsResponse.data, "/api/team");
        if (!selectedMatch) throw new Error("A partida solicitada não foi encontrada.");
        if (!active) return;
        setMatch(selectedMatch);
        setTournament(tournaments.find((item) => sameLiveId(item.id, selectedMatch.tournament_id)) ?? null);
        setRound(rounds.find((item) => sameLiveId(item.id, selectedMatch.round_id)) ?? null);
        setTeams(fetchedTeams);
        setScore1(String(selectedMatch.score_team1 ?? 0));
        setScore2(String(selectedMatch.score_team2 ?? 0));
        setYoutubeUrl(selectedMatch.Youtube_Url ?? "");
      } catch (error) {
        if (!active) return;
        const message = getRequestError(error, "Não foi possível carregar a partida.");
        setLoadError(message);
        toast({ title: "Não foi possível carregar a partida", description: message, status: "error", duration: 6000, isClosable: true });
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [matchId, toast]);

  const homeTeamId = match?.team1_id;
  const awayTeamId = match?.team2_id;

  useEffect(() => {
    if (homeTeamId === undefined || homeTeamId === null || awayTeamId === undefined || awayTeamId === null) return;
    let active = true;
    const loadRosters = async () => {
      setRosterLoading(true);
      setRosterError("");
      try {
        const [homeMembershipResponse, awayMembershipResponse, playersResponse] = await Promise.all([
          api.get<unknown>(`/api/team_memberships?team_id=${encodeURIComponent(String(homeTeamId))}`),
          api.get<unknown>(`/api/team_memberships?team_id=${encodeURIComponent(String(awayTeamId))}`),
          api.get<unknown>("/api/gamer"),
        ]);
        const homeMemberships = asList<LiveMembership>(homeMembershipResponse.data, "/api/team_memberships");
        const awayMemberships = asList<LiveMembership>(awayMembershipResponse.data, "/api/team_memberships");
        const players = asList<LivePlayer>(playersResponse.data, "/api/gamer");
        const playerById = new Map(players.map((player) => [String(player.id), player]));
        const toRoster = (memberships: LiveMembership[], teamId: LiveEntityId) => memberships
          .filter((membership) => sameLiveId(membership.team_id, teamId) && membership.left_at == null)
          .map((membership) => playerById.get(String(membership.player_id)))
          .filter((player): player is LivePlayer => Boolean(player));
        if (!active) return;
        setRosters({
          [String(homeTeamId)]: toRoster(homeMemberships, homeTeamId),
          [String(awayTeamId)]: toRoster(awayMemberships, awayTeamId),
        });
      } catch (error) {
        if (!active) return;
        const message = getRequestError(error, "Não foi possível carregar os integrantes dos times.");
        setRosterError(message);
        toast({ title: "Não foi possível carregar o elenco", description: message, status: "error", duration: 5000, isClosable: true });
      } finally {
        if (active) setRosterLoading(false);
      }
    };
    void loadRosters();
    return () => { active = false; };
  }, [awayTeamId, homeTeamId, toast]);

  const homeTeam = teams.find((team) => sameLiveId(team.id, match?.team1_id));
  const awayTeam = teams.find((team) => sameLiveId(team.id, match?.team2_id));
  const statusKind = getMatchStatusKind(match?.status);
  const statusStyle = statusColors[statusKind];
  const scoreEditable = Boolean(match && ["scheduled", "in_progress", "paused"].includes(statusKind));
  const parsedScore1 = Number(score1);
  const parsedScore2 = Number(score2);
  const validScore = score1.trim() !== "" && score2.trim() !== "" && Number.isInteger(parsedScore1) && parsedScore1 >= 0 && Number.isInteger(parsedScore2) && parsedScore2 >= 0;
  const hasPendingScore = Boolean(match && (parsedScore1 !== Number(match.score_team1 ?? 0) || parsedScore2 !== Number(match.score_team2 ?? 0)));
  const roster = useMemo(() => match ? rosters[String(goalSide === "home" ? match.team1_id : match.team2_id)] ?? [] : [], [goalSide, match, rosters]);
  const filteredRoster = useMemo(() => {
    const query = goalSearch.trim().toLocaleLowerCase("pt-BR");
    return roster.filter((player) => (player.nickname || `Jogador ${player.id}`).toLocaleLowerCase("pt-BR").includes(query));
  }, [goalSearch, roster]);
  const recordedGoals: RecordedGoal[] = (match?.goals ?? []).flatMap((goal: LiveGoal) => {
    const side: GoalSide | null = sameLiveId(goal.team_id, match?.team1_id)
      ? "home"
      : sameLiveId(goal.team_id, match?.team2_id)
        ? "away"
        : null;
    return side ? [{
      id: String(goal.id),
      side,
      playerId: goal.player_id,
      nickname: goal.player_nickname,
      minute: goal.minute,
    }] : [];
  });
  const goalsHome = recordedGoals.filter((goal) => goal.side === "home");
  const goalsAway = recordedGoals.filter((goal) => goal.side === "away");
  const winnerId = parsedScore1 > parsedScore2 ? match?.team1_id : parsedScore2 > parsedScore1 ? match?.team2_id : null;
  const winnerName = winnerId === null ? null : teams.find((team) => sameLiveId(team.id, winnerId))?.name ?? null;
  const currentYoutubeVideoId = extractYouTubeVideoId(youtubeUrl);
  const youtubeState = !youtubeUrl.trim() ? "Sem transmissão" : currentYoutubeVideoId ? "Link válido (prévia)" : "Link inválido";
  const activePlayerForGoal = roster.find((player) => String(player.id) === selectedPlayerId);

  const openRegisterGoal = (side: GoalSide) => {
    setGoalSide(side);
    setGoalSearch("");
    setSelectedPlayerId("");
    setGoalMinute("");
    openGoal();
  };

  const buildMatchPayload = (nextScore1: number, nextScore2: number, nextStatus: string, nextWinner: LiveMatch["winner_team_id"], nextYoutubeUrl: string | null = match?.Youtube_Url ?? null) => {
    if (!match) throw new Error("Partida não carregada.");
    return {
      round_id: match.round_id,
      tournament_id: match.tournament_id,
      team1_id: match.team1_id,
      team2_id: match.team2_id,
      scheduled_at: match.scheduled_at,
      location: match.location ?? null,
      score_team1: nextScore1,
      score_team2: nextScore2,
      status: nextStatus,
      winner_team_id: nextWinner,
      Youtube_Url: nextYoutubeUrl?.trim() || null,
    };
  };

  const persistMatch = async (nextScore1: number, nextScore2: number, nextStatus: string, nextWinner: LiveMatch["winner_team_id"], nextYoutubeUrl: string | null = match?.Youtube_Url ?? null) => {
    if (!match) throw new Error("Partida não carregada.");
    const payload = buildMatchPayload(nextScore1, nextScore2, nextStatus, nextWinner, nextYoutubeUrl);
    const response = await api.put<unknown>(`/api/matches/${encodeURIComponent(String(match.id))}`, payload);
    const responseMatch = response.data && typeof response.data === "object" && !Array.isArray(response.data)
      ? response.data as Partial<LiveMatch>
      : {};
    const saved = { ...match, ...payload, ...responseMatch };
    setMatch(saved);
    setScore1(String(saved.score_team1));
    setScore2(String(saved.score_team2));
    return saved;
  };

  const refreshCurrentMatch = async () => {
    if (!match || !matchId) throw new Error("Partida não carregada.");
    const response = await api.get<LiveMatch>(`/api/matches/${encodeURIComponent(matchId)}`);
    const refreshedMatch = response.data;
    setMatch(refreshedMatch);
    setScore1(String(refreshedMatch.score_team1 ?? 0));
    setScore2(String(refreshedMatch.score_team2 ?? 0));
    return refreshedMatch;
  };

  const saveScore = async () => {
    if (!match || !scoreEditable || !validScore || savingScore) return;
    setSavingScore(true);
    try {
      await persistMatch(parsedScore1, parsedScore2, match.status, match.winner_team_id ?? null);
      toast({ title: "Placar salvo", status: "success", duration: 3000, isClosable: true });
    } catch (error) {
      toast({ title: "Não foi possível salvar o placar", description: getRequestError(error, "salvar o placar"), status: "error", duration: 5000, isClosable: true });
    } finally {
      setSavingScore(false);
    }
  };

  const transitionStatus = async (nextStatus: "EM_ANDAMENTO") => {
    if (!match || !validScore || savingStatus) return;
    setSavingStatus(true);
    try {
      await persistMatch(parsedScore1, parsedScore2, nextStatus, null);
      toast({ title: nextStatus === "EM_ANDAMENTO" ? "Partida iniciada" : "Status atualizado", status: "success", duration: 3000, isClosable: true });
    } catch (error) {
      toast({ title: "Não foi possível atualizar o status", description: getRequestError(error, "atualizar o status"), status: "error", duration: 5000, isClosable: true });
    } finally {
      setSavingStatus(false);
    }
  };

  const finalizeMatch = async () => {
    if (!match || !validScore || finalizing) return;
    setFinalizing(true);
    try {
      let latestMatch = match;
      if (parsedScore1 !== Number(match.score_team1 ?? 0) || parsedScore2 !== Number(match.score_team2 ?? 0)) {
        latestMatch = await persistMatch(parsedScore1, parsedScore2, match.status, match.winner_team_id ?? null);
      }
      const finalWinner = parsedScore1 > parsedScore2 ? latestMatch.team1_id : parsedScore2 > parsedScore1 ? latestMatch.team2_id : null;
      await persistMatch(parsedScore1, parsedScore2, "FINALIZADO", finalWinner);
      closeFinalize();
      toast({ title: "Partida finalizada", description: finalWinner === null ? "Resultado definitivo registrado como empate." : `Vencedor: ${teams.find((team) => sameLiveId(team.id, finalWinner))?.name || "Time vencedor"}.`, status: "success", duration: 4000, isClosable: true });
    } catch (error) {
      toast({ title: hasPendingScore ? "Placar salvo, mas a partida não foi finalizada" : "Não foi possível finalizar a partida", description: getRequestError(error, "finalizar a partida"), status: "error", duration: 6000, isClosable: true });
    } finally {
      setFinalizing(false);
    }
  };

  const confirmGoal = async () => {
    const minute = Number(goalMinute);
    if (!match || !matchId || !scoreEditable || hasPendingScore || !validScore || !activePlayerForGoal || !goalMinute.trim() || !Number.isInteger(minute) || minute <= 0 || savingGoal) return;

    const teamId = goalSide === "home" ? match.team1_id : match.team2_id;
    setSavingGoal(true);
    try {
      const response = await api.post<LiveGoal>(
        `/api/matches/${encodeURIComponent(matchId)}/goals`,
        { team_id: teamId, player_id: activePlayerForGoal.id, minute }
      );

      try {
        await refreshCurrentMatch();
      } catch {
        const createdGoal = response.data;
        const nextScore1 = Number(match.score_team1 ?? 0) + (goalSide === "home" ? 1 : 0);
        const nextScore2 = Number(match.score_team2 ?? 0) + (goalSide === "away" ? 1 : 0);
        setMatch((current) => {
          if (!current) return current;
          const goals = current.goals ?? [];
          const hasGoal = goals.some((goal) => sameLiveId(goal.id, createdGoal.id));
          return {
            ...current,
            goals: hasGoal ? goals : [...goals, createdGoal],
            score_team1: nextScore1,
            score_team2: nextScore2,
          };
        });
        setScore1(String(nextScore1));
        setScore2(String(nextScore2));
      }

      closeGoal();
      setSelectedPlayerId("");
      setGoalMinute("");
      toast({ title: "Gol registrado e placar atualizado", status: "success", duration: 3500, isClosable: true });
    } catch (error) {
      toast({ title: "Não foi possível registrar o gol", description: getRequestError(error, "registrar o gol"), status: "error", duration: 5000, isClosable: true });
    } finally {
      setSavingGoal(false);
    }
  };

  const confirmRemoveGoal = async () => {
    if (!match || !matchId || !scoreEditable || hasPendingScore || !selectedGoalId || removingGoal) return;
    const goalToRemove = recordedGoals.find((goal) => goal.id === selectedGoalId && goal.side === goalSide);
    if (!goalToRemove) return;
    setRemovingGoal(true);
    try {
      await api.delete(`/api/matches/${encodeURIComponent(matchId)}/goals/${encodeURIComponent(goalToRemove.id)}`);

      try {
        await refreshCurrentMatch();
      } catch {
        const nextScore1 = Math.max(0, Number(match.score_team1 ?? 0) - (goalSide === "home" ? 1 : 0));
        const nextScore2 = Math.max(0, Number(match.score_team2 ?? 0) - (goalSide === "away" ? 1 : 0));
        setMatch((current) => current ? {
          ...current,
          goals: (current.goals ?? []).filter((goal) => !sameLiveId(goal.id, goalToRemove.id)),
          score_team1: nextScore1,
          score_team2: nextScore2,
        } : current);
        setScore1(String(nextScore1));
        setScore2(String(nextScore2));
      }

      closeRemoveGoal();
      setSelectedGoalId("");
      toast({ title: "Gol removido e placar atualizado", status: "success", duration: 3500, isClosable: true });
    } catch (error) {
      toast({ title: "Não foi possível remover o gol", description: getRequestError(error, "remover o gol"), status: "error", duration: 5000, isClosable: true });
    } finally {
      setRemovingGoal(false);
    }
  };

  const saveYoutubeLink = async () => {
    if (!match || savingYoutube) return;
    const nextUrl = youtubeUrl.trim();
    const videoId = extractYouTubeVideoId(nextUrl);
    if (!videoId) {
      toast({ title: "Link inválido", description: "Informe uma URL válida do YouTube antes de salvar.", status: "warning", duration: 4000, isClosable: true });
      return;
    }

    setSavingYoutube(true);
    try {
      const savedMatch = await persistMatch(
        Number(match.score_team1 ?? 0),
        Number(match.score_team2 ?? 0),
        match.status,
        match.winner_team_id ?? null,
        nextUrl
      );
      setYoutubeUrl(savedMatch.Youtube_Url ?? nextUrl);
      setPreviewVideoId(videoId);
      toast({ title: "Transmissão salva", status: "success", duration: 3500, isClosable: true });
    } catch (error) {
      toast({ title: "Não foi possível salvar a transmissão", description: getRequestError(error, "salvar a URL do YouTube"), status: "error", duration: 5000, isClosable: true });
    } finally {
      setSavingYoutube(false);
    }
  };

  const testYoutubeLink = () => {
    setTestingVideo(true);
    const videoId = extractYouTubeVideoId(youtubeUrl);
    if (!videoId) {
      setPreviewVideoId(null);
      toast({ title: "Link inválido", description: "Use um endereço válido do YouTube para visualizar a prévia.", status: "warning", duration: 4000, isClosable: true });
    } else {
      setPreviewVideoId(videoId);
      toast({ title: "Prévia pronta", description: "A transmissão ainda não foi salva no cadastro da partida.", status: "info", duration: 4000, isClosable: true });
    }
    setTestingVideo(false);
  };

  const controlButton = (label: string, onClick: () => void, color: string, loadingState = false) => (
    <Button w="full" color={color === "#4ADE80" ? "#061321" : "#FCA5A5"} bg={color === "#4ADE80" ? color : "transparent"} border="1px solid" borderColor={color} _hover={{ bg: color === "#4ADE80" ? "#6EE7B7" : "rgba(248, 113, 113, 0.1)" }} onClick={onClick} isLoading={loadingState}>
      {label}
    </Button>
  );

  return (
    <Sidebar>
      <Box maxW="1500px" mx="auto" py={{ base: 5, md: 8 }} color="white">
        <Flex align={{ base: "flex-start", md: "center" }} justify="space-between" gap={4} mb={6} direction={{ base: "column", md: "row" }}>
          <Box>
            <Button variant="ghost" size="sm" color="#AAB8C5" leftIcon={<FiArrowLeft />} onClick={() => navigate("/admin/live")} _hover={{ color: "#FFD600", bg: "rgba(255, 214, 0, 0.08)" }}>
              Central de transmissões
            </Button>
            <Heading mt={2} color="white" fontSize={{ base: "2xl", md: "3xl" }}>Gerenciar partida</Heading>
            <Text mt={2} color="#AAB8C5">{tournament?.description || (match ? `Campeonato ${match.tournament_id}` : "Carregando campeonato")}</Text>
            <HStack mt={2} spacing={3} flexWrap="wrap" color="#91A8C2" fontSize="sm">
              <Text>{getRoundName(round)}</Text>
              <Text color="#536B86">•</Text>
              <Text>{getFederationName(tournament)}</Text>
              {match && <><Text color="#536B86">•</Text><Text>{formatDateTime(match.scheduled_at)}</Text></>}
            </HStack>
          </Box>
          <Button as="a" href={match ? `/live/${encodeURIComponent(String(match.id))}` : undefined} target="_blank" rel="noopener noreferrer" variant="outline" color="#FFD600" borderColor="rgba(255, 214, 0, 0.52)" leftIcon={<FiExternalLink />} isDisabled={!match} _hover={{ bg: "rgba(255, 214, 0, 0.08)" }}>
            Ver página pública
          </Button>
        </Flex>

        {loading ? (
          <Stack spacing={4}><Skeleton h="300px" borderRadius="16px" startColor="#102A43" endColor="#0A1E32" /><Skeleton h="260px" borderRadius="16px" startColor="#102A43" endColor="#0A1E32" /></Stack>
        ) : loadError || !match ? (
          <Alert status="error" borderRadius="14px" bg="rgba(248, 113, 113, 0.1)" color="#FCA5A5" border="1px solid rgba(248, 113, 113, 0.25)">
            <AlertIcon color="#F87171" />{loadError || "Partida não encontrada."}
          </Alert>
        ) : (
          <Stack spacing={5}>
            <Box p={{ base: 4, md: 6 }} {...panelProps}>
              <Flex align="center" justify="space-between" gap={3} mb={{ base: 5, md: 7 }}>
                <HStack spacing={3}><Icon as={FiFlag} boxSize={5} color="#FFD600" /><Heading color="white" fontSize="lg">Placar da partida</Heading></HStack>
                <Badge px={3} py={1.5} border="1px solid" borderColor={statusStyle.border} bg={statusStyle.bg} color={statusStyle.color} borderRadius="full" textTransform="none">{getStatusLabel(statusKind, match.status)}</Badge>
              </Flex>

              <Grid templateColumns={{ base: "1fr", xl: "1fr minmax(300px, 0.9fr) 1fr" }} gap={{ base: 6, xl: 4 }} alignItems="center">
                <TeamScorePanel
                  team={homeTeam}
                  goals={goalsHome}
                />
                <Stack align="center" spacing={4}>
                  <Text color="#8394A5" fontSize="xs" fontWeight="700" letterSpacing="0.12em" textTransform="uppercase">Placar</Text>
                  <HStack spacing={{ base: 2, md: 3 }}>
                    <HStack spacing={{ base: 1, md: 2 }}>
                      <Tooltip label="Remover gol"><IconButton aria-label="Remover gol do mandante" icon={<FiMinus />} size="sm" variant="outline" color="#9CC7E8" borderColor="rgba(156, 199, 232, 0.45)" isDisabled={!scoreEditable || hasPendingScore || goalsHome.length === 0 || removingGoal} onClick={() => { setGoalSide("home"); setSelectedGoalId(""); openRemoveGoal(); }} /></Tooltip>
                      <Input aria-label="Placar do mandante" type="number" min={0} step={1} value={score1} onChange={(event) => setScore1(event.target.value)} isDisabled={!scoreEditable} w={{ base: "52px", md: "64px" }} h={{ base: "54px", md: "64px" }} px={1} border="1px solid rgba(255, 214, 0, 0.24)" borderRadius="12px" bg="#061321" color="white" textAlign="center" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="800" />
                      <Tooltip label="Registrar gol"><IconButton aria-label="Registrar gol do mandante" icon={<FiPlus />} size="sm" variant="outline" color="#FFD600" borderColor="rgba(255, 214, 0, 0.65)" isDisabled={!scoreEditable || hasPendingScore || savingGoal} onClick={() => openRegisterGoal("home")} /></Tooltip>
                    </HStack>
                    <Text color="#8298B2" fontSize="2xl" fontWeight="700">×</Text>
                    <HStack spacing={{ base: 1, md: 2 }}>
                      <Tooltip label="Remover gol"><IconButton aria-label="Remover gol do visitante" icon={<FiMinus />} size="sm" variant="outline" color="#9CC7E8" borderColor="rgba(156, 199, 232, 0.45)" isDisabled={!scoreEditable || hasPendingScore || goalsAway.length === 0 || removingGoal} onClick={() => { setGoalSide("away"); setSelectedGoalId(""); openRemoveGoal(); }} /></Tooltip>
                      <Input aria-label="Placar do visitante" type="number" min={0} step={1} value={score2} onChange={(event) => setScore2(event.target.value)} isDisabled={!scoreEditable} w={{ base: "52px", md: "64px" }} h={{ base: "54px", md: "64px" }} px={1} border="1px solid rgba(255, 214, 0, 0.24)" borderRadius="12px" bg="#061321" color="white" textAlign="center" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="800" />
                      <Tooltip label="Registrar gol"><IconButton aria-label="Registrar gol do visitante" icon={<FiPlus />} size="sm" variant="outline" color="#FFD600" borderColor="rgba(255, 214, 0, 0.65)" isDisabled={!scoreEditable || hasPendingScore || savingGoal} onClick={() => openRegisterGoal("away")} /></Tooltip>
                    </HStack>
                  </HStack>
                  <HStack spacing={2}>
                    <Button color="#061321" bg="#FFD600" _hover={{ bg: "#FFE45E" }} onClick={saveScore} isLoading={savingScore} isDisabled={!scoreEditable || !validScore || !hasPendingScore}>Salvar placar</Button>
                  </HStack>
                  <Text color="#8298B2" fontSize="xs" textAlign="center">O placar é atualizado junto com os gols registrados.</Text>
                </Stack>
                <TeamScorePanel
                  team={awayTeam}
                  goals={goalsAway}
                />
              </Grid>
            </Box>

            {rosterError && <Alert status="warning" borderRadius="12px" bg="rgba(245, 215, 94, 0.08)" color="#F5D75E" border="1px solid rgba(245, 215, 94, 0.2)"><AlertIcon color="#F5D75E" />{rosterError}</Alert>}

            <Grid templateColumns={{ base: "1fr", xl: "minmax(0, 1.85fr) minmax(300px, 1fr)" }} gap={5}>
              <Box p={{ base: 4, md: 5 }} {...panelProps}>
                <Flex align="center" justify="space-between" gap={3} mb={4}>
                  <HStack spacing={2.5}><Icon as={FaYoutube} boxSize={5} color="#F87171" /><Heading color="white" fontSize="lg">Transmissão do YouTube</Heading></HStack>
                  <Badge color={youtubeState === "Link inválido" ? "#FCA5A5" : youtubeState === "Sem transmissão" ? "#AAB8C5" : "#F5D75E"} bg={youtubeState === "Link inválido" ? "rgba(248, 113, 113, 0.1)" : "rgba(148, 163, 179, 0.08)"} borderRadius="full" px={3} py={1} textTransform="none">{youtubeState}</Badge>
                </Flex>
                <Grid templateColumns={{ base: "1fr", lg: "minmax(0, 1.15fr) minmax(250px, 0.85fr)" }} gap={4} alignItems="start">
                  <Box overflow="hidden" borderRadius="12px" border="1px solid rgba(92, 139, 190, 0.18)" bg="#061321" aspectRatio={16 / 9}>
                    {previewVideoId ? (
                      <Box as="iframe" title="Prévia da transmissão do YouTube" src={`https://www.youtube.com/embed/${previewVideoId}`} w="full" h="full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
                    ) : (
                      <Flex h="full" direction="column" align="center" justify="center" gap={3} color="#8298B2" textAlign="center" px={4}>
                        <Icon as={FiVideo} boxSize={8} color="#5B7798" />
                        <Text fontSize="sm">Nenhuma transmissão configurada.</Text>
                      </Flex>
                    )}
                  </Box>
                  <Stack spacing={3}>
                    <Box>
                      <Text mb={1.5} color="#AAB8C5" fontSize="sm" fontWeight="600">Link da transmissão</Text>
                      <InputGroup>
                        <InputLeftElement><Icon as={FiVideo} color="#8298B2" /></InputLeftElement>
                        <Input value={youtubeUrl} onChange={(event) => { setYoutubeUrl(event.target.value); setPreviewVideoId(null); }} placeholder="https://www.youtube.com/watch?v=..." color="#F5F7FA" bg="#061321" borderColor="rgba(92, 139, 190, 0.28)" _focus={{ borderColor: "#FFD600", boxShadow: "0 0 0 1px #FFD600" }} />
                      </InputGroup>
                    </Box>
                    <HStack spacing={2} flexWrap="wrap">
                      <Button size="sm" variant="outline" color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.35)" onClick={testYoutubeLink} isLoading={testingVideo}>Testar transmissão</Button>
                      {!match?.Youtube_Url?.trim() ? (
                        <Button size="sm" color="#061321" bg="#FFD600" onClick={() => void saveYoutubeLink()} isLoading={savingYoutube} isDisabled={savingYoutube || !currentYoutubeVideoId}>Salvar link</Button>
                      ) : (
                        <Button size="sm" variant="outline" color="#FFD600" borderColor="rgba(255, 214, 0, 0.45)" onClick={() => void saveYoutubeLink()} isLoading={savingYoutube} isDisabled={savingYoutube || !currentYoutubeVideoId}>Atualizar link</Button>
                      )}
                      <Button size="sm" variant="outline" color="#FCA5A5" borderColor="rgba(248, 113, 113, 0.4)" isDisabled title="A API atual não possui contrato para remover links de transmissão">Remover link</Button>
                    </HStack>
                    <Text color="#8298B2" fontSize="xs">A prévia aceita somente links válidos de youtube.com ou youtu.be. O endereço testado não é salvo no cadastro da partida.</Text>
                  </Stack>
                </Grid>
              </Box>

              <Box p={{ base: 4, md: 5 }} {...panelProps}>
                <HStack spacing={2.5} mb={4}><Icon as={FiFlag} boxSize={5} color="#FFD600" /><Heading color="white" fontSize="lg">Controle da partida</Heading></HStack>
                <Stack spacing={3}>
                  <HStack justify="space-between" p={3} bg="rgba(3, 19, 33, 0.72)" borderRadius="12px">
                    <Text color="#AAB8C5" fontSize="sm">Status atual</Text>
                    <Badge px={2.5} py={1} border="1px solid" borderColor={statusStyle.border} bg={statusStyle.bg} color={statusStyle.color} borderRadius="full" textTransform="none">{getStatusLabel(statusKind, match.status)}</Badge>
                  </HStack>
                  {statusKind === "scheduled" && controlButton("Iniciar partida", () => void transitionStatus("EM_ANDAMENTO"), "#4ADE80", savingStatus)}
                  {statusKind === "in_progress" && controlButton("Finalizar partida", openFinalize, "#F87171")}
                  {statusKind === "paused" && controlButton("Retomar partida", () => void transitionStatus("EM_ANDAMENTO"), "#4ADE80", savingStatus)}
                  {statusKind === "finished" && (
                    <Box p={3} bg="rgba(74, 222, 128, 0.08)" border="1px solid rgba(74, 222, 128, 0.2)" borderRadius="12px">
                      <Text color="#4ADE80" fontWeight="700">Resultado definitivo</Text>
                      <Text mt={1} color="#DCE5EC" fontSize="sm">{winnerName ? `Vencedor: ${winnerName}` : "Partida finalizada em empate."}</Text>
                      <Text mt={1} color="#AAB8C5" fontSize="sm">{match.score_team1} × {match.score_team2}</Text>
                    </Box>
                  )}
                  {statusKind === "cancelled" && <Text color="#FCA5A5" fontSize="sm">Partida cancelada. O placar não pode ser alterado.</Text>}
                  {statusKind === "unknown" && <Text color="#AAB8C5" fontSize="sm">O status retornado pela API não possui uma ação de gerenciamento compatível.</Text>}
                  {statusKind !== "in_progress" && statusKind !== "scheduled" && statusKind !== "paused" && statusKind !== "finished" && statusKind !== "cancelled" && <Text color="#8298B2" fontSize="xs">Estados de pausa não são alterados porque não há contrato de pausa disponível.</Text>}
                  {statusKind === "in_progress" && <Text color="#8298B2" fontSize="xs">A API atual não disponibiliza uma ação de pausa para a partida.</Text>}
                </Stack>
              </Box>
            </Grid>
          </Stack>
        )}
      </Box>

      <Modal isOpen={isGoalOpen} onClose={closeGoal} size="md" isCentered>
        <ModalOverlay bg="rgba(1, 8, 18, 0.78)" />
        <ModalContent p={0} mx={3} bg="#0A1E32" color="#F5F7FA" border="1px solid rgba(92, 139, 190, 0.3)" borderRadius="16px" overflow="hidden">
          <ModalHeader p={4} borderBottom="1px solid rgba(92, 139, 190, 0.18)">
            <HStack spacing={3}>
              <Avatar name={(goalSide === "home" ? homeTeam : awayTeam)?.name || "Time"} src={(goalSide === "home" ? homeTeam : awayTeam)?.logo || undefined} size="md" borderRadius="12px" bg="#102A43" />
              <Box><Text color="white" fontWeight="800">Registrar gol</Text><Text mt={0.5} color="#AAB8C5" fontSize="sm">{(goalSide === "home" ? homeTeam : awayTeam)?.name || "Time"}</Text></Box>
            </HStack>
          </ModalHeader>
          <ModalCloseButton color="#AAB8C5" />
          <ModalBody p={4}>
            <Text mb={3} color="white" fontWeight="700">Quem marcou o gol?</Text>
            <InputGroup mb={3}>
              <InputLeftElement><Icon as={FiSearch} color="#8298B2" /></InputLeftElement>
              <Input value={goalSearch} onChange={(event) => setGoalSearch(event.target.value)} placeholder="Buscar jogador" color="#F5F7FA" bg="#061321" borderColor="rgba(92, 139, 190, 0.28)" />
            </InputGroup>
            <Stack maxH="260px" overflowY="auto" spacing={2} pr={1}>
              {rosterLoading ? <Skeleton h="52px" borderRadius="10px" startColor="#102A43" endColor="#061321" /> : rosterError ? <Text color="#FCA5A5" fontSize="sm">Não foi possível carregar os integrantes deste time.</Text> : filteredRoster.length ? filteredRoster.map((player) => {
                const playerId = String(player.id);
                const nickname = player.nickname?.trim() || `Jogador ${player.id}`;
                const selected = selectedPlayerId === playerId;
                return (
                  <Button key={playerId} justifyContent="space-between" h="auto" minH="58px" p={2.5} variant="outline" whiteSpace="normal" color="white" borderColor={selected ? "#FFD600" : "rgba(92, 139, 190, 0.2)"} bg={selected ? "rgba(255, 214, 0, 0.08)" : "rgba(3, 19, 33, 0.5)"} onClick={() => setSelectedPlayerId(playerId)} _hover={{ borderColor: "#FFD600" }}>
                    <HStack minW={0} spacing={3}>
                      <Avatar name={nickname} src={player.avatar || undefined} size="sm" bg="#132A3E" color="#FFD600" />
                      <Text noOfLines={1}>{nickname}</Text>
                    </HStack>
                    <Flex align="center" justify="center" boxSize="22px" borderRadius="full" border="1px solid" borderColor={selected ? "#FFD600" : "rgba(130, 152, 178, 0.55)"} bg={selected ? "#FFD600" : "transparent"} color="#061321">
                      {selected && <Icon as={FiCheck} boxSize={3.5} />}
                    </Flex>
                  </Button>
                );
              }) : <Text py={4} color="#8298B2" textAlign="center" fontSize="sm">Nenhum integrante ativo corresponde à pesquisa.</Text>}
            </Stack>
            <Text mt={2} color="#8298B2" fontSize="xs">A lista considera os vínculos ativos do time; a API não fornece escalação específica desta partida.</Text>
            <Box mt={4}>
              <Text mb={1.5} color="white" fontSize="sm" fontWeight="700">Minuto do gol</Text>
              <InputGroup>
                <InputLeftElement><Icon as={FiClock} color="#FFD600" /></InputLeftElement>
                <Input type="number" min={1} step={1} value={goalMinute} onChange={(event) => setGoalMinute(event.target.value)} placeholder="Ex.: 12" color="#F5F7FA" bg="#061321" borderColor="rgba(92, 139, 190, 0.28)" />
              </InputGroup>
            </Box>
          </ModalBody>
          <ModalFooter p={4} gap={3} borderTop="1px solid rgba(92, 139, 190, 0.18)">
            <Button variant="outline" color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.32)" onClick={closeGoal} isDisabled={savingGoal}>Cancelar</Button>
            <Button color="#061321" bg="#FFD600" _hover={{ bg: "#FFE45E" }} onClick={() => void confirmGoal()} isLoading={savingGoal} isDisabled={!activePlayerForGoal || !goalMinute.trim() || !Number.isInteger(Number(goalMinute)) || Number(goalMinute) <= 0 || !scoreEditable || hasPendingScore || !validScore}>Confirmar gol</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={isRemoveGoalOpen} onClose={closeRemoveGoal} size="sm" isCentered>
        <ModalOverlay bg="rgba(1, 8, 18, 0.78)" />
        <ModalContent p={0} mx={3} bg="#0A1E32" color="#F5F7FA" border="1px solid rgba(92, 139, 190, 0.3)" borderRadius="16px">
          <ModalHeader p={4} borderBottom="1px solid rgba(92, 139, 190, 0.18)">Remover gol</ModalHeader>
          <ModalCloseButton color="#AAB8C5" />
          <ModalBody p={4}>
            {recordedGoals.filter((goal) => goal.side === goalSide).length ? (
              <Stack spacing={2}>{recordedGoals.filter((goal) => goal.side === goalSide).map((goal) => (
                <Button key={goal.id} justifyContent="space-between" variant="outline" color="white" borderColor={selectedGoalId === goal.id ? "#FFD600" : "rgba(92, 139, 190, 0.25)"} onClick={() => setSelectedGoalId(goal.id)}>
                  <HStack><Icon as={FaFutbol} color="#FFD600" /><Text>{goal.nickname} — {goal.minute}'</Text></HStack>{selectedGoalId === goal.id && <Icon as={FiCheck} color="#FFD600" />}
                </Button>
              ))}</Stack>
            ) : <Text color="#AAB8C5" fontSize="sm">Nenhum gol registrado para este time.</Text>}
          </ModalBody>
          <ModalFooter p={4} gap={3} borderTop="1px solid rgba(92, 139, 190, 0.18)">
            <Button variant="outline" color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.32)" onClick={closeRemoveGoal} isDisabled={removingGoal}>Cancelar</Button>
            <Button color="white" bg="#9F2632" _hover={{ bg: "#B42332" }} onClick={() => void confirmRemoveGoal()} isLoading={removingGoal} isDisabled={!selectedGoalId || !scoreEditable || hasPendingScore}>Remover gol</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={isFinalizeOpen} onClose={closeFinalize} size="lg" isCentered closeOnOverlayClick={!finalizing}>
        <ModalOverlay bg="rgba(1, 8, 18, 0.78)" />
        <ModalContent p={0} mx={3} bg="#0A1E32" color="#F5F7FA" border="1px solid rgba(92, 139, 190, 0.3)" borderRadius="16px">
          <ModalHeader p={4} borderBottom="1px solid rgba(92, 139, 190, 0.18)">Finalizar partida</ModalHeader>
          <ModalCloseButton color="#AAB8C5" isDisabled={finalizing} />
          <ModalBody p={4}>
            <Grid templateColumns="1fr auto 1fr" gap={3} alignItems="center" p={4} bg="#061321" borderRadius="12px">
              <Stack align="center" minW={0}>
                <Avatar name={homeTeam?.name || "Mandante"} src={homeTeam?.logo || undefined} size="md" borderRadius="10px" bg="#102A43" />
                <Text color="white" fontSize="sm" fontWeight="700" textAlign="center" noOfLines={2}>{homeTeam?.name || "Mandante"}</Text>
              </Stack>
              <Text color="#FFD600" fontSize="xl" fontWeight="900" whiteSpace="nowrap">{parsedScore1} × {parsedScore2}</Text>
              <Stack align="center" minW={0}>
                <Avatar name={awayTeam?.name || "Visitante"} src={awayTeam?.logo || undefined} size="md" borderRadius="10px" bg="#102A43" />
                <Text color="white" fontSize="sm" fontWeight="700" textAlign="center" noOfLines={2}>{awayTeam?.name || "Visitante"}</Text>
              </Stack>
            </Grid>
            <Text mt={4} color="#DCE5EC">Deseja finalizar esta partida e registrar o resultado definitivo?</Text>
            {winnerName && <Text mt={2} color="#4ADE80" fontSize="sm" fontWeight="700">Vencedor: {winnerName}</Text>}
            {hasPendingScore && <Alert mt={3} status="info" borderRadius="10px" bg="rgba(28, 168, 255, 0.08)" color="#A9DFFF" fontSize="sm"><AlertIcon color="#75CFFF" />O placar pendente será salvo antes de finalizar.</Alert>}
          </ModalBody>
          <ModalFooter p={4} gap={3} borderTop="1px solid rgba(92, 139, 190, 0.18)">
            <Button variant="outline" color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.32)" onClick={closeFinalize} isDisabled={finalizing}>Cancelar</Button>
            <Button color="white" bg="#9F2632" _hover={{ bg: "#B42332" }} onClick={() => void finalizeMatch()} isLoading={finalizing} isDisabled={!validScore}>Confirmar finalização</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Sidebar>
  );
};

export default GerenciarLiveAdmin;
