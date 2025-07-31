import React, { useEffect, useState, useRef } from "react";
import axios, { AxiosError } from "axios";
import {
  Heading,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Flex,
  useColorModeValue,
  Text,
  Box,
  Spinner,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  FormControl,
  FormLabel,
  Input,
  Button,
  useToast,
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter
} from "@chakra-ui/react";
import { AddIcon } from "@chakra-ui/icons";
import { EditPlayerModal, AddPlayerModal, DeletePlayerAlert } from "../../components_player/PlayerModals/PlayerModals";
import Sidebar from "../../components_player/sidebarPlayer/sidebarPlayer";

    interface Player {
    id: string | number;
    created_at?: string;
    nickname?: string;
    role?: string;
    position?: string | number;
    user_id?: string | number;
    team_id?: string | number | null;
    }

    const PlayersList: React.FC = () => {
    const [players, setPlayers] = useState<Player[]>([]);
    const [loading, setLoading] = useState(true);
    const { isOpen, onOpen, onClose } = useDisclosure();
    const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
    const { isOpen: isEditModalOpen, onOpen: onEditOpen, onClose: onEditClose } = useDisclosure();
    const {isOpen: isAddModalOpen, onOpen: onAddOpen, onClose: onAddClose } = useDisclosure();
    const { isOpen: isDeleteAlertOpen, onOpen: onDeleteAlertOpen, onClose: onDeleteAlertClose } = useDisclosure();
    const cancelRef = useRef(null);
    const toast = useToast();
    const [newPlayer, setNewPlayer] = useState<Omit<Player, "id" | "created_at">>({
    nickname: "",
    role: "",
    position: "",
    user_id: 0,
    team_id: null,
    });

    const bg = useColorModeValue("#003366", "#001f4d");
    const tableBg = useColorModeValue("#0055a4", "#003366");
    const accent = "#FFFFFF";
    const buttonBg = "#FFD700";
    const buttonHover = "#e6c200";
    const borderColor = "#FFFFFF";

     
    useEffect(() => {
        const fetchUsers = async () => {
        try {
            const response = await axios.get(
            "https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/players",
            {
                headers: {
                apikey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
                "Content-Type": "application/json",
                Prefer: "return=representation",
                },
            }
            );
            setPlayers(response.data);
        } catch (error) {
            console.error("Erro ao buscar usuários:", error);
        } finally {
            setLoading(false);
        }
        };

        fetchUsers();
    }, []);

        const handleAddSave = async () => {
        if (
            !newPlayer.nickname ||
            !newPlayer.role ||
            !newPlayer.position ||
            newPlayer.user_id === undefined ||
            newPlayer.user_id === null
        ) {
            toast({
            title: "Campos obrigatórios",
            description: "Preencha todos os campos antes de adicionar.",
            status: "warning",
            duration: 4000,
            isClosable: true,
            });
            return;
        }

        const cleanPayload = Object.fromEntries(
            Object.entries(newPlayer).map(([key, value]) => [key, value === undefined ? null : value])
        );

        try {
            const response = await axios.post(
            `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/players`,
            cleanPayload,
            {
                headers: {
                apikey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
                "Content-Type": "application/json",
                Prefer: "return=representation",
                },
            }
            );

            toast({
            title: "Jogador adicionado com sucesso!",
            description: `${newPlayer.nickname} foi registrado.`,
            status: "success",
            duration: 4000,
            isClosable: true,
            });

            setPlayers((prev) => [...prev, response.data[0]]);
            setNewPlayer({
            nickname: "",
            role: "",
            position: "",
            user_id: 0,
            team_id: null,
            });
            onAddClose();
        } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Erro ao adicionar jogador:", error);

            toast({
            title: "Erro ao adicionar jogador",
            description:
                error.response?.status === 409
                ? "Conflito: nickname ou user_id já existem."
                : "Verifique sua conexão ou tente novamente.",
            status: "error",
            duration: 4000,
            isClosable: true,
            });
        } else {
            console.error("Erro desconhecido:", error);
            toast({
            title: "Erro inesperado",
            description: "Tente novamente mais tarde.",
            status: "error",
            duration: 4000,
            isClosable: true,
            });
        }
    }
};


  
 
        const handleSave = async () => {
        if (!selectedPlayer) return;

        if (!selectedPlayer.nickname || !selectedPlayer.role || !selectedPlayer.position) {
            toast({
            title: "Campos obrigatórios",
            description: "Preencha os campos essenciais antes de salvar.",
            status: "warning",
            duration: 4000,
            isClosable: true,
            });
            return;
        }

        const { id, created_at, ...rest } = selectedPlayer;
        const cleanPayload = Object.fromEntries(
            Object.entries(rest).map(([k, v]) => [k, v === undefined ? null : v])
        );

        try {
            await axios.patch(
            `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/players?id=eq.${id}`,
            cleanPayload,
            {
                headers: {
                apikey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
                "Content-Type": "application/json",
                Prefer: "return=representation",
                },
            }
            );

            const updatedPlayers = players.map((p) => (p.id === id ? selectedPlayer : p));
            setPlayers(updatedPlayers);
            onClose();

            toast({
            title: "Jogador atualizado",
            description: "As informações foram salvas com sucesso.",
            status: "success",
            duration: 4000,
            isClosable: true,
            });
        } catch (error) {
            console.error("Erro ao salvar jogador:", error);
            toast({
            title: "Erro ao salvar",
            description: "Não foi possível atualizar o jogador.",
            status: "error",
            duration: 4000,
            isClosable: true,
            });
        }
    };


      
        const handleDelete = async () => {
        if (!selectedPlayer) return;

        try {
            // 🔸 (Opcional) Delete related records — se necessário
            // await axios.delete(
            //   `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/players?user_id=eq.${selectedPlayer.user_id}`,
            //   {
            //     headers: {
            //       apikey: "SUA_API_KEY_AQUI",
            //       "Content-Type": "application/json",
            //       Prefer: "return=representation",
            //     },
            //   }
            // );

            // 🔹 Deletar o player principal
            await axios.delete(
            `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/players?id=eq.${selectedPlayer.id}`,
            {
                headers: {
                apikey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
                "Content-Type": "application/json",
                Prefer: "return=representation",
                },
            }
            );

            setPlayers(players.filter((p) => p.id !== selectedPlayer.id));
            setSelectedPlayer(null);
            onClose();

            toast({
            title: "Jogador deletado",
            description: "O jogador foi removido com sucesso.",
            status: "success",
            duration: 4000,
            isClosable: true,
            });
        } catch (error) {
            const err = error as AxiosError;
            console.error("Erro ao deletar jogador:", err);

            toast({
            title: "Erro ao deletar",
            description:
                err.response?.status === 409
                ? "Conflito ao deletar jogador (referência cruzada)."
                : "Ocorreu um problema ao remover o jogador.",
            status: "error",
            duration: 4000,
            isClosable: true,
            });
        }
    };


  return (
  <Sidebar>
    <Box
      p={8}
      bg={bg}
      minHeight="100vh"
      width="100%"
      maxWidth="100vw"
      overflowX="hidden"
      color={accent}
      fontFamily="'Orbitron', sans-serif"
      marginTop="30px"
    >
      <Flex
        direction={{ base: "column", md: "row" }}
        justify="space-between"
        align={{ base: "flex-start", md: "center" }}
        mb={6}
        gap={4}
        flexWrap="wrap"
      >
        <Heading
          fontSize={{ base: "2xl", md: "4xl" }}
          letterSpacing="widest"
          color={accent}
          fontWeight="extrabold"
          textTransform="uppercase"
          textShadow="2px 2px 4px rgba(0, 0, 0, 0.4)"
        >
          Avaí Sports
        </Heading>

        <Button
          leftIcon={<AddIcon />}
          bg={buttonBg}
          color="#003d99"
          _hover={{ bg: buttonHover }}
          size="md"
          fontWeight="bold"
          boxShadow={`0 0 10px ${buttonBg}aa`}
          onClick={onAddOpen}
        >
          Novo Jogador
        </Button>
      </Flex>

      <Box
        borderWidth="1px"
        borderRadius="lg"
        overflow="hidden"
        bg={tableBg}
        borderColor={borderColor}
        boxShadow={`0 0 20px ${accent}55`}
      >
        <Box overflowX="auto">
          {loading ? (
            <Flex justify="center" align="center" p={8}>
              <Spinner size="xl" color={accent} />
            </Flex>
          ) : (
            <Table variant="simple" size="md" minWidth="800px">
              <Thead bg={accent + "22"} borderBottom={`2px solid ${accent}`}>
                <Tr>
                  <Th color={accent}>ID</Th>
                 <Th color={accent}>Apelido</Th>
                  <Th color={accent}>Função</Th>
                  <Th color={accent}>Posição</Th>
                  <Th color={accent}>ID do Usuário</Th>
                  <Th color={accent}>ID do Time</Th>
                  <Th color={accent}>Criado em</Th>
                  <Th color={accent}>Ações</Th>
                </Tr>
              </Thead>
              <Tbody>
                {players.map((player, idx) => (
                  <Tr
                    key={player.id}
                    _hover={{ bg: accent + "22", cursor: "pointer" }}
                    bg={idx % 2 === 0 ? "#004080" : "transparent"}
                    transition="background-color 0.3s"
                  >
                    <Td>{player.id}</Td>
                    <Td fontWeight="semibold" color={accent}>
                      {player.nickname || "-"}
                    </Td>
                    <Td>{player.role || "-"}</Td>
                    <Td>{player.position || "-"}</Td>
                    <Td>{player.user_id || "-"}</Td>
                    <Td>{player.team_id !== null ? player.team_id : "-"}</Td>
                    <Td>
                      {player.created_at
                        ? player.created_at.slice(0, 16).replace("T", " ")
                        : "-"}
                    </Td>
                    <Td>
                      <Button
                        size="sm"
                        bg="#FFD700"
                        color="#003d99"
                        _hover={{ bg: "#e6c200" }}
                        onClick={() => {
                          setSelectedPlayer(player);
                          onOpen();
                        }}
                      >
                        Editar
                      </Button>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          )}
        </Box>
      </Box>

      <Text mt={4} fontSize="sm" color={accent + "cc"} textAlign="center">
        &copy; 2025 Campeonato Avaí Sports. Todos os direitos reservados.
      </Text>

      <EditPlayerModal
        isOpen={isOpen}
        onClose={onClose}
        selectedPlayer={selectedPlayer}
        setSelectedPlayer={setSelectedPlayer}
        handleSave={handleSave}
        onDeleteAlertOpen={onDeleteAlertOpen}
      />

      <AddPlayerModal
        isOpen={isAddModalOpen}
        onClose={onAddClose}
        newPlayer={newPlayer}
        setNewPlayer={setNewPlayer}
        handleAddSave={handleAddSave}
      />

      <DeletePlayerAlert
        isOpen={isDeleteAlertOpen}
        onClose={onDeleteAlertClose}
        cancelRef={cancelRef}
        handleDelete={handleDelete}
      />
    </Box>
  </Sidebar>
);

};

export default PlayersList;