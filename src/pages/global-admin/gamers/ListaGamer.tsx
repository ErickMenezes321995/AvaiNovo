import React, { useEffect, useMemo, useRef, useState } from "react";
import { api, isAxiosError } from "../../../API";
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
  Image,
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
  useToast,
  VStack,
} from "@chakra-ui/react";
import { AddIcon } from "@chakra-ui/icons";
import { FiAward, FiEdit2, FiSearch, FiTarget, FiUsers } from "react-icons/fi";
import Sidebar from "../../../components/Sidebar/Sidebar";
import { AddPlayerModal } from "../components/gamers/PlayerModals/adicionar";
import { DeletePlayerAlert, EditPlayerModal } from "../components/gamers/PlayerModals/editar";

interface Player {
  id: string | number;
  created_at?: string;
  createdAt?: string | null;
  nickname?: string;
  role?: string;
  position?: string | number;
  user_id?: string | number | null;
  team_id?: string | number | null;
}

interface UserRecord {
  id: string | number;
  name: string;
  mail?: string;
  email?: string;
}

interface TeamRecord {
  id: string | number;
  name?: string | null;
  logo?: string | null;
}

type PlayerFormData = Omit<Player, "id" | "created_at">;

const GOLD = "#EAC53E";
const MUTED = "#91A4B8";
const PANEL_BG = "linear-gradient(145deg, rgba(15, 34, 52, 0.96), rgba(7, 19, 32, 0.98))";
const PANEL_BORDER = "1px solid rgba(126, 157, 184, 0.16)";
const PAGE_SIZE = 10;

const normalized = (value?: string | number | null) => String(value ?? "").trim().toLocaleLowerCase("pt-BR");
const getPosition = (player: Player) => player.position === undefined || player.position === null ? "" : String(player.position).trim();
const getRoleLabel = (role?: string | null) => {
  const value = role?.trim() || "";
  const key = normalized(value);
  if (key === "captain") return "Capitão";
  if (key === "player") return "Jogador";
  if (key === "coach") return "Treinador";
  if (key === "admin") return "Administrador";
  return value ? value.charAt(0).toLocaleUpperCase("pt-BR") + value.slice(1) : "—";
};

const formatCreatedAt = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(date);
};

const MetricCard = ({ label, value, icon, color }: { label: string; value: number; icon: React.ElementType; color: string }) => (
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
    <Flex flexShrink={0} align="center" justify="center" boxSize={{ base: "40px", md: "46px" }} borderRadius="13px" bg={`${color}16`} border="1px solid" borderColor={`${color}45`}>
      <Icon as={icon} boxSize={{ base: 4, md: 5 }} color={color} />
    </Flex>
    <Box minW={0}>
      <Text color={MUTED} fontSize={{ base: "xs", md: "sm" }} lineHeight="1.3" noOfLines={2}>{label}</Text>
      <Text mt={1} color="white" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="800" lineHeight="1">{value}</Text>
    </Box>
  </Flex>
);

