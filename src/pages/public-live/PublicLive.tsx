import { useCallback, useEffect, useMemo, useState } from "react";
import { Global } from "@emotion/react";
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
  Image,
  Skeleton,
  Stack,
  Text,
  useToast,
} from "@chakra-ui/react";
import { FaFutbol } from "react-icons/fa";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCalendar,
  FiExternalLink,
  FiRefreshCw,
  FiShare2,
  FiVideo,
} from "react-icons/fi";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../../API";
import {
  extractYouTubeVideoId,
  getMatchStatusKind,
  getRoundName,
  getStatusLabel,
  sameLiveId,
  type LiveGoal,
  type LiveMatch,
  type LiveRound,
  type LiveTeam,
  type LiveTournament,
  type MatchStatusKind,
} from "../global-admin/live-matches/liveTypes";

const cardProps = {
  bg: "linear-gradient(145deg, rgba(10, 30, 50, 0.98), rgba(6, 19, 33, 0.98))",
  border: "1px solid rgba(92, 139, 190, 0.2)",
  borderRadius: "18px",
  boxShadow: "0 14px 36px rgba(0, 0, 0, 0.16)",
} as const;

const statusColors: Record<MatchStatusKind, { color: string; bg: string; border: string }> = {
  scheduled: { color: "#75CFFF", bg: "rgba(28, 168, 255, 0.1)", border: "rgba(28, 168, 255, 0.28)" },
  in_progress: { color: "#4ADE80", bg: "rgba(74, 222, 128, 0.1)", border: "rgba(74, 222, 128, 0.28)" },
  paused: { color: "#F5D75E", bg: "rgba(234, 197, 62, 0.1)", border: "rgba(234, 197, 62, 0.28)" },
  finished: { color: "#AAB8C5", bg: "rgba(148, 163, 179, 0.1)", border: "rgba(148, 163, 179, 0.22)" },
  cancelled: { color: "#FCA5A5", bg: "rgba(248, 113, 113, 0.1)", border: "rgba(248, 113, 113, 0.25)" },
  unknown: { color: "#AAB8C5", bg: "rgba(148, 163, 179, 0.1)", border: "rgba(148, 163, 179, 0.22)" },
};

const readList = <T,>(value: unknown, endpoint: string): T[] => {
  if (!Array.isArray(value)) throw new Error(`Resposta inválida de ${endpoint}`);
  return value as T[];
};

const fetchJson = async (endpoint: string, signal: AbortSignal): Promise<unknown> => {
  const response = await apiFetch(endpoint, { signal });
  if (!response.ok) throw new Error("Falha ao consultar " + endpoint);
  return response.json();
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "Data e horário não informados";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Data e horário não informados";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "full", timeStyle: "short" }).format(date);
};

const TeamDisplay = ({ team, label, goals = [] }: { team?: LiveTeam; label: string; goals?: LiveGoal[] }) => {
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => setLogoFailed(false), [team?.id, team?.logo]);

  return (
    <Stack minW={0} align="center" spacing={{ base: 2, md: 3 }} textAlign="center">
      {team?.logo && !logoFailed ? (
        <Image
          src={team.logo}
          alt={`Escudo de ${team.name || label}`}
          boxSize={{ base: "58px", sm: "72px", md: "92px" }}
          objectFit="contain"
          onError={() => setLogoFailed(true)}
        />
      ) : (
        <Avatar name={team?.name || label} size={{ base: "lg", md: "2xl" }} bg="#102A43" color="#FFD600" border="1px solid rgba(92, 139, 190, 0.26)" />
      )}
      <Box minW={0} w="full">
        <Text color="#8298B2" fontSize="xs" fontWeight="700" letterSpacing="0.08em" textTransform="uppercase">
          {label}
        </Text>
        <Text mt={1} color="white" fontSize={{ base: "sm", md: "lg" }} fontWeight="800" noOfLines={2}>
          {team?.name || "Time não informado"}
        </Text>
        {goals.length > 0 && (
          <Stack mt={2} spacing={1} align="center">
            {goals.map((goal) => (
              <HStack key={String(goal.id)} spacing={1.5} color="#DCE5EC" fontSize="xs">
                <Icon as={FaFutbol} color="#FFD600" />
                <Text noOfLines={1}>{goal.player_nickname}</Text>
                <Text color="#FFD600" fontWeight="700">{goal.minute}'</Text>
              </HStack>
            ))}
          </Stack>
        )}
      </Box>
    </Stack>
  );
};

