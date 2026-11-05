// src/pages/classificacao/Classificacao.tsx
import React, { useEffect, useState } from "react";
import {
  Box,
  Text,
  Flex,
  Heading,
  VStack,
  StackDivider,
  Spinner,
  Image,
  Link as ChakraLink,
} from "@chakra-ui/react";
import { FaClipboardList, FaCalendarAlt, FaFutbol, FaTrophy } from "react-icons/fa";
import Sidebar from "../../components_times/sidebarTimes/SidebarTimes";
import { useParams, Link as RouterLink } from "react-router-dom";
import axios from "axios";

interface Tournament {
  id: number;
  description: string;
  start_date: string;
  end_date: string;
}

interface Match {
  id: number;
  tournament_id: number;
  team1_id: number;
  team2_id: number;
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

interface TeamStats {
  id: number;
  name: string;
  logo: string;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  points: number;
}

const Classificacao: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const tournamentId = Number(id);

  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(false);

  const apiKey =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q";
  const headers = {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
            apikey: apiKey,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };

 useEffect(() => {
  const fetchData = async () => {
    setLoading(true);
    try {
      const [tournamentRes, teamsRes, matchesRes] = await Promise.all([
        // rota interna para buscar torneio
        axios.get<Tournament[]>(`https://app-esports-hub-api.onrender.com/api/tournaments?tournament_id=${tournamentId}`),
        // rota interna para buscar times
        axios.get<Team[]>(`https://app-esports-hub-api.onrender.com/api/team`),
        // rota interna para buscar partidas
        axios.get<Match[]>(`https://app-esports-hub-api.onrender.com/api/matches?tournament_id=${tournamentId}`),
      ]);

      // Ajuste para manter compatibilidade com arrays
      if (tournamentRes.data.length > 0) {
        setTournament(tournamentRes.data[0]);
      }
      setTeams(teamsRes.data);
      setMatches(matchesRes.data);
    } catch (error) {
      console.error("Erro ao buscar classificação:", error);
    } finally {
      setLoading(false);
    }
  };

  if (tournamentId && !isNaN(tournamentId)) {
    fetchData();
  }
}, [tournamentId]);


  const calculateStats = (): TeamStats[] => {
    return teams.map((team) => {
      const teamId = Number(team.id);
      const jogos = matches.filter(
        (m) => Number(m.team1_id) === teamId || Number(m.team2_id) === teamId
      );

      let wins = 0,
        draws = 0,
        losses = 0,
        goals_for = 0,
        goals_against = 0;

      jogos.forEach((j) => {
        const isTeam1 = Number(j.team1_id) === teamId;
        const gf = Number(isTeam1 ? j.score_team1 : j.score_team2) || 0;
        const ga = Number(isTeam1 ? j.score_team2 : j.score_team1) || 0;

        goals_for += gf;
        goals_against += ga;

        if (j.status === "FINALIZADO") {
          if (gf > ga) wins++;
          else if (gf === ga) draws++;
          else losses++;
        }
      });

      return {
        id: team.id,
        name: team.name,
        logo: team.logo,
        wins,
        draws,
        losses,
        goals_for,
        goals_against,
        points: wins * 3 + draws,
      };
    });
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

  const stats = calculateStats().sort((a, b) => b.points - a.points);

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
        </Flex>

        <Flex bg="blue.700" justify="center" align="center" flexWrap="wrap" marginTop="-35px" px={4} py={2} gap={4} mb={6}>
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
          <VStack spacing={6} divider={<StackDivider borderColor="whiteAlpha.300" />} mt={8}>
            {stats.map((team, idx) => (
              <Flex
                key={team.id}
                align="center"
                bgGradient="linear(to-br, #0a1f3c, #112f54)"
                p={6}
                borderRadius="2xl"
                w="full"
                maxW="700px"
                mx="auto"
                boxShadow="dark-lg"
                border="1px solid rgb(255, 255, 255)"
                justify="space-between"
              >
                <Flex align="center" gap={4}>
                  <Text fontSize="2xl" color="yellow.300" fontWeight="extrabold" minW="30px">
                    {idx + 1}
                  </Text>
                  <Image src={team.logo} boxSize="50px" borderRadius="full" border="2px solid white" />
                  <Text fontSize="lg" fontWeight="bold" color="white">
                    {team.name}
                  </Text>
                </Flex>

                <Flex gap={4} color="white" fontWeight="bold">
                  <Text>P: {team.points}</Text>
                  <Text>V: {team.wins}</Text>
                  <Text>E: {team.draws}</Text>
                  <Text>D: {team.losses}</Text>
                  <Text>GP: {team.goals_for}</Text>
                  <Text>GC: {team.points}</Text>
                </Flex>
              </Flex>
            ))}
          </VStack>
        )}

        <Text mt={12} fontSize="sm" color="#00BFFFcc" textAlign="center">
          &copy; 2025 Campeonato Avaí Sports. Todos os direitos reservados.
        </Text>
      </Box>
    </Sidebar>
  );
};

export default Classificacao;
