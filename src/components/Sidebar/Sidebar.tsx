// components/Sidebar.tsx
import { ElementType, ReactNode, useState } from "react";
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
import { FiGrid, FiRadio } from "react-icons/fi";
import Logo from "../../assets/LogoRealDeal.png";
import AvatarLogin from "../../components/Header/AvatarLogin";
import { MdPerson } from "react-icons/md";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../Context/AuthContext";

export interface SidebarNavItem {
  icon: ElementType;
  label: string;
  href: string;
}

type SidebarProps = {
  children: ReactNode;
  navItems?: SidebarNavItem[];
};

const defaultNavItems: SidebarNavItem[] = [
  { icon: MdPerson, label: "Perfil", href: "/perfil" },
  { icon: FaUserCircle, label: "Usuario", href: "/usuarios" },
  { icon: FaGamepad, label: "Jogadores", href: "/jogadores" },
  { icon: FaUsers, label: "Times", href: "/times" },
  { icon: FaTrophy, label: "Campeonatos", href: "/torneio" },
];

const Sidebar = ({ children, navItems }: SidebarProps) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { user } = useAuth();
  const isGlobalAdmin = user?.role?.trim().toLowerCase() === "admin" &&
    typeof user.access_scope === "string" && user.access_scope.trim().toUpperCase() === "GLOBAL";
  const visibleNavItems = navItems ?? (isGlobalAdmin
    ? [{ icon: FiGrid, label: "Dashboard", href: "/dashboard" }, ...defaultNavItems, { icon: FiRadio, label: "Live", href: "/admin/live" }]
    : defaultNavItems);

  const toggleCollapse = () => setCollapsed(!collapsed);

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <Box
      bg="linear-gradient(180deg, #07111D 0%, #0B1D2D 56%, #07111D 100%)"
      color="white"
      w={isMobile ? "full" : collapsed ? 20 : 60}
      h="full"
      p={4}
      fontFamily="'Orbitron', sans-serif"
      borderRight="1px solid rgba(148, 163, 179, 0.18)"
      boxShadow="8px 0 30px rgba(0, 0, 0, 0.18)"
      transition="width 180ms ease"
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
            variant="ghost"
            color="#B8C5D1"
            _hover={{ bg: "rgba(234, 197, 62, 0.1)", color: "#EAC53E" }}
            onClick={toggleCollapse}
          />
        )}
      </Flex>

      <VStack align="start" spacing={2}>
        {visibleNavItems
          .filter((item) => item.href)
          .map((item) => {
            const isActive = location.pathname === item.href || location.pathname.startsWith(`${item.href}/`);

            return (
            <Link
              href={item.href}
              key={item.label}
              w="full"
              minH="46px"
              display="flex"
              alignItems="center"
              position="relative"
              gap={collapsed && !isMobile ? 0 : 3}
              px={3}
              py={2}
              border="1px solid"
              borderColor={isActive ? "rgba(234, 197, 62, 0.72)" : "transparent"}
              borderRadius="xl"
              bg={isActive ? "linear-gradient(100deg, rgba(234, 197, 62, 0.15), rgba(234, 197, 62, 0.04))" : "transparent"}
              color={isActive ? "#FEE460" : "#B8C5D1"}
              boxShadow={isActive ? "0 0 18px rgba(234, 197, 62, 0.12), inset 0 0 14px rgba(234, 197, 62, 0.04)" : "none"}
              transition="background-color 160ms ease, border-color 160ms ease, color 160ms ease"
              _hover={{
                bg: "rgba(234, 197, 62, 0.09)",
                borderColor: "rgba(234, 197, 62, 0.42)",
                color: "white",
              }}
              justifyContent={collapsed && !isMobile ? "center" : "flex-start"}
            >
              {isActive && (
                <Box
                  position="absolute"
                  left={0}
                  top="20%"
                  bottom="20%"
                  w="3px"
                  bg="#EAC53E"
                  borderRadius="full"
                  boxShadow="0 0 10px rgba(234, 197, 62, 0.55)"
                />
              )}
              <Tooltip
                label={item.label}
                placement="right"
                isDisabled={!collapsed || isMobile}
              >
                <Box as={item.icon} fontSize="lg" color={isActive ? "#EAC53E" : "#91A8C2"} />
              </Tooltip>
              {(!collapsed || isMobile) && (
                <Text fontSize="sm" fontWeight={isActive ? "semibold" : "medium"}>{item.label}</Text>
              )}
            </Link>
            );
          })}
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
      bg="linear-gradient(110deg, #07111D, #11283B)"
      color="white"
      zIndex={15}
      px={{ base: 3, md: 4 }}
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      borderBottom="1px solid rgba(148, 163, 179, 0.18)"
      boxShadow="0 8px 24px rgba(0, 0, 0, 0.2)"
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
          color="#EAC53E"
          _hover={{ bg: "rgba(234, 197, 62, 0.12)", color: "#F5D75E" }}
        />
        <Image
          src={Logo}
          alt="Real Deal Arena E-Sports"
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
    <Box
      minH="100vh"
      bg="radial-gradient(ellipse at 75% 0%, rgba(17, 40, 59, 0.56), transparent 42%), #07111D"
      sx={{
        "@supports (min-height: 100dvh)": {
          minHeight: "100dvh",
        },
      }}
    >
      <Header />

     
      <Box
        display={{ base: "none", md: "block" }}
        pos="fixed"
        left={0}
        top="60px"
        bottom={0}
        zIndex={10}
      >
        <SidebarContent />
      </Box>

    
      <Drawer isOpen={isOpen} placement="left" onClose={onClose}>
        <DrawerContent p={0}>
          <SidebarContent isMobile />
        </DrawerContent>
      </Drawer>

      {/* Conteúdo principal */}
      <Box
        minH="100vh"
        ml={{ base: 0, md: collapsed ? 20 : 60 }}
        pt="60px"
        px={{ base: 4, md: 8 }}
        pb={{ base: 4, md: 8 }}
        transition="margin-left 0.3s"
        sx={{
          "@supports (min-height: 100dvh)": {
            minHeight: "100dvh",
          },
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default Sidebar;

