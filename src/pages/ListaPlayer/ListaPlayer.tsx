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
  InputGroup,
  InputRightElement,
  IconButton
} from "@chakra-ui/react";
import { AddIcon } from "@chakra-ui/icons";
import { HiEye, HiEyeOff } from "react-icons/hi";
import Sidebar from "../../components_user/Sidebar/Sidebar";



interface Player {
  id: string;
  name: string;
  mail?: string;
  birthday?: string;
  phone?: string;
  password?: string;
  created_at?: string;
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
const [showPassword, setShowPassword] = useState(false);
const toggleShowPassword = () => setShowPassword((show) => !show);
const [newPlayer, setNewPlayer] = useState<Omit<Player, "id" | "created_at">>({
name: "",
mail: "",
birthday: "",
phone: "",
password:"",
  });
     
const bg = useColorModeValue("#003366", "#001f4d");
const tableBg = useColorModeValue("#0055a4", "#003366");
const accent = "#FFFFFF";
const buttonBg = "#FFD700";
const buttonHover = "#e6c200";
const borderColor = "#FFFFFF";


function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}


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



  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get(
          "https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/users",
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
  if (!newPlayer.name || !newPlayer.mail || !newPlayer.birthday || !newPlayer.phone || !newPlayer.password) {
    toast({
      title: "Campos obrigatórios",
      description: "Preencha todos os campos antes de adicionar.",
      status: "warning",
      duration: 4000,
      isClosable: true,
    });
    return;
  }

  if (!validateEmail(newPlayer.mail)) {
    toast({
      title: "Email inválido",
      description: "Por favor, insira um email válido.",
      status: "warning",
      duration: 4000,
      isClosable: true,
    });
    return;
  }
    
  const phoneNumbersOnly = newPlayer.phone.replace(/\D/g, "");

  try {
    const response = await axios.post(
      `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/users`,
      {
        name: newPlayer.name,
        mail: newPlayer.mail,
        birthday: newPlayer.birthday,
        phone:phoneNumbersOnly,
         password: newPlayer.password, 
         role: "player",
      },
      {
        headers: {
          apikey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
      }
    );

    
    toast({
      title: "Usuário adicionado com sucesso!",
      description: `${newPlayer.name} foi registrado.`,
      status: "success",
      duration: 4000,
      isClosable: true,
    });

    
    setPlayers((prev) => [...prev, response.data[0]]);
    setNewPlayer({ name: "", mail: "", birthday: "", phone: "", password:"", });
    onAddClose();
  } catch (error) {
    console.error("Erro ao adicionar jogador:", error);

    toast({
      title: "Erro ao adicionar usuário",
      description: "Verifique sua conexão ou tente novamente.",
      status: "error",
      duration: 4000,
      isClosable: true,
    });
  }
};
  

  const handleSave = async () => {
    if (!selectedPlayer) return;

      
  if (!selectedPlayer.mail || !validateEmail(selectedPlayer.mail)) {
  toast({
    title: "Email inválido",
    description: "Por favor, insira um email válido.",
    status: "warning",
    duration: 4000,
    isClosable: true,
    });
    return;
  }


  const phoneNumbersOnly = (selectedPlayer.phone ?? "").replace(/\D/g, "");


    try {
      await axios.patch(
        `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/users?id=eq.${selectedPlayer.id}`,
        {
          name: selectedPlayer.name,
          mail: selectedPlayer.mail,
          birthday: selectedPlayer.birthday,
          phone: phoneNumbersOnly,
        },
        {
          headers: {
            apikey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
            "Content-Type": "application/json",
            Prefer: "return=representation",
          },
        }
      );

      const updatedPlayer = {
        ...selectedPlayer,
        phone: phoneNumbersOnly,
      };

      const updatedPlayers = players.map((p) =>
        p.id === selectedPlayer.id ? updatedPlayer : p
      );
      setPlayers(updatedPlayers);
      onClose();
     toast({
      title: "Usuário atualizado",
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
      await axios.delete(
      `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/players?user_id=eq.${selectedPlayer.id}`,
      {
        headers: {
          apikey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
      }
    );
    
      await axios.delete(
        `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/users?id=eq.${selectedPlayer.id}`,
        {
          headers: {
            apikey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
            "Content-Type": "application/json",
          },
        }
      );

      setPlayers(players.filter((p) => p.id !== selectedPlayer.id));
      setSelectedPlayer(null);
      onClose();
     toast({
      title: "Usuário deletado",
      description: "O usuário foi removido com sucesso.",
      status: "success",
      duration: 4000,
      isClosable: true,
    });
  } catch (error) {
    console.error("Erro ao deletar jogador:", error);

    toast({
      title: "Erro ao deletar",
      description: "Ocorreu um problema ao remover o usuário.",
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
        width="100vw"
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

        <Box borderWidth="1px" borderRadius="lg" overflow="hidden" bg={tableBg} borderColor={borderColor} boxShadow={`0 0 20px ${accent}55`}>
          <Box overflowX="auto">
            {loading ? (
              <Flex justify="center" align="center" p={8}>
                <Spinner size="xl" color={accent} />
              </Flex>
            ) : (
              <Table variant="simple" size="md">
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
                      <Td fontWeight="semibold" color={accent}>{player.name}</Td>
                      <Td>{player.mail || "-"}</Td>
                      <Td>{player.birthday || "-"}</Td>
                      <Td>{player.phone || "-"}</Td>
                      {/* <Td>{player.password || "-"}</Td> */}
                      <Td>{player.created_at ? player.created_at.slice(0, 16).replace("T", " ") : "-"}</Td>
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

        <Modal isOpen={isOpen} onClose={onClose} isCentered>
          <ModalOverlay />
          <ModalContent borderRadius="lg" p={4}>
            <ModalHeader bg="rgba(7, 111, 214, 0.7)" color="white" borderTopRadius="lg">
              Editar Usuario
            </ModalHeader>
            <ModalCloseButton color="white" />
            <ModalBody mt={4}>
              <FormControl mb={4}>
                <FormLabel>Nome</FormLabel>
                <Input
                  value={selectedPlayer?.name || ""}
                  onChange={(e) =>
                    setSelectedPlayer((prev) => prev ? { ...prev, name: e.target.value } : null)
                  }
                />
              </FormControl>
              <FormControl mb={4}>
                <FormLabel>E-mail</FormLabel>
                <Input
                  value={selectedPlayer?.mail || ""}
                  onChange={(e) =>
                    setSelectedPlayer((prev) => prev ? { ...prev, mail: e.target.value } : null)
                  }
                />
              </FormControl>
              <FormControl mb={4}>
                <FormLabel>Data de Nascimento</FormLabel>
                <Input
                  type="date"
                  value={selectedPlayer?.birthday || ""}
                  onChange={(e) =>
                    setSelectedPlayer((prev) => prev ? { ...prev, birthday: e.target.value } : null)
                  }
                />
              </FormControl>
              <FormControl>
                <FormLabel>Telefone</FormLabel>
                 <Input 
                  type="text"
                  value={selectedPlayer?.phone ?? ""}
                  onChange={(e) => {
                    const formatted = formatPhone(e.target.value);
                    console.log("Formatted phone:", formatted);
                    setSelectedPlayer((prev) => prev ? { ...prev, phone: formatted } : null);
                  }}
                  maxLength={15}
                />
              </FormControl>
                <FormControl mb={4}>
                <FormLabel>Senha</FormLabel>
                <InputGroup>
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={selectedPlayer?.password || ""}
                    onChange={(e) =>
                      setSelectedPlayer((prev) =>
                        prev ? { ...prev, password: e.target.value } : null
                      )
                    }
                  />
                  <InputRightElement>
                    <IconButton
                      aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                      icon={showPassword ? <HiEyeOff /> : <HiEye />}
                      onClick={toggleShowPassword}
                      size="sm"
                      variant="ghost"
                    />
                  </InputRightElement>
                </InputGroup>
              </FormControl>
            </ModalBody>
            <ModalFooter gap={3}>
              <Button colorScheme="yellow" onClick={handleSave}>Salvar</Button>
              <Button colorScheme="red" onClick={onDeleteAlertOpen}>
              Deletar Usuário
            </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>

     
      <Modal isOpen={isAddModalOpen} onClose={onAddClose} isCentered>
        <ModalOverlay />
        <ModalContent borderRadius="lg" p={4}>
          <ModalHeader bg="rgba(7, 111, 214, 0.7)" color="white" borderTopRadius="lg">
            Adicionar Usuario
          </ModalHeader>
          <ModalCloseButton color="white" />
          <ModalBody mt={4}>
            <FormControl mb={4}>
              <FormLabel>Nome</FormLabel>
              <Input
                value={newPlayer.name}
                onChange={(e) => setNewPlayer(prev => ({ ...prev, name: e.target.value }))}
              />
            </FormControl>
            <FormControl mb={4}>
              <FormLabel>E-mail</FormLabel>
              <Input
                value={newPlayer.mail}
                onChange={(e) => setNewPlayer(prev => ({ ...prev, mail: e.target.value }))}
              />
            </FormControl>
            <FormControl mb={4}>
              <FormLabel>Data de Nascimento</FormLabel>
              <Input
                type="date"
                value={newPlayer.birthday}
                onChange={(e) => setNewPlayer(prev => ({ ...prev, birthday: e.target.value }))}
              />
            </FormControl>
            <FormControl>
              <FormLabel>Telefone</FormLabel>
              <Input
                  type="text"
                  value={newPlayer.phone}
                  onChange={(e) => {
                    const formatted = formatPhone(e.target.value);
                    console.log("Formatted phone:", formatted);
                    setNewPlayer((prev) => ({ ...prev, phone: formatted }));
                  }}
                  maxLength={15}
                />
            </FormControl>
             <FormControl mb={4}>
      <FormLabel>Senha</FormLabel>
      <InputGroup>
        <Input
          type={showPassword ? "text" : "password"}
          value={newPlayer.password}
          onChange={(e) =>
            setNewPlayer((prev) => ({ ...prev, password: e.target.value }))
          }
        />
        <InputRightElement>
          <IconButton
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            icon={showPassword ? <HiEyeOff /> : <HiEye />}
            onClick={toggleShowPassword}
            size="sm"
            variant="ghost"
          />
        </InputRightElement>
      </InputGroup>
    </FormControl>
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="yellow" onClick={handleAddSave}>Adicionar</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <AlertDialog isOpen={isDeleteAlertOpen} leastDestructiveRef={cancelRef} onClose={onDeleteAlertClose}>
          <AlertDialogOverlay>
            <AlertDialogContent>
              <AlertDialogHeader fontSize="lg" fontWeight="bold">
                Confirmar Exclusão
              </AlertDialogHeader>

              <AlertDialogBody>
                Tem certeza que deseja excluir este usuário? Essa ação não pode ser desfeita.
              </AlertDialogBody>

              <AlertDialogFooter>
                <Button  colorScheme="yellow" ref={cancelRef} onClick={onDeleteAlertClose}>
                  Cancelar
                </Button>
              <Button
                  colorScheme="red"
                  ml={3}
                  onClick={async () => {
                    await handleDelete(); 
                    onDeleteAlertClose();
                    onClose();
                  }}
                >
                  Deletar
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialogOverlay>
        </AlertDialog>
      </Box>
    </Sidebar>
  );
};



export default PlayersList;
