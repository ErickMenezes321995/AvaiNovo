import React, { useEffect, useState } from "react";
import {
  Box,
  Flex,
  Heading,
  Text,
  Avatar,
  Button,
  Input,
  InputGroup,
  InputRightElement,
  IconButton,
  useColorModeValue,
  Spinner,
  VStack,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
  Card
} from "@chakra-ui/react";
import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons";
import Sidebar from "../../components_player/sidebarPlayer/sidebarPlayer";
import axios from "axios";
import { EmailIcon, PhoneIcon, CalendarIcon } from "@chakra-ui/icons";
import { useToast } from "@chakra-ui/react";
import { Grid, View } from "lucide-react";



function parseJwt(token: string) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

interface Usuario {
  id: string;
  name: string;
  mail: string;
  phone: string;
  birthday: string;
  role: string;
  avatar?: string;
}

const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q";

const PerfilSimples: React.FC = () => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [editando, setEditando] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [mail, setMail] = useState("");
  const [phone, setPhone] = useState("");
  const [birthday, setBirthday] = useState("");
  const [senha, setSenha] = useState("");
  const [showSenha, setShowSenha] = useState(false);
  const toast = useToast();


  const {
    isOpen: isDeleteOpen,
    onOpen: setIsDeleteOpen,
    onClose: setIsDeleteClose,
  } = useDisclosure();

  const bg = useColorModeValue("#003366", "#001f4d");
  const accent = "#FFD700";
  const cardBg = useColorModeValue("#0055a4", "#002244");
  const textColor = "#FFFFFF";
  const gradientStart = useColorModeValue("#004080", "#001a33");
  const gradientEnd = useColorModeValue("#0066cc", "#003366");

 useEffect(() => {
  const fetchUsuario = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast({
          title: "Erro",
          description: "Usuário não autenticado.",
          status: "error",
          duration: 5000,
          isClosable: true,
        });
        setLoading(false);
        return;
      }

      const payload = parseJwt(token);
      const email = payload?.email;
      if (!email) {
        toast({
          title: "Erro",
          description: "Token inválido ou sem email.",
          status: "error",
          duration: 5000,
          isClosable: true,
        });
        setLoading(false);
        return;
      }

      const url = `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/users?mail=eq.${email}`;

      const response = await axios.get<Usuario[]>(url, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
            apikey: SUPABASE_ANON_KEY,
          Accept: "application/json",
        },
      });

      if (response.data.length === 0) {
        toast({
          title: "Usuário não encontrado",
          description: "Verifique se o e-mail está correto.",
          status: "warning",
          duration: 5000,
          isClosable: true,
        });
        setUsuario(null);
      } else {
        const data = response.data[0];
        setUsuario(data);
        setName(data.name);
        setMail(data.mail);
        setPhone(data.phone);
        setBirthday(data.birthday?.split("T")[0] || "");
      }
    } catch (err) {
      console.error("Erro ao buscar perfil:", err);
      toast({
        title: "Erro ao buscar perfil",
        description: "Tente novamente mais tarde.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  fetchUsuario();
}, []);

  const salvar = async () => {
  if (!usuario) return;

  try {
    const token = localStorage.getItem("token");
    if (!token) {
      toast({
        title: "Erro",
        description: "Usuário não autenticado.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    const atualizacao: any = {
      name,
      mail,
      phone,
      birthday,
    };

    if (senha.trim() !== "") {
      atualizacao.password = senha.trim();
    }

    const url = `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/users?id=eq.${usuario.id}`;

    await axios.patch(url, atualizacao, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
            apikey: SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
      },
    });

    setUsuario((prev) => (prev ? { ...prev, ...atualizacao } : prev));
    setEditando(false);
    setSenha("");

    toast({
      title: "Sucesso!",
      description: "Perfil atualizado com sucesso.",
      status: "success",
      duration: 5000,
      isClosable: true,
    });
  } catch (err) {
    console.error("Erro ao salvar perfil:", err);
    toast({
      title: "Erro ao salvar perfil",
      description: "Tente novamente mais tarde.",
      status: "error",
      duration: 5000,
      isClosable: true,
    });
  }
};

 const deletarUsuario = async () => {
  if (!usuario) return;

  try {
    const token = localStorage.getItem("token");
    if (!token) {
      toast({
        title: "Erro",
        description: "Usuário não autenticado.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    const url = `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/users?id=eq.${usuario.id}`;

    await axios.delete(url, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
            apikey: SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
      },
    });

    toast({
      title: "Conta deletada",
      description: "Sua conta foi removida com sucesso.",
      status: "success",
      duration: 5000,
      isClosable: true,
    });

    setIsDeleteClose();
    setUsuario(null);
    setEditando(false);
    localStorage.removeItem("token");
    window.location.href = "/";
  } catch (err) {
    console.error("Erro ao deletar usuário:", err);
    toast({
      title: "Erro ao deletar conta",
      description: "Tente novamente mais tarde.",
      status: "error",
      duration: 5000,
      isClosable: true,
    });
  }
};

  if (loading) {
    return (
      <Sidebar>
        <Flex justify="center" align="center" h="100vh" bg={bg}>
          <Spinner size="xl" color={accent} />
        </Flex>
      </Sidebar>
    );
  }

  if (error) {
    return (
      <Sidebar>
        <Flex justify="center" align="center" h="100vh" bg={bg} color="red">
          <Text>{error}</Text>
        </Flex>
      </Sidebar>
    );
  }

  return (
    <Sidebar>
      <Box
        bg={bg}
        minHeight="100vh"
        display="flex"
        alignItems="center"
        justifyContent="center"
        px={{ base: 4, md: 10 }}
        py={{ base: 10, md: 16 }}
      >
        <Box
          bgGradient={`linear(to-br, ${gradientStart}, ${gradientEnd})`}
          borderRadius="3xl"
          boxShadow="0 12px 24px rgba(0, 102, 204, 0.3)"
          p={{ base: 10, md: 14 }}
          w="100%"
          maxW="720px"
          textAlign="center"
          color={textColor}
          fontFamily="'Orbitron', sans-serif"
        >
          <Avatar
            src={usuario?.avatar || "https://via.placeholder.com/150"}
            size="2xl"
            mx="auto"
            mb={6}
            border="4px solid white"
          />

          {editando ? (
            <VStack spacing={5} align="stretch">
              <Input
                placeholder="Nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
                focusBorderColor={accent}
                size="lg"
                rounded="lg"
              />
              <Input
                placeholder="Email"
                value={mail}
                onChange={(e) => setMail(e.target.value)}
                focusBorderColor={accent}
                size="lg"
                rounded="lg"
              />
              <Input
                placeholder="Telefone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                focusBorderColor={accent}
                size="lg"
                rounded="lg"
              />
              <Input
                type="date"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                focusBorderColor={accent}
                size="lg"
                rounded="lg"
              />
              <InputGroup size="lg">
                <Input
                  pr="4.5rem"
                  type={showSenha ? "text" : "password"}
                  placeholder="Nova senha (deixe vazio para não alterar)"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  focusBorderColor={accent}
                  rounded="lg"
                />
                <InputRightElement width="4.5rem">
                  <IconButton
                    h="1.75rem"
                    size="sm"
                    onClick={() => setShowSenha(!showSenha)}
                    icon={showSenha ? <ViewOffIcon /> : <ViewIcon />}
                    aria-label={showSenha ? "Esconder senha" : "Mostrar senha"}
                    variant="ghost"
                  />
                </InputRightElement>
              </InputGroup>
              
             <Box style={{
              width:"100%", 
              display:"flex", 
              flexDirection:"row", 
              alignItems:"center",
              justifyContent:"space-between",
              backgroundColor:"transparent"
              }}>
              
              <Button
                variant="outline"
                size="lg"
                fontWeight="medium"
                onClick={() => setEditando(false)}
              >
                Cancelar
              </Button>

              <Button
                bg="red.600"
                color="white"
                size="lg"
                width="150px"
                fontWeight="bold"
                onClick={setIsDeleteOpen}
              >
                Deletar Conta
              </Button>
              
              <Button
                bg={accent}
                color={bg}
                size="lg"
                fontWeight="bold"
                onClick={salvar}
              >
                Salvar
              </Button>
             </Box>
           
            </VStack>
          ) : (
            <>
             <Heading
                fontSize={{ base: "3xl", md: "4xl" }}
                fontWeight="black"
                lineHeight="shorter"
                letterSpacing="tight"
                mb={1}
              >
                {usuario?.name}
              </Heading>

              <Text
                fontSize="sm"
                fontWeight="bold"
                textTransform="uppercase"
                letterSpacing="wider"
                color="yellow.300"
                bg="yellow.800"
                px={3}
                py={1}
                borderRadius="md"
                display="inline-block"
                mb={3}
              >
                {usuario?.role}
              </Text>

              <Flex align="center" justify="center" color={`${textColor}cc`} mb={1} gap={2}>
                <EmailIcon boxSize={4} />
                <Text fontSize="md" fontWeight="medium">{usuario?.mail}</Text>
              </Flex>

              <VStack spacing={2} mt={3} align="center" fontSize="md" color={`${textColor}bb`}>
                {usuario?.phone && (
                  <Flex align="center" gap={2}>
                    <PhoneIcon boxSize={4} />
                    <Text>{usuario.phone}</Text>
                  </Flex>
                )}
                {birthday && (
                  <Flex align="center" gap={2}>
                    <CalendarIcon boxSize={4} />
                    <Text>{new Date(birthday).toLocaleDateString()}</Text>
                  </Flex>
                )}
              </VStack>
              <Button
                mt={8}
                bg={accent}
                color={bg}
                size="lg"
                rounded="xl"
                fontWeight="bold"
                onClick={() => setEditando(true)}
              >
                Editar Perfil
              </Button>
            </>
          )}
        </Box>
      </Box>

      <Modal isOpen={isDeleteOpen} onClose={setIsDeleteClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Tem certeza que deseja deletar sua conta?</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            Esta ação é irreversível. Todos os seus dados serão perdidos.
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={setIsDeleteClose}>
              Cancelar
            </Button>
            <Button colorScheme="red" onClick={deletarUsuario}>
              Deletar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Sidebar>
  );
};

export default PerfilSimples;
