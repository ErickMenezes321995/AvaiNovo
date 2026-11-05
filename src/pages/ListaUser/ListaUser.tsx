import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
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
  useDisclosure,
  Button,
} from "@chakra-ui/react";
import { AddIcon } from "@chakra-ui/icons";
import Sidebar from "../../components_user/Sidebar/Sidebar";
import AddPlayerModal from "../../components_user/modal/adicionar";
import EditPlayerModal from "../../components_user/modal/editar";

interface Player {
  id: number;
  name: string;
  mail?: string;
  birthday?: string;
  phone?: string;
  password?: string;
  role?: 'admin' | 'player';
  createdAt?: string;
}

const PlayersList: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  
  // Modais
  const { isOpen: isEditModalOpen, onOpen: onEditOpen, onClose: onEditClose } = useDisclosure();
  const { isOpen: isAddModalOpen, onOpen: onAddOpen, onClose: onAddClose } = useDisclosure();
  const { isOpen: isDeleteAlertOpen, onOpen: onDeleteAlertOpen, onClose: onDeleteAlertClose } = useDisclosure();
  
  const cancelRef = useRef(null);
  
  const bg = useColorModeValue("#003366", "#001f4d");
  const tableBg = useColorModeValue("#0055a4", "#003366");
  const accent = "#FFFFFF";
  const buttonBg = "#FFD700";
  const buttonHover = "#e6c200";
  const borderColor = "#FFFFFF";

  const formatPhone = (value: string): string => {
    let numbers = value.replace(/\D/g, "").substring(0, 11);
    if (numbers.length > 6) {
      return `(${numbers.substring(0, 2)}) ${numbers.substring(2, 7)}-${numbers.substring(7, 11)}`;
    } else if (numbers.length > 2) {
      return `(${numbers.substring(0, 2)}) ${numbers.substring(2)}`;
    } else if (numbers.length > 0) {
      return `(${numbers}`;
    }
    return "";
  };

  const validateEmail = (email: string): boolean => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

const fetchUsers = async () => {
  try {
    const token = localStorage.getItem("token");

    console.log("TOKEN:", token);

    const response = await axios.get<Player[]>(
      "https://app-esports-hub-api.onrender.com/users",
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

  const handleEditPlayer = (player: Player) => {
    setSelectedPlayer(player);
    onEditOpen();
  };

  const handlePlayerAdded = (newPlayer: Player) => {
    setPlayers((prev) => [...prev, newPlayer]);
  };

  const handlePlayerUpdated = (updatedPlayer: Player) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === updatedPlayer.id ? updatedPlayer : p))
    );
  };

  const handlePlayerDeleted = (playerId: number) => {
    setPlayers((prev) => prev.filter((p) => p.id !== playerId));
    setSelectedPlayer(null);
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
            Novo Usuario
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
                    <Th color={accent}>Nome</Th>
                    <Th color={accent}>Email</Th>
                    <Th color={accent}>Data de Nascimento</Th>
                    <Th color={accent}>Telefone</Th>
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
                        {player.name}
                      </Td>
                      <Td>{player.mail || "-"}</Td>
                      <Td>{player.birthday || "-"}</Td>
                      <Td>{player.phone || "-"}</Td>
                      <Td>
                        {player.createdAt
                          ? player.createdAt.slice(0, 16).replace("T", " ")
                          : "-"}
                      </Td>
                      <Td>
                        <Button
                          size="sm"
                          bg="#FFD700"
                          color="#003d99"
                          _hover={{ bg: "#e6c200" }}
                          onClick={() => handleEditPlayer(player)}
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

        {/* Modal de Adição */}
        <AddPlayerModal
          isOpen={isAddModalOpen}
          onClose={onAddClose}
          onPlayerAdded={handlePlayerAdded}
          formatPhone={formatPhone}
        />

        {/* Modal de Edição */}
        <EditPlayerModal
          isOpen={isEditModalOpen}
          onClose={onEditClose}
          isDeleteAlertOpen={isDeleteAlertOpen}
          onDeleteAlertOpen={onDeleteAlertOpen}
          onDeleteAlertClose={onDeleteAlertClose}
          cancelRef={cancelRef}
          player={selectedPlayer}
          onPlayerUpdated={handlePlayerUpdated}
          onPlayerDeleted={handlePlayerDeleted}
          formatPhone={formatPhone}
          validateEmail={validateEmail}
        />
      </Box>
    </Sidebar>
  );
};

export default PlayersList;