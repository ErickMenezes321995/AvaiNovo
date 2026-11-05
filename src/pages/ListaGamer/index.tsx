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
import { AddPlayerModal} from "../../components_player/PlayerModals/adicionar"
import { EditPlayerModal, DeletePlayerAlert } from "../../components_player/PlayerModals/editar";
import Sidebar from "../../components_player/sidebarPlayer/sidebarPlayer";

    interface Player {
    id: string | number;
    created_at?: string;
    nickname?: string;
    role?: string;
    position?: string | number;
    user_id?: string | number | null;
    team_id?: string | number | null;
    }

    const PlayersList: React.FC = () => {
    const [players, setPlayers] = useState<Player[]>([]);
    const [users, setUsers] = useState<{ id: string | number; name: string; mail?: string; email?: string }[]>([]);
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
    user_id: null,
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
                const token = localStorage.getItem("token");

                console.log("TOKEN:", token);

                const response = await axios.get<Player[]>(
                  "https://app-esports-hub-api.onrender.com/api/gamer",
                  {
                    headers: {
                      Authorization: `Bearer ${token}`,
                    },
                  }
                );

                setPlayers(response.data);

              } catch (error) {
                console.error("ERRO AO BUSCAR USUÁRIOS:", error);
              } finally {
                setLoading(false);
              }
            };
          fetchUsers();
        }, []);

        useEffect(() => {
          const fetchRegisteredUsers = async () => {
            try {
              const token = localStorage.getItem("token");
              const response = await axios.get<{ id: string | number; name: string; }[]>(
                "https://app-esports-hub-api.onrender.com/users",
                { headers: { Authorization: `Bearer ${token}` } }
              );
              setUsers(response.data);
            } catch (error) {
              console.error("Erro ao buscar usuários para o formulário de jogador:", error);
            }
          };

          fetchRegisteredUsers();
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
             const token = localStorage.getItem("token");

                console.log("TOKEN:", token);
      
            const response = await axios.post<Player>("https://app-esports-hub-api.onrender.com/api/gamer", cleanPayload, {
              headers: {
                "Content-Type": "application/json",
                 Authorization: `Bearer ${token}`,
              },
            });

            toast({
              title: "Jogador adicionado com sucesso!",
              description: `${newPlayer.nickname} foi registrado.`,
              status: "success",
              duration: 4000,
              isClosable: true,
            });

            setPlayers((prev) => [...prev, response.data]);
            setNewPlayer({
              nickname: "",
              role: "",
              position: "",
              user_id: null,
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
            description: "Preencha nickname, role e position antes de salvar.",
            status: "warning",
            duration: 4000,
            isClosable: true,
          });
          return;
        }

        try {
          const token = localStorage.getItem("token");
          const response = await axios.put<Player>(
            `https://app-esports-hub-api.onrender.com/api/gamer/${selectedPlayer.id}`,
            {
              nickname: selectedPlayer.nickname,
              role: selectedPlayer.role,
              position: selectedPlayer.position,
              user_id: selectedPlayer.user_id ?? null,
              team_id: selectedPlayer.team_id ?? null,
            },
            { headers: { 
              "Content-Type": "application/json", 
              Authorization: `Bearer ${token}` } }
          );

          const updatedPlayer = { ...selectedPlayer, ...response.data };
          setPlayers(players.map((p) => (p.id === selectedPlayer.id ? updatedPlayer : p)));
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
            description: "Não foi possível atualizar o jogador. Tente novamente.",
            status: "error",
            duration: 4000,
            isClosable: true,
          });
        }
      };


       const handleDelete = async () => {
      if (!selectedPlayer) return;

      try {

         const token = localStorage.getItem("token");

        await axios.delete( `https://app-esports-hub-api.onrender.com/api/gamer/${selectedPlayer.id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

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
        console.error("Erro ao deletar jogador:", error);

        toast({
          title: "Erro ao deletar",
          description:
            axios.isAxiosError(error) && error.response?.status === 409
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
                         onEditOpen();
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

       <AddPlayerModal
        isOpen={isAddModalOpen}
        onClose={onAddClose}
        newPlayer={newPlayer}
        users={users}
        setNewPlayer={setNewPlayer}
        handleAddSave={handleAddSave}
      />

    {/* Modal de Editar */}
    <EditPlayerModal
      isOpen={isEditModalOpen}
      onClose={onEditClose}
      selectedPlayer={selectedPlayer}
      users={users}
      setSelectedPlayer={setSelectedPlayer}
      handleSave={handleSave}
      onDeleteAlertOpen={onDeleteAlertOpen}
    />

    {/* Alerta de Deletar */}
    <DeletePlayerAlert
      isOpen={isDeleteAlertOpen}
      onClose={onDeleteAlertClose}
      cancelRef={cancelRef}
      handleDelete={handleDelete}
      playerName={selectedPlayer?.nickname}
    />
    </Box>
  </Sidebar>
);

};

export default PlayersList;
