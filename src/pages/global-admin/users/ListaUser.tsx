import React, { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../../../API";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Flex,
  Grid,
  Heading,
  HStack,
  Icon,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  SimpleGrid,
  Spinner,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useDisclosure,
  VStack,
} from "@chakra-ui/react";
import { AddIcon } from "@chakra-ui/icons";
import { FaWhatsapp } from "react-icons/fa";
import { FiEdit2, FiSearch, FiShield, FiUser, FiUsers } from "react-icons/fi";
import { MdOutlineSportsEsports } from "react-icons/md";
import Sidebar from "../../../components/Sidebar/Sidebar";
import AddPlayerModal from "../components/users/adicionar";
import EditPlayerModal from "../components/users/editar";

interface Player {
  id: number;
  name: string;
  mail?: string;
  email?: string | null;
  birthday?: string;
  phone?: string;
  password?: string;
  role?: "admin" | "player";
  federationName?: string | null;
  federation_name?: string | null;
  federation_id?: number | string | null;
  federation?: { id?: number | string | null; name?: string | null } | null;
  createdAt?: string;
}

const GOLD = "#EAC53E";
const MUTED = "#91A4B8";
const PANEL_BG = "linear-gradient(145deg, rgba(15, 34, 52, 0.96), rgba(7, 19, 32, 0.98))";
const PANEL_BORDER = "1px solid rgba(126, 157, 184, 0.16)";
const PAGE_SIZE = 10;

const getFederationName = (player: Player): string =>
  player.federationName?.trim() ||
  player.federation_name?.trim() ||
  player.federation?.name?.trim() ||
  "";

const getRole = (player: Player): string => player.role?.trim() || "";
const getEmail = (player: Player): string => player.mail?.trim() || player.email?.trim() || "";

const MetricCard = ({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
}) => (
  <Flex
    minW={0}
    minH={{ base: "94px", md: "108px" }}
    align="center"
    gap={{ base: 3, md: 4 }}
    p={{ base: 3.5, md: 4 }}
    bg={PANEL_BG}
    border={PANEL_BORDER}
    borderRadius="14px"
    boxShadow="0 12px 28px rgba(0,0,0,.14)"
  >
    <Flex
      flexShrink={0}
      align="center"
      justify="center"
      boxSize={{ base: "40px", md: "46px" }}
      borderRadius="13px"
      bg={`${color}16`}
      border="1px solid"
      borderColor={`${color}45`}
    >
      <Icon as={icon} boxSize={{ base: 4, md: 5 }} color={color} />
    </Flex>
    <Box minW={0}>
      <Text color={MUTED} fontSize={{ base: "xs", md: "sm" }} lineHeight="1.3" noOfLines={2}>
        {label}
      </Text>
      <Text mt={1} color="white" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="800" lineHeight="1">
        {value}
      </Text>
    </Box>
  </Flex>
);