const PublicLive = () => {
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const [match, setMatch] = useState<LiveMatch | null>(null);
  const [round, setRound] = useState<LiveRound | null>(null);
  const [tournament, setTournament] = useState<LiveTournament | null>(null);
  const [teams, setTeams] = useState<LiveTeam[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const load = async () => {
      setLoading(true);
      setNotFound(false);
      setLoadError(false);
      setMatch(null);
      setRound(null);
      setTournament(null);
      setTeams([]);
      try {
        const [matchesData, roundsData, teamsData] = await Promise.all([
          fetchJson("/api/matches/active", controller.signal),
          fetchJson("/api/rounds/active", controller.signal),
          fetchJson("/api/team/active", controller.signal),
        ]);
        const matches = readList<LiveMatch>(matchesData, "/api/matches/active");
        const rounds = readList<LiveRound>(roundsData, "/api/rounds/active");
        const fetchedTeams = readList<LiveTeam>(teamsData, "/api/team/active");
        const selectedMatch = matches.find((item) => sameLiveId(item.id, matchId));
        if (!active) return;

        if (!selectedMatch) {
          setNotFound(true);
          return;
        }

        setMatch(selectedMatch);
        setRound(rounds.find((item) => sameLiveId(item.id, selectedMatch.round_id)) ?? null);
        setTeams(fetchedTeams);

        // O torneio é complementar: a transmissão continua acessível mesmo se
        // a API não disponibilizar os metadados do campeonato publicamente.
        try {
          const tournamentData = await fetchJson(
            `/api/tournaments?tournament_id=${encodeURIComponent(String(selectedMatch.tournament_id))}`,
            controller.signal
          );
          const tournaments = readList<LiveTournament>(tournamentData, "/api/tournaments");
          if (active) {
            setTournament(tournaments.find((item) => sameLiveId(item.id, selectedMatch.tournament_id)) ?? null);
          }
        } catch {
          if (active) setTournament(null);
        }
      } catch {
        if (active && !controller.signal.aborted) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    if (!matchId || !matchId.trim()) {
      setNotFound(true);
      setLoading(false);
    } else {
      void load();
    }

    return () => {
      active = false;
      controller.abort();
    };
  }, [matchId]);

  const matchStatus = getMatchStatusKind(match?.status);
  const shouldPoll = Boolean(match && ["scheduled", "in_progress", "paused"].includes(matchStatus));

  useEffect(() => {
    if (!matchId || !shouldPoll) return;
    let active = true;
    let requestController: AbortController | null = null;

    const refreshMatch = async () => {
      requestController?.abort();
      requestController = new AbortController();
      try {
        const matchesData = await fetchJson("/api/matches/active", requestController.signal);
        const matches = readList<LiveMatch>(matchesData, "/api/matches/active");
        const latestMatch = matches.find((item) => sameLiveId(item.id, matchId));
        if (active && latestMatch) setMatch(latestMatch);
      } catch {
        // A falha transitória de atualização mantém na tela o último dado válido.
      }
    };

    const timer = window.setInterval(() => void refreshMatch(), 15000);
    return () => {
      active = false;
      window.clearInterval(timer);
      requestController?.abort();
    };
  }, [matchId, shouldPoll]);

  const homeTeam = useMemo(
    () => teams.find((team) => sameLiveId(team.id, match?.team1_id)),
    [match?.team1_id, teams]
  );
  const awayTeam = useMemo(
    () => teams.find((team) => sameLiveId(team.id, match?.team2_id)),
    [match?.team2_id, teams]
  );
  const homeGoals = useMemo(
    () => (match?.goals ?? []).filter((goal) => sameLiveId(goal.team_id, match?.team1_id)),
    [match?.goals, match?.team1_id]
  );
  const awayGoals = useMemo(
    () => (match?.goals ?? []).filter((goal) => sameLiveId(goal.team_id, match?.team2_id)),
    [match?.goals, match?.team2_id]
  );
  const savedYouTubeUrl: string | null = match?.Youtube_Url?.trim() || null;
  const youtubeVideoId = savedYouTubeUrl ? extractYouTubeVideoId(savedYouTubeUrl) : null;
  const roundLabel = getRoundName(round);
  const tournamentName = tournament?.description?.trim() || (match ? `Campeonato ${match.tournament_id}` : "Transmissão da partida");
  const statusStyle = statusColors[matchStatus];
  const statusLabel = getStatusLabel(matchStatus, match?.status);
  const tournamentBracketPath = match ? `/chaveamento/${encodeURIComponent(String(match.tournament_id))}` : "/campeonatos";

  const copyPageAddress = useCallback(async () => {
    const address = window.location.href;
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(address);
      return;
    }

    const input = document.createElement("textarea");
    input.value = address;
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(input);
    if (!copied) throw new Error("Não foi possível copiar o endereço.");
  }, []);

  const sharePage = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: tournamentName, text: `${tournamentName} · ${roundLabel}`, url: window.location.href });
      } else {
        await copyPageAddress();
        toast({ title: "Link da transmissão copiado", status: "success", duration: 3000, isClosable: true });
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      try {
        await copyPageAddress();
        toast({ title: "Link da transmissão copiado", status: "success", duration: 3000, isClosable: true });
      } catch {
        toast({ title: "Não foi possível compartilhar o link", status: "error", duration: 3500, isClosable: true });
      }
    }
  };

  const retryLoad = () => navigate(0);

  return (
    <Box w="full" minW={0} maxW="100vw" minH="calc(100vh - 150px)" px={{ base: 4, md: 6, xl: 10 }} py={{ base: 5, md: 8 }} color="white" bg="#06111D">
      <Global styles={{ html: { overflowX: "hidden" }, body: { overflowX: "hidden" } }} />
      <Box maxW="1280px" mx="auto">
        <Flex align={{ base: "stretch", md: "center" }} justify="space-between" gap={4} direction={{ base: "column", md: "row" }} mb={5}>
          <Button
            as={RouterLink}
            to={tournamentBracketPath}
            alignSelf="flex-start"
            leftIcon={<FiArrowLeft />}
            variant="ghost"
            color="#DCE5EC"
            _hover={{ color: "#FFD600", bg: "rgba(255, 214, 0, 0.08)" }}
          >
            {match ? "Voltar ao chaveamento" : "Voltar ao portal"}
          </Button>
          <HStack spacing={3} flexWrap="wrap">
            <Button leftIcon={<FiShare2 />} onClick={() => void sharePage()} variant="outline" color="#DCE5EC" borderColor="rgba(92, 139, 190, 0.35)" _hover={{ borderColor: "#FFD600", color: "#FFD600" }}>
              Compartilhar
            </Button>
            {youtubeVideoId && savedYouTubeUrl && (
              <Button as="a" href={savedYouTubeUrl} target="_blank" rel="noopener noreferrer" leftIcon={<FiExternalLink />} color="#061321" bg="#FFD600" _hover={{ bg: "#FFE45E" }}>
                Abrir no YouTube
              </Button>
            )}
          </HStack>
        </Flex>

        <Box mb={5}>
          <HStack spacing={2} color="#FFD600">
            <Icon as={FiVideo} boxSize={4} />
            <Text fontSize="xs" fontWeight="800" letterSpacing="0.14em" textTransform="uppercase">Transmissão da partida</Text>
          </HStack>
          <Heading mt={2} color="white" fontSize={{ base: "xl", md: "2xl" }} noOfLines={2}>{tournamentName}</Heading>
          <Text mt={1} color="#AAB8C5">{roundLabel}</Text>
        </Box>

        {loading ? (
          <Stack spacing={5}>
            <Skeleton h={{ base: "210px", md: "420px" }} borderRadius="18px" startColor="#0A1E32" endColor="#123353" />
            <Skeleton h="150px" borderRadius="18px" startColor="#0A1E32" endColor="#123353" />
          </Stack>
        ) : loadError ? (
          <Alert status="error" borderRadius="16px" bg="rgba(248, 113, 113, 0.1)" color="white">
            <AlertIcon />
            <Box flex="1">
              <Text fontWeight="700">Não foi possível carregar esta transmissão agora.</Text>
              <Text mt={1} color="#AAB8C5" fontSize="sm">Tente novamente ou volte ao portal.</Text>
            </Box>
            <Button size="sm" leftIcon={<FiRefreshCw />} onClick={retryLoad} variant="outline" color="white" borderColor="rgba(248, 113, 113, 0.45)">Tentar novamente</Button>
          </Alert>
        ) : notFound || !match ? (
          <Box p={{ base: 6, md: 10 }} textAlign="center" {...cardProps}>
            <Flex mx="auto" mb={4} align="center" justify="center" boxSize="54px" borderRadius="16px" bg="rgba(248, 113, 113, 0.1)" color="#FCA5A5">
              <Icon as={FiAlertCircle} boxSize={6} />
            </Flex>
            <Heading color="white" fontSize="xl">Partida não encontrada</Heading>
            <Text mt={2} color="#AAB8C5">Não encontramos os dados desta partida. Volte ao portal para escolher outra.</Text>
            <Button as={RouterLink} to="/campeonatos" mt={5} bg="#FFD600" color="#061321" _hover={{ bg: "#FFE45E" }}>Ir para o portal</Button>
          </Box>
        ) : (
          <Stack spacing={{ base: 4, md: 5 }}>
            <Box w="full" minW={0} overflow="hidden" p={{ base: 3, md: 5 }} {...cardProps}>
              {youtubeVideoId ? (
                <Box
                  position="relative"
                  w="full"
                  minW={0}
                  aspectRatio="16 / 9"
                  minH="200px"
                  overflow="hidden"
                  borderRadius="14px"
                  bg="#020912"
                >
                  <iframe
                    title={`Transmissão de ${homeTeam?.name || "mandante"} x ${awayTeam?.name || "visitante"}`}
                    src={`https://www.youtube.com/embed/${youtubeVideoId}`}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      maxWidth: "100%",
                      display: "block",
                      border: 0,
                    }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </Box>
              ) : (
                <Flex
                  aspectRatio="16 / 9"
                  align="center"
                  justify="center"
                  direction="column"
                  gap={3}
                  px={5}
                  textAlign="center"
                  borderRadius="14px"
                  border="1px solid rgba(92, 139, 190, 0.16)"
                  bg="radial-gradient(ellipse at center, rgba(12, 43, 70, 0.72), #020912 72%)"
                >
                  <Flex align="center" justify="center" boxSize={{ base: "52px", md: "64px" }} borderRadius="full" bg="rgba(255, 214, 0, 0.1)" color="#FFD600">
                    <Icon as={FiVideo} boxSize={{ base: 6, md: 7 }} />
                  </Flex>
                  <Heading fontSize={{ base: "md", md: "xl" }} color="white">
                    {matchStatus === "scheduled" ? "Transmissão ainda não iniciada." : "Transmissão indisponível no momento"}
                  </Heading>
                  <Text maxW="520px" color="#AAB8C5" fontSize="sm">
                    {matchStatus === "scheduled"
                      ? "A página será atualizada quando a partida começar."
                      : "O placar e o status da partida continuam disponíveis abaixo."}
                  </Text>
                </Flex>
              )}
            </Box>

            <Box p={{ base: 4, md: 6 }} {...cardProps}>
              <Grid templateColumns="minmax(0, 1fr) auto minmax(0, 1fr)" alignItems="center" gap={{ base: 2, sm: 4, md: 8 }}>
                <TeamDisplay team={homeTeam} label="Mandante" goals={homeGoals} />
                <Stack align="center" minW={{ base: "86px", sm: "130px" }} spacing={2} textAlign="center">
                  <Text maxW={{ base: "100px", sm: "180px" }} color="#AAB8C5" fontSize={{ base: "10px", sm: "xs" }} fontWeight="700" noOfLines={2} textTransform="uppercase">
                    {roundLabel}
                  </Text>
                  <HStack spacing={{ base: 1.5, sm: 3 }} whiteSpace="nowrap">
                    <Text color="white" fontSize={{ base: "3xl", sm: "4xl", md: "5xl" }} fontWeight="900" lineHeight="1">{match.score_team1 ?? 0}</Text>
                    <Text color="#8298B2" fontSize={{ base: "lg", md: "2xl" }} fontWeight="600">×</Text>
                    <Text color="white" fontSize={{ base: "3xl", sm: "4xl", md: "5xl" }} fontWeight="900" lineHeight="1">{match.score_team2 ?? 0}</Text>
                  </HStack>
                  <Badge px={2.5} py={1} border="1px solid" borderColor={statusStyle.border} bg={statusStyle.bg} color={statusStyle.color} borderRadius="full" textTransform="none" fontSize="xs">
                    {statusLabel}
                  </Badge>
                </Stack>
                <TeamDisplay team={awayTeam} label="Visitante" goals={awayGoals} />
              </Grid>

              <Flex mt={5} pt={4} borderTop="1px solid rgba(92, 139, 190, 0.14)" align={{ base: "flex-start", sm: "center" }} justify="space-between" gap={3} direction={{ base: "column", sm: "row" }}>
                <HStack spacing={2} color="#AAB8C5">
                  <Icon as={FiCalendar} color="#FFD600" />
                  <Text fontSize="sm">{formatDateTime(match.scheduled_at)}</Text>
                </HStack>
                {matchStatus === "in_progress" && youtubeVideoId && (
                  <Badge px={3} py={1} borderRadius="full" color="#4ADE80" bg="rgba(74, 222, 128, 0.1)" border="1px solid rgba(74, 222, 128, 0.24)">Ao vivo</Badge>
                )}
              </Flex>
            </Box>
          </Stack>
        )}
      </Box>
    </Box>
  );
};

export default PublicLive;
