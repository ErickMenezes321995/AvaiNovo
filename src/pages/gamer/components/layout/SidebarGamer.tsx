import { ReactNode, useState } from "react";
import {
  Box,
  Button,
  Flex,
  Grid,
  Icon,
  IconButton,
  Image,
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  MenuList,
  Text,
  Tooltip,
  useBreakpointValue,
} from "@chakra-ui/react";
import {
  FiActivity,
  FiAward,
  FiChevronLeft,
  FiChevronRight,
  FiHome,
  FiLogOut,
  FiMonitor,
  FiUser,
  FiUsers,
} from "react-icons/fi";
import { Link as RouterLink, NavLink, useLocation, useNavigate } from "react-router-dom";
import LogoArena from "../../../../assets/LogoRealDeal.png";
import { useAuth } from "../../../../Context/AuthContext";

interface SidebarGamerProps {
  children: ReactNode;
}

const gamerMenu = [
  { icon: FiHome, label: "Início", href: "/dashboard-gamer" },
  { icon: FiAward, label: "Torneios", href: "/torneios-gamer" },
  { icon: FiUsers, label: "Meu Time", href: "/times-gamer" },
  { icon: FiActivity, label: "Partidas", href: "/partidas-gamer" },
  { icon: FiUser, label: "Perfil", href: "/perfil" },
];

const normalizePath = (path: string) => path.replace(/\/+$/, "").toLocaleLowerCase("pt-BR") || "/";

