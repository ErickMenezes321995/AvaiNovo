import React, { useEffect, useState, useRef } from "react";
import { api, isAxiosError } from '../../../../API';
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
  Button,
  useToast,
  useDisclosure,
  FormControl,
  FormLabel,
  Input,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { AddIcon, ViewIcon } from "@chakra-ui/icons";
import Sidebar from "../../../../components/Sidebar/Sidebar";
import {EditTournamentModal, AddTournamentModal, DeleteTournamentAlert } from "../../components/tournaments/modalTorneio/index";
import { toApiTournamentStatus, toUiTournamentStatus } from "../../../../utils/tournamentStatus";

interface Tournament {
  id: number;
  created_at?: string;
  description: string;
  start_date: string;
  end_date: string;
  type: string;
  status: string;
  platform: string;
  federation?: { name?: string | null } | null;
}

const TournamentsList: React.FC = () => {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const { isOpen: isEditModalOpen, onOpen: onEditOpen, onClose: onEditClose } = useDisclosure();
  const {isOpen: isAddModalOpen, onOpen: onAddOpen, onClose: onAddClose } = useDisclosure();
  const { isOpen: isDeleteAlertOpen, onOpen: onDeleteAlertOpen, onClose: onDeleteAlertClose } = useDisclosure();
  const cancelRef = useRef(null);
  const toast = useToast();
  const navigate = useNavigate();
  const { isOpen: isRegistrationOpen, onOpen: onRegistrationOpen, onClose: onRegistrationClose, } = useDisclosure();
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(2); 

  const [newTournament, setNewTournament] = useState<Omit<Tournament, "id" | "created_at">>({
    description: "",
    start_date: "",
    end_date: "",
    type: "",
    status: "",
    platform: "",
  });

  const bg = "radial-gradient(ellipse at 75% 0%, rgba(17, 40, 59, 0.56), transparent 42%), #07111D";
  const tableBg = "linear-gradient(145deg, rgba(17, 40, 59, 0.72), rgba(9, 25, 40, 0.92))";
  const accent = "#FFFFFF";
  const buttonBg = "#EAC53E";
  const buttonHover = "#F5D75E";
  const borderColor = "rgba(148, 163, 179, 0.2)";

  useEffect(() => {
  const fetchTournaments = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await api.get(
        "/api/tournaments",
        {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        }
      );
      setTournaments(response.data.map((tournament: Tournament) => ({
        ...tournament,
        status: toUiTournamentStatus(tournament.status),
      })));
    } catch (error) {
      console.error("Erro ao buscar torneios:", error);
    } finally {
      setLoading(false);
    }
  };
  fetchTournaments();
}, []);



 const handleAddSave = async () => {
  if (
    !newTournament.description ||
    !newTournament.start_date ||
    !newTournament.end_date ||
    !newTournament.type ||
    !newTournament.status ||
    !newTournament.platform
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

  // Converte datas para o formato ISO (yyyy-mm-dd)
  const formatToISODate = (dateStr: string) => {
    if (dateStr.includes("/")) {
      const [day, month, year] = dateStr.split("/");
      return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    }
    return dateStr;
  };

  const cleanPayload = {
    ...newTournament,
    start_date: formatToISODate(newTournament.start_date),
    end_date: formatToISODate(newTournament.end_date),
    status: toApiTournamentStatus(newTournament.status),
  };

  try {
    const token = localStorage.getItem("token");
    const response = await api.post("/api/tournaments", cleanPayload, {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    toast({
      title: "Torneio adicionado com sucesso!",
      description: `${newTournament.description} foi registrado.`,
      status: "success",
      duration: 4000,
      isClosable: true,
    });

    setTournaments((prev) => [...prev, {
      ...response.data,
      status: toUiTournamentStatus(response.data.status),
    }]);
    setNewTournament({
      description: "",
      start_date: "",
      end_date: "",
      type: "",
      status: "",
      platform: "",
    });

    onAddClose(); // fecha modal
  } catch (error) {
    if (isAxiosError(error)) {
      console.error("Erro ao adicionar Torneio:", error);

      toast({
        title: "Erro ao adicionar Torneio",
        description:
          error.response?.status === 409
            ? "Conflito: dados já existentes."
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




  const handleEdit = async (id: number, updatedData: Partial<Tournament>) => {
  try {
    const token = localStorage.getItem("token");
    const response = await api.put(`/api/tournaments/${id}`, {
      ...updatedData,
      ...(updatedData.status ? { status: toApiTournamentStatus(updatedData.status) } : {}),
    }, {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    toast({
      title: "Torneio atualizado!",
      description: `As informações foram salvas.`,
      status: "success",
      duration: 4000,
      isClosable: true,
    });

    // Atualiza a lista local de torneios
    setTournaments((prev) =>
      prev.map((t) => (t.id === id ? {
        ...response.data,
        status: toUiTournamentStatus(response.data.status),
      } : t))
    );

    onEditClose(); // fecha modal de edição
  } catch (error) {
    console.error("Erro ao editar torneio:", error);
    toast({
      title: "Erro ao editar torneio",
      description: "Verifique sua conexão ou tente novamente.",
      status: "error",
      duration: 4000,
      isClosable: true,
    });
  }
};

// wrapper sem parâmetros
const handleEditWrapper = async () => {
  if (!selectedTournament) return;

  await handleEdit(selectedTournament.id, selectedTournament);
};



  const handleDelete = async () => {
  if (!selectedTournament) return;

  try {
    const token = localStorage.getItem("token");
    await api.delete(`/api/tournaments/${selectedTournament.id}`, {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    // Remove o torneio da lista local
    setTournaments(prev => prev.filter(t => t.id !== selectedTournament.id));

    // Limpa seleção e fecha modal
    setSelectedTournament(null);
    onDeleteAlertClose(); // <-- usa o useDisclosure do AlertDialog

    toast({
      title: "Torneio excluído",
      status: "success",
      duration: 3000,
      isClosable: true,
    });
  } catch (error) {
    console.error("Erro ao excluir torneio:", error);
    toast({
      title: "Erro ao excluir",
      status: "error",
      duration: 4000,
      isClosable: true,
    });
  }
};


  return (
  <Sidebar>
    <Box
      p={3}
      bg={bg}
      minHeight="100vh"
      width="100%"         
      maxWidth="100%"      
      color={accent}
      fontFamily="'Orbitron', sans-serif"
      marginTop="50px"
      overflowX="hidden"   
    >
      <Flex
        direction={{ base: "column", md: "row" }}
        justify="space-between"
        align={{ base: "flex-start", md: "center" }}
        mb={6}
        gap={4}
      >
        <Heading
          fontSize={{ base: "2xl", md: "4xl" }}
          letterSpacing="widest"
          color={accent}
          fontWeight="extrabold"
          textTransform="uppercase"
          textShadow="2px 2px 4px rgba(0, 0, 0, 0.4)"
          fontFamily="'Orbitron', sans-serif"
        >
          Real Deal Arena - Torneios
        </Heading>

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
          Novo Torneio
        </Button>
      </Flex>

      <Box
        borderWidth="1px"
        borderRadius="lg"
        overflow="hidden"
        bg={tableBg}
        borderColor={borderColor}
        boxShadow="0 14px 36px rgba(0, 0, 0, 0.24)"
      >
        {/* Container com overflowX automático para scroll horizontal só quando necessário */}
        <Box overflowX="auto" maxWidth="100%">
          {loading ? (
            <Flex justify="center" align="center" p={8}>
              <Spinner size="xl" color={accent} />
            </Flex>
          ) : (
            <Table variant="simple" size="md" minWidth="800px">
              <Thead bg="rgba(234, 197, 62, 0.08)" borderBottom="1px solid rgba(234, 197, 62, 0.3)">
                <Tr>
                  <Th color={accent}>ID</Th>
                  <Th color={accent}>Descrição</Th>
                  <Th color={accent}>Federação</Th>
                  <Th color={accent}>Início</Th>
                  <Th color={accent}>Fim</Th>
                  <Th color={accent}>Tipo</Th>
                  <Th color={accent}>Status</Th>
                  <Th color={accent}>Plataforma</Th>
                  <Th color={accent}>Ações</Th>
                </Tr>
              </Thead>
              <Tbody>
                {tournaments.map((tournament) => (
                  <Tr
                    key={tournament.id}
                    _hover={{ bg: "rgba(234, 197, 62, 0.07)", cursor: "pointer" }}
                    bg="rgba(16, 43, 64, 0.62)"
                    transition="background-color 0.3s"
                  >
                    <Td>{tournament.id}</Td>
                    <Td
                      fontWeight="semibold"
                      color={accent}
                      _hover={{ textDecoration: "underline", color: "#EAC53E" }}
                      onClick={() => navigate(`/chaveamento/${tournament.id}`)}
                      cursor="pointer"
                    >
                      {tournament.description}
                    </Td>
                    <Td>{tournament.federation?.name || "—"}</Td>
                    <Td>{tournament.start_date}</Td>
                    <Td>{tournament.end_date}</Td>
                    <Td>{tournament.type}</Td>
                    <Td>{tournament.status}</Td>
                    <Td>{tournament.platform}</Td>
                    <Td>
                      <Flex gap={2}>
                        <Button
                          size="sm"
                          bg="#EAC53E"
                          color="#07111D"
                          _hover={{ bg: "#F5D75E" }}
                          onClick={() => {
                            setSelectedTournament(tournament);
                           onEditOpen();
                          }}
                        >
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          bg="#EAC53E"
                          color="#07111D"
                          _hover={{ bg: "#F5D75E" }}
                          onClick={() => navigate(`/inscricao/${tournament.id}`)}
                        >
                          Inscrições
                        </Button>
                      </Flex>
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

     <EditTournamentModal
        isOpen={isEditModalOpen}       // ← usar o disclosure correto
        onClose={onEditClose}          // ← usar o disclosure correto
        selectedTournament={selectedTournament}
        setSelectedTournament={setSelectedTournament}
        handleSave={handleEditWrapper}  
        onDeleteAlertOpen={onDeleteAlertOpen}
      />


      <AddTournamentModal
        isOpen={isAddModalOpen}
        onClose={onAddClose}
        newTournament={newTournament}
        setNewTournament={setNewTournament}
        handleAddSave={handleAddSave}
      />

      <DeleteTournamentAlert
        isOpen={isDeleteAlertOpen}
        onClose={onDeleteAlertClose}
        cancelRef={cancelRef}
        handleDelete={handleDelete}
      />
    </Box>
  </Sidebar>
);

};

export default TournamentsList;
