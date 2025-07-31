import React, { useEffect, useState } from "react";
import {
  Box,
  Text,
  Flex,
  Heading,
  Image,
  VStack,
  StackDivider,
  Icon,
  Spinner,
  Link as ChakraLink,
  useDisclosure,
  Button,
} from "@chakra-ui/react";
import { MdAccessTime } from "react-icons/md";
import {
  FaGamepad,
  FaClipboardList,
  FaCalendarAlt,
  FaFutbol,
  FaTrophy,
} from "react-icons/fa";
import Sidebar from "../../components_times/sidebarTimes/SidebarTimes";
import axios from "axios";
import { useParams, Link as RouterLink } from "react-router-dom";
import EditarPartida from "../../components_partidas/modalpartidas/editarpartida";
import CriarPartida from "../../components_partidas/modalpartidas/criarpartida";

interface Tournament {
  id: number;
  description: string;
  start_date: string;
  end_date: string;
}

interface Match {
  id: number;
  round_id: number;
  tournament_id: number;
  team1_id: number;
  team2_id: number;
  scheduled_at: string;
  location: string | null;
  score_team1: number;
  score_team2: number;
  status: string;
  winner_team_id: number | null;
}

interface Team {
  id: number;
  name: string;
  logo: string;
}

const Partidas: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const tournamentId = Number(id);

  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [score1, setScore1] = useState<number>(0);
  const [score2, setScore2] = useState<number>(0);

  const {
    isOpen: isCreateOpen,
    onOpen: onCreateOpen,
    onClose: onCreateClose,
  } = useDisclosure();

  const apiKey =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q";

  const headers = {
    apikey: apiKey,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [tournamentRes, matchesRes, teamsRes] = await Promise.all([
          axios.get<Tournament[]>(
            `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/tournaments?id=eq.${tournamentId}`,
            { headers }
          ),
          axios.get<Match[]>(
            `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/matches?tournament_id=eq.${tournamentId}`,
            { headers }
          ),
          axios.get<Team[]>(
            `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/teams`,
            { headers }
          ),
        ]);

        if (tournamentRes.data.length > 0) {
          setTournament(tournamentRes.data[0]);
        }

        setMatches(matchesRes.data);
        setTeams(teamsRes.data);
      } catch (error) {
        console.error("Erro ao buscar dados:", error);
      } finally {
        setLoading(false);
      }
    };

    if (tournamentId && !isNaN(tournamentId)) {
      fetchData();
    }
  }, [tournamentId]);

  const getTimeById = (id: number) => {
    return teams.find((team) => team.id === id) || { id: -1, name: "Time", logo: "" };
  };

  const isDateInRange = (start: string, end: string) => {
    const today = new Date();
    const s = new Date(start);
    const e = new Date(end);
    return today >= s && today <= e;
  };

  const isActive =
    tournament?.start_date && tournament?.end_date
      ? isDateInRange(tournament.start_date, tournament.end_date)
      : false;

  const openEditModal = (match: Match) => {
    setSelectedMatch(match);
    setScore1(match.score_team1);
    setScore2(match.score_team2);
    onOpen();
  };

  const onSave = async () => {
    if (!selectedMatch) return;

    try {
      await axios.patch(
        `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/matches?id=eq.${selectedMatch.id}`,
        {
          score_team1: score1,
          score_team2: score2,
          winner_team_id:
            score1 > score2
              ? selectedMatch.team1_id
              : score2 > score1
              ? selectedMatch.team2_id
              : null,
          status: "FINALIZADO",
        },
        { headers }
      );

      const updatedMatches = matches.map((m) =>
        m.id === selectedMatch.id
          ? {
              ...m,
              score_team1: score1,
              score_team2: score2,
              status: "FINALIZADO",
              winner_team_id:
                score1 > score2
                  ? selectedMatch.team1_id
                  : score2 > score1
                  ? selectedMatch.team2_id
                  : null,
            }
          : m
      );

      setMatches(updatedMatches);
      onClose();
    } catch (error) {
      console.error("Erro ao salvar a partida:", error);
    }
  };

  const handleUpdatedMatch = (updatedMatch: Match) => {
    setMatches((prev) =>
      prev.map((m) => (m.id === updatedMatch.id ? updatedMatch : m))
    );
    setSelectedMatch(null);
    onClose();
  };

  const handleDeleteMatch = async (id: number) => {
    await axios.delete(
      `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/matches?id=eq.${id}`,
      { headers }
    );
    setMatches((prev) => prev.filter((m) => m.id !== id));
  };

  const handleCreatedMatch = (createdMatch: Match) => {
    setMatches((prev) => [...prev, createdMatch]);
  };

  const navLinks = [
    { label: "Inscrições", href: `/inscricao/${tournamentId}`, icon: FaClipboardList },
    { label: "Rodadas", href: `/torneio/rodadas/${tournamentId}`, icon: FaCalendarAlt },
    { label: "Partidas", href: `/torneio/partidas/${tournamentId}`, icon: FaFutbol },
    { label: "Classificação", href: `/torneio/classificacao/${tournamentId}`, icon: FaTrophy },
  ];

  return (
    <Sidebar>
      <Box py={6} px={{ base: 4, md: 8 }} fontFamily="'Orbitron', sans-serif" color="#00BFFF">
        <Flex
          justify="space-between"
          align="center"
          mb={6}
          bg="blue.400"
          p={4}
          borderRadius="20px 20px 0 0"
          flexWrap="wrap"
          mt="50px"
        >
          <VStack align="start" spacing={1}>
            <Heading
              fontSize={{ base: "2xl", md: "4xl" }}
              letterSpacing="widest"
              fontWeight="extrabold"
              textTransform="uppercase"
              textShadow="2px 2px 4px rgba(240, 111, 111, 0.4)"
              color="white"
            >
              Torneio
            </Heading>
            {tournament ? (
              <>
                <Text
                  fontSize={{ base: "xl", md: "2xl" }}
                  letterSpacing="widest"
                  fontWeight="extrabold"
                  textTransform="uppercase"
                  color="white"
                  textShadow="2px 2px 4px rgba(0, 0, 0, 0.4)"
                >
                  {tournament.description}
                </Text>
                <Text fontSize="sm" color="whiteAlpha.800">
                  Status:{" "}
                  <Text
                    as="span"
                    color={isActive ? "green.300" : "red.300"}
                    fontWeight="bold"
                  >
                    {isActive ? "Ativo" : "Inativo"}
                  </Text>{" "}
                  • {new Date(tournament.start_date).toLocaleDateString("pt-BR")} até{" "}
                  {new Date(tournament.end_date).toLocaleDateString("pt-BR")}
                </Text>
              </>
            ) : (
              <Text fontSize="md" color="whiteAlpha.800" fontStyle="italic">
                Nenhum torneio encontrado.
              </Text>
            )}
          </VStack>

          <Button
           bg="yellow"
            color="#333"
            _hover={{ bg: "yellow.400" }}
            size="md"
            fontWeight="bold"
            onClick={onCreateOpen}
            mt={{ base: 4, md: 0 }}                      
          >
            Nova Partida
          </Button>
        </Flex>

        <Flex bg="blue.700" justify="center" align="center" flexWrap="wrap" marginTop="-24px" px={4} py={2} gap={4} mb={6}>
          {navLinks.map(({ label, href, icon: Icon }, idx) => (
            <ChakraLink
              key={idx}
              as={RouterLink}
              to={href}
              fontSize="md"
              px={6}
              py={2}
              fontWeight="semibold"
              color="white"
              display="flex"
              alignItems="center"
              gap={2}
              borderBottom="1px solid transparent"
              _hover={{ borderBottom: "2px solid yellow", textDecoration: "none" }}
            >
              <Icon />
              {label}
            </ChakraLink>
          ))}
        </Flex>

        {loading ? (
          <Flex justify="center" align="center" minH="200px">
            <Spinner size="xl" color="#FFD700" />
          </Flex>
        ) : (
          <VStack spacing={8} mt={8} divider={<StackDivider borderColor="whiteAlpha.300" />}>
           {matches.map((jogo) => {
              const team1 = getTimeById(jogo.team1_id);
              const team2 = getTimeById(jogo.team2_id);
              const isFinalizado = jogo.status === "FINALIZADO";

              return (
                <Box
                  key={jogo.id}
                  bgGradient="linear(to-br, #0a1f3c, #112f54)"
                  borderRadius="2xl"
                  p={6}
                  w="full"
                  maxW="700px"
                  mx="auto"
                  boxShadow="dark-lg"
                  border="1px solid rgb(255, 255, 255)"
                  cursor="pointer"
                  onClick={() => openEditModal(jogo)}
                >
                  <Flex
                    align="center"
                    justify="space-between"
                    mb={6}
                    pb={3}
                    borderBottom="1px solid rgba(255, 255, 255, 0.2)"
                  >
                    <Text fontWeight="bold" fontSize="lg" color="yellow.300">
                      Partida {jogo.id}
                    </Text>
                    <Text
                      fontWeight="semibold"
                      color={isFinalizado ? "green.300" : "yellow.300"}
                      fontSize="sm"
                      px={3}
                      py={1}
                      bg={isFinalizado ? "green.900" : "yellow.900"}
                      borderRadius="full"
                      textTransform="uppercase"
                      letterSpacing="wider"
                      boxShadow="md"
                    >
                      {jogo.status}
                    </Text>
                  </Flex>

                  <Flex align="center" justify="space-between" mb={6}>
                    <Flex align="center" gap={4} flex="1">
                      <Image
                        src={team1.logo}
                        boxSize="60px"
                        alt={team1.name}
                        borderRadius="full"
                        border="2px solid white"
                      />
                      <Text
                        fontWeight="bold"
                        fontSize="xl"
                        color={jogo.winner_team_id === team1.id ? "yellow.300" : "gray.300"}
                      >
                        {team1.name}
                      </Text>
                    </Flex>

                    <Box
                      bg="yellow.300"
                      px={6}
                      py={2}
                      borderRadius="xl"
                      fontWeight="extrabold"
                      fontSize="3xl"
                      color="gray.900"
                      mx={4}
                      textAlign="center"
                    >
                      {jogo.score_team1}{" "}
                      <Text as="span" mx={2} fontSize="2xl">
                        x
                      </Text>{" "}
                      {jogo.score_team2}
                    </Box>

                    <Flex align="center" gap={4} flex="1" justifyContent="flex-end">
                      <Text
                        fontWeight="bold"
                        fontSize="xl"
                        color={jogo.winner_team_id === team2.id ? "yellow.300" : "gray.300"}
                      >
                        {team2.name}
                      </Text>
                      <Image
                        src={team2.logo}
                        boxSize="60px"
                        alt={team2.name}
                        borderRadius="full"
                        border="2px solid white"
                      />
                    </Flex>
                  </Flex>

                  <Flex
                    justify="center"
                    gap={10}
                    fontSize="sm"
                    color="gray.400"
                    letterSpacing="wide"
                  >
                    <Flex align="center" gap={2}>
                      <Icon as={MdAccessTime} boxSize={5} color="yellow.300" />
                      <Text>{new Date(jogo.scheduled_at).toLocaleString("pt-BR")}</Text>
                    </Flex>
                    <Flex align="center" gap={2}>
                      <Icon as={FaGamepad} boxSize={5} color="yellow.300" />
                      <Text>{jogo.location || "Local não informado"}</Text>
                    </Flex>
                  </Flex>
                </Box>
              );
            })}
          </VStack>
        )}

        <EditarPartida
          isOpen={isOpen}
          onClose={onClose}
          match={selectedMatch}
          teams={teams}
          apiKey={apiKey}
          onUpdated={handleUpdatedMatch}
          onDelete={handleDeleteMatch}
        />

        <CriarPartida
          isOpen={isCreateOpen}
          onClose={onCreateClose}
          teams={teams}
          apiKey={apiKey}
          onCreated={handleCreatedMatch}
        />

        <Text mt={12} fontSize="sm" color="#00BFFFcc" textAlign="center">
          &copy; 2025 Campeonato Avaí Sports. Todos os direitos reservados.
        </Text>
      </Box>
    </Sidebar>
  );
};

export default Partidas;
