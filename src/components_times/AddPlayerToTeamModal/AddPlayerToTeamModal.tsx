import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Button,
  Box,
  Text,
  Flex,
  IconButton,
  Stack,
  Tooltip,
  useToast,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { CloseIcon, EditIcon, AddIcon } from "@chakra-ui/icons"; // Importa AddIcon
import AddPlayerToTeamModal from "../AddPlayerToTeamModal/AssignPlayerToTeamModal";

interface Player {
  id: number;
  nickname: string;
  role: string;
  team_id: number;
}

interface AssignedPlayer {
  player: Player;
}

interface Team {
  id: number;
  name: string;
  logo: string;
}

interface AssignPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  teamId: number;
  onAssign: () => void;
}

const AssignPlayerToTeamModal: React.FC<AssignPlayerModalProps> = ({
  isOpen,
  onClose,
  teamId,
  onAssign,
}) => {
  const [assignedPlayers, setAssignedPlayers] = useState<AssignedPlayer[]>([]);
  const [teamInfo, setTeamInfo] = useState<Team | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const toast = useToast();

  useEffect(() => {
    const fetchTeamInfo = async () => {
      try {
        const res = await fetch(
          `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/teams?id=eq.${teamId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            apikey:
                "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
              "Content-Type": "application/json",
            },
          }
        );
        const data = await res.json();
        if (data.length > 0) {
          setTeamInfo(data[0]);
        }
      } catch (error) {
        console.error("Erro ao buscar dados do time:", error);
      }
    };

    const fetchAssignedPlayers = async () => {
      try {
        const resMemberships = await fetch(
          `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/team_memberships?team_id=eq.${teamId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            apikey:
                "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
              "Content-Type": "application/json",
            },
          }
        );
        const memberships = await resMemberships.json();
        const playerIds = memberships.map((m: any) => m.player_id);

        if (playerIds.length === 0) {
          setAssignedPlayers([]);
          return;
        }

        const resPlayers = await fetch(
          `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/players?id=in.(${playerIds.join(",")})`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            apikey:
                "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
              "Content-Type": "application/json",
            },
          }
        );
        const playersData = await resPlayers.json();
        setAssignedPlayers(playersData.map((player: Player) => ({ player })));
      } catch (err) {
        toast({
          title: "Erro ao buscar jogadores",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      }
    };

    if (isOpen) {
      fetchAssignedPlayers();
      fetchTeamInfo();
    }
  }, [isOpen, teamId, toast]);

  const handleRemovePlayer = async (playerId: number) => {
    try {
      await fetch(
        `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/team_memberships?player_id=eq.${playerId}&team_id=eq.${teamId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            apikey:
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
        }
      );

      setAssignedPlayers((prev) =>
        prev.filter((ap) => ap.player.id !== playerId)
      );

      toast({
        title: "Jogador removido do time!",
        status: "info",
        duration: 3000,
        isClosable: true,
      });
    } catch (err) {
      toast({
        title: "Erro ao remover jogador",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md" isCentered>
      <ModalOverlay bg="blackAlpha.600" backdropFilter="blur(6px)" />
      <ModalContent
        bg="white"
        color="black"
        borderRadius="xl"
        boxShadow="xl"
        p={0}
        overflow="hidden"
      >
        <Box bgGradient="linear(to-r, blue.600, blue.400)" py={3} px={6}>
          <Flex align="center" justify="center" gap={2}>
            <AddIcon color="white" boxSize={4} />
            <Text
              fontWeight="bold"
              fontSize="lg"
              color="white"
              textAlign="center"
              letterSpacing="wide"
            >
              Gerenciamento de Time
            </Text>
          </Flex>
        </Box>

        <ModalHeader
          bg="gray.50"
          borderBottom="1px solid"
          borderColor="gray.200"
          py={4}
          px={6}
        >
          <Flex align="center" gap={3}>
            {teamInfo?.logo && (
              <Box
                boxSize="40px"
                borderRadius="full"
                overflow="hidden"
                border="2px solid #3182CE"
                bg="white"
                flexShrink={0}
              >
                <img
                  src={teamInfo.logo}
                  alt={teamInfo.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Box>
            )}
            <Text fontWeight="bold" fontSize="lg" color="gray.700">
              {teamInfo?.name || "Jogadores do Time"}
            </Text>
          </Flex>
        </ModalHeader>

        <ModalCloseButton top="12px" right="12px" color="gray.600" />

        <ModalBody px={6} py={4}>
          {assignedPlayers.length === 0 ? (
            <Text
              textAlign="center"
              color="gray.500"
              fontSize="md"
              fontStyle="italic"
              mt={4}
            >
              Nenhum jogador cadastrado para este time.
            </Text>
          ) : (
            <Box
              maxH="300px"
              overflowY="auto"
              border="1px solid"
              borderColor="gray.100"
              borderRadius="lg"
              p={3}
              bg="gray.50"
              boxShadow="sm"
            >
              <Stack spacing={3}>
                {assignedPlayers.map(({ player }) => (
                  <Flex
                    key={player.id}
                    justify="space-between"
                    align="center"
                    bg="white"
                    p={3}
                    borderRadius="md"
                    boxShadow="xs"
                    transition="all 0.2s"
                    _hover={{ boxShadow: "md", bg: "gray.100" }}
                  >
                    <Box>
                      <Text fontWeight="medium" fontSize="md" color="gray.800">
                        {player.nickname}
                      </Text>
                      <Text
                        fontSize="sm"
                        color="gray.500"
                        fontStyle="italic"
                        mt={0.5}
                      >
                        Função: {player.role}
                      </Text>
                    </Box>
                    <Flex gap={2}>
                      <Tooltip label="Editar jogador">
                        <IconButton
                          aria-label="Editar jogador"
                          icon={<EditIcon />}
                          size="sm"
                          colorScheme="yellow"
                          variant="ghost"
                        />
                      </Tooltip>
                      <Tooltip label="Remover jogador">
                        <IconButton
                          aria-label="Remover jogador"
                          icon={<CloseIcon />}
                          size="sm"
                          colorScheme="red"
                          variant="ghost"
                          onClick={() => handleRemovePlayer(player.id)}
                        />
                      </Tooltip>
                    </Flex>
                  </Flex>
                ))}
              </Stack>
            </Box>
          )}
        </ModalBody>

        <ModalFooter justifyContent="center" gap={4} py={4}>
          <Button
            colorScheme="blue"
            size="md"
            fontWeight="semibold"
            onClick={() => setIsAddModalOpen(true)}
            boxShadow="md"
            _hover={{ bg: "blue.600" }}
          >
            Adicionar Jogadores
          </Button>
          <Button
            variant="outline"
            colorScheme="gray"
            size="md"
            fontWeight="medium"
            onClick={onClose}
          >
            Fechar
          </Button>
        </ModalFooter>
      </ModalContent>

      <AddPlayerToTeamModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        teamId={teamId}
        onPlayerAdded={onAssign}
      />
    </Modal>
  );
};

export default AssignPlayerToTeamModal;