const SidebarGamer = ({ children }: SidebarGamerProps) => {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isTablet = useBreakpointValue({ base: false, md: true, lg: false }) ?? false;
  const [collapsed, setCollapsed] = useState(false);
  const isPlayer = Boolean(token && user?.role?.toLocaleLowerCase("pt-BR") === "player");
  const isCollapsed = isTablet && collapsed;
  const sidebarWidth = isCollapsed ? "76px" : "240px";

  if (!isPlayer) return <>{children}</>;

  const signOut = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const renderNavItem = (item: (typeof gamerMenu)[number], mobile = false) => {
    const compact = mobile || isCollapsed;
    const tooltipDisabled = mobile || !isCollapsed;

    if (mobile && item.label === "Perfil") {
      const isActive = normalizePath(location.pathname) === normalizePath(item.href);

      return (
        <Box key={item.href} w="full" minW={0}>
          <Menu placement="top" isLazy>
            <MenuButton
              as={Button}
              w="full"
              minW={0}
              h="4rem"
              minH="4rem"
              px={1}
              py={1}
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              gap={1}
              variant="ghost"
              border="1px solid"
              borderColor={isActive ? "#EAC53E" : "transparent"}
              borderRadius="xl"
              bg={isActive ? "#EAC53E" : "transparent"}
              color={isActive ? "#07111D" : "#B8C5D1"}
              boxShadow={isActive ? "0 0 14px rgba(234, 197, 62, 0.2)" : "none"}
              _hover={{ bg: isActive ? "#F5D75E" : "rgba(234, 197, 62, 0.1)" }}
              _active={{ bg: isActive ? "#F5D75E" : "rgba(234, 197, 62, 0.14)" }}
              aria-label="Abrir menu do perfil"
            >
              <Icon as={item.icon} boxSize="1.3rem" color={isActive ? "#07111D" : "#B8C5D1"} />
              <Text fontSize={{ base: "10px", sm: "11px" }} lineHeight="1" fontWeight={isActive ? "bold" : "medium"}>
                {item.label}
              </Text>
            </MenuButton>
            <MenuList
              minW="12rem"
              p={2}
              color="white"
              bg="#0B1D2D"
              border="1px solid rgba(234, 197, 62, 0.24)"
              borderRadius="xl"
              boxShadow="0 20px 48px rgba(0, 0, 0, 0.42)"
              zIndex={60}
            >
              <MenuItem
                as={RouterLink}
                to="/perfil"
                icon={<Icon as={FiUser} color="#EAC53E" />}
                bg="transparent"
                color="#B8C5D1"
                borderRadius="md"
                _hover={{ bg: "rgba(234, 197, 62, 0.12)", color: "#EAC53E" }}
              >
                Meu perfil
              </MenuItem>
              <MenuDivider borderColor="rgba(234, 197, 62, 0.2)" />
              <MenuItem
                icon={<Icon as={FiLogOut} color="#EAC53E" />}
                bg="transparent"
                color="#B8C5D1"
                borderRadius="md"
                _hover={{ bg: "red.600", color: "white" }}
                onClick={signOut}
              >
                Sair
              </MenuItem>
            </MenuList>
          </Menu>
        </Box>
      );
    }

    return (
      <Tooltip
        key={item.href}
        label={item.label}
        placement="right"
        isDisabled={tooltipDisabled}
        hasArrow
      >
        <Box as="span" display="block" w="full" minW={0}>
          <NavLink
            to={item.href}
            end
            style={{ display: "block", textDecoration: "none" }}
          >
            {({ isActive }) => (
              <Flex
                align="center"
                justify={compact ? "center" : "flex-start"}
                direction={mobile ? "column" : "row"}
                gap={mobile ? 1 : compact ? 0 : 3}
                minW={0}
                w="full"
                minH={mobile ? "4rem" : "2.85rem"}
                px={mobile ? 1 : 3}
                py={mobile ? 1 : 2}
                border="1px solid"
                borderColor={isActive ? "rgba(234, 197, 62, 0.72)" : "transparent"}
                borderRadius={mobile ? "lg" : "xl"}
                bg={mobile && isActive ? "#EAC53E" : isActive ? "linear-gradient(100deg, rgba(234, 197, 62, 0.15), rgba(234, 197, 62, 0.04))" : "transparent"}
                color={mobile && isActive ? "#07111D" : isActive ? "#FEE460" : "#B8C5D1"}
                boxShadow={mobile && isActive ? "0 0 14px rgba(234, 197, 62, 0.2)" : isActive ? "0 0 18px rgba(234, 197, 62, 0.12), inset 0 0 14px rgba(234, 197, 62, 0.04)" : "none"}
                transition="background-color 160ms ease, border-color 160ms ease, color 160ms ease"
                _hover={{
                  bg: mobile && isActive ? "#F5D75E" : "rgba(234, 197, 62, 0.09)",
                  borderColor: "rgba(234, 197, 62, 0.42)",
                  color: mobile && isActive ? "#07111D" : "white",
                }}
                aria-current={isActive ? "page" : undefined}
                aria-label={compact ? item.label : undefined}
                title={compact ? item.label : undefined}
              >
                <Icon
                  as={item.icon}
                  boxSize={mobile ? "1.3rem" : "1.2rem"}
                  flexShrink={0}
                  color={mobile && isActive ? "#07111D" : undefined}
                />
                {!compact && (
                  <Text minW={0} fontSize="sm" fontWeight={isActive ? "semibold" : "medium"} noOfLines={1}>
                    {item.label}
                  </Text>
                )}
                {mobile && (
                  <Text minW={0} fontSize={{ base: "10px", sm: "11px" }} lineHeight="1" fontWeight={isActive ? "bold" : "medium"} textAlign="center" whiteSpace="nowrap" noOfLines={1}>
                    {item.label}
                  </Text>
                )}
              </Flex>
            )}
          </NavLink>
        </Box>
      </Tooltip>
    );
  };

  return (
    <Box
      minH="100dvh"
      w="100%"
      maxW="100vw"
      color="white"
      bg="radial-gradient(ellipse at 75% 0%, rgba(17, 40, 59, 0.56), transparent 42%), #07111D"
    >
      <Box
        as="aside"
        display={{ base: "none", md: "flex" }}
        position="fixed"
        top={0}
        bottom={0}
        left={0}
        zIndex={20}
        w={sidebarWidth}
        flexDirection="column"
        px={isCollapsed ? 2 : 3}
        py={5}
        bg="linear-gradient(180deg, #07111D 0%, #0B1D2D 56%, #07111D 100%)"
        borderRight="1px solid rgba(148, 163, 179, 0.18)"
        boxShadow="8px 0 30px rgba(0, 0, 0, 0.18)"
        transition="width 180ms ease"
        overflowY="auto"
        overflowX="hidden"
      >
        <Flex
          align="center"
          justify={isCollapsed ? "center" : "space-between"}
          minH="4.5rem"
          mb={8}
          px={isCollapsed ? 0 : 2}
        >
          {isCollapsed ? (
            <Icon as={FiAward} boxSize="2rem" color="#EAC53E" aria-label="Real Deal Arena E-Sports" />
          ) : (
            <Image src={LogoArena} alt="Real Deal Arena E-Sports" w="176px" h="72px" objectFit="contain" />
          )}
          {isTablet && (
            <IconButton
              aria-label={isCollapsed ? "Expandir menu" : "Recolher menu"}
              icon={isCollapsed ? <FiChevronRight /> : <FiChevronLeft />}
              size="sm"
              variant="ghost"
              color="#B8C5D1"
              _hover={{ bg: "rgba(234, 197, 62, 0.1)", color: "#EAC53E" }}
              onClick={() => setCollapsed((value) => !value)}
            />
          )}
        </Flex>

        <Flex as="nav" aria-label="Menu do jogador" direction="column" gap={2}>
          {gamerMenu.map((item) => renderNavItem(item))}
        </Flex>

        <Tooltip label="Sair" placement="right" isDisabled={!isCollapsed} hasArrow>
          <Button
            mt="auto"
            w="full"
            minH="2.85rem"
            justifyContent={isCollapsed ? "center" : "flex-start"}
            gap={3}
            px={3}
            variant="ghost"
            color="#AAB8C5"
            border="1px solid transparent"
            borderRadius="xl"
            _hover={{ bg: "rgba(255, 255, 255, 0.06)", borderColor: "rgba(148, 163, 179, 0.24)", color: "white" }}
            onClick={signOut}
            aria-label="Sair da conta"
          >
            <Icon as={FiLogOut} boxSize="1.15rem" />
            {!isCollapsed && <Text fontSize="sm">Sair</Text>}
          </Button>
        </Tooltip>
      </Box>

      <Flex
        as="header"
        display={{ base: "flex", md: "none" }}
        position="fixed"
        top={0}
        left={0}
        right={0}
        zIndex={20}
        h="4.25rem"
        align="center"
        justify="flex-start"
        px={4}
        bg="linear-gradient(110deg, #07111D, #11283B)"
        borderBottom="1px solid rgba(148, 163, 179, 0.18)"
        boxShadow="0 8px 24px rgba(0, 0, 0, 0.2)"
      >
        <Image src={LogoArena} alt="Real Deal Arena E-Sports" w="142px" h="54px" objectFit="contain" />
      </Flex>

      <Box
        as="main"
        minH="100dvh"
        minW={0}
        ml={{ base: 0, md: sidebarWidth }}
        pt={{ base: "5.25rem", md: 6 }}
        pb={{ base: "calc(5.5rem + env(safe-area-inset-bottom, 0px))", md: 8 }}
        px={{ base: 4, sm: 5, md: 7, lg: 9 }}
        transition="margin-left 180ms ease"
      >
        {children}
      </Box>

      <Box
        as="nav"
        aria-label="Navegação do jogador"
        display={{ base: "block", md: "none" }}
        position="fixed"
        bottom={0}
        left={0}
        right={0}
        zIndex={30}
        px={2}
        pt={2}
        pb="max(env(safe-area-inset-bottom), 0.5rem)"
        bg="#07111D"
        borderTop="1px solid rgba(148, 163, 179, 0.2)"
        boxShadow="0 -10px 30px rgba(0, 0, 0, 0.26)"
        backdropFilter="blur(14px)"
      >
        <Grid templateColumns="repeat(5, minmax(0, 1fr))" gap={1}>
          {gamerMenu.map((item) => renderNavItem(item, true))}
        </Grid>
      </Box>
    </Box>
  );
};

export default SidebarGamer;