const PlayersList: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [teams, setTeams] = useState<TeamRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [positionFilter, setPositionFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [newPlayer, setNewPlayer] = useState<PlayerFormData>({ nickname: "", role: "", position: "", user_id: null, team_id: null });

  const { isOpen: isEditModalOpen, onOpen: onEditOpen, onClose: onEditClose } = useDisclosure();
  const { isOpen: isAddModalOpen, onOpen: onAddOpen, onClose: onAddClose } = useDisclosure();
  const { isOpen: isDeleteAlertOpen, onOpen: onDeleteAlertOpen, onClose: onDeleteAlertClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const toast = useToast();

  useEffect(() => {
    let active = true;
    const loadPageData = async () => {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const results = await Promise.allSettled([
        api.get<unknown>("/api/gamer", config),
        api.get<unknown>("/users", config),
        api.get<unknown>("/api/team", config),
      ]);
      if (!active) return;

      const [playersResult, usersResult, teamsResult] = results;
      if (playersResult.status === "fulfilled" && Array.isArray(playersResult.value.data)) {
        setPlayers(playersResult.value.data as Player[]);
      } else if (playersResult.status === "rejected") {
        console.error("Erro ao buscar jogadores:", playersResult.reason);
      }
      if (usersResult.status === "fulfilled" && Array.isArray(usersResult.value.data)) {
        setUsers(usersResult.value.data as UserRecord[]);
      } else if (usersResult.status === "rejected") {
        console.error("Erro ao buscar usuários vinculados aos jogadores:", usersResult.reason);
      }
      if (teamsResult.status === "fulfilled" && Array.isArray(teamsResult.value.data)) {
        setTeams(teamsResult.value.data as TeamRecord[]);
      } else if (teamsResult.status === "rejected") {
        console.error("Erro ao buscar times vinculados aos jogadores:", teamsResult.reason);
      }
      setLoading(false);
    };
    void loadPageData();
    return () => { active = false; };
  }, []);

  const metrics = useMemo(() => ({
    total: players.length,
    attackers: players.filter((player) => normalized(getPosition(player)) === "atacante").length,
    captains: players.filter((player) => normalized(player.role) === "captain").length,
  }), [players]);

  const availableRoles = useMemo(
    () => Array.from(new Set(players.map((player) => player.role?.trim()).filter((role): role is string => Boolean(role)))).sort((a, b) => a.localeCompare(b, "pt-BR")),
    [players],
  );
  const availablePositions = useMemo(
    () => Array.from(new Set(players.map(getPosition).filter(Boolean))).sort((a, b) => a.localeCompare(b, "pt-BR")),
    [players],
  );

  const filteredPlayers = useMemo(() => {
    const query = normalized(search);
    return players.filter((player) => {
      const matchesSearch = !query || normalized(player.nickname).includes(query);
      const matchesRole = !roleFilter || normalized(player.role) === normalized(roleFilter);
      const matchesPosition = !positionFilter || normalized(getPosition(player)) === normalized(positionFilter);
      return matchesSearch && matchesRole && matchesPosition;
    });
  }, [players, search, roleFilter, positionFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredPlayers.length / PAGE_SIZE));
  const visiblePlayers = filteredPlayers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const firstVisible = filteredPlayers.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const lastVisible = Math.min(page * PAGE_SIZE, filteredPlayers.length);
  const usersById = useMemo(() => new Map(users.map((user) => [String(user.id), user])), [users]);
  const teamsById = useMemo(() => new Map(teams.map((team) => [String(team.id), team])), [teams]);

  useEffect(() => { setPage(1); }, [search, roleFilter, positionFilter]);
  useEffect(() => { if (page > pageCount) setPage(pageCount); }, [page, pageCount]);

  const handleAddSave = async () => {
    if (!newPlayer.nickname || !newPlayer.role || !newPlayer.position || newPlayer.user_id === undefined || newPlayer.user_id === null) {
      toast({ title: "Campos obrigatórios", description: "Preencha todos os campos antes de adicionar.", status: "warning", duration: 4000, isClosable: true });
      return;
    }

    const cleanPayload = Object.fromEntries(Object.entries(newPlayer).map(([key, value]) => [key, value === undefined ? null : value]));
    try {
      const token = localStorage.getItem("token");
      const response = await api.post<Player>("/api/gamer", cleanPayload, {
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });
      toast({ title: "Jogador adicionado com sucesso!", description: `${newPlayer.nickname} foi registrado.`, status: "success", duration: 4000, isClosable: true });
      setPlayers((previous) => [...previous, response.data]);
      setNewPlayer({ nickname: "", role: "", position: "", user_id: null, team_id: null });
      onAddClose();
    } catch (error) {
      if (isAxiosError(error)) {
        console.error("Erro ao adicionar jogador:", error);
        toast({
          title: "Erro ao adicionar jogador",
          description: error.response?.status === 409 ? "Conflito: nickname ou user_id já existem." : "Verifique sua conexão ou tente novamente.",
          status: "error", duration: 4000, isClosable: true,
        });
      } else {
        console.error("Erro desconhecido:", error);
        toast({ title: "Erro inesperado", description: "Tente novamente mais tarde.", status: "error", duration: 4000, isClosable: true });
      }
    }
  };

  const handleSave = async () => {
    if (!selectedPlayer) return;
    if (!selectedPlayer.nickname || !selectedPlayer.role || !selectedPlayer.position) {
      toast({ title: "Campos obrigatórios", description: "Preencha nickname, role e position antes de salvar.", status: "warning", duration: 4000, isClosable: true });
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const response = await api.put<Player>(`/api/gamer/${selectedPlayer.id}`, {
        nickname: selectedPlayer.nickname,
        role: selectedPlayer.role,
        position: selectedPlayer.position,
        user_id: selectedPlayer.user_id ?? null,
        team_id: selectedPlayer.team_id ?? null,
      }, { headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` } });
      const updatedPlayer = { ...selectedPlayer, ...response.data };
      setPlayers((previous) => previous.map((player) => player.id === selectedPlayer.id ? updatedPlayer : player));
      setSelectedPlayer(null);
      onEditClose();
      toast({ title: "Jogador atualizado", description: "As informações foram salvas com sucesso.", status: "success", duration: 4000, isClosable: true });
    } catch (error) {
      console.error("Erro ao salvar jogador:", error);
      toast({ title: "Erro ao salvar", description: "Não foi possível atualizar o jogador. Tente novamente.", status: "error", duration: 4000, isClosable: true });
    }
  };

  const handleDelete = async () => {
    if (!selectedPlayer) return;
    try {
      const token = localStorage.getItem("token");
      await api.delete(`/api/gamer/${selectedPlayer.id}`, { headers: { Authorization: `Bearer ${token}` } });
      setPlayers((previous) => previous.filter((player) => player.id !== selectedPlayer.id));
      setSelectedPlayer(null);
      onEditClose();
      toast({ title: "Jogador deletado", description: "O jogador foi removido com sucesso.", status: "success", duration: 4000, isClosable: true });
    } catch (error) {
      console.error("Erro ao deletar jogador:", error);
      toast({
        title: "Erro ao deletar",
        description: isAxiosError(error) && error.response?.status === 409 ? "Conflito ao deletar jogador (referência cruzada)." : "Ocorreu um problema ao remover o jogador.",
        status: "error", duration: 4000, isClosable: true,
      });
    }
  };

  return (
    <Sidebar>
      <Box width="100%" maxW="1500px" mx="auto" px={{ base: 0, sm: 1, lg: 2 }} py={{ base: 5, md: 7 }} color="white" fontFamily="'Orbitron', sans-serif">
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
          <Flex position="relative" zIndex={1} align="stretch" gap={{ base: 3, md: 4 }}>
            <Box w="4px" flexShrink={0} borderRadius="full" bg={GOLD} boxShadow="0 0 18px rgba(234,197,62,.65)" />
            <Box>
              <Text color={GOLD} fontSize={{ base: "9px", md: "10px" }} letterSpacing="0.25em" fontWeight="bold" mb={2}>REAL DEAL ARENA E-SPORTS</Text>
              <Heading fontSize={{ base: "xl", sm: "2xl", md: "3xl", xl: "4xl" }} lineHeight="1.15" letterSpacing={{ base: "0.06em", md: "0.1em" }} fontWeight="800" color="white" textShadow="0 3px 18px rgba(0,0,0,.55)">
                GESTÃO DE JOGADORES
              </Heading>
              <Text mt={3} color="#B9C7D4" fontFamily="'Inter', sans-serif" fontSize={{ base: "sm", md: "md" }}>
                Gerencie os jogadores vinculados aos usuários da plataforma.
              </Text>
            </Box>
          </Flex>
        </Box>

        <SimpleGrid columns={{ base: 1, sm: 3 }} spacing={{ base: 3, md: 4 }} mt={{ base: 4, md: 5 }}>
          <MetricCard label="Total de jogadores" value={metrics.total} icon={FiUsers} color={GOLD} />
          <MetricCard label="Atacantes" value={metrics.attackers} icon={FiTarget} color="#66B7F2" />
          <MetricCard label="Capitães" value={metrics.captains} icon={FiAward} color="#F5D75E" />
        </SimpleGrid>

        <Box mt={{ base: 4, md: 5 }} bg={PANEL_BG} border={PANEL_BORDER} borderRadius="16px" overflow="hidden" boxShadow="0 18px 44px rgba(0,0,0,.2)">
          <Flex direction={{ base: "column", xl: "row" }} align={{ base: "stretch", xl: "center" }} justify="space-between" gap={3} p={{ base: 4, md: 5 }} borderBottom="1px solid rgba(126,157,184,.14)">
            <Grid templateColumns={{ base: "1fr", md: "minmax(220px, 1.5fr) minmax(150px, .8fr) minmax(160px, .9fr)" }} gap={3} flex="1" maxW={{ xl: "850px" }}>
              <InputGroup size="md">
                <InputLeftElement pointerEvents="none" color="#71869A"><FiSearch /></InputLeftElement>
                <Input
                  type="search"
                  name="global-admin-player-search"
                  autoComplete="off"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Pesquisar apelido"
                  aria-label="Pesquisar jogador por apelido"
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
              <Select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} aria-label="Filtrar por função" placeholder="Todas as funções" color="white" bg="rgba(4, 14, 25, .72)" borderColor="rgba(126,157,184,.2)" borderRadius="10px" fontFamily="'Inter', sans-serif" _hover={{ borderColor: "rgba(234,197,62,.38)" }} sx={{ option: { bg: "#0B1D2D", color: "white" } }}>
                {availableRoles.map((role) => <option key={role} value={role}>{getRoleLabel(role)}</option>)}
              </Select>
              <Select value={positionFilter} onChange={(event) => setPositionFilter(event.target.value)} aria-label="Filtrar por posição" placeholder="Todas as posições" color="white" bg="rgba(4, 14, 25, .72)" borderColor="rgba(126,157,184,.2)" borderRadius="10px" fontFamily="'Inter', sans-serif" _hover={{ borderColor: "rgba(234,197,62,.38)" }} sx={{ option: { bg: "#0B1D2D", color: "white" } }}>
                {availablePositions.map((position) => <option key={position} value={position}>{position}</option>)}
              </Select>
            </Grid>
            <Button leftIcon={<AddIcon />} onClick={onAddOpen} alignSelf={{ base: "stretch", xl: "auto" }} bg={GOLD} color="#101820" borderRadius="10px" px={5} h="42px" fontWeight="800" boxShadow="0 0 18px rgba(234,197,62,.2)" _hover={{ bg: "#F5D75E", transform: "translateY(-1px)" }} _active={{ transform: "translateY(0)" }}>
              Novo Jogador
            </Button>
          </Flex>

          <Box overflowX="auto">
            {loading ? (
              <Flex justify="center" align="center" minH="260px"><Spinner size="xl" color={GOLD} thickness="3px" /></Flex>
            ) : (
              <Table variant="simple" minW="1120px" fontFamily="'Inter', sans-serif">
                <Thead bg="rgba(234,197,62,.055)">
                  <Tr borderBottom="1px solid rgba(234,197,62,.18)">
                    {[
                      { label: "ID", width: "7%" },
                      { label: "Apelido", width: "17%" },
                      { label: "Função", width: "12%" },
                      { label: "Posição", width: "12%" },
                      { label: "Time", width: "17%" },
                      { label: "Usuário vinculado", width: "18%" },
                      { label: "Criado em", width: "11%" },
                      { label: "Ações", width: "10%" },
                    ].map((column) => <Th key={column.label} w={column.width} py={4} color="#9BACBC" fontSize="10px" letterSpacing=".13em" fontWeight="700" borderColor="rgba(126,157,184,.12)">{column.label}</Th>)}
                  </Tr>
                </Thead>
                <Tbody>
                  {visiblePlayers.map((player, index) => {
                    const roleKey = normalized(player.role);
                    const linkedUser = player.user_id === undefined || player.user_id === null ? undefined : usersById.get(String(player.user_id));
                    const linkedTeam = player.team_id === undefined || player.team_id === null || player.team_id === "" ? undefined : teamsById.get(String(player.team_id));
                    const hasTeamLink = player.team_id !== undefined && player.team_id !== null && player.team_id !== "";
                    return (
                      <Tr key={player.id} bg={index % 2 === 0 ? "rgba(20, 43, 63, .32)" : "rgba(4, 15, 26, .16)"} borderBottom="1px solid rgba(126,157,184,.09)" _hover={{ bg: "rgba(234,197,62,.055)" }} transition="background .16s ease">
                        <Td py={3.5} color="#8FA4B7" fontSize="xs" borderColor="rgba(126,157,184,.09)">{player.id}</Td>
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)">
                          <HStack spacing={3} minW={0}>
                            <Avatar name={player.nickname || "Jogador"} size="sm" bg="linear-gradient(145deg, #274763, #12283B)" color="#D6E2EC" border="1px solid rgba(160,185,205,.25)" />
                            <Text color="#F0F4F7" fontSize="sm" fontWeight="600" noOfLines={1}>{player.nickname || "—"}</Text>
                          </HStack>
                        </Td>
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)">
                          {player.role ? <Badge px={2.5} py={1} borderRadius="6px" fontSize="10px" letterSpacing=".04em" color={roleKey === "captain" ? "#F7DC74" : roleKey === "player" ? "#83C8FA" : "#C3D0DB"} bg={roleKey === "captain" ? "rgba(234,197,62,.13)" : roleKey === "player" ? "rgba(68,158,225,.14)" : "rgba(148,163,179,.12)"} border="1px solid" borderColor={roleKey === "captain" ? "rgba(234,197,62,.3)" : roleKey === "player" ? "rgba(68,158,225,.3)" : "rgba(148,163,179,.2)"}>{getRoleLabel(player.role)}</Badge> : <Text color="#71869A">—</Text>}
                        </Td>
                        <Td py={3.5} color="#AFC0CF" fontSize="sm" borderColor="rgba(126,157,184,.09)">{getPosition(player) || "—"}</Td>
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)">
                          {linkedTeam ? (
                            <HStack spacing={2.5} minW={0}>
                              {linkedTeam.logo && <Image src={linkedTeam.logo} alt={`Escudo ${linkedTeam.name || "do time"}`} boxSize="30px" objectFit="contain" borderRadius="full" bg="rgba(255,255,255,.06)" p="2px" flexShrink={0} />}
                              <Text color="#D5E0E8" fontSize="sm" noOfLines={1}>{linkedTeam.name || `Time ${linkedTeam.id}`}</Text>
                            </HStack>
                          ) : hasTeamLink ? (
                            <Text color="#AFC0CF" fontSize="sm" noOfLines={1}>Time {player.team_id}</Text>
                          ) : <Text color="#8296A9" fontSize="sm">Sem time</Text>}
                        </Td>
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)">
                          {player.user_id !== undefined && player.user_id !== null ? (
                            <Box minW={0}>
                              <Text color="#D5E0E8" fontSize="sm" fontWeight="600" noOfLines={1}>{linkedUser?.name || "Usuário não encontrado"}</Text>
                              <Text color="#8296A9" fontSize="xs">ID {player.user_id}</Text>
                            </Box>
                          ) : <Text color="#8296A9" fontSize="sm">Sem usuário vinculado</Text>}
                        </Td>
                        <Td py={3.5} color="#AFC0CF" fontSize="xs" whiteSpace="nowrap" borderColor="rgba(126,157,184,.09)">{formatCreatedAt(player.created_at || player.createdAt)}</Td>
                        <Td py={3.5} borderColor="rgba(126,157,184,.09)">
                          <Button leftIcon={<FiEdit2 />} size="sm" variant="outline" color="#D4DEE6" borderColor="rgba(148,163,179,.24)" borderRadius="8px" fontSize="xs" onClick={() => { setSelectedPlayer(player); onEditOpen(); }} _hover={{ color: GOLD, borderColor: "rgba(234,197,62,.55)", bg: "rgba(234,197,62,.06)" }}>Editar</Button>
                        </Td>
                      </Tr>
                    );
                  })}
                  {visiblePlayers.length === 0 && <Tr><Td colSpan={8} py={12} textAlign="center" borderColor="rgba(126,157,184,.09)"><VStack spacing={2}><Icon as={FiUsers} boxSize={6} color="#657B90" /><Text color="#AFC0CF" fontSize="sm">Nenhum jogador encontrado com esses filtros.</Text></VStack></Td></Tr>}
                </Tbody>
              </Table>
            )}
          </Box>

          {!loading && (
            <Flex direction={{ base: "column", sm: "row" }} align={{ base: "flex-start", sm: "center" }} justify="space-between" gap={3} px={{ base: 4, md: 5 }} py={4} borderTop="1px solid rgba(126,157,184,.13)">
              <Text color="#8296A9" fontSize="xs" fontFamily="'Inter', sans-serif">Exibindo <Text as="span" color="#DCE5EC" fontWeight="600">{firstVisible}–{lastVisible}</Text> de <Text as="span" color="#DCE5EC" fontWeight="600">{filteredPlayers.length}</Text> jogadores</Text>
              <HStack spacing={2}>
                <Button size="xs" variant="outline" color="#AFC0CF" borderColor="rgba(148,163,179,.2)" isDisabled={page <= 1} onClick={() => setPage((current) => current - 1)} _hover={{ borderColor: "rgba(234,197,62,.45)", color: GOLD }}>Anterior</Button>
                <Text minW="58px" textAlign="center" color="#AFC0CF" fontSize="xs">{page} / {pageCount}</Text>
                <Button size="xs" variant="outline" color="#AFC0CF" borderColor="rgba(148,163,179,.2)" isDisabled={page >= pageCount} onClick={() => setPage((current) => current + 1)} _hover={{ borderColor: "rgba(234,197,62,.45)", color: GOLD }}>Próxima</Button>
              </HStack>
            </Flex>
          )}
        </Box>

        <AddPlayerModal isOpen={isAddModalOpen} onClose={onAddClose} newPlayer={newPlayer} users={users} setNewPlayer={setNewPlayer} handleAddSave={handleAddSave} />
        <EditPlayerModal isOpen={isEditModalOpen} onClose={onEditClose} selectedPlayer={selectedPlayer} users={users} setSelectedPlayer={setSelectedPlayer} handleSave={handleSave} onDeleteAlertOpen={onDeleteAlertOpen} />
        <DeletePlayerAlert isOpen={isDeleteAlertOpen} onClose={onDeleteAlertClose} cancelRef={cancelRef} handleDelete={handleDelete} playerName={selectedPlayer?.nickname} />
      </Box>
    </Sidebar>
  );
};

export default PlayersList;
