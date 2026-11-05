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
import { FC, useEffect, useRef, useState } from "react";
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
  const addingMemberships = useRef(new Set<string>());

  const toast = useToast();

  useEffect(() => {
    if (!isOpen) return;

    const fetchPlayers = async () => {
      setLoadingPlayers(true);
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(
          "https://app-esports-hub-api.onrender.com/api/gamer",
          {
            headers: { Authorization: `Bearer ${token}` },
            timeout: 10000
          }
        );
        setPlayers(response.data);
      } catch (error) {
        console.error("Erro ao buscar jogadores:", error);
        toast({
          title: "Erro ao carregar jogadores",
          status: "error",
          duration: 3000,
        });
      } finally {
        setLoadingPlayers(false);
      }
    };

    const fetchTeams = async () => {
      setLoadingTeams(true);
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(
          "https://app-esports-hub-api.onrender.com/api/team",
          {
            headers: { Authorization: `Bearer ${token}` },
            timeout: 10000
          }
        );
        setTeams(response.data);
      } catch (error) {
        console.error("Erro ao buscar times:", error);
        toast({
          title: "Erro ao carregar times",
          status: "error",
          duration: 3000,
        });
      } finally {
        setLoadingTeams(false);
      }
    };

    Promise.all([fetchPlayers(), fetchTeams()]).catch(error => {
      console.error("Erro ao carregar dados iniciais:", error);
    });

  }, [isOpen]);
  const fetchTeamMembers = async (teamId: number) => {
    setLoadingMembers(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `https://app-esports-hub-api.onrender.com/api/team_memberships?team_id=${teamId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      const memberships = response.data;

      const teamPlayers = memberships.flatMap((membership: any) => {
        const membershipTeamId = membership.teamId ?? membership.team_id;
        if (Number(membershipTeamId) !== teamId) return [];

        const playerId = membership.playerId ?? membership.player_id;
        const player = players.find((item) => item.id === Number(playerId));

        if (!player) return [];

        return [{
          membershipId: membership.id,
          player,
          joined_at: membership.joined_at,
          left_at: membership.left_at,
        }];
      });

      setTeamMembers((prev) => ({ ...prev, [teamId]: teamPlayers }));

    } catch (error) {
      console.error("Erro ao buscar membros do time:", error);

      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          setTeamMembers((prev) => ({ ...prev, [teamId]: [] }));
        } else if (error.response?.status === 500) {
          toast({
            title: "Erro no servidor",
            description: "Não foi possível carregar os membros do time",
            status: "error",
            duration: 3000,
          });
        }
      } else {
        toast({
          title: "Erro de conexão",
          description: "Verifique sua conexão com a internet",
          status: "error",
          duration: 3000,
        });
      }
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

  const handleAddPlayerToTeam = async (player: Player, teamId = selectedTeamId) => {
    if (!teamId) {
      toast({
        title: "Selecione um time antes.",
        status: "warning",
        duration: 3000,
      });
      return;
    }

    const requestKey = `${teamId}:${player.id}`;
    if (addingMemberships.current.has(requestKey)) return;
    addingMemberships.current.add(requestKey);

    const now = new Date().toISOString();

    const newMember = {
      membershipId: Date.now(), 
      player,
      joined_at: now,
      left_at: null
    };


    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "https://app-esports-hub-api.onrender.com/api/team_memberships", 
        {
          team_id: teamId,
          player_id: player.id,
          role: player.role,
          joined_at: now,
          left_at: null,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      toast({
        title: "Jogador adicionado!",
        status: "success",
        duration: 2000
      });

      await fetchTeamMembers(teamId);

    } catch (error) {
      console.error("Erro ao adicionar jogador:", error);

      setTeamMembers(prev => ({
        ...prev,
        [teamId]: prev[teamId]?.filter(m => m.membershipId !== newMember.membershipId) || []
      }));

      let errorMessage = "Erro ao adicionar jogador";

      if (axios.isAxiosError(error)) {
        if (error.response?.status === 409) {
          errorMessage = "Jogador já está no time";
        } else if (error.response?.status === 404) {
          errorMessage = "Time ou jogador não encontrado";
        } else if (error.response?.data?.error) {
          errorMessage = error.response.data.error;
        } else if (error.code === 'ECONNREFUSED') {
          errorMessage = "Servidor do backend indisponível";
        } else if (error.code === 'ECONNABORTED') {
          errorMessage = "Tempo limite excedido";
        }
      }

      toast({
        title: errorMessage,
        status: "error",
        duration: 4000,
        isClosable: true
      });
    } finally {
      addingMemberships.current.delete(requestKey);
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

    const originalTeamMembers = { ...teamMembers };

    try {
       const token = localStorage.getItem("token");
      const addPromises = filteredPlayers.map(player =>
        axios.post(
          "https://app-esports-hub-api.onrender.com/api/team_memberships", 
          {
            team_id: selectedTeamId,
            player_id: player.id,
            role: player.role,
            joined_at: now,
            left_at: null,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            timeout: 10000
          }
        )
      );

      const results = await Promise.allSettled(addPromises);

      const failedRequests = results.filter(result => result.status === 'rejected');

      if (failedRequests.length > 0) {
        console.error("Algumas requisições falharam:", failedRequests);

        if (failedRequests.length === results.length) {

          throw new Error("Falha ao adicionar todos os jogadores");
        } else {

          toast({
            title: `${results.length - failedRequests.length} jogadores adicionados com sucesso!`,
            description: `${failedRequests.length} jogadores não puderam ser adicionados.`,
            status: "warning",
            duration: 4000
          });
        }
      } else {

        toast({
          title: "Todos os jogadores adicionados!",
          status: "success",
          duration: 2000
        });
      }


      await fetchTeamMembers(selectedTeamId);

    } catch (error) {
      console.error("Erro ao adicionar jogadores:", error);

      setTeamMembers(originalTeamMembers);

      let errorMessage = "Erro ao adicionar jogadores";

      if (axios.isAxiosError(error)) {
        if (error.response?.status === 409) {
          errorMessage = "Alguns jogadores já estão no time";
        } else if (error.response?.data?.error) {
          errorMessage = error.response.data.error;
        } else if (error.code === 'ECONNREFUSED') {
          errorMessage = "Servidor do backend indisponível";
        }
      }

      toast({
        title: errorMessage,
        status: "error",
        duration: 4000,
        isClosable: true
      });
    }
  };

  const handleRemovePlayerFromTeam = async (
    teamId: number,
    membershipId: number,
    playerNickname: string
  ) => {
    if (!membershipId || isNaN(membershipId)) {
      toast({
        title: "ID de membro inválido",
        status: "warning",
        duration: 3000
      });
      return;
    }


    const originalMembers = [...(teamMembers[teamId] || [])];

    setTeamMembers(prev => ({
      ...prev,
      [teamId]: prev[teamId]?.filter(m => m.membershipId !== membershipId) || []
    }));

    try {
      const token = localStorage.getItem("token");
      const url = `https://app-esports-hub-api.onrender.com/api/team_memberships/${membershipId}`;

      const response = await axios.delete(url, {
        timeout: 10000,
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.status === 200) {
        toast({
          title: `${playerNickname} removido do time!`,
          status: "success",
          duration: 2000
        });

        await fetchTeamMembers(teamId);
      } else {
        throw new Error("Resposta inesperada do servidor");
      }

    } catch (error: any) {

      setTeamMembers(prev => ({
        ...prev,
        [teamId]: originalMembers
      }));

      let errorMessage = "Erro ao remover jogador";

      if (error.response?.data?.error === "Resposta inesperada do servidor") {
        errorMessage = "Problema temporário no servidor. O jogador pode ter sido removido. Recarregue a página.";
      }

      toast({
        title: `Erro ao remover ${playerNickname}`,
        description: errorMessage,
        status: "error",
        duration: 5000,
        isClosable: true
      });
    }
  };

  const filteredPlayers = players
    .filter(
      (player) =>
        !selectedTeamId ||
        !teamMembers[selectedTeamId]?.some((m) => m.player?.id === player.id)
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
      <ModalContent bg="blackAlpha.700" color="white" p={6} borderRadius="2xl">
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
                          e.stopPropagation();
                          const playerId = e.dataTransfer.getData(
                            "application/player-id"
                          );
                          const player = players.find(
                            (p) => p.id === Number(playerId)
                          );
                          if (player) {
                            setSelectedTeamId(team.id);
                            handleAddPlayerToTeam(player, team.id);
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
              const membershipId = e.dataTransfer.getData("application/membership-id");
              const playerNickname = e.dataTransfer.getData("application/player-nickname");
              const teamIdStr = e.dataTransfer.getData("application/team-id");
              const teamIdNum = Number(teamIdStr);

              if (membershipId && teamIdNum) {
                await handleRemovePlayerFromTeam(teamIdNum, Number(membershipId), playerNickname);
              } else {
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
