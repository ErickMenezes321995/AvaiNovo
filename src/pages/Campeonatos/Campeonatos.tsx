import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from '../../API';
import {
  Badge,
  Box,
  Button,
  Container,
  Flex,
  Heading,
  HStack,
  Icon,
  Image,
  SimpleGrid,
  Spinner,
  Stack,
  Text,
  VStack,
} from "@chakra-ui/react";
import { FiAward, FiCalendar, FiChevronRight, FiCrosshair, FiMonitor, FiRadio, FiShield } from "react-icons/fi";
import { FaGamepad } from "react-icons/fa";
import { Link as RouterLink } from "react-router-dom";

export interface Tournament {
  id: number;
  description: string;
  start_date: string;
  end_date: string;
  type: string;
  status: string;
  platform: string;
  federation?: { name?: string | null } | null;
  logo?: string | null;
  image?: string | null;
}

export interface Match {
  id: number;
  tournament_id: number;
  team1_id: number;
  team2_id: number;
  score_team1: number | null;
  score_team2: number | null;
  status: string;
}

export interface Team {
  id: number;
  name: string;
  logo: string;
}

type TournamentFilter = "todos" | "ativos" | "andamento";

const normalizeStatus = (status = "") =>
  status
    .trim()
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[_-]/g, " ");

export const getTournamentCategory = (status: string): "ativos" | "andamento" | null => {
  const normalized = normalizeStatus(status);
  if (["ativo", "ativa", "active", "open"].includes(normalized)) return "ativos";
  if (["em andamento", "andamento", "in progress"].includes(normalized)) return "andamento";
  return null;
};

const formatDate = (value?: string) => {
  if (!value) return "Data a definir";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "Data a definir";
  return new Intl.DateTimeFormat("pt-BR").format(date);
};

