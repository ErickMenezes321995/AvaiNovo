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
  avatar?: string;
}

interface Team {
  id: number;
  name: string;
  logo: string;
  description?: string;
  created_at?: string;
}

const TeamsPage: FC = () => {
  const navigate = useNavigate();
  const toast = useToast();

  // Cores do tema Avaí
  const azulAvaí = "#006CB5";
  const verdeAvaí = "#ddda10";
  const branco = "#FFFFFF";
  const cinzaEscuro = "#1A202C";

  // Estados
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [searchTeams, setSearchTeams] = useState<string>("");
  const [loadingTeams, setLoadingTeams] = useState<boolean>(true);
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const [teamMembers, setTeamMembers] = useState<{
    [key: number]: Player[];
  }>({});
  const [loadingMembers, setLoadingMembers] = useState<boolean>(false);

  // Buscar dados
  useEffect(() => {
    const fetchData = async () => {
      setLoadingTeams(true);
      
      try {
        // Buscar times
        const [teamsResponse, playersResponse] = await Promise.all([
          axios.get("https://app-esports-hub-api.onrender.com/api/team"),
          axios.get("https://app-esports-hub-api.onrender.com/api/gamer")
        ]);

        setTeams(teamsResponse.data);
        setPlayers(playersResponse.data);
        
      } catch (error: any) {
        console.error("Erro ao buscar dados:", error);
        
        toast({
          title: "Erro de conexão",
          description: "Não foi possível carregar os dados dos times.",
          status: "error",
          duration: 5000,
          isClosable: true,
        });

        setTeams([
          {
            id: 1,
            name: "Avaí E-Sports Pro",
            logo: "https://via.placeholder.com/80/006CB5/FFFFFF?text=AVAI",
            description: "Time principal de eSports do Avaí FC"
          },
          {
            id: 2,
            name: "Avaí Academy",
            logo: "https://via.placeholder.com/80/ddda10/000000?text=ACAD",
            description: "Equipe de desenvolvimento de novos talentos"
          },
          {
            id: 3,
            name: "Leões da Ilha Gaming",
            logo: "https://via.placeholder.com/80/1A202C/FFFFFF?text=LEOES",
            description: "Time competitivo de múltiplos jogos"
          }
        ]);

        setPlayers([
          {
            id: 1,
            nickname: "AvaíPro1",
            role: "Capitão",
            position: "Atacante",
            user_id: 1,
            team_id: 1,
            created_at: new Date().toISOString()
          },
          {
            id: 2,
            nickname: "AvaíPro2",
            role: "Suporte",
            position: "Defesa",
            user_id: 2,
            team_id: 1,
            created_at: new Date().toISOString()
          }
        ]);

      } finally {
        setLoadingTeams(false);
      }
    };

    fetchData();
  }, []);

  const fetchTeamMembers = async (teamId: number) => {
    setLoadingMembers(true);
    try {
      const teamPlayers = players.filter(player => player.team_id === teamId);
      setTeamMembers((prev) => ({ ...prev, [teamId]: teamPlayers }));
      
    } catch (error) {
      console.error("Erro ao buscar membros do time:", error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os membros do time.",
        status: "error",
        duration: 3000,
      });
    } finally {
      setLoadingMembers(false);
    }
  };

  const handleTeamClick = async (teamId: number) => {
    if (selectedTeamId === teamId) {
      setSelectedTeamId(null);
      return;
    }
    setSelectedTeamId(teamId);
    
    if (!teamMembers[teamId]) {
      await fetchTeamMembers(teamId);
    }
  };

  const clearSearch = () => {
    setSearchTeams("");
  };

  const filteredTeams = teams.filter((team) =>
    team.name.toLowerCase().includes(searchTeams.toLowerCase())
  );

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

  const totalTeams = teams.length;
  const teamsWithPlayers = teams.filter(team => 
    players.some(player => player.team_id === team.id)
  ).length;
  const emptyTeams = teams.filter(team => 
    !players.some(player => player.team_id === team.id)
  ).length;

  const stats = [
    { number: `${totalTeams}+`, label: "Times Profissionais" },
    { number: `${teamsWithPlayers}+`, label: "Times Ativos" },
    { number: `${emptyTeams}+`, label: "Em Formação" },
    { number: "50+", label: "Jogadores Contratados" }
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
                🏆 TIMES OFICIAIS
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
                NOSSAS EQUIPES DE E-SPORTS
              </Heading>
              
              <Text fontSize="xl" mb={8} opacity={0.9} maxW="600px">
                Conheça todas as equipes competitivas do Avaí Futebol Clube. 
                Do time principal às academias, cada equipe representa nossa 
                paixão pelos eSports.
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
                  onClick={() => navigate("/profissional")}
                  fontWeight="bold"
                >
                  Ver Jogadores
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
                src="https://images.unsplash.com/photo-1511882150382-421056c89033?auto=format&fit=crop&q=80&w=600"
                alt="Times Avaí E-Sports"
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
                  ENCONTRE NOSSAS EQUIPES
                </Heading>
                
                <InputGroup size="lg">
                  <InputLeftElement pointerEvents="none" color="gray.500">
                    <Icon as={FaSearch} />
                  </InputLeftElement>
                  <Input
                    type="text"
                    placeholder="Digite o nome do time..."
                    value={searchTeams}
                    onChange={(e) => setSearchTeams(e.target.value)}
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
                  {searchTeams && (
                    <InputRightElement>
                      <Button size="sm" onClick={clearSearch} variant="ghost" color="gray.500">
                        <Icon as={FaTimes} />
                      </Button>
                    </InputRightElement>
                  )}
                </InputGroup>
              </VStack>
            </CardBody>
          </Card>

          {/* Seção de Times */}
          {loadingTeams ? (
            <Flex justify="center" py={20}>
              <VStack spacing={4}>
                <Spinner 
                  size="xl" 
                  color={azulAvaí} 
                  thickness="4px" 
                  emptyColor="rgba(0, 108, 181, 0.2)"
                  speed="0.8s"
                />
                <Text color="gray.400">Carregando times...</Text>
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
                  {filteredTeams.length} EQUIPES ENCONTRADAS
                </Heading>
                <Text color="gray.400">
                  Clique em qualquer time para ver os detalhes e jogadores
                </Text>
              </Box>
              
              <SimpleGrid columns={{ base: 1, md: 1 }} spacing={6}>
                {filteredTeams.map((team) => (
                  <Card
                    key={team.id}
                    bg="linear-gradient(135deg, #1a1a4a 0%, #2d2d5a 100%)"
                    color={branco}
                    borderRadius="2xl"
                    boxShadow="0 10px 30px rgba(0, 0, 0, 0.5)"
                    border="1px solid"
                    borderColor="rgba(255, 255, 255, 0.1)"
                    transition="all 0.3s ease"
                    _hover={{
                      transform: "translateY(-8px)",
                      boxShadow: `0 15px 35px ${azulAvaí}40`,
                      borderColor: azulAvaí,
                      cursor: "pointer"
                    }}
                    onClick={() => handleTeamClick(team.id)}
                    position="relative"
                    overflow="hidden"
                    _before={{
                      content: '""',
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: "4px",
                      background: `linear-gradient(90deg, ${azulAvaí}, ${verdeAvaí})`,
                      zIndex: 1
                    }}
                  >
                    <CardBody p={6}>
                      <Flex align="center" mb={4}>
                        <Image
                          src={team.logo}
                          alt={team.name}
                          boxSize="100px"
                          borderRadius="lg"
                          objectFit="contain"
                          border={`3px solid ${azulAvaí}`}
                          boxShadow={`0 0 20px ${azulAvaí}80`}
                          p={2}
                          bg="white"
                          mr={6}
                          fallbackSrc="https://via.placeholder.com/100/1a1a4a/006CB5?text=AVAI"
                        />
                        
                        <Box flex="1">
                          <Text fontWeight="bold" color="white" fontSize="2xl" mb={2}>
                            {team.name}
                          </Text>
                          {team.description && (
                            <Text fontSize="md" color="gray.400" noOfLines={2}>
                              {team.description}
                            </Text>
                          )}
                          
                          {/* Badges de status do time */}
                          <HStack mt={3} spacing={3}>
                            <Badge 
                              bg={teamMembers[team.id]?.length > 0 ? "rgba(0, 255, 157, 0.2)" : "rgba(255, 107, 107, 0.2)"}
                              color={teamMembers[team.id]?.length > 0 ? "#00FF9D" : "#FF6B6B"}
                              border="1px solid"
                              borderColor={teamMembers[team.id]?.length > 0 ? "#00FF9D" : "#FF6B6B"}
                              borderRadius="full"
                              px={3}
                              py={1}
                            >
                              {teamMembers[team.id]?.length > 0 ? "TIME ATIVO" : "EM FORMAÇÃO"}
                            </Badge>
                            
                            <Badge 
                              bg="rgba(0, 108, 181, 0.2)"
                              color={azulAvaí}
                              border="1px solid"
                              borderColor={azulAvaí}
                              borderRadius="full"
                              px={3}
                              py={1}
                            >
                              {teamMembers[team.id]?.length || 0} JOGADORES
                            </Badge>
                          </HStack>
                        </Box>
                        
                        <Icon 
                          as={FaTrophy} 
                          color={selectedTeamId === team.id ? verdeAvaí : "gray.500"} 
                          fontSize="2xl" 
                          transition="color 0.3s"
                        />
                      </Flex>

                      {/* Detalhes expandidos do time */}
                      {selectedTeamId === team.id && (
                        <Box 
                          mt={6} 
                          pt={6} 
                          borderTop="1px solid" 
                          borderColor="rgba(255, 255, 255, 0.1)"
                        >
                          {loadingMembers ? (
                            <Flex justify="center" py={8}>
                              <VStack spacing={3}>
                                <Spinner size="md" color={azulAvaí} />
                                <Text color="gray.400">Carregando elenco...</Text>
                              </VStack>
                            </Flex>
                          ) : teamMembers[team.id]?.length > 0 ? (
                            <Box>
                              <Heading 
                                size="md" 
                                color={verdeAvaí} 
                                mb={4}
                                display="flex"
                                alignItems="center"
                                gap={2}
                              >
                                <Icon as={FaUsers} />
                                ELENCO DO TIME ({teamMembers[team.id].length} JOGADORES)
                              </Heading>
                              
                              <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
                                {teamMembers[team.id].map((player) => (
                                  <Card
                                    key={player.id}
                                    bg="rgba(255, 255, 255, 0.05)"
                                    borderRadius="lg"
                                    borderLeft="4px solid"
                                    borderLeftColor={getPositionColor(player.position)}
                                    transition="all 0.2s"
                                    _hover={{
                                      bg: "rgba(255, 255, 255, 0.1)",
                                      transform: "translateX(4px)"
                                    }}
                                  >
                                    <CardBody p={4}>
                                      <Flex align="center">
                                        <Box
                                          p={2}
                                          borderRadius="md"
                                          bg={`linear-gradient(135deg, ${getPositionColor(player.position)}22, ${getPositionColor(player.position)}11)`}
                                          mr={3}
                                        >
                                          <Icon 
                                            as={getPositionIcon(player.position)} 
                                            color={getPositionColor(player.position)} 
                                            boxSize={4}
                                          />
                                        </Box>
                                        
                                        <Box flex="1">
                                          <Text fontWeight="bold" color="white" fontSize="sm">
                                            {player.nickname}
                                          </Text>
                                          <Text color="gray.400" fontSize="xs">
                                            {player.position}
                                          </Text>
                                        </Box>
                                        
                                        <Badge 
                                          bg="rgba(0, 0, 0, 0.4)"
                                          color={getPositionColor(player.position)}
                                          border="1px solid"
                                          borderColor="rgba(255, 255, 255, 0.2)"
                                          fontSize="xs"
                                          borderRadius="md"
                                        >
                                          {player.role}
                                        </Badge>
                                      </Flex>
                                    </CardBody>
                                  </Card>
                                ))}
                              </SimpleGrid>
                            </Box>
                          ) : (
                            <Box 
                              textAlign="center" 
                              py={8} 
                              bg="rgba(255, 255, 255, 0.05)"
                              borderRadius="lg"
                            >
                              <Icon as={FaUsers} color="gray.500" boxSize={8} mb={3} />
                              <Text color="gray.500" fontSize="lg" mb={2}>
                                Time em Formação
                              </Text>
                              <Text color="gray.400" fontSize="sm">
                                Esta equipe ainda não possui jogadores contratados.
                              </Text>
                            </Box>
                          )}
                          
                          <Flex justify="center" mt={6}>
                            <Button
                              size="sm"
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
                              onClick={(e) => {
                                e.stopPropagation();
                                // Navegar para página específica do time
                                window.location.href = `/team/${team.id}`;
                              }}
                            >
                              Ver Time Completo
                            </Button>
                          </Flex>
                        </Box>
                      )}
                    </CardBody>
                  </Card>
                ))}
              </SimpleGrid>
            </>
          )}

          {filteredTeams.length === 0 && !loadingTeams && (
            <Box 
              textAlign="center" 
              py={16} 
              bg="linear-gradient(135deg, #1a1a4a 0%, #2d2d5a 100%)" 
              borderRadius="2xl"
              border="1px solid"
              borderColor="rgba(255, 255, 255, 0.1)"
            >
              <Icon as={FaSearch} color="gray.500" boxSize={12} mb={4} />
              <Text color="gray.500" fontSize="lg" mb={2}>
                Nenhum time encontrado
              </Text>
              <Text color="gray.400" fontSize="sm">
                {searchTeams 
                  ? `Não encontramos resultados para "${searchTeams}"`
                  : "Não há times cadastrados no momento"}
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
                QUER ENTRAR PARA NOSSO TIME?
            </Heading>
            
            <Text fontSize="lg" opacity={0.8} maxW="600px">
              Faça parte do ecossistema de eSports do Avaí Futebol Clube e 
              represente nossas cores nos maiores campeonatos do mundo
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
                onClick={() => navigate("/profissional")}
                fontWeight="bold"
              >
                Ver Jogadores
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
          </VStack>
        </Container>
      </Box>
    </Box>
  );
};

export default TeamsPage;