import {
  Avatar,
  Button,
  HStack,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Box,
  Text,
  useBreakpointValue,
  Icon,
  Flex,
  SkeletonCircle
} from "@chakra-ui/react";
import {
  FiLogIn,
  FiLogOut,
  FiUser,
  FiSettings,
  FiAward,
  FiShield,
  FiHome
} from "react-icons/fi";
import { HiOutlineMail } from "react-icons/hi";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../../Context/AuthContext"


const StoreAndAuthButton = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [nome, setNome] = useState("");
  const [nivel, setNivel] = useState("");
  const [email, setEmail] = useState("");
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const avatarSize = useBreakpointValue({ base: "md", md: "md", lg: "lg" });
  const isMobile = useBreakpointValue({ base: true, md: false });
  const { user } = useAuth();
  const role = user?.role?.toLowerCase(); 

  useEffect(() => {
  const token = localStorage.getItem("token");
  const nomeSalvo = localStorage.getItem("nome");
  const nivelSalvo = localStorage.getItem("nivel");

  setIsLoggedIn(!!token);
  if (nomeSalvo) setNome(nomeSalvo);
  if (nivelSalvo) setNivel(nivelSalvo);

  if (token) {
    try {
      const payloadBase64 = token.split(".")[1];
      const decodedPayload = JSON.parse(atob(payloadBase64));

      if (decodedPayload?.email) {
        setEmail(decodedPayload.email);
      }

      if (decodedPayload?.role) {
        const role = decodedPayload.role.toLowerCase().trim();
        if (role === "admin") {
          setNivel("admin");
        } else if (role === "player") {
          setNivel("player");
        } else {
          setNivel("desconhecido"); 
        }
      }

    } catch (err) {
      console.error("Erro ao decodificar o token:", err);
    }
  }

  setIsLoading(false);
}, []);


  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("access_token");
    setIsLoggedIn(false);
    navigate("/");
  };

  return (
    <HStack spacing={{ base: 2, md: 4 }} position="relative">
      {isLoading ? (
        <SkeletonCircle size="10" />
      ) : isLoggedIn ? (
        <Menu>
          <MenuButton
            borderRadius="full"
            transition="all 0.2s"
            _hover={{ transform: "scale(1.05)" }}
            aria-label="Abrir menu de usuário"
          >
            <Box
              cursor="pointer"
              boxShadow="0 0 5px rgba(174, 176, 43, 0.6)"
              border="2px solid white"
              borderRadius="full"
              _hover={{
                boxShadow: "0 0 10px rgba(235, 238, 47, 0.9)"
              }}
              display="inline-flex"
            >
              <Avatar
                boxSize={{ base: "32px", md: "32px", lg: "40px" }}
                name={nome || ""}
                src={
                  nome
                    ? `https://ui-avatars.com/api/?name=${nome}&background=2B6CB0&color=fff`
                    : undefined
                }
                icon={<FiUser size={24} />}
                bg="yellow.500"
                color="black"
              />
            </Box>
          </MenuButton>

          <MenuList
            bg="blue.500"
            color="white"
            borderRadius="md"
            boxShadow="0 4px 12px rgba(0,0,0,0.15)"
            minW="220px"
            p={0}
          >
            <Box
              px={4}
              py={3}
              borderBottom="1px solid rgba(255,255,255,0.2)"
              bg="blue.600"
            >
              <Text fontWeight="bold" fontSize="md" noOfLines={1}>
                {nome || "Usuário"}
              </Text>
              <Text
                fontSize="sm"
                color="yellow.300"
                fontWeight="medium"
                noOfLines={1}
              >
                {nivel || "Nível não definido"}
              </Text>
              {email && (
                <HStack
                  mt={1}
                  spacing={2}
                  align="center"
                  maxW="full"
                  overflow="hidden"
                >
                  <Icon as={HiOutlineMail} boxSize={4} color="whiteAlpha.900" />
                  <Text
                    fontSize="sm"
                    color="whiteAlpha.900"
                    fontStyle="italic"
                    isTruncated
                    maxW="full"
                  >
                    {email}
                  </Text>
                </HStack>
              )}
            </Box>

            <MenuItem
              icon={<FiUser />}
              bg="blue.500"
              _hover={{ bg: "yellow.400", color: "black" }}
              onClick={() => navigate("/perfil")}
            >
              Meu Perfil
            </MenuItem>

             <MenuItem
              icon={<FiHome />}
              bg="blue.500"
              _hover={{ bg: "yellow.400", color: "black" }}
              onClick={() => navigate("/")}
            >
              Inicio
            </MenuItem>
 
         {(role === "admin" || role === "player") && (
            <Box
              position="relative"
              onMouseEnter={() => role === "admin" && setIsAdminOpen(true)}
              onMouseLeave={() => role === "admin" && setIsAdminOpen(false)}
              bg="blue.500"
              _hover={{ bg: "yellow.400", color: "black", cursor: "pointer" }}
              px={4}
              py={2}
              display="flex"
              alignItems="center"
              justifyContent="space-between"
              color="white"
              fontWeight="medium"
              borderRadius="md"
              userSelect="none"
            >
              <Flex onClick={() => navigate("/painel-noticias")}>
                <Icon as={FiSettings} mr={2} />
                {role === "admin" ? "Painel Adm" : "Painel"}
              </Flex>

              {role === "admin" && isAdminOpen && !isMobile && (
                <Box
                  position="absolute"
                  top={0}
                  right="100%"
                  bg="blue.600"
                  minW="180px"
                  borderRadius="md"
                  boxShadow="0 4px 12px rgba(0,0,0,0.15)"
                  zIndex={999}
                >
                  <MenuItem
                    icon={<FiUser />}
                    bg="blue.600"
                    color="white"
                    _hover={{ bg: "yellow.400", color: "black" }}
                    onClick={() => navigate("/usuarios")}
                  >
                    Usuário
                  </MenuItem>
                  <MenuItem
                    icon={<FiAward />}
                    bg="blue.600"
                    color="white"
                    _hover={{ bg: "yellow.400", color: "black" }}
                    onClick={() => navigate("/jogadores")}
                  >
                    Jogador
                  </MenuItem>
                  <MenuItem
                    icon={<FiShield />}
                    bg="blue.600"
                    color="white"
                    _hover={{ bg: "yellow.400", color: "black" }}
                    onClick={() => navigate("/times")}
                  >
                    Time
                  </MenuItem>
                </Box>
              )}
            </Box>
          )}
            <MenuItem
              icon={<FiLogOut />}
              bg="blue.500"
              _hover={{ bg: "red.600", color: "white" }}
              onClick={handleLogout}
            >
              Sair
            </MenuItem>
          </MenuList>
        </Menu>
      ) : (
        <Button
          leftIcon={<FiLogIn />}
          bg="transparent"
          color="white"
          px={4}
          py={2}
          borderRadius="full"
          fontSize={{ base: "sm", md: "md" }}
          _hover={{ bg: "rgba(209, 213, 219, 0.3)" }}
          onClick={() => navigate("/login")}
        >
          Entrar
        </Button>
      )}
    </HStack>
  );
};

export default StoreAndAuthButton;
