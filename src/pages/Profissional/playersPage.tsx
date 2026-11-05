import React, { FC, useEffect, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  Container,
  Flex,
  Heading,
  HStack,
  Icon,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  SimpleGrid,
  Spinner,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  FaArrowRight,
  FaCrown,
  FaGamepad,
  FaSearch,
  FaShieldAlt,
  FaStar,
  FaTimes,
  FaUsers,
} from "react-icons/fa";
import { GiSoccerKick } from "react-icons/gi";
import { useNavigate } from "react-router-dom";
import axios from "axios";

interface Player {
  id: number;
  created_at: string;
  nickname: string;
  role: string;
  position: string;
  user_id: number;
  team_id: number;
  nome_completo?: string;
  avatar?: string;
  rating?: number;
}

interface Team {
  id: number;
  name: string;
  logo: string;
}

const mockPlayers: Player[] = [
  { id: 1, created_at: "2025-01-01T00:00:00.000Z", nickname: "NOVA", role: "Finalização e pressão", position: "Atacante", user_id: 0, team_id: 1, rating: 5 },
  { id: 2, created_at: "2025-01-01T00:00:00.000Z", nickname: "RIFT", role: "Criação de jogadas", position: "Meio-campo", user_id: 0, team_id: 1, rating: 4 },
  { id: 3, created_at: "2025-01-01T00:00:00.000Z", nickname: "VANTAGE", role: "Leitura tática", position: "Defesa", user_id: 0, team_id: 2, rating: 4 },
  { id: 4, created_at: "2025-01-01T00:00:00.000Z", nickname: "BLAZE", role: "Velocidade ofensiva", position: "Atacante", user_id: 0, team_id: 2, rating: 5 },
  { id: 5, created_at: "2025-01-01T00:00:00.000Z", nickname: "KAIRO", role: "Distribuição de jogo", position: "Meio-campo", user_id: 0, team_id: 0, rating: 4 },
  { id: 6, created_at: "2025-01-01T00:00:00.000Z", nickname: "FALCON", role: "Cobertura defensiva", position: "Defesa", user_id: 0, team_id: 0, rating: 3 },
  { id: 7, created_at: "2025-01-01T00:00:00.000Z", nickname: "GHOST", role: "Pressão e recuperação", position: "Meio-campo", user_id: 0, team_id: 0, rating: 4 },
  { id: 8, created_at: "2025-01-01T00:00:00.000Z", nickname: "ORBIT", role: "Apoio ao ataque", position: "Atacante", user_id: 0, team_id: 0, rating: 3 },
];

