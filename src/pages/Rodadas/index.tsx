import React, { useEffect, useState } from "react";
import {
  Box,
  Text,
  Flex,
  Heading,
  VStack,
  Icon,
  Spinner,
  Image,
  Button,
  Link,
} from "@chakra-ui/react";
import { MdAccessTime } from "react-icons/md";
import {
  FaGamepad,
  FaClipboardList,
  FaCalendarAlt,
  FaFutbol,
  FaTrophy,
  FaEdit,
} from "react-icons/fa";
import Sidebar from "../../components_times/sidebarTimes/SidebarTimes";
import ModalNovaRodada from "../../components_rodada/novarodada";
import ModalEditarRodada from "../../components_rodada/editarodada";
import axios from "axios";
import { useParams, Link as RouterLink } from "react-router-dom";

interface Tournament {
  id: number;
  description: string;
  start_date: string;
  end_date: string;
}

interface Match {
  id: number;
  location?: string;
  scheduled_at: string;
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

interface Rodada {
  id: number;
  order_number: number;
  start_date: string;
  end_date: string;
  status: string;
  matches: Match[];
}

const Rodadas: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const tournamentId = Number(id);

  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [rodadas, setRodadas] = useState<Rodada[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedRodadaId, setExpandedRodadaId] = useState<number | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [rodadaSelecionada, setRodadaSelecionada] = useState<Rodada | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [novaRodadaData, setNovaRodadaData] = useState({
    order_number: "",
    start_date: "",
    end_date: "",
  });

