import React, { useState, useEffect } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  Input,
  FormControl,
  FormLabel,
  Select,
  VStack,
  HStack,
  Textarea,
  Box,
  Text,
  SimpleGrid,
  Alert,
  AlertIcon,
  useToast,
} from "@chakra-ui/react";
import { adminGlobalModalCloseButtonProps, adminGlobalModalContentProps, adminGlobalModalFooterProps, adminGlobalModalHeaderProps } from "../../../../../styles/adminGlobalModalStyles";
import { api } from '../../../../../API';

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

interface MatchCreateData {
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

interface Round {
  id: number;
  order_number: number;
  tournament_id: number; 
}

interface Tournament {
  id: number;
  description: string;
}

interface SorteioPartidaProps {
  isOpen: boolean;
  onClose: () => void;
  teams: Team[];
  onCreated: (createdMatch: Match) => void;
  tournamentId: number;
}

interface DrawnMatch {
  team1: Team;
  team2: Team;
}

const SorteioPartida: React.FC<SorteioPartidaProps > = ({
  isOpen,
  onClose,
  teams,
  onCreated,
  tournamentId,
}) => {
  const getCurrentDateTime = () => {
    const now = new Date();
    now.setHours(now.getHours() + 1);
    return now.toISOString().slice(0, 16);
  };

  const [formData, setFormData] = useState<MatchCreateData>({
    round_id: 0,
    tournament_id: tournamentId,
    team1_id: 0,
    team2_id: 0,
    scheduled_at: getCurrentDateTime(),
    location: "Estádio Principal",
    score_team1: 0,
    score_team2: 0,
    status: "AGENDADO",
    winner_team_id: null,
  });

  const [rounds, setRounds] = useState<Round[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawnMatches, setDrawnMatches] = useState<DrawnMatch[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (!isOpen) return;

    const fetchData = async () => {
      try {
        const [roundsRes, tournamentsRes] = await Promise.all([
          api.get<Round[]>(`/api/rounds`),
          api.get<Tournament[]>(`/api/tournaments`),
        ]);
        setRounds(roundsRes.data);
        setTournaments(tournamentsRes.data);
        
        setFormData(prev => ({
          ...prev,
          tournament_id: tournamentId,
          scheduled_at: prev.scheduled_at || getCurrentDateTime(),
          location: prev.location || "Estádio Principal",
        }));
      } catch (error) {
        console.error("Erro ao buscar dados:", error);
        showToast("Erro ao carregar dados", "error");
      }
    };

    fetchData();
  }, [isOpen, tournamentId]);

  const showToast = (message: string, type: "success" | "error" | "warning" = "success") => {
    toast({
      title: message,
      status: type,
      duration: 3000,
      isClosable: true,
      position: "top-right",
    });
  };