const PlayersPage: FC = () => {
  const navigate = useNavigate();

  const azulAvaí = "#006CB5";
  const verdeAvaí = "#DDDA10";
  const branco = "#EAF2FA";
  const cinzaEscuro = "#091725";

  const players = mockPlayers;
  const [teams, setTeams] = useState<Team[]>([]);
  const [searchPlayers, setSearchPlayers] = useState("");
  const [selectedPosition, setSelectedPosition] = useState("all");
  const [sortBy, setSortBy] = useState("rating");
  const loadingPlayers = false;

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const response = await axios.get("https://app-esports-hub-api.onrender.com/api/team");
        setTeams(response.data);
      } catch (error) {
        console.error("Erro ao buscar times:", error);
      }
    };

    fetchTeams();
  }, []);

  const clearSearch = () => setSearchPlayers("");

  const getPositionIcon = (position: string) => {
    switch (position.toLowerCase()) {
      case "atacante":
        return FaCrown;
      case "meio-campo":
        return FaStar;
      case "defesa":
        return FaShieldAlt;
      default:
        return GiSoccerKick;
    }
  };

  const getPositionColor = (position: string) => {
    switch (position.toLowerCase()) {
      case "atacante":
        return verdeAvaí;
      case "meio-campo":
        return azulAvaí;
      case "defesa":
        return "#438CC2";
      default:
        return azulAvaí;
    }
  };

  const getTeamName = (teamId: number) => {
    const team = teams.find((teamItem) => teamItem.id === teamId);
    return team ? team.name : "Sem time";
  };

  const getTeamLogo = (teamId: number) => {
    const team = teams.find((teamItem) => teamItem.id === teamId);
    return team ? team.logo : "";
  };

  const filteredPlayers = players.filter((player) => {
    const searchTerm = searchPlayers.toLowerCase();
    const matchesSearch =
      player.nickname.toLowerCase().includes(searchTerm) ||
      (player.nome_completo?.toLowerCase().includes(searchTerm) ?? false);
    const matchesPosition =
      selectedPosition === "all" ||
      player.position.toLowerCase() === selectedPosition.toLowerCase();

    return matchesSearch && matchesPosition;
  });

  const sortedPlayers = [...filteredPlayers].sort((a, b) => {
    if (sortBy === "rating") {
      return (b.rating || 0) - (a.rating || 0);
    }
    if (sortBy === "name") {
      return a.nickname.localeCompare(b.nickname);
    }
    return 0;
  });

  const totalPlayers = players.length;
  const playersWithTeam = players.filter((player) => player.team_id).length;
  const playersWithoutTeam = players.filter((player) => !player.team_id).length;

  const positions = [
    { value: "all", label: "Todas as posições", color: azulAvaí, icon: FaUsers },
    { value: "atacante", label: "Atacantes", color: verdeAvaí, icon: FaCrown },
    { value: "meio-campo", label: "Meio-campo", color: azulAvaí, icon: FaStar },
    { value: "defesa", label: "Defesa", color: "#438CC2", icon: FaShieldAlt },
  ];

  const stats = [
    { number: totalPlayers + "+", label: "Jogadores profissionais" },
    { number: playersWithTeam + "+", label: "Jogadores contratados" },
    { number: playersWithoutTeam + "+", label: "Free agents" },
    { number: "100+", label: "Títulos conquistados" },
  ];

  return (
    <Box
      minH="100vh"
      bg="linear-gradient(180deg, #07101E 0%, #091729 60%, #060B12 100%)"
      color={branco}
      position="relative"
      overflow="hidden"
      marginTop="-120px"
      _before={{
        content: '""',
        position: "absolute",
        inset: 0,
        backgroundImage:
          "radial-gradient(circle at 20% 30%, rgba(0, 108, 181, 0.22) 0%, transparent 28%), radial-gradient(circle at 80% 70%, rgba(221, 218, 16, 0.08) 0%, transparent 25%), radial-gradient(circle at 40% 80%, rgba(0, 108, 181, 0.14) 0%, transparent 28%)",
        pointerEvents: "none",
      }}
    >
      <Box
        position="relative"
        pt={{ base: 28, md: 36 }}
        pb={{ base: 14, md: 20 }}
        bgGradient={"linear(125deg, #071A2C 0%, #0B3154 55%, " + azulAvaí + " 100%)"}
        boxShadow="0 18px 48px rgba(0, 0, 0, 0.28)"
        _after={{
          content: '""',
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "3px",
          background: "linear-gradient(90deg, " + azulAvaí + ", " + verdeAvaí + ")",
        }}
      >
        <Container maxW="container.xl" position="relative" zIndex={2} mt="20px">
          <Flex direction={{ base: "column", md: "row" }} align="center" gap={10}>
            <Box flex={1}>
              <Badge
                bg="rgba(221, 218, 16, 0.12)"
                color={verdeAvaí}
                border="1px solid"
                borderColor="rgba(221, 218, 16, 0.38)"
                px={3.5}
                py={1.5}
                borderRadius="full"
                fontSize="xs"
                fontWeight="bold"
                letterSpacing="0.12em"
                mb={5}
              >
                <Icon as={FaGamepad} mr={2} />
                ELENCO PROFISSIONAL
              </Badge>

              <Heading
                as="h1"
                fontSize={{ base: "4xl", md: "5xl" }}
                mb={6}
                fontWeight="800"
                bgGradient={"linear(to-r, " + branco + ", " + verdeAvaí + ")"}
                bgClip="text"
              >
                Nosso time de E-Sports
              </Heading>

              <Text fontSize="xl" mb={8} opacity={0.9} maxW="600px">
                Conheça os jogadores que representam o Avaí Futebol Clube nos
                principais campeonatos de eSports.
              </Text>

              <HStack spacing={4} flexWrap="wrap">
                <Button
                  size="lg"
                  bg={verdeAvaí}
                  color={cinzaEscuro}
                  borderRadius="lg"
                  _hover={{
                    bg: "#F0ED42",
                    transform: "translateY(-2px)",
                    boxShadow: "0 10px 25px rgba(221, 218, 16, 0.2)",
                  }}
                  rightIcon={<FaArrowRight />}
                  onClick={() => navigate("/Timesp")}
                  fontWeight="bold"
                  transition="all 180ms ease"
                >
                  Ver times
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  color={branco}
                  borderColor="rgba(234, 242, 250, 0.5)"
                  borderRadius="lg"
                  _hover={{
                    bg: "rgba(0, 108, 181, 0.24)",
                    borderColor: azulAvaí,
                    transform: "translateY(-2px)",
                  }}
                  onClick={() => navigate("/torneio")}
                  transition="all 180ms ease"
                >
                  Ver competições
                </Button>
              </HStack>
            </Box>

            <Box flex={1} textAlign="center" w="100%" maxW="560px">
              <Image
                src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=600"
                alt="Jogadores Avaí E-Sports"
                w="100%"
                maxH="360px"
                objectFit="cover"
                borderRadius="2xl"
                boxShadow="0 20px 44px rgba(0, 0, 0, 0.38)"
                border={"2px solid " + verdeAvaí}
              />
            </Box>
          </Flex>
        </Container>
      </Box>

      <Box py={{ base: 8, md: 10 }} position="relative" zIndex={1}>
        <Container maxW="container.xl">
          <SimpleGrid columns={{ base: 2, md: 4 }} spacing={{ base: 3, md: 5 }}>
            {stats.map((stat, index) => (
              <Box
                key={index}
                textAlign="center"
                p={{ base: 4, md: 5 }}
                bgGradient="linear(145deg, #006CB5 0%, #07518A 54%, #0B3153 100%)"
                border="1px solid"
                borderColor="rgba(134, 203, 245, 0.34)"
                borderTop="3px solid"
                borderTopColor={verdeAvaí}
                borderRadius="xl"
                boxShadow="0 14px 30px rgba(0, 57, 101, 0.24)"
              >
                <Text
                  fontSize={{ base: "2xl", md: "3xl" }}
                  fontWeight="800"
                  color={verdeAvaí}
                  mb={2}
                >
                  {stat.number}
                </Text>
                <Text color="#D7EAF6">{stat.label}</Text>
              </Box>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      <Box py={8} position="relative" zIndex={1}>
        <Container maxW="container.xl">
          <Card
            bg="linear-gradient(145deg, #0C1C2D 0%, #102B45 100%)"
            color={branco}
            borderRadius="2xl"
            boxShadow="0 18px 42px rgba(0, 0, 0, 0.28)"
            border="1px solid"
            borderColor="rgba(91, 174, 229, 0.28)"
            mb={8}
          >
            <CardBody p={{ base: 5, md: 8 }}>
              <VStack spacing={6} align="stretch">
                <Heading size="md" color={verdeAvaí} letterSpacing="-0.01em">
                  <Icon as={FaSearch} mr={2} />
                  Encontre seu jogador favorito
                </Heading>

                <InputGroup size="lg">
                  <InputLeftElement pointerEvents="none" color="#9FC7E1">
                    <Icon as={FaSearch} />
                  </InputLeftElement>
                  <Input
                    type="text"
                    placeholder="Digite o nome ou apelido do jogador..."
                    value={searchPlayers}
                    onChange={(event) => setSearchPlayers(event.target.value)}
                    bg="rgba(3, 16, 29, 0.68)"
                    borderColor="rgba(91, 174, 229, 0.28)"
                    color="white"
                    _placeholder={{ color: "#8299AB" }}
                    _hover={{ borderColor: azulAvaí }}
                    _focus={{
                      borderColor: azulAvaí,
                      boxShadow: "0 0 0 2px " + azulAvaí + "55",
                      bg: "rgba(0, 108, 181, 0.12)",
                    }}
                  />
                  {searchPlayers && (
                    <InputRightElement>
                      <Button
                        size="sm"
                        onClick={clearSearch}
                        variant="ghost"
                        color="#9FC7E1"
                        aria-label="Limpar busca"
                      >
                        <Icon as={FaTimes} />
                      </Button>
                    </InputRightElement>
                  )}
                </InputGroup>

                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                  <Box>
                    <Text fontWeight="bold" color="#9FC7E1" mb={3} fontSize="sm">
                      Filtrar por posição
                    </Text>
                    <HStack spacing={2} flexWrap="wrap">
                      {positions.map((position) => {
                        const isSelected = selectedPosition === position.value;
                        const textColor =
                          position.color === azulAvaí ? branco : cinzaEscuro;

                        return (
                          <Button
                            key={position.value}
                            size="sm"
                            leftIcon={<Icon as={position.icon} />}
                            bg={isSelected ? position.color : "rgba(0, 108, 181, 0.12)"}
                            color={isSelected ? textColor : "#C4D6E5"}
                            border="1px solid"
                            borderColor={isSelected ? position.color : "rgba(91, 174, 229, 0.28)"}
                            _hover={{
                              bg: position.color,
                              color: textColor,
                              transform: "translateY(-1px)",
                              boxShadow: "0 6px 14px " + position.color + "35",
                            }}
                            onClick={() => setSelectedPosition(position.value)}
                            transition="all 0.2s"
                          >
                            {position.label}
                          </Button>
                        );
                      })}
                    </HStack>
                  </Box>

                  <Box>
                    <Text fontWeight="bold" color="#9FC7E1" mb={3} fontSize="sm">
                      Ordenar por
                    </Text>
                    <HStack spacing={2} flexWrap="wrap">
                      <Button
                        size="sm"
                        bg={sortBy === "rating" ? verdeAvaí : "rgba(0, 108, 181, 0.12)"}
                        color={sortBy === "rating" ? cinzaEscuro : "#C4D6E5"}
                        border="1px solid"
                        borderColor={sortBy === "rating" ? verdeAvaí : "rgba(91, 174, 229, 0.28)"}
                        _hover={{
                          bg: "rgba(221, 218, 16, 0.88)",
                          color: cinzaEscuro,
                          transform: "translateY(-1px)",
                          boxShadow: "0 6px 14px rgba(221, 218, 16, 0.18)",
                        }}
                        onClick={() => setSortBy("rating")}
                        transition="all 0.2s"
                      >
                        Melhor avaliação
                      </Button>
                      <Button
                        size="sm"
                        bg={sortBy === "name" ? verdeAvaí : "rgba(0, 108, 181, 0.12)"}
                        color={sortBy === "name" ? cinzaEscuro : "#C4D6E5"}
                        border="1px solid"
                        borderColor={sortBy === "name" ? verdeAvaí : "rgba(91, 174, 229, 0.28)"}
                        _hover={{
                          bg: "rgba(221, 218, 16, 0.88)",
                          color: cinzaEscuro,
                          transform: "translateY(-1px)",
                          boxShadow: "0 6px 14px rgba(221, 218, 16, 0.18)",
                        }}
                        onClick={() => setSortBy("name")}
                        transition="all 0.2s"
                      >
                        Ordem alfabética
                      </Button>
                    </HStack>
                  </Box>
                </SimpleGrid>
              </VStack>
            </CardBody>
          </Card>

          {loadingPlayers ? (
            <Flex justify="center" py={20}>
              <VStack spacing={4}>
                <Spinner
                  size="xl"
                  color={azulAvaí}
                  thickness="4px"
                  emptyColor="rgba(0, 108, 181, 0.2)"
                  speed="0.8s"
                />
                <Text color="#AFC4D5">Carregando jogadores...</Text>
              </VStack>
            </Flex>
          ) : (
            <>
              <Box textAlign="center" mb={8}>
                <Heading
                  as="h2"
                  size="lg"
                  mb={2}
                  bgGradient={"linear(to-r, " + azulAvaí + ", " + verdeAvaí + ")"}
                  bgClip="text"
                >
                  {sortedPlayers.length} jogadores encontrados
                </Heading>
                <Text color="#AFC4D5">
                  Selecione um jogador para ver o perfil completo
                </Text>
              </Box>

              <SimpleGrid columns={{ base: 1, md: 2, lg: 3, xl: 4 }} spacing={5}>
                {sortedPlayers.map((player) => {
                  const positionColor = getPositionColor(player.position);

                  return (
                    <Card
                      key={player.id}
                      bg="linear-gradient(145deg, #0C1C2D 0%, #102B45 100%)"
                      color={branco}
                      borderRadius="xl"
                      boxShadow="0 16px 38px rgba(0, 0, 0, 0.28)"
                      border="1px solid"
                      borderColor="rgba(91, 174, 229, 0.22)"
                      transition="all 0.2s ease"
                      _hover={{
                        transform: "translateY(-4px)",
                        boxShadow: "0 18px 38px " + positionColor + "30",
                        borderColor: positionColor,
                        cursor: "pointer",
                      }}
                      onClick={() => {
                        window.location.href = "/Perfilproplayer/" + player.id;
                      }}
                      position="relative"
                      overflow="hidden"
                      _before={{
                        content: '""',
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height: "3px",
                        background: "linear-gradient(90deg, " + positionColor + ", " + azulAvaí + ")",
                        zIndex: 1,
                      }}
                    >
                      <CardBody p={5}>
                        <Flex align="center" mb={4}>
                          <Box position="relative" mr={4} flexShrink={0}>
                            <Image
                              src={
                                player.avatar ||
                                "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?auto=format&fit=crop&q=80&w=200"
                              }
                              alt={player.nickname}
                              boxSize="70px"
                              borderRadius="lg"
                              objectFit="cover"
                              border="2px solid"
                              borderColor={positionColor}
                              boxShadow={"0 0 12px " + positionColor + "45"}
                            />
                            <Box
                              position="absolute"
                              bottom={-2}
                              right={-2}
                              bg={positionColor}
                              color={cinzaEscuro}
                              borderRadius="full"
                              p={1}
                              boxShadow="0 0 10px rgba(0, 0, 0, 0.5)"
                            >
                              <Icon as={getPositionIcon(player.position)} boxSize={3} />
                            </Box>
                          </Box>

                          <Box flex="1" minW={0}>
                            <Text fontWeight="bold" color="white" fontSize="xl" noOfLines={1}>
                              {player.nickname}
                            </Text>
                            {player.nome_completo && (
                              <Text fontSize="sm" color="#AFC4D5" noOfLines={1}>
                                {player.nome_completo}
                              </Text>
                            )}
                            <HStack spacing={0.5} mt={1}>
                              {[...Array(5)].map((_, index) => (
                                <Icon
                                  key={index}
                                  as={FaStar}
                                  color={index < (player.rating || 0) ? verdeAvaí : "#31516B"}
                                  boxSize={3}
                                />
                              ))}
                            </HStack>
                          </Box>
                        </Flex>

                        <HStack mb={4} spacing={2} flexWrap="wrap">
                          <Badge
                            bg="rgba(0, 108, 181, 0.14)"
                            color={positionColor}
                            border="1px solid"
                            borderColor={positionColor}
                            borderRadius="md"
                            px={2}
                            py={1}
                            fontSize="xs"
                            fontWeight="bold"
                          >
                            {player.position}
                          </Badge>
                          <Badge
                            bg={player.team_id ? "rgba(221, 218, 16, 0.12)" : "rgba(0, 108, 181, 0.14)"}
                            color={player.team_id ? verdeAvaí : "#9FC7E1"}
                            border="1px solid"
                            borderColor={player.team_id ? "rgba(221, 218, 16, 0.42)" : "rgba(91, 174, 229, 0.32)"}
                            borderRadius="md"
                            px={2}
                            py={1}
                            fontSize="xs"
                            fontWeight="bold"
                          >
                            {player.team_id ? "CONTRATADO" : "FREE AGENT"}
                          </Badge>
                        </HStack>

                        {player.team_id && (
                          <Flex
                            align="center"
                            mb={3}
                            bg="rgba(0, 108, 181, 0.12)"
                            p={2}
                            borderRadius="md"
                          >
                            <Image
                              src={getTeamLogo(player.team_id)}
                              alt={getTeamName(player.team_id)}
                              boxSize="30px"
                              mr={2}
                              borderRadius="sm"
                              fallbackSrc="https://via.placeholder.com/30?text=Team"
                            />
                            <Text fontSize="sm" color="#D0E2EF">
                              {getTeamName(player.team_id)}
                            </Text>
                          </Flex>
                        )}

                        <Text fontSize="sm" color="#AFC4D5" mb={4}>
                          Função: <Text as="span" color={branco}>{player.role}</Text>
                        </Text>

                        <Button
                          size="sm"
                          w="full"
                          bg="rgba(0, 108, 181, 0.3)"
                          color={branco}
                          border="1px solid"
                          borderColor="rgba(91, 174, 229, 0.44)"
                          _hover={{
                            bg: "rgba(0, 108, 181, 0.55)",
                            transform: "translateY(-1px)",
                            boxShadow: "0 8px 18px rgba(0, 108, 181, 0.25)",
                          }}
                          transition="all 0.2s"
                          rightIcon={<FaArrowRight />}
                        >
                          Ver perfil completo
                        </Button>
                      </CardBody>
                    </Card>
                  );
                })}
              </SimpleGrid>
            </>
          )}

          {sortedPlayers.length === 0 && !loadingPlayers && (
            <Box
              textAlign="center"
              py={16}
              bg="linear-gradient(145deg, #0C1C2D 0%, #102B45 100%)"
              border="1px solid"
              borderColor="rgba(91, 174, 229, 0.24)"
              borderRadius="2xl"
            >
              <Icon as={FaSearch} color={azulAvaí} boxSize={12} mb={4} />
              <Text color="#D7EAF6" fontSize="lg" mb={2}>
                Nenhum jogador encontrado
              </Text>
              <Text color="#AFC4D5" fontSize="sm">
                {searchPlayers
                  ? 'Não encontramos resultados para "' + searchPlayers + '"'
                  : "Não há jogadores " +
                    (selectedPosition !== "all"
                      ? "na posição " + selectedPosition
                      : "disponíveis")}
              </Text>
            </Box>
          )}
        </Container>
      </Box>

      <Box
        py={{ base: 14, md: 18 }}
        bgGradient="linear(125deg, #071A2C 0%, #0B3154 58%, #064B7A 100%)"
        position="relative"
        _before={{
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "3px",
          background: "linear-gradient(90deg, " + azulAvaí + ", " + verdeAvaí + ")",
        }}
      >
        <Container maxW="container.lg" textAlign="center">
          <VStack spacing={6}>
            <Heading
              as="h2"
              size="xl"
              bgGradient={"linear(to-r, " + azulAvaí + ", " + verdeAvaí + ")"}
              bgClip="text"
            >
              Quer fazer parte do nosso time?
            </Heading>

            <Text fontSize="lg" color="#D0E2EF" maxW="600px">
              Junte-se aos jogadores do cenário competitivo e represente o Avaí
              Futebol Clube nos principais torneios de eSports.
            </Text>

            <HStack spacing={4} justify="center" flexWrap="wrap">
              <Button
                size="lg"
                bg={verdeAvaí}
                color={cinzaEscuro}
                borderRadius="lg"
                _hover={{
                  bg: "#F0ED42",
                  transform: "translateY(-2px)",
                  boxShadow: "0 10px 25px rgba(221, 218, 16, 0.2)",
                }}
                rightIcon={<FaArrowRight />}
                onClick={() => navigate("/torneio")}
                fontWeight="bold"
                transition="all 180ms ease"
              >
                Ver competições
              </Button>

              <Button
                size="lg"
                variant="outline"
                color={branco}
                borderColor="rgba(134, 203, 245, 0.55)"
                borderRadius="lg"
                _hover={{
                  bg: "rgba(0, 108, 181, 0.24)",
                  borderColor: azulAvaí,
                  transform: "translateY(-2px)",
                }}
                onClick={() => navigate("/Timesp")}
                transition="all 180ms ease"
              >
                Conhecer times
              </Button>
            </HStack>
          </VStack>
        </Container>
      </Box>
    </Box>
  );
};

export default PlayersPage;
