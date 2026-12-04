import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Icon,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  SimpleGrid,
  Spinner,
  Stack,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  FiAward,
  FiCalendar,
  FiChevronRight,
  FiClock,
  FiMonitor,
  FiRefreshCw,
  FiShield,
  FiSearch,
} from "react-icons/fi";
import { FaGamepad } from "react-icons/fa";
import { Link as RouterLink } from "react-router-dom";
import { api, isAxiosError } from "../../API";
import SidebarGamer from "../../components/Sidebar/sidebarGamer";
import { useAuth } from "../../Context/AuthContext";
import {
  getTournamentCategory,
  type Tournament,
} from "../Campeonatos/Campeonatos";

type TournamentFilter = "todos" | "abertos" | "andamento" | "finalizados";

const normalizeStatus = (status = "") =>
  status
    .trim()
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[_-]/g, " ");

const isFinished = (status: string) =>
  ["encerrado", "encerrada", "finalizado", "finalizada", "finished", "completed"].includes(
    normalizeStatus(status)
  );

const isOpenForRegistration = (tournament: Tournament) =>
  getTournamentCategory(tournament.status) === "ativos";

const formatDate = (value?: string) => {
  if (!value) return "Data a definir";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "Data a definir";
  return new Intl.DateTimeFormat("pt-BR").format(date);
};

const getLoadErrorMessage = (error: unknown) => {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (status === 401) {
      return "A API recusou a autenticação (HTTP 401). Entre novamente e tente carregar os torneios.";
    }
    if (status === 403) {
      return "A API não autorizou o acesso aos torneios (HTTP 403).";
    }
    if (status) return `A API respondeu com erro HTTP ${status} ao carregar os torneios.`;
    return "Não foi possível alcançar a API. Verifique a conexão e a configuração de CORS.";
  }

  if (error instanceof Error && error.message) return error.message;
  return "Ocorreu um erro inesperado ao carregar os torneios.";
};

const getStatusColors = (status: string) => {
  if (getTournamentCategory(status) === "ativos") {
    return { color: "#6EE7B7", bg: "rgba(49, 196, 141, 0.12)", border: "rgba(49, 196, 141, 0.3)" };
  }
  if (getTournamentCategory(status) === "andamento") {
    return { color: "#65CFFF", bg: "rgba(28, 168, 255, 0.12)", border: "rgba(28, 168, 255, 0.32)" };
  }
  if (isFinished(status)) {
    return { color: "#B9C4CE", bg: "rgba(148, 163, 179, 0.1)", border: "rgba(148, 163, 179, 0.18)" };
  }
  return { color: "#DCE5EC", bg: "rgba(255, 255, 255, 0.07)", border: "rgba(255, 255, 255, 0.12)" };
};