const PlayersList: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [federationFilter, setFederationFilter] = useState("");
  const [page, setPage] = useState(1);

  const { isOpen: isEditModalOpen, onOpen: onEditOpen, onClose: onEditClose } = useDisclosure();
  const { isOpen: isAddModalOpen, onOpen: onAddOpen, onClose: onAddClose } = useDisclosure();
  const { isOpen: isDeleteAlertOpen, onOpen: onDeleteAlertOpen, onClose: onDeleteAlertClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);

  const formatPhone = (value: string): string => {
    const numbers = value.replace(/\D/g, "").substring(0, 11);
    if (numbers.length > 6) return `(${numbers.substring(0, 2)}) ${numbers.substring(2, 7)}-${numbers.substring(7, 11)}`;
    if (numbers.length > 2) return `(${numbers.substring(0, 2)}) ${numbers.substring(2)}`;
    if (numbers.length > 0) return `(${numbers}`;
    return "";
  };

  const getWhatsAppUrl = (phone: string): string => {
    const digits = phone.replace(/\D/g, "");
    return `https://wa.me/${digits.length > 11 ? digits : `55${digits}`}`;
  };

  const validateEmail = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  useEffect(() => {
    let active = true;
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await api.get<Player[]>("/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (active) setPlayers(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error("Erro ao buscar usuários:", error);
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchUsers();
    return () => { active = false; };
  }, []);

  const metrics = useMemo(() => {
    const normalizedRoles = players.map((player) => getRole(player).toLocaleLowerCase("pt-BR"));
    const federations = new Set(players.map(getFederationName).filter(Boolean).map((name) => name.toLocaleLowerCase("pt-BR")));
    return {
      total: players.length,
      admins: normalizedRoles.filter((role) => role === "admin").length,
      players: normalizedRoles.filter((role) => role === "player").length,
      federations: federations.size,
    };
  }, [players]);

  const availableRoles = useMemo(
    () => Array.from(new Set(players.map(getRole).filter(Boolean))).sort((a, b) => a.localeCompare(b, "pt-BR")),
    [players],
  );
  const availableFederations = useMemo(
    () => Array.from(new Set(players.map(getFederationName).filter(Boolean))).sort((a, b) => a.localeCompare(b, "pt-BR")),
    [players],
  );

  const filteredPlayers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("pt-BR");
    return players.filter((player) => {
      const matchesQuery = !query || player.name?.toLocaleLowerCase("pt-BR").includes(query) || getEmail(player).toLocaleLowerCase("pt-BR").includes(query);
      const matchesRole = !roleFilter || getRole(player).toLocaleLowerCase("pt-BR") === roleFilter.toLocaleLowerCase("pt-BR");
      const matchesFederation = !federationFilter || getFederationName(player) === federationFilter;
      return matchesQuery && matchesRole && matchesFederation;
    });
  }, [players, search, roleFilter, federationFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredPlayers.length / PAGE_SIZE));
  const visiblePlayers = filteredPlayers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const firstVisible = filteredPlayers.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastVisible = Math.min(page * PAGE_SIZE, filteredPlayers.length);

  useEffect(() => { setPage(1); }, [search, roleFilter, federationFilter]);
  useEffect(() => { if (page > pageCount) setPage(pageCount); }, [page, pageCount]);

  const handleEditPlayer = (player: Player) => {
    setSelectedPlayer(player);
    onEditOpen();
  };
  const handlePlayerAdded = (newPlayer: Player) => setPlayers((prev) => [...prev, newPlayer]);
  const handlePlayerUpdated = (updatedPlayer: Player) => setPlayers((prev) => prev.map((player) => player.id === updatedPlayer.id ? updatedPlayer : player));
  const handlePlayerDeleted = (playerId: number) => {
    setPlayers((prev) => prev.filter((player) => player.id !== playerId));
    setSelectedPlayer(null);
  };

  return (
    <Sidebar>
      <Box
        width="100%"
        maxW="1500px"
        mx="auto"
        px={{ base: 0, sm: 1, lg: 2 }}
        py={{ base: 5, md: 7 }}
        color="white"
        fontFamily="'Orbitron', sans-serif"
      >
        <Box
          position="relative"
          overflow="hidden"
          minH={{ base: "140px", md: "160px" }}
          display="flex"
          alignItems="center"
          px={{ base: 5, md: 9 }}
          py={{ base: 3, md: 4 }}
          border="1px solid rgba(234, 197, 62, 0.22)"
          borderRadius={{ base: "16px", md: "20px" }}
          boxShadow="0 18px 44px rgba(0,0,0,.22), inset 0 0 45px rgba(8,18,30,.28)"
        >
          <Box position="relative" zIndex={1} maxW="760px">
            <Flex align="stretch" gap={{ base: 3, md: 4 }}>
              <Box w="4px" flexShrink={0} borderRadius="full" bg={GOLD} boxShadow="0 0 18px rgba(234,197,62,.65)" />
              <Box>
                <Text color={GOLD} fontSize={{ base: "9px", md: "10px" }} letterSpacing="0.25em" fontWeight="bold" mb={2}>
                  REAL DEAL ARENA E-SPORTS
                </Text>
                <Heading
                  fontSize={{ base: "xl", sm: "2xl", md: "3xl", xl: "4xl" }}
                  lineHeight="1.15"
                  letterSpacing={{ base: "0.06em", md: "0.1em" }}
                  fontWeight="800"
                  color="white"
                  textShadow="0 3px 18px rgba(0,0,0,.55)"
                >
                  GESTÃO DE USUÁRIOS
                </Heading>
                <Text mt={3} color="#B9C7D4" fontFamily="'Inter', sans-serif" fontSize={{ base: "sm", md: "md" }} maxW="600px">
                  Controle de administradores, jogadores e usuários de federação.
                </Text>
              </Box>
            </Flex>
          </Box>
        </Box>

        <SimpleGrid columns={{ base: 2, xl: 4 }} spacing={{ base: 3, md: 4 }} mt={{ base: 4, md: 5 }}>
          <MetricCard label="Total de usuários" value={metrics.total} icon={FiUsers} color={GOLD} />
          <MetricCard label="Admins" value={metrics.admins} icon={FiShield} color={GOLD} />
          <MetricCard label="Players" value={metrics.players} icon={FiUser} color="#66B7F2" />
          <MetricCard label="Federações vinculadas" value={metrics.federations} icon={MdOutlineSportsEsports} color="#A98BFF" />
        </SimpleGrid>

        <Box
          mt={{ base: 4, md: 5 }}
          bg={PANEL_BG}
          border={PANEL_BORDER}
          borderRadius="16px"
          overflow="hidden"
          boxShadow="0 18px 44px rgba(0,0,0,.2)"
        >
          <Flex
            direction={{ base: "column", xl: "row" }}
            align={{ base: "stretch", xl: "center" }}
            justify="space-between"
            gap={3}
            p={{ base: 4, md: 5 }}
            borderBottom="1px solid rgba(126,157,184,.14)"
          >
            <Grid templateColumns={{ base: "1fr", md: "minmax(220px, 1.5fr) minmax(150px, .8fr) minmax(180px, 1fr)" }} gap={3} flex="1" maxW={{ xl: "850px" }}>
              <InputGroup size="md">
                <InputLeftElement pointerEvents="none" color="#71869A"><FiSearch /></InputLeftElement>
                <Input
                  type="search"
                  name="global-admin-user-search"
                  autoComplete="off"
                  readOnly={isAddModalOpen}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Pesquisar nome ou e-mail"
                  aria-label="Pesquisar por nome ou e-mail"
                  color="white"
                  bg="rgba(4, 14, 25, .72)"
                  borderColor="rgba(126,157,184,.2)"
                  borderRadius="10px"
                  fontFamily="'Inter', sans-serif"
                  _placeholder={{ color: "#71869A" }}
                  _hover={{ borderColor: "rgba(234,197,62,.38)" }}
                  _focusVisible={{ borderColor: GOLD, boxShadow: `0 0 0 1px ${GOLD}` }}
                />
              </InputGroup>
              <Select
                value={roleFilter}
                onChange={(event) => setRoleFilter(event.target.value)}
                aria-label="Filtrar por perfil ou role"
                placeholder="Todos os perfis"
                color="white"
                bg="rgba(4, 14, 25, .72)"
                borderColor="rgba(126,157,184,.2)"
                borderRadius="10px"
                fontFamily="'Inter', sans-serif"
                _hover={{ borderColor: "rgba(234,197,62,.38)" }}
                sx={{ "option": { bg: "#0B1D2D", color: "white" } }}
              >
                {availableRoles.map((role) => <option key={role} value={role}>{role.toLocaleUpperCase("pt-BR")}</option>)}
              </Select>
              <Select
                value={federationFilter}
                onChange={(event) => setFederationFilter(event.target.value)}
                aria-label="Filtrar por federação"
                placeholder="Todas as federações"
                color="white"
                bg="rgba(4, 14, 25, .72)"
                borderColor="rgba(126,157,184,.2)"
                borderRadius="10px"
                fontFamily="'Inter', sans-serif"
                _hover={{ borderColor: "rgba(234,197,62,.38)" }}
                sx={{ "option": { bg: "#0B1D2D", color: "white" } }}
              >
                {availableFederations.map((federation) => <option key={federation} value={federation}>{federation}</option>)}
              </Select>
            </Grid>
            <Button
              leftIcon={<AddIcon />}
              onClick={onAddOpen}
              alignSelf={{ base: "stretch", xl: "auto" }}
              bg={GOLD}
              color="#101820"
              borderRadius="10px"
              px={5}
              h="42px"
              fontWeight="800"
              boxShadow="0 0 18px rgba(234,197,62,.2)"
              _hover={{ bg: "#F5D75E", transform: "translateY(-1px)" }}
              _active={{ transform: "translateY(0)" }}
            >
              Novo Usuário
            </Button>
          </Flex>

          <Box overflowX="auto">
            {loading ? (
              <Flex justify="center" align="center" minH="260px"><Spinner size="xl" color={GOLD} thickness="3px" /></Flex>
            ) : (
              <Table variant="simple" minW="940px" fontFamily="'Inter', sans-serif">
                <Thead bg="rgba(234,197,62,.055)">
                  <Tr borderBottom="1px solid rgba(234,197,62,.18)">
                    {[
                      { label: "Nome", width: "22%" },
                      { label: "E-mail", width: "22%" },
                      { label: "Perfil / Role", width: "14%" },
                      { label: "Federação", width: "17%" },
                      { label: "Telefone", width: "15%" },
                      { label: "Ações", width: "10%" },
                    ].map((column) => (
                      <Th key={column.label} w={column.width} py={4} color="#9BACBC" fontSize="10px" letterSpacing=".13em" fontWeight="700" borderColor="rgba(126,157,184,.12)">
                        {column.label}
                      </Th>
                    ))}
                  </Tr>
                </Thead>
                <Tbody>
                  {visiblePlayers.map((player, index) => {
                    const role = getRole(player);
                    const normalizedRole = role.toLocaleLowerCase("pt-BR");
                    const phone = player.phone?.trim() || "";
                    return (
                      <Tr
                        key={player.id}
                        bg={index % 2 === 0 ? "rgba(20, 43, 63, .32)" : "rgba(4, 15, 26, .16)"}
                        borderBottom="1px solid rgba(126,157,184,.09)"
                        _hover={{ bg: "rgba(234,197,62,.055)" }}
                        transition="background .16s ease"
                      >
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)">
                          <HStack spacing={3} minW={0}>
                            <Avatar name={player.name} size="sm" bg="linear-gradient(145deg, #274763, #12283B)" color="#D6E2EC" border="1px solid rgba(160,185,205,.25)" />
                            <Text color="#F0F4F7" fontSize="sm" fontWeight="600" noOfLines={1}>{player.name}</Text>
                          </HStack>
                        </Td>
                        <Td py={3.5} color="#AFC0CF" fontSize="sm" borderColor="rgba(126,157,184,.09)">{getEmail(player) || "—"}</Td>
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)">
                          {role ? (
                            <Badge
                              px={2.5}
                              py={1}
                              borderRadius="6px"
                              fontSize="10px"
                              letterSpacing=".08em"
                              color={normalizedRole === "admin" ? "#F7DC74" : normalizedRole === "player" ? "#83C8FA" : "#C3D0DB"}
                              bg={normalizedRole === "admin" ? "rgba(234,197,62,.13)" : normalizedRole === "player" ? "rgba(68,158,225,.14)" : "rgba(148,163,179,.12)"}
                              border="1px solid"
                              borderColor={normalizedRole === "admin" ? "rgba(234,197,62,.3)" : normalizedRole === "player" ? "rgba(68,158,225,.3)" : "rgba(148,163,179,.2)"}
                            >
                              {role.toLocaleUpperCase("pt-BR")}
                            </Badge>
                          ) : <Text color="#71869A">—</Text>}
                        </Td>
                        <Td py={3.5} color="#AFC0CF" fontSize="sm" borderColor="rgba(126,157,184,.09)">{getFederationName(player) || "—"}</Td>
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)">
                          <HStack spacing={2}>
                            <Text color="#AFC0CF" fontSize="sm" whiteSpace="nowrap">{phone ? formatPhone(phone) : "—"}</Text>
                            {phone && (
                              <IconButton
                                as="a"
                                href={getWhatsAppUrl(phone)}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Abrir conversa no WhatsApp com ${player.name}`}
                                icon={<FaWhatsapp />}
                                size="xs"
                                minW="27px"
                                h="27px"
                                borderRadius="7px"
                                bg="rgba(37,211,102,.12)"
                                color="#35D477"
                                border="1px solid rgba(37,211,102,.3)"
                                _hover={{ bg: "rgba(37,211,102,.22)" }}
                              />
                            )}
                          </HStack>
                        </Td>
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)">
                          <Button
                            leftIcon={<FiEdit2 />}
                            size="sm"
                            variant="outline"
                            color="#D4DEE6"
                            borderColor="rgba(148,163,179,.24)"
                            borderRadius="8px"
                            fontSize="xs"
                            onClick={() => handleEditPlayer(player)}
                            _hover={{ color: GOLD, borderColor: "rgba(234,197,62,.55)", bg: "rgba(234,197,62,.06)" }}
                          >
                            Editar
                          </Button>
                        </Td>
                      </Tr>
                    );
                  })}
                  {visiblePlayers.length === 0 && (
                    <Tr>
                      <Td colSpan={6} py={12} textAlign="center" borderColor="rgba(126,157,184,.09)">
                        <VStack spacing={2}>
                          <Icon as={FiUsers} boxSize={6} color="#657B90" />
                          <Text color="#AFC0CF" fontSize="sm">Nenhum usuário encontrado com esses filtros.</Text>
                        </VStack>
                      </Td>
                    </Tr>
                  )}
                </Tbody>
              </Table>
            )}
          </Box>

          {!loading && (
            <Flex
              direction={{ base: "column", sm: "row" }}
              align={{ base: "flex-start", sm: "center" }}
              justify="space-between"
              gap={3}
              px={{ base: 4, md: 5 }}
              py={4}
              borderTop="1px solid rgba(126,157,184,.13)"
            >
              <Text color="#8296A9" fontSize="xs" fontFamily="'Inter', sans-serif">
                Exibindo <Text as="span" color="#DCE5EC" fontWeight="600">{firstVisible}–{lastVisible}</Text> de <Text as="span" color="#DCE5EC" fontWeight="600">{filteredPlayers.length}</Text> usuários
              </Text>
              <HStack spacing={2}>
                <Button size="xs" variant="outline" color="#AFC0CF" borderColor="rgba(148,163,179,.2)" isDisabled={page <= 1} onClick={() => setPage((current) => current - 1)} _hover={{ borderColor: "rgba(234,197,62,.45)", color: GOLD }}>Anterior</Button>
                <Text minW="58px" textAlign="center" color="#AFC0CF" fontSize="xs">{page} / {pageCount}</Text>
                <Button size="xs" variant="outline" color="#AFC0CF" borderColor="rgba(148,163,179,.2)" isDisabled={page >= pageCount} onClick={() => setPage((current) => current + 1)} _hover={{ borderColor: "rgba(234,197,62,.45)", color: GOLD }}>Próxima</Button>
              </HStack>
            </Flex>
          )}
        </Box>

        <AddPlayerModal isOpen={isAddModalOpen} onClose={onAddClose} onPlayerAdded={handlePlayerAdded} formatPhone={formatPhone} />
        <EditPlayerModal
          isOpen={isEditModalOpen}
          onClose={onEditClose}
          isDeleteAlertOpen={isDeleteAlertOpen}
          onDeleteAlertOpen={onDeleteAlertOpen}
          onDeleteAlertClose={onDeleteAlertClose}
          cancelRef={cancelRef}
          player={selectedPlayer}
          onPlayerUpdated={handlePlayerUpdated}
          onPlayerDeleted={handlePlayerDeleted}
          formatPhone={formatPhone}
          validateEmail={validateEmail}
        />
      </Box>
    </Sidebar>
  );
};

export default PlayersList;
