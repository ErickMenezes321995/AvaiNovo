// components/Sidebar.tsx
import { ReactNode, useState } from "react";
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
import Logo from "../../assets/logo-avai-256.png";
import { useNavigate } from "react-router-dom";
import AvatarLogin from "../../components/Header/AvatarLogin";
import { useAuth } from "../../Context/AuthContext";
import { MdPerson } from "react-icons/md";

type SidebarProps = {
  children: ReactNode;
};

const Sidebar = ({ children }: SidebarProps) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();
  const role = user?.role;

  const toggleCollapse = () => setCollapsed(!collapsed);

  const navigate = useNavigate();

  const navItems = [
    { icon: MdPerson, label: "Perfil", href: "/perfil" },
    { icon: MdPerson, label: "Conta Profissional", href: "/Perfilproplayer" },
    { icon: FaUserCircle, label: "Usuario", href: "/usuarios" },
    { icon: FaGamepad, label: "Jogadores", href: "/jogadores" },
    { icon: FaUsers, label: "Times", href: "/times" },
    { icon: FaTrophy, label: "Campeonatos", href: "/torneio" },
  ];

  // 🔹 Mostra todos os itens para todos os papéis
  const filteredNavItems = navItems;

  /*
  // 🔹 Caso queira voltar a restringir por role:
  const filteredNavItems = navItems.filter(
    (item) => !(item.adminOnly && role === "player")
  );
  */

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
      <Flex
        align="center"
        justify={collapsed && !isMobile ? "center" : "space-between"}
        mb={8}
      >
        {!isMobile && (
          <IconButton
            icon={collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
            aria-label="Toggle collapse"
            size="sm"
            bg="transparent"
            color="white"
            _hover={{ bg: "yellow.400", color: "black" }}
            onClick={toggleCollapse}
          />
        )}
      </Flex>

      <VStack align="start" spacing={4}>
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
              py={2}
              borderRadius="md"
              transition="all 0.2s"
              _hover={{ bg: "yellow.400", color: "black" }}
              justifyContent={collapsed && !isMobile ? "center" : "flex-start"}
            >
              <Tooltip
                label={item.label}
                placement="right"
                isDisabled={!collapsed || isMobile}
              >
                <Box as={item.icon} fontSize="lg" />
              </Tooltip>
              {(!collapsed || isMobile) && (
                <Text fontSize="md">{item.label}</Text>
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
      height="60px"
      maxWidth="100vw"
      bg="rgba(7, 111, 214, 0.7)"
      backdropFilter="blur(8px)"
      color="white"
      zIndex={15}
      px={{ base: 3, md: 4 }}
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      boxShadow="0 0 10px #00000055"
      fontFamily="'Orbitron', sans-serif"
    >
      <Flex align="center" gap={{ base: 2, md: 4 }}>
        <IconButton
          display={{ base: "flex", md: "none" }}
          onClick={onOpen}
          icon={<HamburgerIcon />}
          aria-label="Abrir menu"
          size="sm"
          bg="transparent"
          color="#cc0033"
          _hover={{ bg: "#cc0033", color: "white" }}
        />
        <Image
          src={Logo}
          alt="Logo Avaí"
          marginLeft="20px"
          height={{ base: "28px", md: "55px" }}
          objectFit="contain"
        />
      </Flex>

      <Flex align="center" gap={{ base: 2, md: 4 }}>
        <AvatarLogin />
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
   


