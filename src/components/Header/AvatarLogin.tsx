import { apiFetch } from '../../API';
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

type AvatarLoginProps = {
  adminGlobal?: boolean;
};

const StoreAndAuthButton = ({ adminGlobal = false }: AvatarLoginProps) => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [nome, setNome] = useState("");
  const [nivel, setNivel] = useState("");
  const [email, setEmail] = useState("");
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingName, setIsFetchingName] = useState(false);
  const avatarSize = useBreakpointValue({ base: "md", md: "md", lg: "lg" });
  const isMobile = useBreakpointValue({ base: true, md: false });
  const { user, logout } = useAuth();
  const role = user?.role?.toLowerCase(); 

  const fetchUserDataFromAPI = async (userEmail: string) => {
    try {
      console.log("🔄 Buscando dados via API para:", userEmail);
      setIsFetchingName(true);
      
      const token = localStorage.getItem("token");
      const response = await apiFetch('/api/players', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
            
      if (response.ok) {
        const allUsers = await response.json();
        
        const foundUser = allUsers.find((u: any) => 
          u.mail === userEmail || u.email === userEmail
        );
        
        if (foundUser) {
          return {
            name: foundUser.name,
            role: foundUser.role,
            email: foundUser.mail || foundUser.email
          };
        } else {
        }
      } else {
        const errorText = await response.text();
      }
    } catch (error) {

    } finally {
      setIsFetchingName(false);
    }
    return null;
  };

  useEffect(() => {
    const loadUserData = async () => {
      const token = localStorage.getItem("token");
      const nomeSalvo = localStorage.getItem("nome");
      const nivelSalvo = localStorage.getItem("nivel");

      console.log("🔍 Dados iniciais:", { 
        token: !!token, 
        nomeSalvo, 
        nivelSalvo 
      });

      setIsLoggedIn(!!token);
      
      if (nomeSalvo && nomeSalvo.includes(" ")) {

        setNome(nomeSalvo);
        if (nivelSalvo) setNivel(nivelSalvo);
      } else if (nomeSalvo) {

        setNome(nomeSalvo);
        if (nivelSalvo) setNivel(nivelSalvo);
      }

      if (token) {
        try {
          const payloadBase64 = token.split(".")[1];
          const decodedPayload = JSON.parse(atob(payloadBase64));

          if (decodedPayload?.email) {
            const userEmail = decodedPayload.email;
            setEmail(userEmail);
            
            const currentNome = nomeSalvo || "";
            const emailNamePart = userEmail.split('@')[0];
            
            if (!currentNome || currentNome === emailNamePart || currentNome.toLowerCase() === emailNamePart.toLowerCase()) {

              const userData = await fetchUserDataFromAPI(userEmail);
              
              if (userData) {

                setNome(userData.name);
                setNivel(userData.role || decodedPayload.role || "");
                localStorage.setItem("nome", userData.name);
                localStorage.setItem("nivel", userData.role || decodedPayload.role || "");
                if (userData.email) {
                  localStorage.setItem("email", userData.email);
                }
              } else if (!currentNome) {

                const formattedName = emailNamePart.charAt(0).toUpperCase() + emailNamePart.slice(1);

                setNome(formattedName);
                localStorage.setItem("nome", formattedName);
              }
            }
          }

          if (!nivelSalvo && decodedPayload?.role) {
            const role = decodedPayload.role.toLowerCase().trim();
            if (role === "admin") {
              setNivel("admin");
              localStorage.setItem("nivel", "admin");
            } else if (role === "player") {
              setNivel("player");
              localStorage.setItem("nivel", "player");
            } else {
              setNivel("desconhecido");
              localStorage.setItem("nivel", "desconhecido");
            }
          }

        } catch (err) {
          console.error("Erro ao decodificar o token:", err);
        }
      }

      setIsLoading(false);
    };

    loadUserData();
  }, []);

  const handleLogout = () => {
    logout();
    localStorage.removeItem("nome");
    localStorage.removeItem("nivel");
    localStorage.removeItem("email");
    setIsLoggedIn(false);
    navigate("/");
  };


  const getDisplayName = () => {
    if (isFetchingName) {
      return "Carregando...";
    }
    return nome || "Usuário";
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
              boxShadow={adminGlobal ? "0 0 12px rgba(234, 197, 62, 0.2)" : "0 0 5px rgba(174, 176, 43, 0.6)"}
              border={adminGlobal ? "2px solid rgba(234, 197, 62, 0.82)" : "2px solid white"}
              borderRadius="full"
              _hover={{
                boxShadow: adminGlobal ? "0 0 14px rgba(234, 197, 62, 0.46)" : "0 0 10px rgba(235, 238, 47, 0.9)"
              }}
              display="inline-flex"
              position="relative"
            >
              <Avatar
                boxSize={{ base: "32px", md: "32px", lg: "40px" }}
                name={getDisplayName()}
                src={
                  getDisplayName() && getDisplayName() !== "Carregando..."
                    ? `https://ui-avatars.com/api/?name=${encodeURIComponent(getDisplayName())}&background=${adminGlobal ? "102B40" : "2B6CB0"}&color=${adminGlobal ? "EAC53E" : "fff"}`
                    : undefined
                }
                icon={<FiUser size={24} />}
                bg={adminGlobal ? "#102B40" : "yellow.500"}
                color={adminGlobal ? "#EAC53E" : "black"}
              />
              {isFetchingName && (
                <Box
                  position="absolute"
                  top="-2px"
                  right="-2px"
                  w="12px"
                  h="12px"
                  bg={adminGlobal ? "#EAC53E" : "blue.500"}
                  borderRadius="full"
                  border={adminGlobal ? "2px solid #07111D" : "2px solid white"}
                  animation="pulse 1.5s infinite"
                />
              )}
            </Box>
          </MenuButton>

          <MenuList
            bg={adminGlobal ? "#0B1D2D" : "blue.500"}
            color={adminGlobal ? "#F5F7FA" : "white"}
            border={adminGlobal ? "1px solid rgba(234, 197, 62, 0.24)" : "none"}
            borderRadius={adminGlobal ? "xl" : "md"}
            boxShadow={adminGlobal ? "0 20px 48px rgba(0, 0, 0, 0.42)" : "0 4px 12px rgba(0,0,0,0.15)"}
            minW="220px"
            p={0}
          >
            <Box
              px={4}
              py={3}
              borderBottom={adminGlobal ? "1px solid rgba(234, 197, 62, 0.2)" : "1px solid rgba(255,255,255,0.2)"}
              bg={adminGlobal ? "linear-gradient(110deg, #07111D, #11283B)" : "blue.600"}
            >
              <Text fontWeight="bold" fontSize="md" noOfLines={1}>
                {getDisplayName()}
              </Text>
              <Text
                fontSize="sm"
                color={adminGlobal ? "#EAC53E" : "yellow.300"}
                fontWeight="medium"
                noOfLines={1}
              >
                {nivel === "admin" ? "Administrador" : 
                 nivel === "player" ? "Jogador" : 
                 nivel || "Nível não definido"}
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
              {isFetchingName && (
                <Text fontSize="xs" color={adminGlobal ? "#F2D35D" : "yellow.200"} mt={1}>
                  Buscando dados...
                </Text>
              )}
            </Box>

            <MenuItem
              icon={<FiUser />}
              bg={adminGlobal ? "#0B1D2D" : "blue.500"}
              _hover={adminGlobal ? { bg: "rgba(234, 197, 62, 0.12)", color: "#EAC53E" } : { bg: "yellow.400", color: "black" }}
              _focus={adminGlobal ? { bg: "#173851", color: "#EAC53E" } : undefined}
              onClick={() => navigate("/perfil")}
            >
              Meu Perfil
            </MenuItem>

            <MenuItem
              icon={<FiHome />}
              bg={adminGlobal ? "#0B1D2D" : "blue.500"}
              _hover={adminGlobal ? { bg: "rgba(234, 197, 62, 0.12)", color: "#EAC53E" } : { bg: "yellow.400", color: "black" }}
              _focus={adminGlobal ? { bg: "#173851", color: "#EAC53E" } : undefined}
              onClick={() => navigate("/")}
            >
              Inicio
            </MenuItem>

            {(role === "admin" || role === "player") && (
              <Box
                position="relative"
                onMouseEnter={() => role === "admin" && setIsAdminOpen(true)}
                onMouseLeave={() => role === "admin" && setIsAdminOpen(false)}
                bg={adminGlobal ? "#0B1D2D" : "blue.500"}
                _hover={adminGlobal ? { bg: "rgba(234, 197, 62, 0.12)", color: "#EAC53E", cursor: "pointer" } : { bg: "yellow.400", color: "black", cursor: "pointer" }}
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
                <Flex onClick={() => navigate("/usuarios")}>
                  <Icon as={FiSettings} mr={2} />
                  {role === "admin" ? "Painel Adm" : "Painel"}
                </Flex>

                {role === "admin" && isAdminOpen && !isMobile && (
                  <Box
                    position="absolute"
                    top={0}
                    right="100%"
                    bg={adminGlobal ? "#102B40" : "blue.600"}
                    border={adminGlobal ? "1px solid rgba(234, 197, 62, 0.2)" : "none"}
                    minW="180px"
                    borderRadius={adminGlobal ? "lg" : "md"}
                    boxShadow={adminGlobal ? "0 16px 36px rgba(0, 0, 0, 0.38)" : "0 4px 12px rgba(0,0,0,0.15)"}
                    zIndex={999}
                  >
                    <MenuItem
                      icon={<FiUser />}
                      bg={adminGlobal ? "#102B40" : "blue.600"}
                      color={adminGlobal ? "#B8C5D1" : "white"}
                      _hover={adminGlobal ? { bg: "rgba(234, 197, 62, 0.12)", color: "#EAC53E" } : { bg: "yellow.400", color: "black" }}
                      _focus={adminGlobal ? { bg: "#173851", color: "#EAC53E" } : undefined}
                      onClick={() => navigate("/usuarios")}
                    >
                      Usuário
                    </MenuItem>
                    <MenuItem
                      icon={<FiAward />}
                      bg={adminGlobal ? "#102B40" : "blue.600"}
                      color={adminGlobal ? "#B8C5D1" : "white"}
                      _hover={adminGlobal ? { bg: "rgba(234, 197, 62, 0.12)", color: "#EAC53E" } : { bg: "yellow.400", color: "black" }}
                      _focus={adminGlobal ? { bg: "#173851", color: "#EAC53E" } : undefined}
                      onClick={() => navigate("/jogadores")}
                    >
                      Jogador
                    </MenuItem>
                    <MenuItem
                      icon={<FiShield />}
                      bg={adminGlobal ? "#102B40" : "blue.600"}
                      color={adminGlobal ? "#B8C5D1" : "white"}
                      _hover={adminGlobal ? { bg: "rgba(234, 197, 62, 0.12)", color: "#EAC53E" } : { bg: "yellow.400", color: "black" }}
                      _focus={adminGlobal ? { bg: "#173851", color: "#EAC53E" } : undefined}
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
              bg={adminGlobal ? "#0B1D2D" : "blue.500"}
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
