import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Flex,
  Heading,
  Grid,
  Spinner,
  Text,
  VStack,
} from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import {
  getTournamentCategory,
  loadPublicChampionshipData,
  Match,
  Team,
  Tournament,
  TournamentCard,
} from "../Campeonatos/Campeonatos";

const OngoingChampionshipsSection = () => {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const loadChampionships = useCallback(async () => {
    setLoading(true);
    setHasError(false);

    try {
      const data = await loadPublicChampionshipData();
      setTournaments(data.tournaments);
      setMatches(data.matches);
      setTeams(data.teams);
    } catch (error) {
      console.error("Erro ao carregar campeonatos na página inicial:", error);
      setHasError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadChampionships();
  }, [loadChampionships]);

  const activeTournaments = useMemo(
    () =>
      tournaments
        .filter((tournament) => getTournamentCategory(tournament.status) !== null)
        .sort((a, b) => {
          const aIsLive = getTournamentCategory(a.status) === "andamento";
          const bIsLive = getTournamentCategory(b.status) === "andamento";
          return Number(bIsLive) - Number(aIsLive);
        })
        .slice(0, 3),
    [tournaments]
  );

  const teamsById = useMemo(
    () => new Map<number, Team>(teams.map((team): [number, Team] => [team.id, team])),
    [teams]
  );

  return (
    <Box
      as="section"
      aria-labelledby="ongoing-championships-title"
      w="100%"
      maxW="100%"
      minW={0}
      overflow="hidden"
      bg="#07111D"
      color="white"
      px={{ base: 4, sm: 6, lg: 10 }}
      py={{ base: 12, md: 16, lg: 20 }}
    >
      <Flex
        direction="column"
        w="100%"
        maxW="80rem"
        minW={0}
        mx="auto"
        gap={{ base: 7, md: 9 }}
      >
        <Flex direction="column" align="center" textAlign="center" gap={3}>
          <Text
            color="#EAC53E"
            fontSize="xs"
            fontWeight="bold"
            letterSpacing="0.18em"
            textTransform="uppercase"
          >
            Real Deal Arena E-Sports · Competições
          </Text>
          <Heading
            id="ongoing-championships-title"
            as="h2"
            color="white"
            fontSize={{ base: "2xl", sm: "3xl", md: "4xl" }}
            lineHeight="1.15"
            letterSpacing="-0.025em"
          >
            Campeonatos em andamento
          </Heading>
          <Text
            maxW="48rem"
            color="#A8B4C1"
            fontSize={{ base: "md", md: "lg" }}
            lineHeight="1.7"
          >
            Acompanhe os torneios, confira os confrontos e fique por dentro das
            competições da Arena.
          </Text>
          <Box w="3.5rem" h="2px" mt={1} bg="#EAC53E" borderRadius="full" />
        </Flex>

        {loading ? (
          <Flex
            minH="13rem"
            align="center"
            justify="center"
            direction="column"
            gap={3}
            color="#A8B4C1"
          >
            <Spinner color="#EAC53E" thickness="3px" />
            <Text fontSize="sm">Carregando campeonatos...</Text>
          </Flex>
        ) : hasError ? (
          <VStack
            minH="13rem"
            justify="center"
            spacing={3}
            textAlign="center"
            p={6}
            bg="rgba(13, 32, 51, 0.72)"
            border="1px solid rgba(234, 197, 62, 0.18)"
            borderRadius="2xl"
          >
            <Heading size="md" color="#F4F7FA">
              Não foi possível carregar os campeonatos agora.
            </Heading>
            <Text color="#A8B4C1" fontSize="sm">
              Tente novamente em instantes.
            </Text>
            <Button
              variant="outline"
              borderColor="#EAC53E"
              color="#FEE460"
              _hover={{ bg: "rgba(234, 197, 62, 0.09)" }}
              onClick={loadChampionships}
            >
              Tentar novamente
            </Button>
          </VStack>
        ) : activeTournaments.length > 0 ? (
          <Grid
            templateColumns="repeat(auto-fit, minmax(min(100%, 320px), 320px))"
            gap={{ base: 4, lg: 5 }}
            w="100%"
            minW={0}
            justifyContent="center"
            justifyItems="stretch"
          >
            {activeTournaments.map((tournament) => (
              <TournamentCard
                key={tournament.id}
                tournament={tournament}
                liveMatches={matches.filter((match) => match.tournament_id === tournament.id)}
                teamsById={teamsById}
                variant="home"
              />
            ))}
          </Grid>
        ) : (
          <VStack
            minH="13rem"
            justify="center"
            spacing={3}
            textAlign="center"
            p={{ base: 6, md: 8 }}
            bg="linear-gradient(145deg, rgba(13, 32, 51, 0.92), rgba(7, 17, 29, 0.98))"
            border="1px solid rgba(234, 197, 62, 0.2)"
            borderRadius="2xl"
          >
            <Heading size="md" color="#F4F7FA">
              Ainda não há campeonatos ativos
            </Heading>
            <Text maxW="34rem" color="#A8B4C1" fontSize="md" lineHeight="1.65">
              As próximas competições da Arena aparecerão aqui assim que estiverem
              disponíveis.
            </Text>
          </VStack>
        )}

        <Button
          as={RouterLink}
          to="/campeonatos"
          alignSelf="center"
          minH="3rem"
          px={6}
          bg="transparent"
          color="#FEE460"
          border="1px solid rgba(234, 197, 62, 0.58)"
          borderRadius="xl"
          fontWeight="bold"
          _hover={{ bg: "rgba(234, 197, 62, 0.09)", borderColor: "#EAC53E" }}
          _focusVisible={{ outline: "2px solid #FEE460", outlineOffset: "3px" }}
        >
          Ver todos os campeonatos
        </Button>
      </Flex>
    </Box>
  );
};

export default OngoingChampionshipsSection;
