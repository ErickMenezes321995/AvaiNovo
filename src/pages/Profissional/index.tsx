import React, { FC, useEffect, useState } from "react";
import {
  Box,
  Container,
  Flex,
  Heading,
  Text,
  Button,
  VStack,
  HStack,
  SimpleGrid,
  Card,
  CardBody,
  Image,
  Icon,
  Badge,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Spinner,
  useToast,
  useColorModeValue,
} from "@chakra-ui/react";
import { 
  FaUsers, 
  FaGamepad, 
  FaTrophy, 
  FaUserCircle, 
  FaCalendarAlt,
  FaChartLine,
  FaShieldAlt,
  FaStar,
  FaCrown,
  FaArrowRight,
  FaSearch,
  FaTimes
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

const PlayersPage: FC = () => {
  const navigate = useNavigate();
  const toast = useToast();

  // Cores do tema Avaí
  const azulAvaí = "#006CB5";
  const verdeAvaí = "#ddda10";
  const branco = "#FFFFFF";
  const cinzaEscuro = "#1A202C";

  // Estados
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [searchPlayers, setSearchPlayers] = useState<string>("");
  const [loadingPlayers, setLoadingPlayers] = useState<boolean>(true);
  const [selectedPosition, setSelectedPosition] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("rating");

  // Buscar dados
  useEffect(() => {
    const fetchPlayers = async () => {
      setLoadingPlayers(true);
      try {
        const response = await axios.get("http://localhost:3001/api/gamer");
        const playersWithRatings = response.data.map((player: Player) => ({
          ...player,
          rating: Math.floor(Math.random() * 5) + 1
        }));
        setPlayers(playersWithRatings);
      } catch (error) {
        console.error("Erro ao buscar jogadores:", error);
        toast({
          title: "Erro ao carregar jogadores",
          status: "error",
          duration: 3000,
        });
      } finally {
        setLoadingPlayers(false);
      }
    };

    const fetchTeams = async () => {
      try {
        const response = await axios.get("http://localhost:3001/api/teams");
        setTeams(response.data);
      } catch (error) {
        console.error("Erro ao buscar times:", error);
      }
    };

    fetchPlayers();
    fetchTeams();
  }, []);

  // Funções auxiliares
  const clearSearch = () => setSearchPlayers("");

  const getPositionIcon = (position: string) => {
    switch(position.toLowerCase()) {
      case "atacante": return FaCrown;
      case "meio-campo": return FaStar;
      case "defesa": return FaShieldAlt;
      default: return GiSoccerKick;
    }
  };

  const getPositionColor = (position: string) => {
    switch(position.toLowerCase()) {
      case "atacante": return "#FFD700";
      case "meio-campo": return "#00D2FF";
      case "defesa": return "#00FF9D";
      default: return azulAvaí;
    }
  };

  const getTeamName = (teamId: number) => {
    const team = teams.find(t => t.id === teamId);
    return team ? team.name : "Sem time";
  };

  const getTeamLogo = (teamId: number) => {
    const team = teams.find(t => t.id === teamId);
    return team ? team.logo : "";
  };

  // Filtros e ordenação
  const filteredPlayers = players.filter((player) => {
    const matchesSearch = player.nickname.toLowerCase().includes(searchPlayers.toLowerCase()) ||
      (player.nome_completo && player.nome_completo.toLowerCase().includes(searchPlayers.toLowerCase()));
    
    const matchesPosition = selectedPosition === "all" || 
      player.position.toLowerCase() === selectedPosition.toLowerCase();
    
    return matchesSearch && matchesPosition;
  });

  const sortedPlayers = [...filteredPlayers].sort((a, b) => {
    if (sortBy === "rating") {
      return (b.rating || 0) - (a.rating || 0);
    } else if (sortBy === "name") {
      return a.nickname.localeCompare(b.nickname);
    }
    return 0;
  });

  // Estatísticas
  const totalPlayers = players.length;
  const playersWithTeam = players.filter(p => p.team_id).length;
  const playersWithoutTeam = players.filter(p => !p.team_id).length;

  const positions = [
    { value: "all", label: "Todas Posições", color: azulAvaí, icon: FaUsers },
    { value: "atacante", label: "Atacantes", color: "#FFD700", icon: FaCrown },
    { value: "meio-campo", label: "Meio-Campo", color: "#00D2FF", icon: FaStar },
    { value: "defesa", label: "Defesa", color: "#00FF9D", icon: FaShieldAlt }
  ];

  const stats = [
    { number: `${totalPlayers}+`, label: "Jogadores Profissionais" },
    { number: `${playersWithTeam}+`, label: "Jogadores Contratados" },
    { number: `${playersWithoutTeam}+`, label: "Free Agents" },
    { number: "100+", label: "Títulos Conquistados" }
  ];

  return (
    <Box 
      minH="100vh" 
      bg="radial-gradient(ellipse at center, #0a0a2a 0%, #000000 70%)"
      color={branco}
      position="relative"
      overflow="hidden"
      marginTop="-120px"
      _before={{
        content: '""',
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: `
          radial-gradient(circle at 20% 30%, rgba(0, 108, 181, 0.15) 0%, transparent 25%),
          radial-gradient(circle at 80% 70%, rgba(221, 218, 16, 0.15) 0%, transparent 25%),
          radial-gradient(circle at 40% 80%, rgba(0, 108, 181, 0.1) 0%, transparent 25%)
        `,
        zIndex: 0
      }}
    >

      {/* Hero Section - Estilo HomePage */}
      <Box 
        position="relative"
        py={32}
        bg={`linear-gradient(135deg, ${azulAvaí} 0%, #00457E 100%)`}
        boxShadow="0 10px 30px rgba(0, 0, 0, 0.5)"
        _after={{
          content: '""',
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "4px",
          background: `linear-gradient(90deg, ${azulAvaí}, ${verdeAvaí})`,
          zIndex: 1
        }}
      >
        <Container maxW="container.xl" position="relative" zIndex={2} marginTop="20px">
          <Flex direction={{ base: "column", md: "row" }} align="center" gap={10}>
            <Box flex={1}>
              <Badge 
                bg={verdeAvaí} 
                color={cinzaEscuro} 
                px={4} 
                py={2} 
                borderRadius="full" 
                fontSize="lg"
                mb={6}
                boxShadow="0 0 15px rgba(221, 218, 38, 0.98)"
              >
                🎮 ELENCO PROFISSIONAL
              </Badge>
              
              <Heading 
                as="h1" 
                size="2xl" 
                mb={6} 
                fontWeight="800"
                textShadow="0 2px 10px rgba(226, 245, 59, 0.45)"
                bgGradient={`linear(to-r, ${branco}, ${verdeAvaí})`}
                bgClip="text"
              >
                NOSSO TIME DE E-SPORTS
              </Heading>
              
              <Text fontSize="xl" mb={8} opacity={0.9} maxW="600px">
                Conheça os talentosos jogadores que representam o Avaí Futebol Clube 
                nos principais campeonatos de eSports do cenário competitivo.
              </Text>
              
              <HStack spacing={4}>
                <Button
                  size="lg"
                  bg={verdeAvaí}
                  color={cinzaEscuro}
                  _hover={{ 
                    bg: branco,
                    transform: "translateY(-2px)",
                    boxShadow: "0 10px 25px rgba(255, 255, 255, 0.3)"
                  }}
                  rightIcon={<FaArrowRight />}
                  onClick={() => navigate("/Timesp")}
                  fontWeight="bold"
                >
                  Ver Times
                </Button>
                
                <Button
                  size="lg"
                  variant="outline"
                  color={branco}
                  borderColor={branco}
                  _hover={{ 
                    bg: "rgba(255, 255, 255, 0.1)",
                    transform: "translateY(-2px)"
                  }}
                  onClick={() => navigate("/torneio")}
                >
                  Ver Competições
                </Button>
              </HStack>
            </Box>
            
            <Box flex={1} textAlign="center">
              <Image
                src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=600"
                alt="Jogadores Avaí E-Sports"
                borderRadius="2xl"
                boxShadow="0 20px 40px rgba(0, 0, 0, 0.6)"
                border={`4px solid ${verdeAvaí}`}
              />
            </Box>
          </Flex>
        </Container>
      </Box>

      {/* Stats Section */}
      <Box py={16} position="relative" zIndex={1}>
        <Container maxW="container.xl">
          <SimpleGrid columns={{ base: 2, md: 4 }} spacing={8}>
            {stats.map((stat, index) => (
              <Box key={index} textAlign="center">
                <Text 
                  fontSize="4xl" 
                  fontWeight="bold" 
                  color={verdeAvaí}
                  mb={2}
                >
                  {stat.number}
                </Text>
                <Text color={branco} opacity={0.8}>{stat.label}</Text>
              </Box>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      {/* Filtros e Pesquisa */}
      <Box py={8} position="relative" zIndex={1}>
        <Container maxW="container.xl">
          <Card
            bg="linear-gradient(135deg, #1a1a4a 0%, #2d2d5a 100%)"
            color={branco}
            borderRadius="2xl"
            boxShadow="0 10px 30px rgba(0, 0, 0, 0.5)"
            border="1px solid"
            borderColor="rgba(255, 255, 255, 0.1)"
            mb={8}
          >
            <CardBody p={8}>
              <VStack spacing={6} align="stretch">
                <Heading size="md" color={verdeAvaí}>
                  <Icon as={FaSearch} mr={2} />
                  ENCONTRE SEU JOGADOR FAVORITO
                </Heading>
                
                <InputGroup size="lg">
                  <InputLeftElement pointerEvents="none" color="gray.500">
                    <Icon as={FaSearch} />
                  </InputLeftElement>
                  <Input
                    type="text"
                    placeholder="Digite o nome ou apelido do jogador..."
                    value={searchPlayers}
                    onChange={(e) => setSearchPlayers(e.target.value)}
                    bg="rgba(255, 255, 255, 0.05)"
                    borderColor="rgba(255, 255, 255, 0.1)"
                    color="white"
                    _placeholder={{ color: "gray.500" }}
                    _hover={{ borderColor: azulAvaí }}
                    _focus={{ 
                      borderColor: azulAvaí, 
                      boxShadow: `0 0 0 2px ${azulAvaí}40`,
                      bg: "rgba(0, 108, 181, 0.05)"
                    }}
                  />
                  {searchPlayers && (
                    <InputRightElement>
                      <Button size="sm" onClick={clearSearch} variant="ghost" color="gray.500">
                        <Icon as={FaTimes} />
                      </Button>
                    </InputRightElement>
                  )}
                </InputGroup>

                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                  <Box>
                    <Text fontWeight="bold" color={azulAvaí} mb={3} fontSize="sm">
                      FILTRAR POR POSIÇÃO:
                    </Text>
                    <HStack spacing={2} flexWrap="wrap">
                      {positions.map((pos) => (
                        <Button
                          key={pos.value}
                          size="sm"
                          leftIcon={<Icon as={pos.icon} />}
                          bg={selectedPosition === pos.value ? pos.color : "rgba(255, 255, 255, 0.1)"}
                          color={selectedPosition === pos.value ? "black" : "white"}
                          border="1px solid"
                          borderColor={selectedPosition === pos.value ? pos.color : "rgba(255, 255, 255, 0.2)"}
                          _hover={{
                            bg: pos.color,
                            color: "black",
                            transform: "translateY(-2px)",
                            boxShadow: `0 0 15px ${pos.color}`
                          }}
                          onClick={() => setSelectedPosition(pos.value)}
                          transition="all 0.2s"
                        >
                          {pos.label}
                        </Button>
                      ))}
                    </HStack>
                  </Box>

                  <Box>
                    <Text fontWeight="bold" color={azulAvaí} mb={3} fontSize="sm">
                      ORDENAR POR:
                    </Text>
                    <HStack spacing={2}>
                      <Button
                        size="sm"
                        bg={sortBy === "rating" ? verdeAvaí : "rgba(255, 255, 255, 0.1)"}
                        color={sortBy === "rating" ? "black" : "white"}
                        border="1px solid"
                        borderColor={sortBy === "rating" ? verdeAvaí : "rgba(255, 255, 255, 0.2)"}
                        _hover={{
                          bg: verdeAvaí,
                          color: "black",
                          transform: "translateY(-2px)",
                          boxShadow: `0 0 15px ${verdeAvaí}`
                        }}
                        onClick={() => setSortBy("rating")}
                        transition="all 0.2s"
                      >
                        Melhor Avaliação
                      </Button>
                      <Button
                        size="sm"
                        bg={sortBy === "name" ? verdeAvaí : "rgba(255, 255, 255, 0.1)"}
                        color={sortBy === "name" ? "black" : "white"}
                        border="1px solid"
                        borderColor={sortBy === "name" ? verdeAvaí : "rgba(255, 255, 255, 0.2)"}
                        _hover={{
                          bg: verdeAvaí,
                          color: "black",
                          transform: "translateY(-2px)",
                          boxShadow: `0 0 15px ${verdeAvaí}`
                        }}
                        onClick={() => setSortBy("name")}
                        transition="all 0.2s"
                      >
                        Ordem Alfabética
                      </Button>
                    </HStack>
                  </Box>
                </SimpleGrid>
              </VStack>
            </CardBody>
          </Card>

          {/* Lista de Jogadores */}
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
                <Text color="gray.400">Carregando jogadores...</Text>
              </VStack>
            </Flex>
          ) : (
            <>
              <Box textAlign="center" mb={8}>
                <Heading 
                  as="h2" 
                  size="lg" 
                  mb={2}
                  bgGradient={`linear(to-r, ${azulAvaí}, ${verdeAvaí})`}
                  bgClip="text"
                >
                  {sortedPlayers.length} JOGADORES ENCONTRADOS
                </Heading>
                <Text color="gray.400">
                  Clique em qualquer jogador para ver o perfil completo
                </Text>
              </Box>
              
              <SimpleGrid columns={{ base: 1, md: 2, lg: 3, xl: 4 }} spacing={6}>
                {sortedPlayers.map((player) => (
                  <Card
                    key={player.id}
                    bg="linear-gradient(135deg, #1a1a4a 0%, #2d2d5a 100%)"
                    color={branco}
                    borderRadius="2xl"
                    boxShadow="0 10px 30px rgba(0, 0, 0, 0.5)"
                    border="1px solid"
                    borderColor="rgba(255, 255, 255, 0.1)"
                    transition="all 0.3s ease"
                    _hover={{
                      transform: "translateY(-8px)",
                      boxShadow: `0 15px 35px ${getPositionColor(player.position)}40`,
                      borderColor: getPositionColor(player.position),
                      cursor: "pointer"
                    }}
                    onClick={() => {
                      window.location.href = `/Perfilproplayer/${player.id}`;
                    }}
                    position="relative"
                    overflow="hidden"
                    _before={{
                      content: '""',
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: "4px",
                      background: `linear-gradient(90deg, ${getPositionColor(player.position)}, ${azulAvaí})`,
                      zIndex: 1
                    }}
                  >
                    <CardBody p={6}>
                      <Flex align="center" mb={4}>
                        <Box position="relative" mr={4}>
                          <Image
                            src={player.avatar || "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?auto=format&fit=crop&q=80&w=200"}
                            alt={player.nickname}
                            boxSize="70px"
                            borderRadius="lg"
                            objectFit="cover"
                            border="2px solid"
                            borderColor={getPositionColor(player.position)}
                            boxShadow={`0 0 15px ${getPositionColor(player.position)}80`}
                          />
                          <Box
                            position="absolute"
                            bottom={-2}
                            right={-2}
                            bg={getPositionColor(player.position)}
                            color="black"
                            borderRadius="full"
                            p={1}
                            boxShadow="0 0 10px rgba(0, 0, 0, 0.5)"
                          >
                            <Icon as={getPositionIcon(player.position)} boxSize={3} />
                          </Box>
                        </Box>
                        
                        <Box flex="1">
                          <Text fontWeight="bold" color="white" fontSize="xl" noOfLines={1}>
                            {player.nickname}
                          </Text>
                          {player.nome_completo && (
                            <Text fontSize="sm" color="gray.400" noOfLines={1}>
                              {player.nome_completo}
                            </Text>
                          )}
                          <HStack spacing={0.5} mt={1}>
                            {[...Array(5)].map((_, i) => (
                              <Icon 
                                key={i}
                                as={FaStar} 
                                color={i < (player.rating || 0) ? "#FFD700" : "gray.600"} 
                                boxSize={3}
                              />
                            ))}
                          </HStack>
                        </Box>
                      </Flex>

                      <HStack mb={4} spacing={2} flexWrap="wrap">
                        <Badge 
                          bg="rgba(0, 0, 0, 0.4)"
                          color={getPositionColor(player.position)}
                          border="1px solid"
                          borderColor={getPositionColor(player.position)}
                          borderRadius="md"
                          px={2}
                          py={1}
                          fontSize="xs"
                          fontWeight="bold"
                        >
                          {player.position}
                        </Badge>
                        <Badge 
                          bg="rgba(0, 0, 0, 0.4)"
                          color={player.team_id ? "#00FF9D" : "#FF6B6B"}
                          border="1px solid"
                          borderColor={player.team_id ? "#00FF9D" : "#FF6B6B"}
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
                        <Flex align="center" mb={3} bg="rgba(255, 255, 255, 0.05)" p={2} borderRadius="md">
                          <Image
                            src={getTeamLogo(player.team_id)}
                            alt={getTeamName(player.team_id)}
                            boxSize="30px"
                            mr={2}
                            borderRadius="sm"
                            fallbackSrc="https://via.placeholder.com/30?text=Team"
                          />
                          <Text fontSize="sm" color="gray.300">
                            {getTeamName(player.team_id)}
                          </Text>
                        </Flex>
                      )}

                      <Text fontSize="sm" color="gray.400" mb={4}>
                        Função: <Text as="span" color="white">{player.role}</Text>
                      </Text>

                      <Button
                        size="sm"
                        w="full"
                        bg="rgba(0, 108, 181, 0.2)"
                        color="white"
                        border="1px solid"
                        borderColor="rgba(0, 108, 181, 0.5)"
                        _hover={{
                          bg: "rgba(0, 108, 181, 0.4)",
                          transform: "translateY(-2px)",
                          boxShadow: "0 5px 15px rgba(0, 108, 181, 0.3)"
                        }}
                        transition="all 0.2s"
                        rightIcon={<FaArrowRight />}
                      >
                        Ver Perfil Completo
                      </Button>
                    </CardBody>
                  </Card>
                ))}
              </SimpleGrid>
            </>
          )}

          {sortedPlayers.length === 0 && !loadingPlayers && (
            <Box textAlign="center" py={16} bg="linear-gradient(135deg, #1a1a4a 0%, #2d2d5a 100%)" borderRadius="2xl">
              <Icon as={FaSearch} color="gray.500" boxSize={12} mb={4} />
              <Text color="gray.500" fontSize="lg" mb={2}>
                Nenhum jogador encontrado
              </Text>
              <Text color="gray.400" fontSize="sm">
                {searchPlayers 
                  ? `Não encontramos resultados para "${searchPlayers}"`
                  : `Não há jogadores ${selectedPosition !== "all" ? `na posição ${selectedPosition}` : "disponíveis"}`}
              </Text>
            </Box>
          )}
        </Container>
      </Box>

      {/* CTA Section */}
      <Box 
        py={20} 
        bg={`linear-gradient(135deg, ${cinzaEscuro} 0%, #2D3748 100%)`}
        position="relative"
        _before={{
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "4px",
          background: `linear-gradient(90deg, ${azulAvaí}, ${verdeAvaí})`,
        }}
      >
        <Container maxW="container.lg" textAlign="center">
          <VStack spacing={6}>
            <Heading 
              as="h2" 
              size="xl"
              bgGradient={`linear(to-r, ${azulAvaí}, ${verdeAvaí})`}
              bgClip="text"
            >
              QUER FAZER PARTE DO NOSSO TIME?
            </Heading>
            
            <Text fontSize="lg" opacity={0.8} maxW="600px">
              Junte-se aos melhores jogadores do cenário competitivo e represente 
              o Avaí Futebol Clube nos principais torneios de eSports
            </Text>
            
            <HStack spacing={4} justify="center">
              <Button
                size="lg"
                bg={verdeAvaí}
                color={cinzaEscuro}
                _hover={{ 
                  bg: branco,
                  transform: "translateY(-2px)",
                  boxShadow: "0 10px 25px rgba(255, 255, 255, 0.3)"
                }}
                rightIcon={<FaArrowRight />}
                onClick={() => navigate("/torneio")}
                fontWeight="bold"
              >
                Ver Competições
              </Button>
              
              <Button
                size="lg"
                variant="outline"
                color={branco}
                borderColor={branco}
                _hover={{ 
                  bg: "rgba(255, 255, 255, 0.1)",
                  transform: "translateY(-2px)"
                }}
                onClick={() => navigate("/Timesp")}
              >
                Conhecer Times
              </Button>
            </HStack>
          </VStack>
        </Container>
      </Box>
    </Box>
  );
};

export default PlayersPage;