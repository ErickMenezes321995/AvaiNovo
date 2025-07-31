import { 
  Modal,
  ModalOverlay,
  ModalContent,
  Box,
  Flex,
  Text,
  Input,
  VStack,
  Spinner,
  Image,
  useToast,
  Button,
  Heading 
} from "@chakra-ui/react";
import { FC, useEffect, useState } from "react";
import axios from "axios";

interface Player {
  id: number;
  created_at: string;
  nickname: string;
  role: string;
  position: string;
  user_id: number;
  team_id: number;
}

interface Team {
  id: number;
  name: string;
  logo: string;
}

interface TeamMembership {
  id: number;
  player_id: number;
  team_id: number;
  joined_at: string;
  left_at?: string;
}

interface PlayerManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PlayerManagementModal: FC<PlayerManagementModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [searchPlayers, setSearchPlayers] = useState<string>("");
  const [loadingPlayers, setLoadingPlayers] = useState<boolean>(true);

  const [teams, setTeams] = useState<Team[]>([]);
  const [searchTeams, setSearchTeams] = useState<string>("");
  const [loadingTeams, setLoadingTeams] = useState<boolean>(true);

  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const [teamMembers, setTeamMembers] = useState<{
    [key: number]: {
      membershipId: number;
      player: Player;
      joined_at: string;
      left_at?: string;
    }[];
  }>({});
  const [loadingMembers, setLoadingMembers] = useState<boolean>(false);

  const toast = useToast();

  const API_HEADERS = {
    apikey:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };

  useEffect(() => {
    if (!isOpen) return;

    const fetchPlayers = async () => {
      setLoadingPlayers(true);
      try {
        const response = await axios.get(
          "https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/players",
          { headers: API_HEADERS }
        );
        setPlayers(response.data);
      } catch (error) {
        console.error("Erro ao buscar jogadores:", error);
      } finally {
        setLoadingPlayers(false);
      }
    };

    const fetchTeams = async () => {
      setLoadingTeams(true);
      try {
        const response = await axios.get(
          "https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/teams",
          { headers: API_HEADERS }
        );
        setTeams(response.data);
      } catch (error) {
        console.error("Erro ao buscar times:", error);
      } finally {
        setLoadingTeams(false);
      }
    };

    fetchPlayers();
    fetchTeams();
  }, [isOpen]);

  const fetchTeamMembers = async (teamId: number) => {
    setLoadingMembers(true);
    try {
      const membershipRes = await axios.get<TeamMembership[]>(
        `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/team_memberships?team_id=eq.${teamId}`,
        { headers: API_HEADERS }
      );

      const membershipMap = new Map<number, TeamMembership>();
      membershipRes.data.forEach((m) => membershipMap.set(m.player_id, m));

      const teamPlayers = players
        .filter((p) => membershipMap.has(p.id))
        .map((p) => {
          const membership = membershipMap.get(p.id)!;
          return {
            membershipId: membership.id,
            player: p,
            joined_at: membership.joined_at,
            left_at: membership.left_at,
          };
        });

      setTeamMembers((prev) => ({ ...prev, [teamId]: teamPlayers }));
    } catch (error) {
      console.error("Erro ao buscar membros do time:", error);
    } finally {
      setLoadingMembers(false);
    }
  };

  const handleTeamClick = async (teamId: number) => {
    if (selectedTeamId === teamId) {
      setSelectedTeamId(null);
      return;
    }
    setSelectedTeamId(teamId);
    await fetchTeamMembers(teamId);
  };

  const handleAddPlayerToTeam = async (player: Player) => {
    if (!selectedTeamId) {
      toast({
        title: "Selecione um time antes.",
        status: "warning",
        duration: 3000,
      });
      return;
    }
    const now = new Date().toISOString();
    try {
      await axios.post(
        "https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/team_memberships",
        {
          team_id: selectedTeamId,
          player_id: player.id,
          role: player.role,
          joined_at: now,
          left_at: null,
        },
        { headers: API_HEADERS }
      );
      toast({ title: "Jogador adicionado!", status: "success", duration: 2000 });
      await fetchTeamMembers(selectedTeamId);
    } catch (error) {
      console.error(error);
      toast({ title: "Erro ao adicionar jogador.", status: "error", duration: 3000 });
    }
  };

  const handleAddAllPlayersToTeam = async () => {
    if (!selectedTeamId) {
      toast({
        title: "Selecione um time antes.",
        status: "warning",
        duration: 3000,
      });
      return;
    }
    const now = new Date().toISOString();
    try {
      for (const player of filteredPlayers) {
        await axios.post(
          "https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/team_memberships",
          {
            team_id: selectedTeamId,
            player_id: player.id,
            role: player.role,
            joined_at: now,
            left_at: null,
          },
          { headers: API_HEADERS }
        );
      }
      toast({ title: "Todos os jogadores adicionados!", status: "success", duration: 2000 });
      await fetchTeamMembers(selectedTeamId);
    } catch (error) {
      console.error(error);
      toast({ title: "Erro ao adicionar jogadores.", status: "error", duration: 3000 });
    }
  };

  const handleRemovePlayerFromTeam = async (
    teamId: number,
    membershipId: number,
    playerNickname: string
  ) => {
    try {
      await axios.delete(
        `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/team_memberships?id=eq.${membershipId}`,
        { headers: API_HEADERS }
      );
      toast({
        title: `Jogador ${playerNickname} removido do time!`,
        status: "info",
        duration: 2000,
      });
      await fetchTeamMembers(teamId);
    } catch (error) {
      console.error(error);
      toast({
        title: "Erro ao remover jogador.",
        status: "error",
        duration: 3000,
      });
    }
  };

  const filteredPlayers = players
    .filter(
      (player) =>
        !selectedTeamId ||
        !teamMembers[selectedTeamId]?.some((m) => m.player.id === player.id)
    )
    .filter((player) =>
      player.nickname.toLowerCase().includes(searchPlayers.toLowerCase())
    );

  const filteredTeams = teams.filter((team) =>
    team.name.toLowerCase().includes(searchTeams.toLowerCase())
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="6xl" isCentered>
      <ModalOverlay bg="blackAlpha.700" />
      <ModalContent  bg="blackAlpha.700" color="white" p={6} borderRadius="2xl">
      <Box 
        height="100%" 
        bg="blue.700" 
        color="white"  
        textAlign="center"
        borderRadius="10px"
        marginBottom="10px"
        py={4}
        >
        <Heading as="h1" size="xl">
            Gerenciamento de Times
        </Heading>
        </Box>
        <Flex gap={4}>
          {/* Left side: Times e membros */}
          <Box flex="2" pr={6} borderRight="1px solid #444">
            <Box
              bg="blue.700"
              borderRadius="lg"
              mb={2}
              p={4}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const playerId = e.dataTransfer.getData("application/player-id");
                const player = players.find((p) => p.id === Number(playerId));
                if (player) {
                  setTimeout(() => handleAddPlayerToTeam(player), 0);
                }
              }}
            >
              <Input
                type="text"
                bg="rgba(255, 255, 255, 0.8)"
                color="black"
                placeholder="Buscar Times"
                value={searchTeams}
                onChange={(e) => setSearchTeams(e.target.value)}
                mb={3}
              />
              {loadingTeams ? (
                <Spinner />
              ) : (
                <VStack
                  spacing={2}
                  maxH="350px"
                  overflowY="auto"
                  align="start"
                  color="black"
                >
                  {filteredTeams.map((team) => (
                    <Box key={team.id} w="100%">
                      <Flex
                        onClick={() => handleTeamClick(team.id)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          const playerId = e.dataTransfer.getData(
                            "application/player-id"
                          );
                          const player = players.find(
                            (p) => p.id === Number(playerId)
                          );
                          if (player) {
                            setSelectedTeamId(team.id);
                            setTimeout(() => handleAddPlayerToTeam(player), 0);
                          }
                        }}
                        align="center"
                        p={2}
                        bg="gray.200"
                        borderRadius="md"
                        gap={3}
                        _hover={{ bg: "gray.300", cursor: "pointer" }}
                      >
                        <Image
                          src={team.logo}
                          alt={`${team.name} logo`}
                          boxSize="40px"
                          objectFit="contain"
                          borderRadius="md"
                          fallbackSrc="https://via.placeholder.com/40?text=Logo"
                        />
                        <Text fontWeight="bold">{team.name}</Text>
                      </Flex>
                      {selectedTeamId === team.id && (
                        <Box mt={2} pl={12}>
                          {loadingMembers ? (
                            <Spinner size="sm" />
                          ) : teamMembers[team.id]?.length > 0 ? (
                            <VStack align="start" spacing={1}>
                              {teamMembers[team.id].map(
                                ({ membershipId, player, joined_at, left_at }) => (
                                  <Box
                                    key={player.id}
                                    bg="gray.100"
                                    p={2}
                                    borderRadius="md"
                                    w="100%"
                                    draggable={true}
                                    onDragStart={(e) => {
                                      console.log("drag start", membershipId, player.nickname, team.id);
                                      e.dataTransfer.setData(
                                        "application/membership-id",
                                        membershipId.toString()
                                      );
                                      e.dataTransfer.setData(
                                        "application/player-nickname",
                                        player.nickname
                                      );
                                      e.dataTransfer.setData(
                                        "application/team-id",
                                        team.id.toString()
                                      );
                                    }}
                                  >
                                    <Text color="black" fontWeight="medium">
                                      {player.nickname}
                                    </Text>
                                    <Text color="gray.700" fontSize="sm">
                                      Função: {player.role} | Posição: {player.position}
                                    </Text>
                                    <Text color="gray.600" fontSize="xs">
                                      Entrou: {new Date(joined_at).toLocaleString("pt-BR")}
                                    </Text>
                                    {left_at && (
                                      <Text color="gray.500" fontSize="xs">
                                        Saiu: {new Date(left_at).toLocaleString("pt-BR")}
                                      </Text>
                                    )}
                                  </Box>
                                )
                              )}
                            </VStack>
                          ) : (
                            <Text fontSize="sm" color="gray.600">
                              Sem jogadores associados.
                            </Text>
                          )}
                        </Box>
                      )}
                    </Box>
                  ))}
                </VStack>
              )}
            </Box>
          </Box>

          {/* Right side: Lista de jogadores (fora do time) */}
          <Flex
            flex="1"
            direction="column"
            align="center"
            textAlign="center"
            onDragOver={(e) => e.preventDefault()}
            onDrop={async (e) => {
              e.preventDefault();
              console.log("onDrop triggered");
              const membershipId = e.dataTransfer.getData("application/membership-id");
              const playerNickname = e.dataTransfer.getData("application/player-nickname");
              const teamIdStr = e.dataTransfer.getData("application/team-id");
              const teamIdNum = Number(teamIdStr);
              console.log({ membershipId, playerNickname, teamIdNum });

              if (membershipId && teamIdNum) {
                await handleRemovePlayerFromTeam(teamIdNum, Number(membershipId), playerNickname);
              } else {
                console.log("Dados para remoção insuficientes.");
              }
            }}
          >
            <Input
              type="text"
              bg="rgba(255, 255, 255, 0.8)"
              placeholder="Buscar jogadores"
              value={searchPlayers}
              onChange={(e) => setSearchPlayers(e.target.value)}
              mb={4}
            />
            {loadingPlayers ? (
              <Spinner size="lg" mt={4} />
            ) : (
              <>
                <VStack spacing={3} overflowY="auto" maxH="300px" w="100%">
                {filteredPlayers.map((player) => (
                    <Flex
                      key={player.id}
                      p={3}
                      w="100%"
                      bg="gray.700"
                      borderRadius="md"
                      align="center"
                      justify="space-between"
                      _hover={{ bg: "gray.600" }}
                      draggable={true}
                      onDragStart={(e) => {
                        e.dataTransfer.setData("application/player-id", player.id.toString());
                      }}
                    >
                      <Box textAlign="left">
                        <Text fontWeight="bold">{player.nickname}</Text>
                        <Text fontSize="sm" color="gray.300">
                          Função: {player.role} | Posição: {player.position}
                        </Text>
                        <Text fontSize="xs" color="gray.400">
                          Team ID: {player.team_id} | User ID: {player.user_id}
                        </Text>
                      </Box>
                      <Button
                        size="sm"
                        colorScheme="yellow"
                        ml={3}
                        isDisabled={!selectedTeamId}
                        onClick={() => handleAddPlayerToTeam(player)}
                      >
                        +
                      </Button>
                    </Flex>
                  ))}
                </VStack>
                <Button
                  mt={4}
                  colorScheme="yellow"
                  onClick={handleAddAllPlayersToTeam}
                  isDisabled={!selectedTeamId || filteredPlayers.length === 0}
                >
                  Adicionar Todos
                </Button>
              </>
            )}
          </Flex>
        </Flex>
      </ModalContent>
    </Modal>
  );
};
