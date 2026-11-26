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
import { FiAward, FiCalendar, FiChevronRight, FiCrosshair, FiMonitor, FiRadio } from "react-icons/fi";
import { Link as RouterLink } from "react-router-dom";

export interface Tournament {
  id: number;
  description: string;
  start_date: string;
  end_date: string;
  type: string;
  status: string;
  platform: string;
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
  if (["ativo", "ativa", "active"].includes(normalized)) return "ativos";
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
  const liveMatch = liveMatches[0];
  const team1 = liveMatch ? teamsById.get(liveMatch.team1_id) : undefined;
  const team2 = liveMatch ? teamsById.get(liveMatch.team2_id) : undefined;
  const liveSummary = liveMatch
    ? `Ao vivo · ${team1?.name || "A definir"} ${liveMatch.score_team1 ?? 0} × ${liveMatch.score_team2 ?? 0} ${team2?.name || "A definir"}${liveMatches.length > 1 ? ` · +${liveMatches.length - 1}` : ""}`
    : "Sem partidas ao vivo";

  return (
    <Box
      as="article"
      display="flex"
      flexDirection="column"
      w="100%"
      maxW="320px"
      minW={0}
      bg="linear-gradient(145deg, #0D2033, #07111D)"
      border="1px solid rgba(139, 160, 180, 0.24)"
      borderRadius="2xl"
      boxShadow="0 12px 30px rgba(0, 0, 0, 0.2)"
      overflow="hidden"
      transition="border-color 160ms ease, transform 160ms ease, box-shadow 160ms ease"
      _hover={{
        borderColor: "rgba(139, 160, 180, 0.5)",
        transform: "translateY(-2px)",
        boxShadow: "0 16px 34px rgba(0, 0, 0, 0.28)",
      }}
    >
      <Flex
        w="100%"
        align="flex-start"
        justify="space-between"
        gap={3}
        px={4}
        py={4}
        bg="linear-gradient(120deg, #07111D, #11283B)"
        borderBottom="1px solid rgba(139, 160, 180, 0.16)"
      >
        <Flex align="flex-start" minW={0} gap={2.5}>
          <Icon as={FiAward} mt="2px" boxSize="1.1rem" flexShrink={0} color="#EAC53E" />
          <Heading
            as="h3"
            minW={0}
            color="#F4F7FA"
            fontSize="md"
            lineHeight="1.35"
            noOfLines={2}
          >
            {tournament.description}
          </Heading>
        </Flex>
        <Badge
          flexShrink={0}
          px={2}
          py={1}
          bg={category === "andamento" ? "rgba(248, 113, 113, 0.12)" : "rgba(234, 197, 62, 0.1)"}
          color={category === "andamento" ? "#FCA5A5" : "#FEE460"}
          border="1px solid rgba(139, 160, 180, 0.22)"
          borderRadius="full"
          fontSize="9px"
          lineHeight="1.2"
          textTransform="uppercase"
          letterSpacing="0.05em"
        >
          {category === "andamento" ? "Em andamento" : "Ativo"}
        </Badge>
      </Flex>
      <Flex direction="column" p={4} gap={2.5}>
        <Flex align="center" minW={0} gap={2} color="#BCC8D3">
          <Icon as={FiCrosshair} boxSize="0.9rem" flexShrink={0} color="#EAC53E" />
          <Text fontSize="sm" noOfLines={1}>
            {tournament.type || "Modalidade a definir"}
          </Text>
        </Flex>

        <Flex align="center" minW={0} gap={2} color="#BCC8D3">
          <Icon as={FiMonitor} boxSize="0.9rem" flexShrink={0} color="#EAC53E" />
          <Text fontSize="sm" noOfLines={1}>
            {tournament.platform || "Plataforma a definir"}
          </Text>
        </Flex>

        <Flex align="center" minW={0} gap={2} color="#BCC8D3">
          <Icon as={FiCalendar} boxSize="0.9rem" flexShrink={0} color="#EAC53E" />
          <Text fontSize="sm" noOfLines={1}>
            {formatDate(tournament.start_date)} – {formatDate(tournament.end_date)}
          </Text>
        </Flex>

        <Flex
          align="center"
          minW={0}
          gap={2}
          color={liveMatch ? "#FCA5A5" : "#94A3B3"}
          aria-label="Resumo das partidas"
        >
          <Icon as={FiRadio} boxSize="0.9rem" flexShrink={0} />
          <Text minW={0} fontSize="sm" noOfLines={1}>
            {liveSummary}
          </Text>
        </Flex>

        <Button
          as={RouterLink}
          to={`/chaveamento/${tournament.id}`}
          mt={1}
          w="100%"
          h="2.65rem"
          minH="2.65rem"
          bg="#EAC53E"
          color="#07111D"
          borderRadius="lg"
          fontWeight="bold"
          _hover={{ bg: "#FEE460", transform: "translateY(-1px)" }}
          _focusVisible={{ outline: "2px solid #FEE460", outlineOffset: "3px" }}
          transition="background-color 160ms ease, transform 160ms ease"
        >
          Ver campeonato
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