const TournamentCard = ({ tournament }: { tournament: Tournament }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc = tournament.image || tournament.logo;
  const status = tournament.status || "Status não informado";
  const statusColors = getStatusColors(tournament.status);
  const canRegister = isOpenForRegistration(tournament);

  return (
    <Box
      as="article"
      position="relative"
      display="flex"
      flexDirection="column"
      h="100%"
      minW={0}
      overflow="hidden"
      bg="linear-gradient(145deg, #0C2034 0%, #07111D 58%, #050B13 100%)"
      border="1px solid rgba(39, 157, 255, 0.42)"
      borderRadius="20px"
      boxShadow="0 12px 30px rgba(0, 0, 0, 0.28), 0 0 16px rgba(0, 128, 255, 0.1)"
      transition="transform 220ms ease, border-color 220ms ease, box-shadow 220ms ease"
      _hover={{
        transform: "translateY(-5px)",
        borderColor: "rgba(63, 177, 255, 0.8)",
        boxShadow: "0 18px 36px rgba(0, 0, 0, 0.38), 0 0 25px rgba(0, 128, 255, 0.22)",
      }}
    >
      <Flex
        position="relative"
        overflow="hidden"
        minH="136px"
        align="center"
        px={4}
        py={4}
        bg="linear-gradient(115deg, rgba(7, 17, 29, 0.98) 0%, rgba(13, 39, 63, 0.96) 66%, rgba(7, 17, 29, 0.9) 100%)"
        borderBottom="1px solid rgba(42, 151, 230, 0.2)"
      >
        <Box
          position="absolute"
          top="-32px"
          right="-28px"
          w="170px"
          h="170px"
          borderRadius="full"
          bg="radial-gradient(circle, rgba(0, 140, 255, 0.32) 0%, rgba(0, 109, 220, 0.12) 42%, transparent 72%)"
          filter="blur(5px)"
          pointerEvents="none"
        />
        <Image
          src={`${process.env.PUBLIC_URL}assets/images/controle-ps5.png`}
          alt=""
          aria-hidden="true"
          position="absolute"
          right="-22px"
          bottom="-38px"
          w="155px"
          h="130px"
          objectFit="contain"
          opacity={0.3}
          filter="drop-shadow(0 0 16px rgba(0, 137, 255, 0.85))"
          pointerEvents="none"
        />
        <Flex position="relative" zIndex={1} align="flex-start" minW={0} w="100%" pr="76px" gap={2.5}>
          <Flex
            align="center"
            justify="center"
            w="2.75rem"
            h="2.75rem"
            mt="1px"
            flexShrink={0}
            bg="rgba(234, 197, 62, 0.1)"
            border="1px solid rgba(234, 197, 62, 0.22)"
            borderRadius="12px"
          >
            {imageSrc && !imageFailed ? (
              <Image
                src={imageSrc}
                alt={`Logo de ${tournament.description}`}
                w="100%"
                h="100%"
                p={1}
                objectFit="contain"
                onError={() => setImageFailed(true)}
              />
            ) : (
              <Icon as={FiAward} boxSize="1.35rem" color="#EAC53E" opacity={0.9} />
            )}
          </Flex>
          <Box minW={0}>
            <Heading
              as="h2"
              minW={0}
              color="#F4F7FA"
              fontSize="md"
              fontWeight="bold"
              lineHeight="1.3"
              noOfLines={2}
              title={tournament.description}
            >
              {tournament.description}
            </Heading>
            {tournament.type && (
              <Text mt={1.5} color="#9EB1C3" fontSize="xs" noOfLines={1}>
                Competição · {tournament.type}
              </Text>
            )}
          </Box>
        </Flex>
        <Badge
          position="absolute"
          top={3}
          right={3}
          zIndex={2}
          maxW="55%"
          overflow="hidden"
          textOverflow="ellipsis"
          whiteSpace="nowrap"
          px={2.5}
          py={1}
          color={statusColors.color}
          bg={statusColors.bg}
          border="1px solid"
          borderColor={statusColors.border}
          borderRadius="full"
          fontSize="10px"
          fontWeight="700"
          letterSpacing="0.04em"
          textTransform="uppercase"
        >
          {status}
        </Badge>
      </Flex>

      <Flex direction="column" flex="1" p={{ base: 4, sm: 4.5 }} gap={3}>
        {tournament.federation?.name && (
          <Flex
            align="center"
            minW={0}
            gap={2.5}
            px={3}
            py={2.5}
            bg="rgba(18, 23, 28, 0.78)"
            border="1px solid rgba(234, 197, 62, 0.28)"
            borderRadius="12px"
            aria-label={`Federação: ${tournament.federation.name}`}
          >
            <Flex
              align="center"
              justify="center"
              w="2rem"
              h="2rem"
              flexShrink={0}
              bg="rgba(234, 197, 62, 0.1)"
              borderRadius="9px"
            >
              <Icon as={FiShield} boxSize="1rem" color="#EAC53E" />
            </Flex>
            <Box minW={0}>
              <Text color="#B7A66B" fontSize="9px" fontWeight="bold" letterSpacing="0.1em" textTransform="uppercase">
                Federação
              </Text>
              <Text color="#F4F7FA" fontSize="sm" fontWeight="semibold" noOfLines={1} title={tournament.federation.name}>
                {tournament.federation.name}
              </Text>
            </Box>
          </Flex>
        )}

        <Flex
          direction={{ base: "column", sm: "row" }}
          minW={0}
          bg="rgba(8, 26, 43, 0.82)"
          border="1px solid rgba(55, 117, 164, 0.26)"
          borderRadius="14px"
          overflow="hidden"
        >
          <Box
            flex={1}
            minW={0}
            px={3}
            py={{ base: 2.5, sm: 3 }}
            borderBottom={{ base: "1px solid rgba(105, 142, 170, 0.16)", sm: "none" }}
            borderRight={{ base: "none", sm: "1px solid rgba(105, 142, 170, 0.2)" }}
          >
            <Flex align="center" gap={1.5} color="#94A9BA" mb={{ base: 0, sm: 1 }}>
              <Icon as={FaGamepad} boxSize="0.85rem" flexShrink={0} color="#3DAEFF" />
              <Text fontSize="10px" fontWeight="medium">Modalidade</Text>
            </Flex>
            <Text
              pl={{ base: "1.35rem", sm: 0 }}
              color="#F4F7FA"
              fontSize="xs"
              fontWeight="semibold"
              lineHeight="1.35"
              noOfLines={2}
              title={tournament.type || "Modalidade não informada"}
            >
              {tournament.type || "Modalidade não informada"}
            </Text>
          </Box>

          <Box
            flex={1}
            minW={0}
            px={3}
            py={{ base: 2.5, sm: 3 }}
            borderBottom={{ base: "1px solid rgba(105, 142, 170, 0.16)", sm: "none" }}
            borderRight={{ base: "none", sm: "1px solid rgba(105, 142, 170, 0.2)" }}
          >
            <Flex align="center" gap={1.5} color="#94A9BA" mb={{ base: 0, sm: 1 }}>
              <Icon as={FiMonitor} boxSize="0.85rem" flexShrink={0} color="#3DAEFF" />
              <Text fontSize="10px" fontWeight="medium">Plataforma</Text>
            </Flex>
            <Text
              pl={{ base: "1.35rem", sm: 0 }}
              color="#F4F7FA"
              fontSize="xs"
              fontWeight="semibold"
              lineHeight="1.35"
              noOfLines={2}
              title={tournament.platform || "Plataforma não informada"}
            >
              {tournament.platform || "Plataforma não informada"}
            </Text>
          </Box>

          <Box flex={1} minW={0} px={3} py={{ base: 2.5, sm: 3 }}>
            <Flex align="center" gap={1.5} color="#94A9BA" mb={{ base: 0, sm: 1 }}>
              <Icon as={FiCalendar} boxSize="0.85rem" flexShrink={0} color="#3DAEFF" />
              <Text fontSize="10px" fontWeight="medium">Período</Text>
            </Flex>
            <Text
              pl={{ base: "1.35rem", sm: 0 }}
              color="#F4F7FA"
              fontSize="xs"
              fontWeight="semibold"
              lineHeight="1.35"
              overflowWrap="anywhere"
              noOfLines={3}
              title={`${formatDate(tournament.start_date)} – ${formatDate(tournament.end_date)}`}
            >
              {formatDate(tournament.start_date)} – {formatDate(tournament.end_date)}
            </Text>
          </Box>
        </Flex>

        <SimpleGrid columns={canRegister ? 2 : 1} spacing={2} mt="auto" pt={1}>
          <Button
            as={RouterLink}
            to={`/chaveamento/${tournament.id}`}
            size="sm"
            h="2.5rem"
            color="#DCE5EC"
            bg="rgba(255, 255, 255, 0.035)"
            border="1px solid rgba(148, 163, 179, 0.24)"
            borderRadius="lg"
            rightIcon={<FiChevronRight />}
            _hover={{ bg: "rgba(255, 255, 255, 0.08)", borderColor: "rgba(234, 197, 62, 0.38)" }}
            _focusVisible={{ outline: "2px solid #EAC53E", outlineOffset: "2px" }}
          >
            Ver detalhes
          </Button>
          {canRegister && (
            <Button
              as={RouterLink}
              to={`/inscricao/${tournament.id}`}
              size="sm"
              h="2.5rem"
              color="#07111D"
              bg="#EAC53E"
              borderRadius="lg"
              fontWeight="bold"
              _hover={{ bg: "#F5D75E", transform: "translateY(-1px)" }}
              _focusVisible={{ outline: "2px solid #F5D75E", outlineOffset: "2px" }}
            >
              Inscrever-se
            </Button>
          )}
        </SimpleGrid>
      </Flex>
    </Box>
  );
};

