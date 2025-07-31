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
import Sidebar from "../../components_player/sidebarPlayer/sidebarPlayer";
import {EditTournamentModal, AddTournamentModal, DeleteTournamentAlert } from "../../components_torneio/modalTorneio/index";

interface Tournament {
  id: number;
  created_at?: string;
  description: string;
  start_date: string;
  end_date: string;
  type: string;
  status: string;
  platform: string;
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

  const bg = useColorModeValue("#003366", "#001f4d");
  const tableBg = useColorModeValue("#0055a4", "#003366");
  const accent = "#FFFFFF";
  const buttonBg = "#FFD700";
  const buttonHover = "#e6c200";
  const borderColor = "#FFFFFF";

  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        const response = await axios.get(
          "https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/tournaments",
          {
            headers: {
              apikey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
              "Content-Type": "application/json",
              Prefer: "return=representation",
            },
          }
        );
        setTournaments(response.data);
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
  };

  try {
    const response = await axios.post(
      `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/tournaments`,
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
      title: "Torneio adicionado com sucesso!",
      description: `${newTournament.description} foi registrado.`,
      status: "success",
      duration: 4000,
      isClosable: true,
    });

    setTournaments((prev) => [...prev, response.data[0]]);
    setNewTournament({
      description: "",
      start_date: "",
      end_date: "",
      type: "",
      status: "",
      platform: "",
    });

    // Fechar modal corretamente
    onAddClose();
  } catch (error) {
    if (axios.isAxiosError(error)) {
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



  const handleEdit = async () => {
    if (!selectedTournament) return;

    const { id, created_at, ...rest } = selectedTournament;
    const cleanPayload = Object.fromEntries(
      Object.entries(rest).map(([key, value]) => [key, value || null])
    );

    try {
      await axios.patch(
        `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/tournaments?id=eq.${id}`,
        cleanPayload,
        {
          headers: {
            apikey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
            "Content-Type": "application/json",
            Prefer: "return=representation",
          },
        }
      );

      const updated = tournaments.map((t) => (t.id === id ? selectedTournament : t));
      setTournaments(updated);
      onClose();

      toast({ title: "Torneio atualizado", status: "success", duration: 3000, isClosable: true });
    } catch (error) {
      console.error("Erro ao atualizar torneio:", error);
      toast({ title: "Erro ao atualizar", status: "error", duration: 4000, isClosable: true });
    }
  };

  const handleDelete = async () => {
    if (!selectedTournament) return;

    try {
      await axios.delete(
        `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/tournaments?id=eq.${selectedTournament.id}`,
        {
          headers: {
            apikey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
            "Content-Type": "application/json",
            Prefer: "return=representation",
          },
        }
      );

      setTournaments(tournaments.filter((t) => t.id !== selectedTournament.id));
      setSelectedTournament(null);
      onClose();

      toast({ title: "Torneio excluído", status: "success", duration: 3000, isClosable: true });
    } catch (error) {
      console.error("Erro ao excluir torneio:", error);
      toast({ title: "Erro ao excluir", status: "error", duration: 4000, isClosable: true });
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
          Avaí Sports - Torneios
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
          Novo Torneio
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
        {/* Container com overflowX automático para scroll horizontal só quando necessário */}
        <Box overflowX="auto" maxWidth="100%">
          {loading ? (
            <Flex justify="center" align="center" p={8}>
              <Spinner size="xl" color={accent} />
            </Flex>
          ) : (
            <Table variant="simple" size="md" minWidth="800px">
              <Thead bg={accent + "22"} borderBottom={`2px solid ${accent}`}>
                <Tr>
                  <Th color={accent}>ID</Th>
                  <Th color={accent}>Descrição</Th>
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
                    _hover={{ bg: accent + "22", cursor: "pointer" }}
                    bg="#004080"
                    transition="background-color 0.3s"
                  >
                    <Td>{tournament.id}</Td>
                    <Td
                      fontWeight="semibold"
                      color={accent}
                      _hover={{ textDecoration: "underline", color: "#FFD700" }}
                      onClick={() => navigate(`/chaveamento/${tournament.id}`)}
                      cursor="pointer"
                    >
                      {tournament.description}
                    </Td>
                    <Td>{tournament.start_date}</Td>
                    <Td>{tournament.end_date}</Td>
                    <Td>{tournament.type}</Td>
                    <Td>{tournament.status}</Td>
                    <Td>{tournament.platform}</Td>
                    <Td>
                      <Flex gap={2}>
                        <Button
                          size="sm"
                          bg="#FFD700"
                          color="#003d99"
                          _hover={{ bg: "#e6c200" }}
                          onClick={() => {
                            setSelectedTournament(tournament);
                            onOpen();
                          }}
                        >
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          bg="yellow.400"
                          color="#003d99"
                          _hover={{ bg: "yellow.300" }}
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
        &copy; 2025 Campeonato Avaí Sports. Todos os direitos reservados.
      </Text>

      <EditTournamentModal
        isOpen={isOpen}
        onClose={onClose}
        selectedTournament={selectedTournament}
        setSelectedTournament={setSelectedTournament}
        handleSave={handleEdit}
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
