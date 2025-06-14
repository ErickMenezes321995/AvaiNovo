// components/Sidebar.tsx
import { useContext, ReactNode, useState } from "react";
import {
  Box,
  Drawer,
  DrawerContent,
  IconButton,
  useDisclosure,
  VStack,
  Text,
  Link,
  Tooltip,
  Flex,
  Avatar,
  Spacer,
  Image,
  Button
} from "@chakra-ui/react";
import {
  HamburgerIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  BellIcon,
} from "@chakra-ui/icons";
import {
  FaUsers,
  FaTable,
  FaFutbol,
  FaUserCircle,
  FaGamepad,
  FaTrophy,
  FaMedal,
  FaCalendarAlt,
  FaSignOutAlt,
} from "react-icons/fa";
import Logo from "../../assets/logo-avai-256.png";
import { AuthContext } from "../../Context/AuthContext";
import { useNavigate } from "react-router-dom";

type SidebarProps = {
  children: ReactNode;
};


const Sidebar = ({ children }: SidebarProps) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [collapsed, setCollapsed] = useState(false);

  const toggleCollapse = () => setCollapsed(!collapsed);

   const { logout } = useContext(AuthContext);
    const navigate = useNavigate();
       
    const handleLogout = () => {
      logout();         
      navigate("/LoginPage"); 
    };
  
    const navItems = [
    { icon: FaUserCircle, label: "Usuario", href: "/PlayersList" },
    { icon: FaGamepad, label: "Jogadores", href: "/GamerList" },
    { icon: FaUsers, label: "Times", href: "/ListTimes" },
    { icon: FaTrophy, label: "Campeonatos", href: "/Bracket" },
    { icon: FaMedal, label: "Ranking", href: "#" },
    { icon: FaCalendarAlt, label: "Partidas", href: "#" },
    { icon: FaTable, label: "Tabela", href: "#" },
   { icon: FaSignOutAlt, label: "Sair",  onClick: handleLogout },
  ];

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <Box
      bg="rgba(7, 111, 214, 0.7)"
      backdropFilter="blur(8px)"
      marginTop={isMobile ? 0 : "60px"}
      color="white"
      w={isMobile ? "full" : collapsed ? 20 : 60}
      h="full"
      p={4}
      fontFamily="'Orbitron', sans-serif"
      borderRight="1px solid #ffffff22"
      boxShadow="0 0 20px #00000055"
      transition="width 0.3s"
    >
      <Flex align="center" justify={collapsed && !isMobile ? "center" : "space-between"} mb={8}>
        {/* {!collapsed || isMobile ? (
          <Text fontSize="xl" fontWeight="bold" color="white">
            Avaí
          </Text>
        ) : null} */}
        {!isMobile && (
          <IconButton
            icon={collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
            aria-label="Toggle collapse"
            size="sm"
            bg="transparent"
            color="white"
            _hover={{ bg: "#cc0033" }}
            onClick={toggleCollapse}
          />
        )}
      </Flex>

      <VStack align="start" spacing={4}>
       {navItems.map((item) =>
         item.onClick ? (
           <Button
             key={item.label}
             leftIcon={<item.icon />}
             colorScheme="red"
             variant="ghost"
             justifyContent={collapsed && !isMobile ? "center" : "flex-start"}
             w="full"
             px={collapsed && !isMobile ? 2 : 4}
             minH="40px"
             aria-label={item.label}
             onClick={item.onClick}
             _hover={{ bg: "#cc0033", color: "white" }}
           >
             {!collapsed || isMobile ? item.label : null}
           </Button>
         ) : (
           <Link
             href={item.href}
             key={item.label}
             w="full"
             display="flex"
             alignItems="center"
             gap={collapsed && !isMobile ? 0 : 3}
             px={3}
             py={2}
             borderRadius="md"
             transition="all 0.2s"
             _hover={{ bg: "#cc0033", color: "white" }}
             justifyContent={collapsed && !isMobile ? "center" : "flex-start"}
           >
             <Tooltip label={item.label} placement="right" isDisabled={!collapsed || isMobile}>
               <Box as={item.icon} fontSize="lg" />
             </Tooltip>
             {(!collapsed || isMobile) && <Text fontSize="md">{item.label}</Text>}
           </Link>
         )
       )}
     </VStack>
    </Box>
  );

      const Header = () => (
        <Box
          as="header"
          position="fixed"
          top={0}
          left={0}
          right={0}
          height="60px"
          maxWidth="100vw"              // Evita overflow horizontal
          bg="rgba(7, 111, 214, 0.7)"   // Azul escuro com leve opacidade
          backdropFilter="blur(8px)"
          color="white"
          zIndex={15}
          px={{ base: 3, md: 4 }}       // Padding menor no mobile
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          boxShadow="0 0 10px #00000055"
          fontFamily="'Orbitron', sans-serif"
        >
          <Flex align="center" gap={{ base: 2, md: 4 }}>
            {/* Botão mobile para abrir menu */}
            <IconButton
              display={{ base: "flex", md: "none" }}
              onClick={onOpen}
              icon={<HamburgerIcon />}
              aria-label="Abrir menu"
              size="sm"
              bg="transparent"
              color="#cc0033"           // Vermelho Avaí para ícone
              _hover={{ bg: "#cc0033", color: "white" }}
            />
           <Image
            src={Logo}
            alt="Logo Avaí"
            marginLeft="20px"
            height={{ base: "28px", md: "55px"}}
            objectFit="contain"
          />
          </Flex>

          <Flex align="center" gap={{ base: 2, md: 4 }}>
            <IconButton
              icon={<BellIcon />}
              aria-label="Notificações"
              size="sm"
              bg="transparent"
              color="white"
              _hover={{ bg: "#cc0033" }}
            />
            <Avatar size="sm" name="Usuário" src="" />
          </Flex>
        </Box>
      );

  return (
    <Box minH="100vh" bg="#003366">
      <Header />

      {/* Sidebar fixa em desktop */}
      <Box
        display={{ base: "none", md: "block" }}
        pos="fixed"
        left={0}
        top={0}
        h="100vh"
        zIndex={10}
      >
        <SidebarContent />
      </Box>

      {/* Sidebar tipo Drawer em mobile */}
      <Drawer isOpen={isOpen} placement="left" onClose={onClose}>
        <DrawerContent p={0}>
          <SidebarContent isMobile />
        </DrawerContent>
      </Drawer>

      {/* Conteúdo principal */}
      <Box
        ml={{ base: 0, md: collapsed ? 20 : 60 }}
        pt="60px"
        p={{ base: 4, md: 8 }}
        transition="margin-left 0.3s"
      >
        {children}
      </Box>
    </Box>
  );
};

export default Sidebar;
   


