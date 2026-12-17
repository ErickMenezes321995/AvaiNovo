import { api } from '../../../../../API';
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
import { adminGlobalModalCloseButtonProps, adminGlobalModalContentProps, adminGlobalModalFooterProps } from "../../../../../styles/adminGlobalModalStyles";
import { useEffect, useState } from "react";

interface Player {
  id: number;
  nickname: string;
  role: string;
  team_id: number | null;
}

interface Team {
  id: number;
  name: string;
  logo: string;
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
        const { data } = await api.get<Player[]>("/api/gamer");
        setPlayers(data.filter((player) => player.team_id === teamId));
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
        const { data } = await api.get<Team[]>("/api/team");
        const team = data.find((item) => item.id === teamId);
        if (team) setTeamInfo({ name: team.name, logo: team.logo });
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
      await api.post("/api/team_memberships", {
        team_id: teamId,
        player_id: player.id,
        role: player.role,
      });

      toast({
        title: "Jogador " + player.nickname + " adicionado ao time!",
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
      const results = await Promise.allSettled(
        filteredPlayers.map((player) =>
          api.post("/api/team_memberships", {
            team_id: teamId,
            player_id: player.id,
            role: player.role,
          })
        )
      );
      const failedRequests = results.filter(
        (result) => result.status === "rejected"
      );

      if (failedRequests.length === results.length) {
        throw new Error("Falha ao adicionar jogadores");
      }

      if (failedRequests.length > 0) {
        toast({
          title: `${results.length - failedRequests.length} jogadores adicionados com sucesso!`,
          description: `${failedRequests.length} jogadores não puderam ser adicionados.`,
          status: "warning",
          duration: 4000,
          isClosable: true,
        });
      } else {
        toast({
          title: "Todos os jogadores foram adicionados!",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      }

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
      p={0}
      overflow="hidden"
      {...adminGlobalModalContentProps}
    >
      {/* Seção superior com estilo */}
      <Box bgGradient="linear(to-r, #07111D, #11283B)" py={3} px={6}>
        <Flex align="center" justify="center" gap={2}>
          <AddIcon color="#EAC53E" boxSize={4} />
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
        bg="#102B40"
        borderBottom="1px solid"
        borderColor="rgba(234, 197, 62, 0.24)"
        py={4}
        px={6}
      >
        <Flex align="center" gap={3}>
          {teamInfo?.logo && (
            <Box
              boxSize="32px"
              borderRadius="full"
              overflow="hidden"
              border="2px solid #EAC53E"
              bg="#07111D"
              flexShrink={0}
            >
              <img
                src={teamInfo.logo}
                alt={`Logo do time ${teamInfo.name}`}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Box>
          )}
          <Text fontWeight="bold" fontSize="lg" color="#F5F7FA">
            {teamInfo?.name ?? "Adicionar Jogadores"}
          </Text>
        </Flex>
      </ModalHeader>

      <ModalCloseButton top="12px" right="12px" {...adminGlobalModalCloseButtonProps} />

      <ModalBody px={6} py={4}>
        <InputGroup mb={4}>
          <InputLeftElement pointerEvents="none">
            <SearchIcon color="gray.400" />
          </InputLeftElement>
          <Input
            placeholder="Buscar por nickname"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            bg="#07111D"
            color="#F5F7FA"
            size="sm"
            borderRadius="md"
          />
        </InputGroup>

        <Box
        maxH="300px"
        overflowY="auto"
        border="1px solid"
        borderColor="rgba(148, 163, 179, 0.24)"
        borderRadius="lg"
        p={3}
        bg="#07111D"
        boxShadow="sm"
        >
    <Stack spacing={3}>
        {filteredPlayers.map((player) => (
        <Flex
            key={player.id}
            justify="space-between"
            align="center"
            bg="#102B40"
            p={3}
            borderRadius="md"
            boxShadow="xs"
            transition="all 0.2s"
            _hover={{ boxShadow: "md", bg: "#173851" }}
        >
            <Box>
            <Text fontWeight="medium" fontSize="md" color="#F5F7FA">
                {player.nickname}
            </Text>
            <Text fontSize="sm" color="#B8C5D1" fontStyle="italic" mt={0.5}>
                Função: {player.role}
            </Text>
            </Box>
            <Tooltip label="Adicionar jogador">
            <IconButton
                icon={<AddIcon />}
                aria-label="Adicionar jogador"
                color="#EAC53E"
                _hover={{ bg: "rgba(234, 197, 62, 0.12)" }}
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
                color="#B8C5D1"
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

      <ModalFooter justifyContent="center" gap={3} py={4} {...adminGlobalModalFooterProps}>
        <Button
          bg="#EAC53E"
          color="#07111D"
          _hover={{ bg: "#F2D35D" }}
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
          color="#B8C5D1"
          borderColor="rgba(148, 163, 179, 0.35)"
          _hover={{ bg: "rgba(148, 163, 179, 0.1)" }}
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
