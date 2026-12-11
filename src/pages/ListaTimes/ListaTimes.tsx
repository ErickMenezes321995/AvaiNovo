import React, { useEffect, useState, useRef } from "react";
import { api, isAxiosError } from '../../API';
import type { AxiosResponse } from "axios";
import {
  Heading,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Flex,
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
  AlertDialogFooter,
  Img
} from "@chakra-ui/react";
import { AddIcon } from "@chakra-ui/icons";
import { BsGearFill } from "react-icons/bs";
import { EditTimerModal, AddTimerModal, DeleteTimerAlert } from "../../components_times/TimesModals/TimesModa";
import Sidebar from "../../components/Sidebar/Sidebar";
import AddPlayerToTeamModal from "../../components_times/AddPlayerToTeamModal/AddPlayerToTeamModal";
import { PlayerManagementModal } from "../../components_times/AddPlayerToTeamModal/modaldragdrop";



    interface Player {
    id: number | string;
    created_at?: string;
    name: string;
    logo: string;
    captain_id: number | string;
    active: boolean;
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
    name: "",
    logo: "",
    captain_id: 0,
    active: false,
    });
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);

    const {
  isOpen: isManagementModalOpen,
  onOpen: onManagementOpen,
  onClose: onManagementClose,
} = useDisclosure();



    const bg = "radial-gradient(ellipse at 75% 0%, rgba(17, 40, 59, 0.56), transparent 42%), #07111D";
    const tableBg = "linear-gradient(145deg, rgba(17, 40, 59, 0.72), rgba(9, 25, 40, 0.92))";
    const accent = "#FFFFFF";
    const buttonBg = "#EAC53E";
    const buttonHover = "#F5D75E";
    const borderColor = "rgba(148, 163, 179, 0.2)";

   
    useEffect(() => {
         const token = localStorage.getItem("token");
          const fetchUsers = async () => {
            try {
              const response = await api.get("/api/team", {
                headers: {
                  "Authorization": `Bearer ${token}`
                }
              });
              setPlayers(response.data);
            } catch (error) {
              console.error("Erro ao buscar Times:", error);
            } finally {
              setLoading(false);
            }
          };

          fetchUsers();
        }, []);

    
          const handleAddSave = async (logoFile: File | null) => {

          if (
            !newPlayer.name ||
            !logoFile ||
            newPlayer.captain_id === undefined ||
            newPlayer.captain_id === null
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

          const cleanPayload = {
            name: String(newPlayer.name),
            logo: null,
            captain_id: Number(newPlayer.captain_id),
            active: Boolean(newPlayer.active),
          };

          try {
            const token = localStorage.getItem("token");
            const formData = new FormData();
            formData.append(
              "data",
              new Blob([JSON.stringify(cleanPayload)], { type: "application/json" })
            );
            formData.append("logo", logoFile);

            const response = await api.post<{ id: number; name: string; logo: string; captain_id: number; active: boolean }>(
              "/api/team",
              formData,
              {
                headers: {
                  "Authorization": `Bearer ${token}`
                }
              }
            );

            toast({
              title: "Time adicionado com sucesso!",
              description: `${newPlayer.name} foi registrado.`,
              status: "success",
              duration: 4000,
              isClosable: true,
            });

        
            setPlayers((prev) => [...prev, response.data]);
            
          
            setNewPlayer({
              name: "",
              logo: "",
              captain_id: 0,
              active: false,
            });

            onAddClose();
          } catch (error: unknown) {
            if (isAxiosError(error)) {
              console.error("Erro ao adicionar Time:", error);

              toast({
                title: "Erro ao adicionar Time",
                description:
                  error.response?.status === 409
                    ? "Conflito: name ou captain_id já existem."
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




       const handleSave = async (logoFile: File | null = null, removeLogo = false) => {
            if (!selectedPlayer) return;

            if (
              !selectedPlayer.name ||
              !selectedPlayer.captain_id ||
              (!selectedPlayer.logo && !logoFile && !removeLogo)
            ) {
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

      if (logoFile || removeLogo) {
        cleanPayload.logo = null;
      }

      try {
        const token = localStorage.getItem("token");
        const headers = { "Authorization": `Bearer ${token}` };
        let response: AxiosResponse<Player>;

        if (logoFile) {
          const formData = new FormData();
          formData.append(
            "data",
            new Blob([JSON.stringify(cleanPayload)], { type: "application/json" })
          );
          formData.append("logo", logoFile);
          response = await api.put(`/api/team/${id}`, formData, { headers });
        } else {
          response = await api.put(`/api/team/${id}`, cleanPayload, {
            headers: {
              ...headers,
              "Content-Type": "application/json",
            },
          });
        }

    // Atualiza lista local de players com o objeto retornado do PATCH
    setPlayers((prev) =>
      prev.map((p) => (p.id === response.data.id ? response.data : p))
    );

    onClose();

    toast({
      title: "Time atualizado",
      description: "As informações foram salvas com sucesso.",
      status: "success",
      duration: 4000,
      isClosable: true,
    });
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      console.error("Erro ao salvar Time:", error);
    } else {
      console.error("Erro desconhecido:", error);
    }

    toast({
      title: "Erro ao salvar",
      description: "Não foi possível atualizar o Time.",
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
    await api.delete(`/api/team/${selectedPlayer.id}`, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
    });

    
    setPlayers((prev) => prev.filter((p) => p.id !== selectedPlayer.id));
    setSelectedPlayer(null);
    onClose();

    toast({
      title: "Time deletado",
      description: "O Time foi removido com sucesso.",
      status: "success",
      duration: 4000,
      isClosable: true,
    });
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      console.error("Erro ao deletar Time:", error);
    } else {
      console.error("Erro desconhecido:", error);
    }

    toast({
      title: "Erro ao deletar",
      description:
        isAxiosError(error) && error.response?.status === 409
          ? "Conflito ao deletar Time (referência cruzada)."
          : "Ocorreu um problema ao remover o Time.",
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
          Real Deal Arena E-Sports
        </Heading>

        <Box display="flex" gap="20px" flexWrap="wrap">
          <Button
            leftIcon={<AddIcon />}
            bg={buttonBg}
            color="#07111D"
            _hover={{ bg: buttonHover }}
            size="md"
            fontWeight="bold"
            boxShadow={`0 0 10px ${buttonBg}aa`}
            onClick={onAddOpen}
          >
            Novo Time
          </Button>
          <Button
            leftIcon={<BsGearFill />}
            bg={buttonBg}
            color="#07111D"
            _hover={{ bg: buttonHover }}
            size="md"
            fontWeight="bold"
            boxShadow={`0 0 10px ${buttonBg}aa`}
            onClick={onManagementOpen}
          >
            Gerenciamento
          </Button>
        </Box>
      </Flex>

      <Box
        borderWidth="1px"
        borderRadius="lg"
        overflow="hidden"
        bg={tableBg}
        borderColor={borderColor}
        boxShadow="0 14px 36px rgba(0, 0, 0, 0.24)"
      >
        <Box overflowX="auto">
          {loading ? (
            <Flex justify="center" align="center" p={8}>
              <Spinner size="xl" color={accent} />
            </Flex>
          ) : (
            <Table variant="simple" size="md" minWidth="800px">
              <Thead bg="rgba(234, 197, 62, 0.08)" borderBottom="1px solid rgba(234, 197, 62, 0.3)">
                <Tr>
                  <Th color={accent}>ID</Th>
                  <Th color={accent}>Logo</Th>
                  <Th color={accent}>Nome</Th>
                  <Th color={accent}>Capitão ID</Th>
                  <Th color={accent}>Ativo</Th>
                  <Th color={accent}>Criado em</Th>
                  <Th color={accent}>Ações</Th>
                </Tr>
              </Thead>
              <Tbody>
                {players.map((player) => (
                  <Tr
                    key={player.id}
                    _hover={{ bg: "rgba(234, 197, 62, 0.07)", cursor: "pointer" }}
                    bg="rgba(16, 43, 64, 0.62)"
                    transition="background-color 0.3s"
                  >
                    <Td>{player.id}</Td>
                    <Td>
                      <Img
                        src={player.logo}
                        alt="Logo do Time"
                        boxSize="40px"
                        borderRadius="full"
                      />
                    </Td>
                    <Td fontWeight="semibold" color={accent}>
                      {player.name}
                    </Td>
                    <Td>{player.captain_id}</Td>
                    <Td>{player.active ? "Sim" : "Não"}</Td>
                    <Td>
                      {player.created_at
                        ? player.created_at.slice(0, 16).replace("T", " ")
                        : "-"}
                    </Td>
                    <Td>
                      <Button
                        size="sm"
                        bg="#EAC53E"
                        color="#07111D"
                        _hover={{ bg: "#F5D75E" }}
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
        &copy; 2025 Real Deal Arena E-Sports. Todos os direitos reservados.
      </Text>

      {/* Modais */}
      <EditTimerModal
        isOpen={isOpen}
        onClose={onClose}
        selectedPlayer={selectedPlayer}
        setSelectedPlayer={setSelectedPlayer}
        handleSave={handleSave}
        onDeleteAlertOpen={onDeleteAlertOpen}
      />

      <AddTimerModal
        isOpen={isAddModalOpen}
        onClose={onAddClose}
        newPlayer={newPlayer}
        setNewPlayer={setNewPlayer}
        handleAddSave={handleAddSave}
      />

      <DeleteTimerAlert
        isOpen={isDeleteAlertOpen}
        onClose={onDeleteAlertClose}
        cancelRef={cancelRef}
        handleDelete={handleDelete}
      />

      <AddPlayerToTeamModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        teamId={selectedTeamId!}
        onAssign={() => {}}
      />

      <PlayerManagementModal isOpen={isManagementModalOpen} onClose={onManagementClose} />
    </Box>
  </Sidebar>
);

};

export default PlayersList;
