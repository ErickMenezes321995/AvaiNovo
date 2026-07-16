import { ReactNode, useState } from "react";
import { keyframes } from "@emotion/react";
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
  Image,
} from "@chakra-ui/react";
import {
  HamburgerIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@chakra-ui/icons";
import {
  FaUsers,
  FaUserCircle,
  FaGamepad,
  FaTrophy,
} from "react-icons/fa";
import { MdArrowBack } from "react-icons/md";
import { MdHome } from "react-icons/md";
import Logo from "../assets/logo-avai-256.png"; // caminho relativo dentro de src
import { useNavigate } from "react-router-dom";
// Importações corrigidas - ajuste conforme sua estrutura de pastas
import AvatarLogin from "../components/Header/AvatarLogin"; // Ajuste o caminho conforme necessário
import { useAuth } from "../Context/AuthContext"; // Ajuste o caminho conforme necessário
import { MdPerson } from "react-icons/md";

type SidebarProps = {
  children: ReactNode;
};


// Animação de brilho pulsante
const pulse = keyframes`
  0% { box-shadow: 0 0 5px #00ccff, 0 0 10px #00ccff, 0 0 15px #00ccff; }
  50% { box-shadow: 0 0 10px #00ccff, 0 0 20px #00ccff, 0 0 25px #00ccff; }
  100% { box-shadow: 0 0 5px #00ccff, 0 0 10px #00ccff, 0 0 15px #00ccff; }
`;

// Animação de brilho nas bordas
const borderGlow = keyframes`
  0% { border-color: rgba(0, 204, 255, 0.5); }
  50% { border-color: rgba(0, 204, 255, 1); }
  100% { border-color: rgba(0, 204, 255, 0.5); }
`;

const Sidebar = ({ children }: SidebarProps) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();
  // Removida variável não utilizada
  // const role = user?.role;

  const toggleCollapse = () => setCollapsed(!collapsed);

  // Removida variável não utilizada
  // const navigate = useNavigate();

  const navItems = [
   { icon: MdHome, label: "Início", href: "/Home2" },
    { icon: MdPerson, label: "Timer", href: "/Timesp" },
    // { icon: MdPerson, label: "Profissionais", href: "/profissional" },
   { icon: MdArrowBack, label: "Voltar", href: "/Home2" },
    // { icon: FaUserCircle, label: "Usuario", href: "/usuarios" },
    // { icon: FaGamepad, label: "Jogadores", href: "/jogadores" },
    // { icon: FaUsers, label: "Times", href: "/times" },
    // { icon: FaTrophy, label: "Campeonatos", href: "/torneio" },
  ];

  const filteredNavItems = navItems;

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <Box
      bg="blue.500"
      color="red"
      w={isMobile ? "full" : collapsed ? 20 : 60}
      h="full"
      p={4}
      fontFamily="'Orbitron', sans-serif"
      borderRight="2px solid"
      borderColor="rgba(0, 204, 255, 0.5)"
      boxShadow="0 0 25px rgba(0, 119, 255, 0.5)"
      transition="width 0.3s ease"
      position="relative"
      overflow="hidden"
      _before={{
        content: '""',
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: "2px",
        background: "linear-gradient(90deg, #00ccff, #0077ff, #7700ff)",
        animation: `${pulse} 3s infinite ease-in-out`,
        zIndex: 1
      }}
    >
      {/* Efeito de partículas */}
      <Box
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom={0}
        backgroundImage="radial-gradient(white 1px, transparent 2px)"
        backgroundSize="20px 20px"
        opacity="0.05"
        zIndex={0}
      />
      
      <Flex
        align="center"
        justify={collapsed && !isMobile ? "center" : "space-between"}
        mb={8}
        mt={2}
        position="relative"
        zIndex={2}
      >
        {!isMobile && (
          <IconButton
            icon={collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
            aria-label="Toggle collapse"
            size="sm"
            bg="rgba(0, 0, 0, 0.3)"
            color="#00ccff"
            border="1px solid rgba(0, 204, 255, 0.5)"
            _hover={{ 
              bg: "yellow", 
              color: "black",
              animation: `${borderGlow} 1.5s infinite ease-in-out`
            }}
            onClick={toggleCollapse}
          />
        )}
      </Flex>

      <VStack align="start" spacing={4} position="relative" zIndex={2}>
        {filteredNavItems
          .filter((item) => item.href)
          .map((item) => (
            <Link
              href={item.href}
              key={item.label}
              w="full"
              display="flex"
              alignItems="center"
              gap={collapsed && !isMobile ? 0 : 3}
              px={3}
              py={3}
              borderRadius="md"
              transition="all 0.3s ease"
              bg="rgba(0, 0, 0, 0.2)"
              border="1px solid rgba(0, 204, 255, 0.3)"
              _hover={{ 
                bg: "yellow", 
                transform: "translateX(5px)",
                boxShadow: "0 0 10px rgba(0, 204, 255, 0.5)",
                borderColor: "#00ccff"
              }}
              justifyContent={collapsed && !isMobile ? "center" : "flex-start"}
            >
              <Tooltip
                label={item.label}
                placement="right"
                isDisabled={!collapsed || isMobile}
                bg="#0a0a2a"
                color="#00ccf"
                border="1px solid #00ccff"
              >
                <Box as={item.icon} fontSize="lg" color="#00ccff" />
              </Tooltip>
              {(!collapsed || isMobile) && (
                <Text 
                  fontSize="md" 
                  fontWeight="500"
                  bgGradient="linear(to-r, #00ccff, #ffffff)"
                  bgClip="text"
                >
                  {item.label}
                </Text>
              )}
            </Link>
          ))}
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
      height="70px"
      maxWidth="100vw"
      bg="linear-gradient(90deg, #0a0a2a 0%, #1a1a4a 100%)"
      color="white"
      zIndex={15}
      px={{ base: 3, md: 4 }}
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      boxShadow="0 5px 15px rgba(0, 0, 0, 0.5)"
      fontFamily="'Orbitron', sans-serif"
      borderBottom="2px solid"
      borderColor="rgba(0, 204, 255, 0.5)"
      _after={{
        content: '""',
        position: "absolute",
        bottom: "-5px",
        left: "5%",
        width: "90%",
        height: "5px",
        background: "linear-gradient(90deg, transparent, #00ccff, transparent)",
        borderRadius: "50%",
        filter: "blur(2px)"
      }}
    >
      <Flex align="center" gap={{ base: 2, md: 4 }}>
        <IconButton
          display={{ base: "flex", md: "none" }}
          onClick={onOpen}
          icon={<HamburgerIcon />}
          aria-label="Abrir menu"
          size="sm"
          bg="rgba(0, 0, 0, 0.3)"
          color="#00ccff"
          border="1px solid rgba(0, 204, 255, 0.5)"
          _hover={{ 
            bg: "rgba(0, 204, 255, 0.2)", 
            color: "white",
            animation: `${borderGlow} 1.5s infinite ease-in-out`
          }}
        />
        <Image
          src={Logo}
          alt="Logo Avaí"
          marginLeft="20px"
          height={{ base: "35px", md: "55px" }}
          objectFit="contain"
          filter="drop-shadow(0 0 5px rgba(0, 204, 255, 0.7))"
        />
        <Text
          fontSize="xl"
          fontWeight="bold"
          ml={2}
          bgGradient="linear(to-r, #00ccff, #ffffff)"
          bgClip="text"
          display={{ base: "none", md: "block" }}
        >
          AVAI SPORT
        </Text>
      </Flex>

      <Flex align="center" gap={{ base: 2, md: 4 }}>
        <AvatarLogin />
      </Flex>
    </Box>
  );

  return (
    <Box 
      minH="100vh" 
      bg="radial-gradient(ellipse at center, #0a0a2a 0%, #000000 70%)"
      position="relative"
      overflow="hidden"
      _before={{
        content: '""',
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: `
          radial-gradient(circle at 15% 50%, rgba(0, 119, 255, 0.13) 0%, transparent 25%),
          radial-gradient(circle at 85% 30%, rgba(119, 0, 255, 0.1) 0%, transparent 25%)
        `,
        zIndex: 0
      }}
    >
      <Header />

      {/* Sidebar fixa em desktop */}
      <Box
        display={{ base: "none", md: "block" }}
        pos="fixed"
        left={0}
        top={0}
        h="100vh"
        zIndex={10}
        pt="70px"
      >
        <SidebarContent />
      </Box>

      <Drawer isOpen={isOpen} placement="left" onClose={onClose}>
        <DrawerContent p={0} maxW="280px">
          <SidebarContent isMobile />
        </DrawerContent>
      </Drawer>
    
      <Box
        ml={{ base: 0, md: collapsed ? 20 : 60 }}
        pt="70px"
        p={{ base: 4, md: 8 }}
        transition="margin-left 0.3s ease"
        position="relative"
        zIndex={1}
      >
        {children}
      </Box>
    </Box>
  );
};

export default Sidebar;