const fetchApiData = async <T,>(path: string): Promise<T[]> => {
  const token = localStorage.getItem("token");
  const response = await api.get<T[]>(`/api/${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  return response.data;
};

export const loadPublicChampionshipData = async () => {
  const tournamentsRequest = fetchApiData<Tournament>("tournaments/active");
  const matchesRequest = fetchApiData<Match>("matches")
    .then((items) => items.filter((match) => normalizeStatus(match.status) === "em andamento"))
    .catch((): Match[] => []);
  const teamsRequest = fetchApiData<Team>("team").catch((): Team[] => []);

  const [tournaments, matches, teams] = await Promise.all([
    tournamentsRequest,
    matchesRequest,
    teamsRequest,
  ]);

  return { tournaments, matches, teams };
};

interface TournamentCardProps {
  tournament: Tournament;
  liveMatches: Match[];
  teamsById: Map<number, Team>;
  variant?: "default" | "home";
}

const HomeTournamentCard = ({
  tournament,
  liveMatches,
  teamsById,
}: Omit<TournamentCardProps, "variant">) => {
  const category = getTournamentCategory(tournament.status);
  const statusLabel = category === "andamento"
    ? "Em andamento"
    : category === "ativos"
      ? "Ativo"
      : tournament.status;
  const statusColors = category === "andamento"
    ? {
        bg: "rgba(28, 168, 255, 0.12)",
        color: "#65CFFF",
        border: "rgba(28, 168, 255, 0.32)",
      }
    : category === "ativos"
      ? {
          bg: "rgba(49, 196, 141, 0.12)",
          color: "#6EE7B7",
          border: "rgba(49, 196, 141, 0.3)",
        }
      : {
          bg: "rgba(148, 163, 184, 0.12)",
          color: "#CBD5E1",
          border: "rgba(148, 163, 184, 0.24)",
        };
  const liveMatch = liveMatches[0];
  const team1 = liveMatch ? teamsById.get(liveMatch.team1_id) : undefined;
  const team2 = liveMatch ? teamsById.get(liveMatch.team2_id) : undefined;
  const liveSummary = liveMatch
    ? `Ao vivo · ${team1?.name || "A definir"} ${liveMatch.score_team1 ?? 0} × ${liveMatch.score_team2 ?? 0} ${team2?.name || "A definir"}${liveMatches.length > 1 ? ` · +${liveMatches.length - 1}` : ""}`
    : "Sem partidas ao vivo";

  return (
    <Box
      as="article"
      position="relative"
      display="flex"
      flexDirection="column"
      w="100%"
      maxW="320px"
      h="100%"
      minW={0}
      bg="linear-gradient(145deg, #0C2034 0%, #07111D 58%, #050B13 100%)"
      border="1px solid rgba(39, 157, 255, 0.42)"
      borderRadius="20px"
      boxShadow="0 12px 30px rgba(0, 0, 0, 0.28), 0 0 16px rgba(0, 128, 255, 0.1)"
      overflow="hidden"
      transition="border-color 220ms ease, transform 220ms ease, box-shadow 220ms ease"
      _hover={{
        borderColor: "rgba(63, 177, 255, 0.8)",
        transform: "translateY(-5px)",
        boxShadow: "0 18px 36px rgba(0, 0, 0, 0.38), 0 0 25px rgba(0, 128, 255, 0.22)",
      }}
    >
      <Flex
        position="relative"
        overflow="hidden"
        w="100%"
        align="center"
        minH="136px"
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
            w="2.25rem"
            h="2.25rem"
            mt="1px"
            flexShrink={0}
            bg="rgba(234, 197, 62, 0.1)"
            border="1px solid rgba(234, 197, 62, 0.22)"
            borderRadius="12px"
          >
            <Icon as={FiAward} boxSize="1.15rem" color="#EAC53E" />
          </Flex>
          <Box minW={0}>
            <Heading
              as="h3"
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
          flexShrink={0}
          px={2}
          py={1}
          bg={statusColors.bg}
          color={statusColors.color}
          border={`1px solid ${statusColors.border}`}
          borderRadius="full"
          fontSize="9px"
          lineHeight="1.2"
          textTransform="uppercase"
          letterSpacing="0.05em"
        >
          {statusLabel}
        </Badge>
      </Flex>
      <Flex direction="column" flex={1} p={4} gap={3}>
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
              title={tournament.type || "Modalidade a definir"}
            >
              {tournament.type || "Modalidade a definir"}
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
              title={tournament.platform || "Plataforma a definir"}
            >
              {tournament.platform || "Plataforma a definir"}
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

        <Flex
          align="center"
          minW={0}
          gap={2.5}
          px={3}
          py={2.5}
          color={liveMatch ? "#6EE7B7" : "#A5B2BF"}
          bg={liveMatch ? "rgba(49, 196, 141, 0.08)" : "rgba(148, 163, 184, 0.06)"}
          border={`1px solid ${liveMatch ? "rgba(49, 196, 141, 0.22)" : "rgba(148, 163, 184, 0.14)"}`}
          borderRadius="12px"
          aria-label="Resumo das partidas"
        >
          <Box
            w="7px"
            h="7px"
            flexShrink={0}
            bg={liveMatch ? "#43D99A" : "#718096"}
            borderRadius="full"
            boxShadow={liveMatch ? "0 0 10px rgba(67, 217, 154, 0.65)" : "none"}
          />
          <Icon as={FiRadio} boxSize="0.95rem" flexShrink={0} />
          <Text minW={0} fontSize="xs" lineHeight="1.4" noOfLines={2}>
            {liveSummary}
          </Text>
        </Flex>

        <Button
          as={RouterLink}
          to={`/chaveamento/${tournament.id}`}
          w="100%"
          h="2.85rem"
          minH="2.85rem"
          mt="auto"
          bgGradient="linear(to-r, #D6A928, #F8D85B, #EAC53E)"
          color="#07111D"
          borderRadius="12px"
          fontWeight="bold"
          boxShadow="0 5px 16px rgba(234, 197, 62, 0.12)"
          _hover={{
            bgGradient: "linear(to-r, #EAC53E, #FFE879, #F2C94C)",
            boxShadow: "0 7px 22px rgba(234, 197, 62, 0.3)",
            transform: "translateY(-1px)",
          }}
          _focusVisible={{ outline: "2px solid #FEE460", outlineOffset: "3px" }}
          transition="background 180ms ease, box-shadow 180ms ease, transform 180ms ease"
        >
          <Flex align="center" justify="space-between" w="100%">
            <HStack spacing={2}>
              <Icon as={FiAward} boxSize="1rem" />
              <Text>Ver campeonato</Text>
            </HStack>
            <Icon as={FiChevronRight} boxSize="1.1rem" />
          </Flex>
        </Button>
      </Flex>
    </Box>
  );
};

const StandardTournamentCard = ({
  tournament,
  liveMatches,
  teamsById,
}: Omit<TournamentCardProps, "variant">) => {
  const category = getTournamentCategory(tournament.status);

  return (
    <Box
      bg="white"
      border="1px solid"
      borderColor="gray.200"
      borderRadius="2xl"
      boxShadow="0 12px 35px rgba(3, 50, 82, 0.08)"
      overflow="hidden"
      transition="transform 0.2s ease, box-shadow 0.2s ease"
      _hover={{ transform: "translateY(-3px)", boxShadow: "0 18px 42px rgba(3, 50, 82, 0.14)" }}
    >
      <Box h="5px" bg={category === "andamento" ? "red.400" : "yellow.400"} />
      <VStack align="stretch" spacing={5} p={{ base: 5, md: 6 }}>
        <Flex justify="space-between" align="flex-start" gap={3}>
          <Box>
            <Badge
              colorScheme={category === "andamento" ? "red" : "yellow"}
              borderRadius="full"
              px={3}
              py={1}
              mb={3}
              textTransform="uppercase"
              letterSpacing="0.08em"
            >
              {category === "andamento" ? "Em andamento" : "Ativo"}
            </Badge>
            <Heading size="md" color="blue.900" lineHeight="1.3">
              {tournament.description}
            </Heading>
            {tournament.federation?.name && (
              <Text mt={2} color="gray.600" fontSize="sm" noOfLines={1}>
                Federação: {tournament.federation.name}
              </Text>
            )}
          </Box>
          {liveMatches.length > 0 && (
            <HStack color="red.500" fontSize="xs" fontWeight="bold" flexShrink={0}>
              <Box
                w="8px"
                h="8px"
                bg="red.500"
                borderRadius="full"
                animation="pulse 1.5s infinite"
                sx={{ "@keyframes pulse": { "50%": { opacity: 0.35 } } }}
              />
              AO VIVO
            </HStack>
          )}
        </Flex>

        <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={3}>
          <HStack align="flex-start" color="gray.600" spacing={3}>
            <Icon as={FiCalendar} mt={1} color="blue.600" />
            <Box>
              <Text fontSize="xs" color="gray.500" fontWeight="semibold" textTransform="uppercase">
                Período
              </Text>
              <Text fontSize="sm" fontWeight="medium">
                {formatDate(tournament.start_date)} – {formatDate(tournament.end_date)}
              </Text>
            </Box>
          </HStack>
          <HStack align="flex-start" color="gray.600" spacing={3}>
            <Icon as={FiMonitor} mt={1} color="blue.600" />
            <Box>
              <Text fontSize="xs" color="gray.500" fontWeight="semibold" textTransform="uppercase">
                Jogo / plataforma
              </Text>
              <Text fontSize="sm" fontWeight="medium">
                {[tournament.type, tournament.platform].filter(Boolean).join(" · ") || "Informações em breve"}
              </Text>
            </Box>
          </HStack>
        </SimpleGrid>

        {(category === "andamento" || liveMatches.length > 0) && (
          <Box bg="gray.50" borderRadius="xl" p={4}>
            <HStack mb={3} color="blue.900" spacing={2}>
              <Icon as={FiRadio} color="red.500" />
              <Text fontWeight="bold" fontSize="sm">Partidas em andamento</Text>
            </HStack>
            {liveMatches.length > 0 ? (
              <Stack spacing={3}>
                {liveMatches.slice(0, 3).map((match) => {
                  const team1 = teamsById.get(match.team1_id);
                  const team2 = teamsById.get(match.team2_id);
                  return (
                    <Flex key={match.id} align="center" justify="space-between" gap={3}>
                      <HStack flex="1" minW={0} spacing={2}>
                        {team1?.logo ? <Image src={team1.logo} alt="" boxSize="24px" objectFit="contain" /> : null}
                        <Text fontSize="sm" fontWeight="semibold" noOfLines={1}>{team1?.name || "A definir"}</Text>
                      </HStack>
                      <HStack bg="blue.900" color="white" px={3} py={1} borderRadius="lg" spacing={2} flexShrink={0}>
                        <Text fontWeight="bold">{match.score_team1 ?? 0}</Text>
                        <Text color="whiteAlpha.700">×</Text>
                        <Text fontWeight="bold">{match.score_team2 ?? 0}</Text>
                      </HStack>
                      <HStack flex="1" minW={0} justify="flex-end" spacing={2}>
                        <Text fontSize="sm" fontWeight="semibold" noOfLines={1} textAlign="right">{team2?.name || "A definir"}</Text>
                        {team2?.logo ? <Image src={team2.logo} alt="" boxSize="24px" objectFit="contain" /> : null}
                      </HStack>
                    </Flex>
                  );
                })}
              </Stack>
            ) : (
              <Text fontSize="sm" color="gray.600">
                O campeonato está em andamento. As partidas ao vivo aparecerão aqui.
              </Text>
            )}
          </Box>
        )}

        <Button
          as={RouterLink}
          to={`/chaveamento/${tournament.id}`}
          rightIcon={<FiChevronRight />}
          colorScheme="blue"
          alignSelf="flex-start"
          borderRadius="lg"
        >
          Acompanhar campeonato
        </Button>
      </VStack>
    </Box>
  );
};

export const TournamentCard = (props: TournamentCardProps) =>
  props.variant === "home" ? (
    <HomeTournamentCard
      tournament={props.tournament}
      liveMatches={props.liveMatches}
      teamsById={props.teamsById}
    />
  ) : (
    <StandardTournamentCard {...props} />
  );

const Campeonatos = () => {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [filter, setFilter] = useState<TournamentFilter>("todos");
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
   const teste = "";

  const loadChampionships = useCallback(async () => {
    setLoading(true);
    setHasError(false);
    try {
      const {
        tournaments: tournamentData,
        matches: matchData,
        teams: teamData,
      } = await loadPublicChampionshipData();
      setTournaments(tournamentData);
      setMatches(matchData);
      setTeams(teamData);
    } catch (error) {
      console.error("Erro ao carregar campeonatos públicos:", error);
      setHasError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChampionships();
  }, [loadChampionships]);

  const visibleTournaments = useMemo(
    () =>
      tournaments
        .filter((tournament) => {
          const category = getTournamentCategory(tournament.status);
          return category && (filter === "todos" || category === filter);
        })
        .sort((a, b) => {
          const aIsLive = getTournamentCategory(a.status) === "andamento";
          const bIsLive = getTournamentCategory(b.status) === "andamento";
          return Number(bIsLive) - Number(aIsLive);
        }),
    [filter, tournaments]
  );
  const activeCount = tournaments.filter((item) => getTournamentCategory(item.status) === "ativos").length;
  const inProgressCount = tournaments.filter((item) => getTournamentCategory(item.status) === "andamento").length;
  const teamsById = useMemo(
    () => new Map<number, Team>(teams.map((team): [number, Team] => [team.id, team])),
    [teams]
  );
  const liveMatchesCount = matches.filter((match) =>
    tournaments.some(
      (tournament) =>
        tournament.id === match.tournament_id && getTournamentCategory(tournament.status) !== null
    )
  ).length;

  const filters: { id: TournamentFilter; label: string; count: number }[] = [
    { id: "todos", label: "Todos", count: activeCount + inProgressCount },
    { id: "ativos", label: "Ativos", count: activeCount },
    { id: "andamento", label: "Em andamento", count: inProgressCount },
  ];

  return (
    <Box bg="#F4F7FB" minH="70vh">
      <Box
        position="relative"
        overflow="hidden"
        bgGradient="linear(120deg, #032947 0%, #055E9B 58%, #0877BA 100%)"
        color="white"
        py={{ base: 8, md: 11 }}
        _after={{
          content: '""',
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          h: "2px",
          bgGradient: "linear(to-r, transparent, yellow.300, cyan.300, transparent)",
          opacity: 0.8,
        }}
      >
        <Box
          position="absolute"
          top="-230px"
          right={{ base: "-130px", md: "6%" }}
          w={{ base: "330px", md: "500px" }}
          h={{ base: "330px", md: "500px" }}
          borderRadius="full"
          bg="rgba(221,218,16,0.09)"
          filter="blur(90px)"
          pointerEvents="none"
        />
        <Box
          position="absolute"
          top={0}
          right={0}
          bottom={0}
          left={0}
          opacity={0.12}
          backgroundImage="radial-gradient(circle, white 1px, transparent 1px)"
          backgroundSize="22px 22px"
          pointerEvents="none"
        />
        <Container maxW="7xl" position="relative">
          <HStack
            display="inline-flex"
            px={4}
            py={2}
            mb={5}
          >
            Competições do Avaí E-Sports
          </HStack>
          <Heading size={{ base: "2xl", md: "4xl" }} maxW="760px" lineHeight="1.08" letterSpacing="-0.035em">
            Campeonatos para acompanhar de perto.
          </Heading>
          <Text mt={4} maxW="650px" fontSize={{ base: "md", md: "lg" }} color="whiteAlpha.800" lineHeight="1.7">
            Veja o que está ativo, acompanhe os torneios em andamento e confira os placares das partidas ao vivo.
          </Text>

          <SimpleGrid columns={{ base: 2, sm: 3 }} spacing={{ base: 2.5, md: 3 }} maxW="560px" mt={{ base: 6, md: 7 }}>
            {[
              { label: "Campeonatos ativos", count: activeCount },
              { label: "Em andamento", count: inProgressCount },
              { label: "Partidas ao vivo", count: liveMatchesCount },
            ].map((item) => (
              <Box
                key={item.label}
                bg="whiteAlpha.100"
                border="1px solid"
                borderColor="whiteAlpha.200"
                p={{ base: 3, md: 4 }}
                borderRadius="xl"
                backdropFilter="blur(8px)"
                transition="background 0.2s ease, border-color 0.2s ease"
                _hover={{ bg: "rgba(255,255,255,0.15)", borderColor: "whiteAlpha.400" }}
              >
                <Text fontSize={{ base: "xl", md: "2xl" }} fontWeight="extrabold" color="yellow.200">{item.count}</Text>
                <Text fontSize="xs" color="whiteAlpha.800" lineHeight="1.35">{item.label}</Text>
              </Box>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      <Container maxW="7xl" py={{ base: 8, md: 12 }}>
        <Flex justify="space-between" align={{ base: "flex-start", md: "center" }} direction={{ base: "column", md: "row" }} gap={5} mb={7}>
          <Box>
            <Heading size="lg" color="blue.900">Acompanhe a temporada</Heading>
            <Text mt={2} color="gray.600">Informações atualizadas diretamente nesta página.</Text>
          </Box>
          <HStack spacing={2} flexWrap="wrap">
            {filters.map((item) => (
              <Button
                key={item.id}
                size="sm"
                borderRadius="full"
                variant={filter === item.id ? "solid" : "outline"}
                colorScheme={filter === item.id ? "blue" : "gray"}
                onClick={() => setFilter(item.id)}
              >
                {item.label} <Box as="span" ml={2} opacity={0.75}>{item.count}</Box>
              </Button>
            ))}
          </HStack>
        </Flex>

        {loading ? (
          <Flex minH="260px" align="center" justify="center" direction="column" gap={4} color="blue.700">
            <Spinner size="xl" thickness="4px" />
            <Text>Carregando campeonatos...</Text>
          </Flex>
        ) : hasError ? (
          <VStack minH="260px" justify="center" textAlign="center" spacing={4}>
            <Heading size="md" color="blue.900">Não foi possível carregar os campeonatos.</Heading>
            <Text color="gray.600">Tente novamente em instantes.</Text>
            <Button colorScheme="blue" onClick={loadChampionships}>Tentar novamente</Button>
          </VStack>
        ) : visibleTournaments.length > 0 ? (
          <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={5}>
            {visibleTournaments.map((tournament) => (
              <TournamentCard
                key={tournament.id}
                tournament={tournament}
                liveMatches={matches.filter((match) => match.tournament_id === tournament.id)}
                teamsById={teamsById}
              />
            ))}
          </SimpleGrid>
        ) : (
          <VStack minH="260px" justify="center" textAlign="center" spacing={3} bg="white" borderRadius="2xl" border="1px solid" borderColor="gray.200" p={8}>
            <Icon as={FiAward} boxSize={8} color="blue.500" />
            <Heading size="md" color="blue.900">Nenhum campeonato por aqui ainda</Heading>
            <Text color="gray.600" maxW="440px">
              Quando houver campeonatos ativos ou em andamento, eles aparecerão nesta página.
            </Text>
          </VStack>
        )}
      </Container>
    </Box>
   
  );
};

export default Campeonatos;