  useEffect(() => {
  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const [tournamentRes, rodadasRes, teamsRes] = await Promise.all([
        axios.get<Tournament[]>(`https://app-esports-hub-api.onrender.com/api/tournaments?tournament_id=${tournamentId}`,
          {headers: {Authorization: `Bearer ${token}`}}
        ),
        axios.get<Rodada[]>(`https://app-esports-hub-api.onrender.com/api/rounds?tournament_id=${tournamentId}`, {
          headers: {Authorization: `Bearer ${token}`}
        }),
        axios.get<Team[]>(`https://app-esports-hub-api.onrender.com/api/team`, {
          headers: {Authorization: `Bearer ${token}`}
        }),
      ]);

      if (tournamentRes.data.length > 0) {
        setTournament(tournamentRes.data[0]);
      }
      setRodadas(rodadasRes.data.map((rodada) => ({
        ...rodada,
        matches: Array.isArray(rodada.matches) ? rodada.matches : [],
      })));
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


  const isDateInRange = (start: string, end: string) => {
    const today = new Date();
    return today >= new Date(start) && today <= new Date(end);
  };

  const isActive =
    tournament?.start_date && tournament?.end_date
      ? isDateInRange(tournament.start_date, tournament.end_date)
      : false;

  const getTimeById = (id: number) =>
    teams.find((team) => team.id === id) || { id: -1, name: "Time", logo: "" };

  const toggleRodada = async (rodada: Rodada) => {
    if (expandedRodadaId === rodada.id) {
      setExpandedRodadaId(null);
      return;
    }

    setExpandedRodadaId(rodada.id);

    try {
      const token = localStorage.getItem("token");
      const response = await axios.get<Match[]>(
        `https://app-esports-hub-api.onrender.com/api/matches?round_id=${rodada.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const matches = Array.isArray(response.data) ? response.data : [];

      setRodadas((prev) => prev.map((item) =>
        item.id === rodada.id ? { ...item, matches } : item
      ));
    } catch (error) {
      console.error("Erro ao buscar partidas da rodada:", error);
      setRodadas((prev) => prev.map((item) =>
        item.id === rodada.id ? { ...item, matches: [] } : item
      ));
    }
  };

  const selectedRodada = rodadas.find((rodada) => rodada.id === expandedRodadaId);
  const selectedMatches = selectedRodada?.matches ?? [];

  const navLinks = [
    { label: "Inscrições", href: `/inscricao/${tournamentId}`, icon: FaClipboardList },
    { label: "Rodadas", href: `/torneio/rodadas/${tournamentId}`, icon: FaCalendarAlt },
    { label: "Partidas", href: `/torneio/partidas/${tournamentId}`, icon: FaFutbol },
    { label: "Classificação", href: `/torneio/classificacao/${tournamentId}`, icon: FaTrophy },
  ];

  const handleUpdateRodada = (updatedRodada: Omit<Rodada, "matches">) => {
    setRodadas((prev) =>
      prev.map((r) =>
        r.id === updatedRodada.id
          ? { ...r, ...updatedRodada } 
          : r
      )
    );
  };

 const handleDeleteRodada = (id: number) => {
  setRodadas((prev) => prev.filter((r) => r.id !== id));
};


  return (
    <Sidebar>
      <Box
        py={6}
        px={{ base: 4, md: 8 }}
        fontFamily="'Orbitron', sans-serif"
        color="#00BFFF"
        minHeight="100vh"
        bg="transparent"
      >
        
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
            mt={{ base: 4, md: 0 }}
            onClick={() => setIsModalOpen(true)}
          >
            Nova Rodada
          </Button>
        </Flex>

       
        <Flex
          bg="blue.700"
          justify="center"
          align="center"
          flexWrap="wrap"
          marginTop="-24px"
          px={4}
          py={2}
          gap={4}
          mb={6}
        >
          {navLinks.map(({ label, href, icon: Icon }, idx) => (
            <Link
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
            </Link>
          ))}
        </Flex>

        
        {loading ? (
          <Flex justify="center" align="center" minH="200px">
            <Spinner size="xl" color="yellow.400" />
          </Flex>
        ) : (
          <Flex gap={6} height="70vh" overflow="hidden">
            <Box
              flex="1"
              bg="blue.700"
              borderRadius="md"
              p={4}
              overflowY="auto"
              maxW="280px"
            >
              <VStack spacing={3} align="stretch">
                {rodadas
                  .sort((a, b) => a.order_number - b.order_number)
                  .map((r) => (
                    <Flex key={r.id} align="center" gap={2}>
                      <Button
                        aria-label={`Editar rodada ${r.order_number}`}
                        size="sm"
                        colorScheme="yellow"
                        onClick={(e) => {
                          e.stopPropagation();
                          setRodadaSelecionada(r);
                          setIsEditModalOpen(true);
                        }}
                      >
                        <FaEdit />
                      </Button>
                      <Button
                        onClick={() => toggleRodada(r)}
                        bg={expandedRodadaId === r.id ? "yellow.400" : "blue.600"}
                        color={expandedRodadaId === r.id ? "black" : "white"}
                        borderRadius="md"
                        fontWeight="bold"
                        _hover={{ bg: "yellow.300", color: "black" }}
                        flex="1"
                        textAlign="left"
                      >
                        Rodada {r.order_number}
                      </Button>
                    </Flex>
                  ))}
              </VStack>
            </Box>

            <Box
              flex="3"
              bg="blue.900"
              borderRadius="md"
              p={4}
              overflowY="auto"
              border="1px solid #444"
            >
              {expandedRodadaId !== null ? (
                selectedMatches.length ? (
                  selectedMatches.map((match) => {
                      const team1 = getTimeById(match.team1_id);
                      const team2 = getTimeById(match.team2_id);
                      const isFinalizado = match.status === "FINALIZADO";

                      return (
                        <Box
                          key={match.id}
                          bgGradient="linear(to-br, #0a1f3c, #112f54)"
                          borderRadius="2xl"
                          p={6}
                          w="full"
                          boxShadow="dark-lg"
                          border="1px solid rgb(255, 255, 255)"
                          mb={6}
                        >
                          <Flex
                            align="center"
                            justify="space-between"
                            mb={6}
                            pb={3}
                            borderBottom="1px solid rgba(255, 255, 255, 0.2)"
                          >
                            <Text fontWeight="bold" fontSize="lg" color="yellow.300">
                              Partida {match.id}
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
                              {match.status}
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
                                color={
                                  match.winner_team_id === team1.id
                                    ? "yellow.300"
                                    : "gray.300"
                                }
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
                              {match.score_team1}{" "}
                              <Text as="span" mx={2} fontSize="2xl">
                                x
                              </Text>{" "}
                              {match.score_team2}
                            </Box>

                            <Flex
                              align="center"
                              gap={4}
                              flex="1"
                              justifyContent="flex-end"
                            >
                              <Text
                                fontWeight="bold"
                                fontSize="xl"
                                color={
                                  match.winner_team_id === team2.id
                                    ? "yellow.300"
                                    : "gray.300"
                                }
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
                              <Text>
                                {new Date(match.scheduled_at).toLocaleString("pt-BR")}
                              </Text>
                            </Flex>
                            <Flex align="center" gap={2}>
                              <Icon as={FaGamepad} boxSize={5} color="yellow.300" />
                              <Text>{match.location || "Local não informado"}</Text>
                            </Flex>
                          </Flex>
                        </Box>
                      );
                    })
                ) : (
                  <Text color="gray.300">Nenhuma partida nesta rodada.</Text>
                )
              ) : (
                <Text color="gray.300" textAlign="center" mt={20}>
                  Selecione uma rodada para ver as partidas
                </Text>
              )}
            </Box>
          </Flex>
        )}

        <Text mt={12} fontSize="sm" color="#00BFFFcc" textAlign="center">
          &copy; 2025 Campeonato Avaí Sports. Todos os direitos reservados.
        </Text>
        <ModalNovaRodada
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          novaRodadaData={novaRodadaData}
          setNovaRodadaData={setNovaRodadaData}
          onRodadaCriada={(novaRodada) => {
            setRodadas((prev) => [...prev, { ...novaRodada, matches: [] }]);
            setIsModalOpen(false);
          }}
          tournament_id={tournamentId} // ✅ Aqui foi adicionado
        />


       <ModalEditarRodada
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        rodada={rodadaSelecionada}
        onUpdate={handleUpdateRodada}
        onDelete={handleDeleteRodada}
      />
      </Box>
    </Sidebar>
  );
};

export default Rodadas;
