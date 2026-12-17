import { ReactNode, useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Drawer,
  DrawerContent,
  DrawerOverlay,
  Flex,
  HStack,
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
  useDisclosure,
} from "@chakra-ui/react";
import {
  FiActivity,
  FiAward,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiClipboard,
  FiHome,
  FiLogOut,
  FiMenu,
  FiShield,
  FiUser,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import LogoRealDeal from "../../../../assets/LogoRealDeal.png";
import { useAuth } from "../../../../Context/AuthContext";

interface SidebarFederacaoProps {
  children?: ReactNode;
}

interface FederationMenuItem {
  icon: IconType;
  label: string;
  to?: string;
}

const mainMenu: FederationMenuItem[] = [
  { icon: FiHome, label: "Visão geral", to: "/dashboard-federacao" },
  { icon: FiAward, label: "Torneios", to: "/dashboard-federacao/torneios" },
  { icon: FiClipboard, label: "Inscrições e participantes", to: "/dashboard-federacao/inscricoes" },
  { icon: FiActivity, label: "Partidas e rodadas", to: "/dashboard-federacao/partidas-rodadas" },
  { icon: FiShield, label: "Minha federação", to: "/dashboard-federacao/minha-federacao" },
];

const secondaryMenu: FederationMenuItem[] = [
  { icon: FiUser, label: "Meu perfil", to: "/dashboard-federacao/meu-perfil" },
];

interface FederationAdminProfileHeader {
  userSub?: string;
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
}

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === "object"
    ? (value as Record<string, unknown>)
    : null;

const firstText = (...values: unknown[]): string | undefined =>
  values.find((value): value is string => typeof value === "string" && value.trim().length > 0)?.trim();

const normalizePath = (path: string) => path.replace(/\/+$/, "").toLocaleLowerCase("pt-BR") || "/";

const getPageTitle = (pathname: string, items: FederationMenuItem[]) => {
  const normalizedPath = normalizePath(pathname);
  const matchingItem = items.find((item) => item.to && normalizePath(item.to) === normalizedPath);
  if (matchingItem) return matchingItem.label;

  const lastSegment = pathname.split("/").filter(Boolean).pop();
  if (!lastSegment) return "Visão geral";

  return decodeURIComponent(lastSegment)
    .replace(/[-_]/g, " ")
    .replace(/(^|\s)\S/g, (letter) => letter.toLocaleUpperCase("pt-BR"));
};

const SidebarFederacao = ({ children }: SidebarFederacaoProps) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const isMobile = useBreakpointValue({ base: true, md: false }) ?? false;
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [profileHeaderUpdate, setProfileHeaderUpdate] = useState<FederationAdminProfileHeader | null>(null);

  useEffect(() => {
    const handleProfileUpdate = (event: Event) => {
      const update = (event as CustomEvent<FederationAdminProfileHeader>).detail;
      if (update?.userSub === user?.sub) setProfileHeaderUpdate(update);
    };

    window.addEventListener("federation-admin-profile-updated", handleProfileUpdate);
    return () => window.removeEventListener("federation-admin-profile-updated", handleProfileUpdate);
  }, [user?.sub]);

  const userClaims = asRecord(user);
  const federationClaims = asRecord(userClaims?.federation);
  const currentProfileHeaderUpdate = profileHeaderUpdate?.userSub === user?.sub ? profileHeaderUpdate : null;
  const administratorName = firstText(
    currentProfileHeaderUpdate?.name,
    userClaims?.name,
    userClaims?.fullName,
    userClaims?.full_name,
    userClaims?.email,
    userClaims?.sub
  ) ?? "Administrador";
  const administratorEmail = firstText(currentProfileHeaderUpdate?.email, userClaims?.email, userClaims?.sub);
  const avatarSrc = firstText(currentProfileHeaderUpdate?.avatarUrl, userClaims?.avatarUrl, userClaims?.avatar_url, userClaims?.picture);
  const federationName = firstText(
    localStorage.getItem("federation_name"),
    federationClaims?.name,
    userClaims?.federationName,
    userClaims?.federation_name
  ) ?? "Federação não identificada";
  const pageTitle = getPageTitle(location.pathname, [...mainMenu, ...secondaryMenu]);
  const sidebarWidth = isCollapsed ? "80px" : "260px";

  const signOut = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const renderNavItem = (item: FederationMenuItem, mobile = false) => {
    const compact = !mobile && isCollapsed;
    const tooltipLabel = item.to ? item.label : `${item.label} ainda não possui uma página federativa disponível`;

    const itemContent = (isActive: boolean) => (
      <Flex
        position="relative"
        align="center"
        justify={compact ? "center" : "flex-start"}
        minW={0}
        w="full"
        minH="44px"
        px={compact ? 1 : 3}
        gap={compact ? 0 : 3}
        border="1px solid"
        borderColor={isActive ? "rgba(67, 164, 255, 0.35)" : "transparent"}
        borderRadius="12px"
        bg={isActive ? "linear-gradient(105deg, rgba(6, 35, 77, 0.98), rgba(6, 35, 77, 0.48))" : "transparent"}
        color={isActive ? "#FFFFFF" : "#B6C4D5"}
        boxShadow={isActive ? "0 0 18px rgba(0, 119, 255, 0.12), inset 0 0 16px rgba(0, 119, 255, 0.06)" : "none"}
        opacity={!item.to ? 0.58 : 1}
        cursor={item.to ? "pointer" : "not-allowed"}
        transition="background 170ms ease, border-color 170ms ease, color 170ms ease"
        _hover={item.to ? {
          bg: isActive ? "linear-gradient(105deg, rgba(6, 35, 77, 0.98), rgba(6, 35, 77, 0.62))" : "rgba(6, 35, 77, 0.58)",
          borderColor: "rgba(67, 164, 255, 0.24)",
          color: "#FFFFFF",
        } : undefined}
        aria-current={isActive ? "page" : undefined}
        aria-disabled={!item.to || undefined}
        aria-label={compact ? item.label : undefined}
        title={compact ? tooltipLabel : undefined}
      >
        {isActive && (
          <Box
            position="absolute"
            top="20%"
            bottom="20%"
            left={0}
            w="3px"
            bg="#FFD700"
            borderRadius="full"
            boxShadow="0 0 10px rgba(255, 215, 0, 0.55)"
          />
        )}
        <Icon
          as={item.icon}
          boxSize="1.2rem"
          flexShrink={0}
          color={isActive ? "#FFD700" : "#91A8C2"}
        />
        {!compact && (
          <Text minW={0} flex={1} fontSize="sm" fontWeight={isActive ? "semibold" : "medium"} noOfLines={1}>
            {item.label}
          </Text>
        )}
        {!compact && !item.to && (
          <Text flexShrink={0} color="#7E91AA" fontSize="9px" fontWeight="semibold" textTransform="uppercase">
            Em breve
          </Text>
        )}
      </Flex>
    );

    const content = item.to ? (
      <NavLink
        to={item.to}
        end
        onClick={mobile ? onClose : undefined}
        style={{ display: "block", width: "100%", textDecoration: "none" }}
      >
        {({ isActive }) => itemContent(isActive)}
      </NavLink>
    ) : (
      itemContent(false)
    );

    return (
      <Tooltip
        key={item.label}
        label={tooltipLabel}
        placement="right"
        hasArrow
        isDisabled={mobile || (!compact && Boolean(item.to))}
      >
        <Box as="div" w="full" minW={0}>
          {content}
        </Box>
      </Tooltip>
    );
  };

  const renderSidebarContents = (mobile = false) => {
    const compact = !mobile && isCollapsed;

    return (
      <Box
        as="aside"
        position="relative"
        display="flex"
        flexDirection="column"
        w={mobile ? "full" : sidebarWidth}
        h="100%"
        minH={0}
        overflow="hidden"
        color="white"
        bg="linear-gradient(180deg, #03132B 0%, #061B38 58%, #03132B 100%)"
        borderRight="1px solid rgba(72, 132, 201, 0.22)"
        transition="width 180ms ease"
      >
        <Box position="absolute" inset={0} overflow="hidden" pointerEvents="none" aria-hidden="true">
          <Box
            position="absolute"
            bottom="-38px"
            left="-35px"
            w="330px"
            h="86px"
            transform="rotate(-17deg)"
            bg="linear-gradient(90deg, transparent, rgba(20, 94, 174, 0.22), transparent)"
          />
          <Box
            position="absolute"
            bottom="-31px"
            left="35px"
            w="270px"
            h="2px"
            transform="rotate(-17deg)"
            bg="linear-gradient(90deg, transparent, rgba(255, 215, 0, 0.58), transparent)"
          />
          <Box
            position="absolute"
            bottom="-66px"
            left="5px"
            w="300px"
            h="48px"
            transform="rotate(-17deg)"
            bg="linear-gradient(90deg, transparent, rgba(6, 35, 77, 0.62), transparent)"
          />
        </Box>

        <Flex
          position="relative"
          zIndex={1}
          align="center"
          justify={compact ? "center" : "flex-start"}
          minH="82px"
          px={compact ? 2 : 5}
          py={3}
        >
          {compact ? (
            <Icon as={FiAward} boxSize="2rem" color="#FFD700" aria-label="Real Deal Arena E-Sports" />
          ) : (
            <Image
              src={LogoRealDeal}
              alt="Real Deal Arena E-Sports"
              w="196px"
              h="58px"
              objectFit="contain"
              objectPosition="left center"
            />
          )}
        </Flex>

        <Box position="relative" zIndex={1} mx={compact ? 3 : 5} borderTop="1px solid rgba(128, 157, 190, 0.2)" />

        <Flex
          position="relative"
          zIndex={1}
          align="center"
          justify={compact ? "center" : "flex-start"}
          minH={compact ? "76px" : "92px"}
          px={compact ? 2 : 4}
          py={3}
          gap={compact ? 0 : 3}
        >
          <Flex
            align="center"
            justify="center"
            w="42px"
            h="42px"
            flexShrink={0}
            color="#FFD700"
            bg="linear-gradient(145deg, rgba(6, 35, 77, 0.96), rgba(3, 19, 43, 0.96))"
            border="1px solid rgba(255, 215, 0, 0.32)"
            borderRadius="13px"
            boxShadow="0 0 16px rgba(0, 106, 220, 0.16)"
          >
            <Icon as={FiShield} boxSize="1.3rem" />
          </Flex>
          {!compact && (
            <Box minW={0}>
              <Text color="#FFFFFF" fontSize="sm" fontWeight="bold" noOfLines={1} title={federationName}>
                {federationName}
              </Text>
              <Text mt={0.5} color="#91A8C2" fontSize="xs" noOfLines={1}>
                Administrador da federação
              </Text>
            </Box>
          )}
        </Flex>

        <Box position="relative" zIndex={1} flex={1} minH={0} overflowY="auto" overflowX="hidden" px={compact ? 2 : 3} pb={4}>
          <Text
            px={compact ? 0 : 3}
            mb={2}
            color="#6F89A8"
            fontSize="10px"
            fontWeight="bold"
            letterSpacing="0.13em"
            textAlign={compact ? "center" : "left"}
            textTransform="uppercase"
            noOfLines={1}
            title="Gestão da Federação"
          >
            {compact ? "GF" : "Gestão da Federação"}
          </Text>
          <Flex as="nav" aria-label="Gestão da Federação" direction="column" gap={1.5}>
            {mainMenu.map((item) => renderNavItem(item, mobile))}
          </Flex>

          <Box my={4} borderTop="1px solid rgba(128, 157, 190, 0.15)" />

          <Text
            px={compact ? 0 : 3}
            mb={2}
            color="#6F89A8"
            fontSize="10px"
            fontWeight="bold"
            letterSpacing="0.13em"
            textAlign={compact ? "center" : "left"}
            textTransform="uppercase"
          >
            {compact ? "—" : "Conta"}
          </Text>
          <Flex as="nav" aria-label="Conta da federação" direction="column" gap={1.5}>
            {secondaryMenu.map((item) => renderNavItem(item, mobile))}
          </Flex>
        </Box>
      </Box>
    );
  };

  const toggleNavigation = () => {
    if (isMobile) {
      onOpen();
      return;
    }
    setIsCollapsed((value) => !value);
  };

  return (
    <Flex
      w="100%"
      h="100dvh"
      minH="100vh"
      maxW="100vw"
      overflow="hidden"
      bg="#03132B"
      color="white"
    >
      <Box
        position="fixed"
        top={0}
        bottom={0}
        left={0}
        zIndex={20}
        display={{ base: "none", md: "block" }}
        w={sidebarWidth}
        transition="width 180ms ease"
      >
        {renderSidebarContents()}
      </Box>

      <Flex
        direction="column"
        flex="1"
        minW={0}
        h="100%"
        ml={{ base: 0, md: sidebarWidth }}
        w={{ base: "100%", md: `calc(100% - ${sidebarWidth})` }}
        transition="margin-left 180ms ease, width 180ms ease"
      >
        <Flex
          as="header"
          align="center"
          justify="space-between"
          flexShrink={0}
          h="64px"
          minH="64px"
          px={{ base: 3, sm: 5, lg: 7 }}
          bg="#03132B"
          borderBottom="1px solid rgba(70, 133, 204, 0.24)"
          boxShadow="0 8px 24px rgba(0, 0, 0, 0.12)"
        >
          <HStack minW={0} spacing={{ base: 2, sm: 3 }}>
            <IconButton
              aria-label={isMobile ? "Abrir menu" : isCollapsed ? "Expandir menu" : "Recolher menu"}
              icon={isMobile ? <FiMenu /> : isCollapsed ? <FiChevronRight /> : <FiChevronLeft />}
              onClick={toggleNavigation}
              size="sm"
              variant="ghost"
              color="#AFC2D8"
              borderRadius="lg"
              _hover={{ bg: "rgba(6, 35, 77, 0.8)", color: "#FFD700" }}
              _focusVisible={{ outline: "2px solid #FFD700", outlineOffset: "2px" }}
            />
            <HStack minW={0} spacing={{ base: 1.5, sm: 2 }} color="#8097B2" fontSize="sm">
              <Text flexShrink={0} color="#8097B2">Painel</Text>
              <Icon as={FiChevronRight} flexShrink={0} boxSize="0.85rem" color="#536D8C" />
              <Text minW={0} color="#FFFFFF" fontWeight="semibold" noOfLines={1}>
                {pageTitle}
              </Text>
            </HStack>
          </HStack>

          <Menu placement="bottom-end" isLazy>
            <MenuButton
              as={Button}
              variant="ghost"
              h="auto"
              minW={0}
              px={{ base: 1, sm: 2 }}
              py={1}
              borderRadius="xl"
              _hover={{ bg: "rgba(6, 35, 77, 0.74)" }}
              _active={{ bg: "rgba(6, 35, 77, 0.9)" }}
              aria-label="Abrir menu do administrador"
            >
              <HStack minW={0} spacing={{ base: 1.5, sm: 2.5 }}>
                <Avatar
                  size="sm"
                  name={administratorName}
                  src={avatarSrc}
                  bg="#102B40"
                  color="#EAC53E"
                  border="2px solid rgba(234, 197, 62, 0.82)"
                  boxShadow="0 0 12px rgba(234, 197, 62, 0.2)"
                />
                <Box display={{ base: "none", sm: "block" }} minW={0} textAlign="left">
                  <Text maxW="12rem" color="#FFFFFF" fontSize="sm" fontWeight="semibold" noOfLines={1}>
                    {administratorName}
                  </Text>
                  <Text maxW="12rem" color="#8298B2" fontSize="xs" noOfLines={1}>
                    {administratorEmail || "Administrador da federação"}
                  </Text>
                </Box>
                <Icon as={FiChevronDown} boxSize="0.9rem" flexShrink={0} color="#91A8C2" />
              </HStack>
            </MenuButton>
            <MenuList
              minW="13rem"
              p={2}
              color="white"
              bg="#0B1D2D"
              border="1px solid rgba(234, 197, 62, 0.24)"
              borderRadius="xl"
              boxShadow="0 20px 48px rgba(0, 0, 0, 0.42)"
              zIndex={50}
            >
              <MenuItem
                icon={<Icon as={FiUser} color="#EAC53E" />}
                bg="transparent"
                color="#B8C5D1"
                borderRadius="md"
                _hover={{ bg: "rgba(234, 197, 62, 0.12)", color: "#EAC53E" }}
                onClick={() => navigate("/dashboard-federacao/meu-perfil")}
              >
                Meu perfil
              </MenuItem>
              <MenuItem
                isDisabled
                icon={<Icon as={FiShield} color="#EAC53E" />}
                bg="transparent"
                color="#B8C5D1"
                borderRadius="md"
              >
                Minha federação
              </MenuItem>
              <MenuDivider borderColor="rgba(234, 197, 62, 0.2)" />
              <MenuItem
                icon={<Icon as={FiLogOut} color="#EAC53E" />}
                bg="transparent"
                borderRadius="md"
                _hover={{ bg: "red.600", color: "white" }}
                onClick={signOut}
              >
                Sair
              </MenuItem>
            </MenuList>
          </Menu>
        </Flex>

        <Box
          as="main"
          flex="1"
          minH={0}
          minW={0}
          overflowY="auto"
          overflowX="hidden"
          px={{ base: 4, sm: 6, lg: 8 }}
          py={{ base: 5, md: 7 }}
          bg="radial-gradient(ellipse at 78% 0%, rgba(6, 35, 77, 0.34), transparent 45%), #03132B"
        >
          {children ?? <Outlet />}
        </Box>
      </Flex>

      <Drawer isOpen={isOpen} placement="left" onClose={onClose} size="xs">
        <DrawerOverlay bg="rgba(0, 7, 20, 0.68)" />
        <DrawerContent maxW="min(260px, 86vw)" p={0} bg="#03132B" borderRight="1px solid rgba(72, 132, 201, 0.22)">
          {renderSidebarContents(true)}
        </DrawerContent>
      </Drawer>
    </Flex>
  );
};

export default SidebarFederacao;