  const handleChange = (field: keyof MatchCreateData, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDrawMatches = () => {
    if (teams.length < 2) {
      showToast("É necessário ter pelo menos 2 times para fazer o sorteio", "warning");
      return;
    }

    setIsDrawing(true);
    
    setTimeout(() => {
      const shuffledTeams = [...teams].sort(() => Math.random() - 0.5);
      const matches: DrawnMatch[] = [];
      
      for (let i = 0; i < shuffledTeams.length; i += 2) {
        if (i + 1 < shuffledTeams.length) {
          matches.push({
            team1: shuffledTeams[i],
            team2: shuffledTeams[i + 1],
          });
        }
      }
      
      setDrawnMatches(matches);
      setIsDrawing(false);
      showToast(`${matches.length} jogos sorteados com sucesso!`, "success");
    }, 1000);
  };

  // Função para buscar a partida criada com ID real
  const fetchCreatedMatch = async (team1Id: number, team2Id: number): Promise<Match | null> => {
    try {
      // Buscar partidas recentes do mesmo torneio e rodada
      const response = await api.get<Match[]>(
        `/api/matches?tournament_id=${formData.tournament_id}&round_id=${formData.round_id}`
      );
      
      // Encontrar a partida mais recente com os times correspondentes
      const recentMatch = response.data.find(match => 
        match.team1_id === team1Id && match.team2_id === team2Id
      );
      
      return recentMatch || null;
    } catch (error) {
      console.error("Erro ao buscar partida criada:", error);
      return null;
    }
  };

  // Função para criar todos os jogos sorteados
  const handleCreateAllMatches = async () => {
    if (drawnMatches.length === 0 || !formData.round_id || !formData.tournament_id) {
      showToast("Selecione rodada e torneio antes de criar os jogos", "warning");
      return;
    }

    if (!formData.scheduled_at) {
      showToast("Defina a data e hora dos jogos", "warning");
      return;
    }

    if (!formData.location) {
      showToast("Defina o local dos jogos", "warning");
      return;
    }

    setLoading(true);

    try {
      const createdMatches: Match[] = [];

      for (const match of drawnMatches) {
        const matchToSend = {
          round_id: formData.round_id,
          tournament_id: formData.tournament_id,
          team1_id: match.team1.id,
          team2_id: match.team2.id,
          scheduled_at: formData.scheduled_at,
          location: formData.location,
          score_team1: 0,
          score_team2: 0,
          status: "AGENDADO",
          winner_team_id: null,
        };

        // Criar partida no backend
        const response = await api.post(
          `/api/matches`,
          matchToSend
        );

        let createdMatch: Match;

        // Se a resposta tem ID, usar os dados do backend
        if (response.data && response.data.id) {
          createdMatch = {
            id: response.data.id, // ID REAL do backend
            round_id: response.data.round_id,
            tournament_id: response.data.tournament_id,
            team1_id: response.data.team1_id,
            team2_id: response.data.team2_id,
            scheduled_at: response.data.scheduled_at,
            location: response.data.location,
            score_team1: response.data.score_team1 || 0,
            score_team2: response.data.score_team2 || 0,
            status: response.data.status || "AGENDADO",
            winner_team_id: response.data.winner_team_id || null,
          };
        } else {
          // Se não tem ID, buscar a partida criada
          const fetchedMatch = await fetchCreatedMatch(match.team1.id, match.team2.id);
          if (fetchedMatch) {
            createdMatch = fetchedMatch;
          } else {
            // Fallback: criar objeto com dados enviados (último recurso)
            console.warn("Usando fallback para criar objeto de partida");
            createdMatch = {
              id: Date.now(), // ID temporário (não ideal)
              round_id: formData.round_id,
              tournament_id: formData.tournament_id,
              team1_id: match.team1.id,
              team2_id: match.team2.id,
              scheduled_at: formData.scheduled_at,
              location: formData.location,
              score_team1: 0,
              score_team2: 0,
              status: "AGENDADO",
              winner_team_id: null,
            };
          }
        }

        createdMatches.push(createdMatch);
        onCreated(createdMatch);
      }

      showToast(`${createdMatches.length} jogos criados com sucesso!`, "success");
      onClose();
      setDrawnMatches([]);
      
      setFormData({
        round_id: 0,
        tournament_id: tournamentId,
        team1_id: 0,
        team2_id: 0,
        scheduled_at: getCurrentDateTime(),
        location: "Estádio Principal",
        score_team1: 0,
        score_team2: 0,
        status: "AGENDADO",
        winner_team_id: null,
      });
    } catch (error) {
      console.error("Erro ao criar partidas:", error);
      showToast("Erro ao criar algumas partidas", "error");
    } finally {
      setLoading(false);
    }
  };

  // Função para criar um jogo específico
  const handleCreateSingleMatch = async (match: DrawnMatch) => {
    if (!formData.round_id || !formData.tournament_id) {
      showToast("Selecione rodada e torneio antes de criar o jogo", "warning");
      return;
    }

    if (!formData.scheduled_at) {
      showToast("Defina a data e hora do jogo", "warning");
      return;
    }

    if (!formData.location) {
      showToast("Defina o local do jogo", "warning");
      return;
    }

    setLoading(true);

    try {
      const matchToSend = {
        round_id: formData.round_id,
        tournament_id: formData.tournament_id,
        team1_id: match.team1.id,
        team2_id: match.team2.id,
        scheduled_at: formData.scheduled_at,
        location: formData.location,
        score_team1: 0,
        score_team2: 0,
        status: "AGENDADO",
        winner_team_id: null,
      };

      // Criar partida no backend
      const response = await api.post(
        `/api/matches`,
        matchToSend
      );

      let createdMatch: Match;

      // Se a resposta tem ID, usar os dados do backend
      if (response.data && response.data.id) {
        createdMatch = {
          id: response.data.id, // ID REAL do backend
          round_id: response.data.round_id,
          tournament_id: response.data.tournament_id,
          team1_id: response.data.team1_id,
          team2_id: response.data.team2_id,
          scheduled_at: response.data.scheduled_at,
          location: response.data.location,
          score_team1: response.data.score_team1 || 0,
          score_team2: response.data.score_team2 || 0,
          status: response.data.status || "AGENDADO",
          winner_team_id: response.data.winner_team_id || null,
        };
      } else {
        // Se não tem ID, buscar a partida criada
        const fetchedMatch = await fetchCreatedMatch(match.team1.id, match.team2.id);
        if (fetchedMatch) {
          createdMatch = fetchedMatch;
        } else {
          // Fallback: criar objeto com dados enviados (último recurso)
          console.warn("Usando fallback para criar objeto de partida");
          createdMatch = {
            id: Date.now(), // ID temporário (não ideal)
            round_id: formData.round_id,
            tournament_id: formData.tournament_id,
            team1_id: match.team1.id,
            team2_id: match.team2.id,
            scheduled_at: formData.scheduled_at,
            location: formData.location,
            score_team1: 0,
            score_team2: 0,
            status: "AGENDADO",
            winner_team_id: null,
          };
        }
      }

      onCreated(createdMatch);
      
      setDrawnMatches(prev => prev.filter(m => 
        m.team1.id !== match.team1.id || m.team2.id !== match.team2.id
      ));

      showToast("Jogo criado com sucesso!", "success");
    } catch (error) {
      console.error("Erro ao criar partida:", error);
      showToast("Erro ao criar partida", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setDrawnMatches([]);
    setFormData({
      round_id: 0,
      tournament_id: tournamentId,
      team1_id: 0,
      team2_id: 0,
      scheduled_at: getCurrentDateTime(),
      location: "Estádio Principal",
      score_team1: 0,
      score_team2: 0,
      status: "AGENDADO",
      winner_team_id: null,
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} isCentered size="lg">
      <ModalOverlay />
      <ModalContent p={4} {...adminGlobalModalContentProps}>
        <ModalHeader
          fontSize="2xl"
          fontWeight="bold"
          textAlign="center"
          pb={3}
          borderRadius="20px 20px 0 0"
          {...adminGlobalModalHeaderProps}
        >
          Sorteio de Partidas
        </ModalHeader>
        <ModalCloseButton {...adminGlobalModalCloseButtonProps} />
        <ModalBody>
          <VStack spacing={5} pt={2}>
            <FormControl>
              <FormLabel>Torneio</FormLabel>
              <Select
                value={formData.tournament_id}
                onChange={(e) => handleChange("tournament_id", Number(e.target.value))}
                bg="gray.100"
                isDisabled
              >
                <option value="">Selecione um torneio</option>
                {tournaments
                  .filter(t => t.id === tournamentId)
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.description}
                    </option>
                  ))}
              </Select>
            </FormControl>

            <FormControl>
              <FormLabel>Rodada</FormLabel>
              <Select
                value={formData.round_id}
                onChange={(e) => handleChange("round_id", Number(e.target.value))}
                bg="gray.100"
                isDisabled={!formData.tournament_id}
              >
                <option value="">Selecione uma rodada</option>
                {rounds
                  .filter((round) => round.tournament_id === formData.tournament_id)
                  .map((round) => (
                    <option key={round.id} value={round.id}>
                      Rodada {round.order_number}
                    </option>
                  ))}
              </Select>
            </FormControl>

            <FormControl>
              <FormLabel fontSize="sm">Data e Hora</FormLabel>
              <Input
                type="datetime-local"
                value={formData.scheduled_at}
                onChange={(e) => handleChange("scheduled_at", e.target.value)}
                bg="gray.100"
                size="sm"
                required
              />
            </FormControl>

            <FormControl>
              <FormLabel>Local</FormLabel>
              <Textarea
                value={formData.location || ""}
                onChange={(e) => handleChange("location", e.target.value)}
                bg="gray.100"
                placeholder="Estádio Principal"
                required
              />
            </FormControl>

            <Button
              bg="#EAC53E"
              color="#07111D"
              _hover={{ bg: "#F2D35D" }}
              onClick={handleDrawMatches}
              isLoading={isDrawing}
              loadingText="Sorteando..."
              width="100%"
            >
              Sortear Jogos
            </Button>

            {drawnMatches.length > 0 && (
              <Box width="100%">
                <Text fontWeight="bold" mb={3} textAlign="center">
                  Jogos Sorteados ({drawnMatches.length})
                </Text>
                
                <Alert status="info" mb={4} borderRadius="md" bg="#102B40" color="#B8C5D1" border="1px solid rgba(234, 197, 62, 0.2)">
                  <AlertIcon color="#EAC53E" />
                  Todos os jogos serão criados com: Placar 0x0 | Status: AGENDADO
                </Alert>

                <SimpleGrid columns={1} spacing={3} maxH="300px" overflowY="auto">
                  {drawnMatches.map((match, index) => (
                    <Box
                      key={index}
                      p={3}
                      border="1px solid"
                      borderColor="rgba(148, 163, 179, 0.24)"
                      borderRadius="md"
                      bg="#102B40"
                    >
                      <Text textAlign="center" fontWeight="medium" mb={2}>
                        Jogo {index + 1}
                      </Text>
                      <HStack justify="space-between">
                        <Text flex={1} textAlign="center">
                          {match.team1.name}
                        </Text>
                        <Text fontWeight="bold" mx={2}>VS</Text>
                        <Text flex={1} textAlign="center">
                          {match.team2.name}
                        </Text>
                      </HStack>
                      <Button
                        size="sm"
                        bg="#EAC53E"
                        color="#07111D"
                        _hover={{ bg: "#F2D35D" }}
                        mt={2}
                        width="100%"
                        onClick={() => handleCreateSingleMatch(match)}
                        isLoading={loading}
                      >
                        Criar Este Jogo
                      </Button>
                    </Box>
                  ))}
                </SimpleGrid>

                <Button
                  bg="#EAC53E"
                  color="#07111D"
                  _hover={{ bg: "#F2D35D" }}
                  onClick={handleCreateAllMatches}
                  isLoading={loading}
                  loadingText="Criando..."
                  width="100%"
                  mt={4}
                >
                  Criar Todos os Jogos ({drawnMatches.length})
                </Button>
              </Box>
            )}
          </VStack>
        </ModalBody>
        <ModalFooter {...adminGlobalModalFooterProps}>
          <Button variant="outline" mr={3} onClick={handleClose} color="#EAC53E" borderColor="#EAC53E" _hover={{ bg: "rgba(234, 197, 62, 0.1)" }}>
            Fechar
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default SorteioPartida;