const filterOptions: { id: TournamentFilter; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "abertos", label: "Inscrições abertas" },
  { id: "andamento", label: "Em andamento" },
  { id: "finalizados", label: "Finalizados" },
];

const TorneiosGamer = () => {
  const { token } = useAuth();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [filter, setFilter] = useState<TournamentFilter>("todos");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadTournaments = async () => {
      setLoading(true);
      setError(null);
      if (!token) {
        setTournaments([]);
        setError("Sua sessão não foi encontrada. Entre novamente para acessar os torneios.");
        setLoading(false);
        return;
      }

      try {
        const response = await api.get<Tournament[]>("/api/tournaments", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!Array.isArray(response.data)) {
          throw new Error("A API retornou um formato inesperado para a lista de torneios.");
        }
        if (!cancelled) setTournaments(response.data);
      } catch (loadError) {
        console.error("Erro ao carregar torneios do jogador:", loadError);
        if (!cancelled) {
          setTournaments([]);
          setError(getLoadErrorMessage(loadError));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadTournaments();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, token]);

  const filteredTournaments = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("pt-BR");
    return tournaments.filter((tournament) => {
      const statusCategory = getTournamentCategory(tournament.status);
      const matchesFilter =
        filter === "todos" ||
        (filter === "abertos" && statusCategory === "ativos") ||
        (filter === "andamento" && statusCategory === "andamento") ||
        (filter === "finalizados" && isFinished(tournament.status));
      const matchesSearch = tournament.description
        .toLocaleLowerCase("pt-BR")
        .includes(normalizedSearch);
      return matchesFilter && matchesSearch;
    });
  }, [filter, search, tournaments]);

  const filterCounts = useMemo(
    () => ({
      todos: tournaments.length,
      abertos: tournaments.filter(isOpenForRegistration).length,
      andamento: tournaments.filter(
        (tournament) => getTournamentCategory(tournament.status) === "andamento"
      ).length,
      finalizados: tournaments.filter((tournament) => isFinished(tournament.status)).length,
    }),
    [tournaments]
  );

  return (
    <SidebarGamer>
      <Box minW={0} color="white">
        <Box
          maxW="1240px"
          mx="auto"
          p={{ base: 4, sm: 5, lg: 7 }}
          bg="linear-gradient(145deg, rgba(17, 40, 59, 0.44), rgba(7, 17, 29, 0.3))"
          border="1px solid rgba(148, 163, 179, 0.14)"
          borderRadius={{ base: "2xl", md: "3xl" }}
        >
          <Flex align="center" gap={3.5} mb={{ base: 5, md: 6 }}>
            <Flex
              flexShrink={0}
              boxSize={{ base: "2.85rem", sm: "3.2rem" }}
              align="center"
              justify="center"
              color="#EAC53E"
              bg="rgba(234, 197, 62, 0.1)"
              border="1px solid rgba(234, 197, 62, 0.24)"
              borderRadius="xl"
            >
              <Icon as={FiAward} boxSize={{ base: "1.4rem", sm: "1.6rem" }} />
            </Flex>
            <Box minW={0}>
              <Heading color="white" fontSize={{ base: "xl", sm: "2xl", lg: "3xl" }} lineHeight="1.15">
                Explore os Torneios
              </Heading>
              <Text mt={1.5} color="#AAB8C5" fontSize={{ base: "sm", md: "md" }} lineHeight="1.5">
                Encontre sua próxima competição e entre na disputa
              </Text>
            </Box>
          </Flex>

          <Stack spacing={4} mb={5}>
            <SimpleGrid columns={{ base: 2, sm: 4 }} spacing={2}>
              {filterOptions.map((option) => {
                const selected = filter === option.id;
                return (
                  <Button
                    key={option.id}
                    minW={0}
                    h={{ base: "2.65rem", sm: "2.8rem" }}
                    px={{ base: 2, sm: 3 }}
                    whiteSpace="normal"
                    textAlign="center"
                    lineHeight="1.2"
                    fontSize={{ base: "xs", sm: "sm" }}
                    fontWeight={selected ? "bold" : "medium"}
                    color={selected ? "#07111D" : "#B8C5D1"}
                    bg={selected ? "#EAC53E" : "rgba(255, 255, 255, 0.035)"}
                    border="1px solid"
                    borderColor={selected ? "#EAC53E" : "rgba(148, 163, 179, 0.2)"}
                    borderRadius="lg"
                    onClick={() => setFilter(option.id)}
                    _hover={{
                      bg: selected ? "#F5D75E" : "rgba(234, 197, 62, 0.08)",
                      borderColor: "rgba(234, 197, 62, 0.58)",
                      color: selected ? "#07111D" : "white",
                    }}
                    _focusVisible={{ outline: "2px solid #EAC53E", outlineOffset: "2px" }}
                    aria-pressed={selected}
                  >
                    {option.label}
                    <Text as="span" ml={1} opacity={0.72}>
                      {filterCounts[option.id]}
                    </Text>
                  </Button>
                );
              })}
            </SimpleGrid>

            <InputGroup maxW={{ base: "100%", md: "26rem" }}>
              <InputLeftElement pointerEvents="none" h="full">
                <Icon as={FiSearch} color="#8291A1" />
              </InputLeftElement>
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar torneio pelo nome"
                color="white"
                bg="rgba(255, 255, 255, 0.035)"
                borderColor="rgba(148, 163, 179, 0.22)"
                borderRadius="xl"
                _placeholder={{ color: "#8291A1" }}
                _hover={{ borderColor: "rgba(234, 197, 62, 0.4)" }}
                _focus={{ borderColor: "#EAC53E", boxShadow: "0 0 0 1px #EAC53E" }}
                aria-label="Buscar torneios pelo nome"
              />
            </InputGroup>
          </Stack>

          {loading ? (
            <VStack minH="15rem" justify="center" spacing={3} color="#B8C5D1">
              <Spinner size="lg" thickness="3px" color="#EAC53E" />
              <Text fontSize="sm">Carregando torneios...</Text>
            </VStack>
          ) : error ? (
            <VStack minH="15rem" align="stretch" justify="center" spacing={4}>
              <Alert
                status="error"
                alignItems="flex-start"
                bg="rgba(180, 52, 52, 0.12)"
                color="#F2C5C5"
                border="1px solid rgba(248, 113, 113, 0.25)"
                borderRadius="xl"
              >
                <AlertIcon color="#F87171" mt={0.5} />
                <AlertDescription fontSize="sm" lineHeight="1.6">{error}</AlertDescription>
              </Alert>
              <Button
                alignSelf="flex-start"
                leftIcon={<FiRefreshCw />}
                color="#07111D"
                bg="#EAC53E"
                borderRadius="lg"
                onClick={() => setReloadKey((value) => value + 1)}
                _hover={{ bg: "#F5D75E" }}
              >
                Tentar novamente
              </Button>
            </VStack>
          ) : tournaments.length === 0 ? (
            <VStack minH="15rem" justify="center" spacing={3} textAlign="center">
              <Icon as={FiClock} boxSize="1.7rem" color="#EAC53E" />
              <Heading color="white" fontSize="md">Nenhum torneio disponível no momento</Heading>
              <Text maxW="28rem" color="#91A0AE" fontSize="sm" lineHeight="1.6">
                Quando novos campeonatos forem cadastrados, eles aparecerão aqui.
              </Text>
            </VStack>
          ) : filteredTournaments.length > 0 ? (
            <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={{ base: 3, md: 4 }}>
              {filteredTournaments.map((tournament) => (
                <TournamentCard key={tournament.id} tournament={tournament} />
              ))}
            </SimpleGrid>
          ) : (
            <VStack minH="13rem" justify="center" spacing={2} textAlign="center">
              <Icon as={FiSearch} boxSize="1.5rem" color="#8291A1" />
              <Heading color="white" fontSize="md">Nenhum torneio encontrado</Heading>
              <Text color="#91A0AE" fontSize="sm">
                Ajuste a pesquisa ou selecione outro filtro.
              </Text>
            </VStack>
          )}
        </Box>
      </Box>
    </SidebarGamer>
  );
};

export default TorneiosGamer;
