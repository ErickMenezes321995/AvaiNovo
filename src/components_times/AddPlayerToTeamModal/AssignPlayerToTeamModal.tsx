import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Input,
  InputGroup,
  InputLeftElement,
  Stack,
  Box,
  Text,
  Button,
  Flex,
  IconButton,
  useToast,
  Tooltip
} from "@chakra-ui/react";
import { SearchIcon, AddIcon } from "@chakra-ui/icons";
import { useEffect, useState } from "react";

interface Player {
  id: number;
  nickname: string;
  role: string;
  team_id: number | null;
}

interface AddPlayerToTeamModalProps {
  isOpen: boolean;
  onClose: () => void;
  teamId: number;
  onPlayerAdded: () => void;
}

const AddPlayerToTeamModal: React.FC<AddPlayerToTeamModalProps> = ({
  isOpen,
  onClose,
  teamId,
  onPlayerAdded,
}) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [search, setSearch] = useState("");
  const [teamInfo, setTeamInfo] = useState<{ name: string; logo: string } | null>(null);
  const toast = useToast();

  useEffect(() => {
    const fetchAvailablePlayers = async () => {
      try {
        const playersRes = await fetch(
          `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/players?team_id=eq.${teamId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            apikey:
                "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
              "Content-Type": "application/json",
            },
          }
        );
        const teamPlayers = await playersRes.json();
        setPlayers(teamPlayers);
      } catch (err) {
        toast({
          title: "Erro ao buscar jogadores disponíveis",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      }
    };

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
          setTeamInfo({ name: data[0].name, logo: data[0].logo });
        }
      } catch (err) {
        console.error("Erro ao buscar info do time", err);
      }
    };

    if (isOpen) {
      fetchAvailablePlayers();
      fetchTeamInfo();
    }
  }, [isOpen, teamId, toast]);

  const handleAssign = async (player: Player) => {
    try {
      await fetch("https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/team_memberships", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
            apikey:
            "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          team_id: teamId,
          player_id: player.id,
          role: player.role,
        }),
      });

      toast({
        title: `Jogador ${player.nickname} adicionado ao time!`,
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      onPlayerAdded();
      onClose();
    } catch (err) {
      toast({
        title: "Erro ao adicionar jogador",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleAssignAll = async () => {
    if (filteredPlayers.length === 0) return;

    try {
      const body = filteredPlayers.map((player) => ({
        team_id: teamId,
        player_id: player.id,
        role: player.role,
      }));

      await fetch("https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/team_memberships", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
            apikey:
            "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify(body),
      });

      toast({
        title: `Todos os jogadores foram adicionados!`,
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      onPlayerAdded();
      onClose();
    } catch (err) {
      toast({
        title: "Erro ao adicionar jogadores",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const filteredPlayers = players.filter((p) =>
    p.nickname.toLowerCase().includes(search.toLowerCase())
  );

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
      {/* Seção superior com estilo */}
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
              boxSize="32px"
              borderRadius="full"
              overflow="hidden"
              border="2px solid #3182CE"
              bg="white"
              flexShrink={0}
            >
              <img
                src={teamInfo.logo}
                alt={`Logo do time ${teamInfo.name}`}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Box>
          )}
          <Text fontWeight="bold" fontSize="lg" color="gray.700">
            {teamInfo?.name ?? "Adicionar Jogadores"}
          </Text>
        </Flex>
      </ModalHeader>

      <ModalCloseButton top="12px" right="12px" color="gray.600" />

      <ModalBody px={6} py={4}>
        <InputGroup mb={4}>
          <InputLeftElement pointerEvents="none">
            <SearchIcon color="gray.400" />
          </InputLeftElement>
          <Input
            placeholder="Buscar por nickname"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            bg="gray.100"
            size="sm"
            borderRadius="md"
          />
        </InputGroup>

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
        {filteredPlayers.map((player) => (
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
            <Text fontSize="sm" color="gray.500" fontStyle="italic" mt={0.5}>
                Função: {player.role}
            </Text>
            </Box>
            <Tooltip label="Adicionar jogador">
            <IconButton
                icon={<AddIcon />}
                aria-label="Adicionar jogador"
                colorScheme="green"
                size="sm"
                variant="ghost"
                borderRadius="md"
                boxShadow="base"
                onClick={() => handleAssign(player)}
            />
            </Tooltip>
        </Flex>
        ))}

            {filteredPlayers.length === 0 && (
            <Text
                textAlign="center"
                color="gray.500"
                fontSize="sm"
                fontStyle="italic"
                mt={2}
            >
                Nenhum jogador encontrado.
            </Text>
            )}
        </Stack>
        </Box>
      </ModalBody>

      <ModalFooter justifyContent="center" gap={3} py={4}>
        <Button
          colorScheme="blue"
          onClick={handleAssignAll}
          isDisabled={filteredPlayers.length === 0}
          size="sm"
          fontWeight="semibold"
          boxShadow="md"
        >
          Adicionar Todos
        </Button>
        <Button
          variant="outline"
          colorScheme="gray" 
          onClick={onClose}
          size="sm"
          fontWeight="medium"
        >
          Fechar
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>
);

};

export default AddPlayerToTeamModal;
