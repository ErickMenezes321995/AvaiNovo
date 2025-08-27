import React, { useState, useEffect } from "react";
import {
  Box,
  Container,
  VStack,
  HStack,
  Flex,
  Text,
  Heading,
  Avatar,
  Badge,
  Progress,
  Divider,
  IconButton,
  Button,
  useColorModeValue,
  Card,
  CardBody,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  List,
  ListItem,
  ListIcon,
  Select
} from "@chakra-ui/react";
import { 
  FiStar, 
  FiAward, 
  FiCalendar, 
  FiMapPin, 
  FiBarChart2, 
  FiShare2,
  FiHeart,
  FiInstagram,
  FiTwitter,
  FiFacebook,
  FiCheckCircle,
  FiTarget,
  FiUsers
} from "react-icons/fi";
import Sidebar from "../../components_times/sidebarTimes/SidebarTimes";

// Tipos de jogos suportados
type GameType = 'football' | 'rpg' | 'csgo' | 'other';

interface Player {
  id: number;
  nickname: string;
  role: string;
  position: string;
  name: string;
  fullName: string;
  number: number;
  age: number;
  nationality: string;
  height: string;
  weight: string;
  team: string;
  avatar: string;
  gameType: GameType;
  stats: {
    matches: number;
    goals: number;
    assists: number;
    yellowCards: number;
    redCards: number;
    minutesPlayed: number;
    kills?: number;
    deaths?: number;
    headshots?: number;
    damageDealt?: string;
    healingDone?: string;
    questsCompleted?: number;
  };
  performance: number[];
  lastMatches: {
    opponent: string;
    date: string;
    result: string;
    goals: number;
    rating: number;
    kills?: number;
    deaths?: number;
    damageDealt?: string;
  }[];
  biography: string;
}

const PlayerProfile: React.FC = () => {
  const [player, setPlayer] = useState<Player | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedGameType, setSelectedGameType] = useState<GameType>('football');

  useEffect(() => {
    const fetchPlayerData = async () => {
      try {
        // Buscar dados da API
        const response = await fetch('https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/players?select=nickname,role,position');
        const apiPlayers = await response.json();
        
      
        const apiPlayer = apiPlayers[0] || {
          nickname: "ProHacker22",
          role: "zagueiro",
          position: "7"
        };

        setTimeout(() => {
          const mockPlayers: Record<GameType, Player> = {
            football: {
              id: 1,
              nickname: apiPlayer.nickname,
              role: apiPlayer.role,
              position: apiPlayer.position,
              name: "Pedro Silva",
              fullName: "Pedro da Silva Santos",
              number: 9,
              age: 27,
              nationality: "Brasileiro",
              height: "1,83 m",
              weight: "76 kg",
              team: "Avaí FC",
              avatar: "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?auto=format&fit=crop&q=80&w=400",
              gameType: 'football',
              stats: {
                matches: 15,
                goals: 9,
                assists: 5,
                yellowCards: 2,
                redCards: 0,
                minutesPlayed: 1250
              },
              performance: [8.2, 7.1, 9.0, 7.8, 8.5],
              lastMatches: [
                { opponent: "Figueirense", date: "10/09/2023", result: "3-1", goals: 2, rating: 9.0 },
                { opponent: "Criciúma", date: "03/09/2023", result: "2-2", goals: 1, rating: 7.8 },
                { opponent: "Chapecoense", date: "27/08/2023", result: "1-0", goals: 0, rating: 7.1 },
                { opponent: "Joinville", date: "20/08/2023", result: "2-0", goals: 1, rating: 8.2 },
                { opponent: "Brusque", date: "13/08/2023", result: "3-2", goals: 1, rating: 8.5 }
              ],
              biography: "Revelado nas categorias de base do Avaí FC, Pedro Silva se tornou um dos principais jogadores do time profissional. Conhecido por sua grande técnica, velocidade e capacidade finalizadora, já marcou mais de 50 gols pelo clube. Foi artilheiro do campeonato catarinense em 2022."
            },
            rpg: {
              id: 2,
              nickname: apiPlayer.nickname,
              role: apiPlayer.role,
              position: apiPlayer.position,
              name: "Ana Costa",
              fullName: "Ana Maria Costa",
              number: 9,
              age: 27,
              nationality: "Brasileira",
              height: "1,65 m",
              weight: "62 kg",
              team: "Dragões da Noite",
              avatar: "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?auto=format&fit=crop&q=80&w=400",
              gameType: 'rpg',
              stats: {
                matches: 42,
                goals: 35, 
                assists: 7, 
                yellowCards: 0,
                redCards: 0,
                minutesPlayed: 12600,
                damageDealt: "2.5M",
                healingDone: "500K",
                questsCompleted: 56
              },
              performance: [8.7, 9.2, 8.5, 8.9, 9.0],
              lastMatches: [
                { opponent: "Masmorra do Dragão", date: "10/09/2023", result: "Vitória", goals: 1, rating: 9.2, damageDealt: "300K" },
                { opponent: "Torre dos Magos", date: "03/09/2023", result: "Vitória", goals: 1, rating: 8.9, damageDealt: "280K" },
                { opponent: "Floresta Sombria", date: "27/08/2023", result: "Vitória", goals: 1, rating: 8.5, damageDealt: "250K" }
              ],
              biography: "Ana é uma jogadora experiente de RPG, especializada in magias de alto dano e estratégias de grupo. Com mais de 5 anos de experiência em diversos sistemas de RPG, ela se destaca por sua capacidade de liderança e conhecimento profundo das mecânicas de jogo."
            },
            csgo: {
              id: 3,
              nickname: apiPlayer.nickname,
              role: apiPlayer.role,
              position: apiPlayer.position,
              name: "Carlos Oliveira",
              fullName: "Carlos José Oliveira",
              number: 3,
              age: 22,
              nationality: "Brasileiro",
              height: "1,78 m",
              weight: "72 kg",
              team: "Elite Warriors",
              avatar: "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?auto=format&fit=crop&q=80&w=400",
              gameType: 'csgo',
              stats: {
                matches: 128,
                goals: 2456, // kills
                assists: 1965, // deaths
                yellowCards: 1234, // headshots
                redCards: 0,
                minutesPlayed: 11520,
                kills: 2456,
                deaths: 1965,
                headshots: 1234
              },
              performance: [1.4, 1.1, 1.3, 1.5, 1.2],
              lastMatches: [
                { opponent: "Team Phoenix", date: "10/09/2023", result: "16-10", goals: 32, rating: 1.5, kills: 32, deaths: 15 },
                { opponent: "Dragon Force", date: "03/09/2023", result: "10-16", goals: 18, rating: 1.1, kills: 18, deaths: 22 },
                { opponent: "Thunder Squad", date: "27/08/2023", result: "16-12", goals: 25, rating: 1.3, kills: 25, deaths: 20 }
              ],
              biography: "Carlos é um jogador profissional de CS:GO, especializado em sniper. Conhecido por sua mira precisa e posicionamento inteligente, ele já participou de diversos campeonatos nacionais e internacionais, sempre se destacando como um dos melhores jogadores de sua equipe."
            },
            other: {
              id: 4,
              nickname: apiPlayer.nickname,
              role: apiPlayer.role,
              position: apiPlayer.position,
              name: "Julia Santos",
              fullName: "Julia Pereira Santos",
              number: 9,
              age: 27,
              nationality: "Brasileira",
              height: "1,70 m",
              weight: "65 kg",
              team: "Team Victory",
              avatar: "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?auto=format&fit=crop&q=80&w=400",
              gameType: 'other',
              stats: {
                matches: 75,
                goals: 52, 
                assists: 23, 
                yellowCards: 0,
                redCards: 0,
                minutesPlayed: 6750
              },
              performance: [8.5, 9.2, 8.7, 9.0, 8.8],
              lastMatches: [
                { opponent: "Team Rivals", date: "10/09/2023", result: "Vitória", goals: 1, rating: 9.0 },
                { opponent: "Elite Squad", date: "03/09/2023", result: "Vitória", goals: 1, rating: 8.7 },
                { opponent: "Alpha Team", date: "27/08/2023", result: "Derrota", goals: 0, rating: 7.5 }
              ],
              biography: "Julia é uma jogadora versátil que se destaca em diversos tipos de jogos. Sua capacidade de adaptação e aprendizado rápido a tornaram uma jogadora respeitada em várias comunidades gaming."
            }
          };

          setPlayer(mockPlayers[selectedGameType]);
          setIsLoading(false);
        }, 800);
      } catch (error) {
        console.error('Erro ao buscar dados da API:', error);
        // Fallback para dados mockados em caso de erro
        setTimeout(() => {
          const mockPlayers: Record<GameType, Player> = {
            football: {
              id: 1,
              nickname: "ProHacker22",
              role: "zagueiro",
              position: "7",
              name: "Pedro Silva",
              fullName: "Pedro da Silva Santos",
              number: 9,
              age: 27,
              nationality: "Brasileiro",
              height: "1,83 m",
              weight: "76 kg",
              team: "Avaí FC",
               avatar: "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?auto=format&fit=crop&q=80&w=400",
              gameType: 'football',
              stats: {
                matches: 15,
                goals: 9,
                assists: 5,
                yellowCards: 2,
                redCards: 0,
                minutesPlayed: 1250
              },
              performance: [8.2, 7.1, 9.0, 7.8, 8.5],
              lastMatches: [
                { opponent: "Figueirense", date: "10/09/2023", result: "3-1", goals: 2, rating: 9.0 },
                { opponent: "Criciúma", date: "03/09/2023", result: "2-2", goals: 1, rating: 7.8 },
                { opponent: "Chapecoense", date: "27/08/2023", result: "1-0", goals: 0, rating: 7.1 },
                { opponent: "Joinville", date: "20/08/2023", result: "2-0", goals: 1, rating: 8.2 },
                { opponent: "Brusque", date: "13/08/2023", result: "3-2", goals: 1, rating: 8.5 }
              ],
              biography: "Revelado nas categorias de base do Avaí FC, Pedro Silva se tornou um dos principais jogadores do time profissional. Conhecido por sua grande técnica, velocidade e capacidade finalizadora, já marcou mais de 50 gols pelo clube. Foi artilheiro do campeonato catarinense em 2022."
            },
            rpg: {
              id: 2,
              nickname: "ProHacker22",
              role: "zagueiro",
              position: "7",
              name: "Ana Costa",
              fullName: "Ana Maria Costa",
              number: 9,
              age: 27,
              nationality: "Brasileira",
              height: "1,65 m",
              weight: "62 kg",
              team: "Dragões da Noite",
              avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400",
              gameType: 'rpg',
              stats: {
                matches: 42,
                goals: 35, 
                assists: 7, 
                yellowCards: 0,
                redCards: 0,
                minutesPlayed: 12600,
                damageDealt: "2.5M",
                healingDone: "500K",
                questsCompleted: 56
              },
              performance: [8.7, 9.2, 8.5, 8.9, 9.0],
              lastMatches: [
                { opponent: "Masmorra do Dragão", date: "10/09/2023", result: "Vitória", goals: 1, rating: 9.2, damageDealt: "300K" },
                { opponent: "Torre dos Magos", date: "03/09/2023", result: "Vitória", goals: 1, rating: 8.9, damageDealt: "280K" },
                { opponent: "Floresta Sombria", date: "27/08/2023", result: "Vitória", goals: 1, rating: 8.5, damageDealt: "250K" }
              ],
              biography: "Ana é uma jogadora experiente de RPG, especializada in magias de alto dano e estratégias de grupo. Com mais de 5 anos de experiência em diversos sistemas de RPG, ela se destaca por sua capacidade de liderança e conhecimento profundo das mecânicas de jogo."
            },
            csgo: {
              id: 3,
              nickname: "ProHacker22",
              role: "zagueiro",
              position: "7",
              name: "Carlos Oliveira",
              fullName: "Carlos José Oliveira",
              number: 3,
              age: 22,
              nationality: "Brasileiro",
              height: "1,78 m",
              weight: "72 kg",
              team: "Elite Warriors",
              avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400",
              gameType: 'csgo',
              stats: {
                matches: 128,
                goals: 2456, // kills
                assists: 1965, // deaths
                yellowCards: 1234, // headshots
                redCards: 0,
                minutesPlayed: 11520,
                kills: 2456,
                deaths: 1965,
                headshots: 1234
              },
              performance: [1.4, 1.1, 1.3, 1.5, 1.2],
              lastMatches: [
                { opponent: "Team Phoenix", date: "10/09/2023", result: "16-10", goals: 32, rating: 1.5, kills: 32, deaths: 15 },
                { opponent: "Dragon Force", date: "03/09/2023", result: "10-16", goals: 18, rating: 1.1, kills: 18, deaths: 22 },
                { opponent: "Thunder Squad", date: "27/08/2023", result: "16-12", goals: 25, rating: 1.3, kills: 25, deaths: 20 }
              ],
              biography: "Carlos é um jogador profissional de CS:GO, especializado em sniper. Conhecido por sua mira precisa e posicionamento inteligente, ele já participou de diversos campeonatos nacionais e internacionais, sempre se destacando como um dos melhores jogadores de sua equipe."
            },
            other: {
              id: 4,
              nickname: "ProHacker22",
              role: "zagueiro",
              position: "7",
              name: "Julia Santos",
              fullName: "Julia Pereira Santos",
              number: 9,
              age: 27,
              nationality: "Brasileira",
              height: "1,70 m",
              weight: "65 kg",
              team: "Team Victory",
              avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400",
              gameType: 'other',
              stats: {
                matches: 75,
                goals: 52, 
                assists: 23, 
                yellowCards: 0,
                redCards: 0,
                minutesPlayed: 6750
              },
              performance: [8.5, 9.2, 8.7, 9.0, 8.8],
              lastMatches: [
                { opponent: "Team Rivals", date: "10/09/2023", result: "Vitória", goals: 1, rating: 9.0 },
                { opponent: "Elite Squad", date: "03/09/2023", result: "Vitória", goals: 1, rating: 8.7 },
                { opponent: "Alpha Team", date: "27/08/2023", result: "Derrota", goals: 0, rating: 7.5 }
              ],
              biography: "Julia é uma jogadora versátil que se destaca em diversos tipos de jogos. Sua capacidade de adaptação e aprendizado rápido a tornaram uma jogadora respeitada em várias comunidades gaming."
            }
          };
          setPlayer(mockPlayers[selectedGameType]);
          setIsLoading(false);
        }, 800);
      }
    };

    fetchPlayerData();
  }, [selectedGameType]);

  const bgColor = useColorModeValue("transparent", "blue.900");
  const cardBg = useColorModeValue("white", "gray.800");
  const primaryColor = "blue.500";
  const secondaryColor = "green.500";

  const getGameIcon = (gameType: GameType) => {
    switch (gameType) {
      case 'csgo': return FiTarget;
      case 'other': return FiUsers;
      default: return FiStar;
    }
  };

  const getTeamTitle = (gameType: GameType, team: string) => {
    switch (gameType) {
      case 'rpg': return `Grupo ${team}`;
      case 'csgo': return `Equipe ${team}`;
      case 'other': return team;
      default: return `${team}`;
    }
  };

  const getSubtitle = (gameType: GameType) => {
    switch (gameType) {
      case 'rpg': return "Perfil do Jogador de RPG";
      case 'csgo': return "Perfil do Jogador de CS:GO";
      case 'other': return "Perfil do Jogador";
      default: return "Perfil do Jogador Profissional";
    }
  };

  const renderGameSpecificStats = (player: Player) => {
    switch (player.gameType) {
      case 'rpg':
        return (
          <>
            <Stat textAlign="center" p={4} bg="blue.50" borderRadius="lg">
              <StatLabel color="gray.600">Dano Causado</StatLabel>
              <StatNumber color={primaryColor}>{player.stats.damageDealt}</StatNumber>
            </Stat>
            <Stat textAlign="center" p={4} bg="blue.50" borderRadius="lg">
              <StatLabel color="gray.600">Cura Realizada</StatLabel>
              <StatNumber color={primaryColor}>{player.stats.healingDone}</StatNumber>
            </Stat>
            <Stat textAlign="center" p={4} bg="blue.50" borderRadius="lg">
              <StatLabel color="gray.600">Missões Completas</StatLabel>
              <StatNumber color={primaryColor}>{player.stats.questsCompleted}</StatNumber>
            </Stat>
          </>
        );
      case 'csgo':
        return (
          <>
            <Stat textAlign="center" p={4} bg="blue.50" borderRadius="lg">
              <StatLabel color="gray.600">Eliminações</StatLabel>
              <StatNumber color={primaryColor}>{player.stats.kills}</StatNumber>
            </Stat>
            <Stat textAlign="center" p={4} bg="blue.50" borderRadius="lg">
              <StatLabel color="gray.600">Mortes</StatLabel>
              <StatNumber color={primaryColor}>{player.stats.deaths}</StatNumber>
            </Stat>
            <Stat textAlign="center" p={4} bg="blue.50" borderRadius="lg">
              <StatLabel color="gray.600">Headshots</StatLabel>
              <StatNumber color={primaryColor}>{player.stats.headshots}</StatNumber>
            </Stat>
          </>
        );
      default:
        return (
          <>
            <Stat textAlign="center" p={4} bg="blue.50" borderRadius="lg">
              <StatLabel color="gray.600">Cartões Amarelos</StatLabel>
              <StatNumber color={primaryColor}>{player.stats.yellowCards}</StatNumber>
            </Stat>
            <Stat textAlign="center" p={4} bg="blue.50" borderRadius="lg">
              <StatLabel color="gray.600">Cartões Vermelhos</StatLabel>
              <StatNumber color={primaryColor}>{player.stats.redCards}</StatNumber>
            </Stat>
            <Stat textAlign="center" p={4} bg="blue.50" borderRadius="lg">
              <StatLabel color="gray.600">Minutos Jogados</StatLabel>
              <StatNumber color={primaryColor}>{player.stats.minutesPlayed}</StatNumber>
            </Stat>
          </>
        );
    }
  };

  const renderGameSpecificTableHeaders = (gameType: GameType) => {
    switch (gameType) {
      case 'rpg':
        return <Th>Dano Causado</Th>;
      case 'csgo':
        return (
          <>
            <Th>Eliminações</Th>
            <Th>Mortes</Th>
          </>
        );
      default:
        return <Th>Gols</Th>;
    }
  };

  const renderGameSpecificTableCells = (match: any, gameType: GameType) => {
    switch (gameType) {
      case 'rpg':
        return <Td>{match.damageDealt || "N/A"}</Td>;
      case 'csgo':
        return (
          <>
            <Td>{match.kills || 0}</Td>
            <Td>{match.deaths || 0}</Td>
          </>
        );
      default:
        return <Td>{match.goals}</Td>;
    }
  };

  if (isLoading) {
    return (
      <Flex justify="center" align="center" minH="100vh">
        <Box textAlign="center">
          <Text fontSize="xl" mb={4}>Carregando perfil do jogador...</Text>
          <Progress size="lg" isIndeterminate colorScheme="blue" w="300px" />
        </Box>
      </Flex>
    );
  }

  if (!player) {
    return (
      <Flex justify="center" align="center" minH="100vh">
        <Text fontSize="xl">Jogador não encontrado.</Text>
      </Flex>
    );
  }

  const GameIcon = getGameIcon(player.gameType);

  return (
    <Sidebar>
      <Box bg="transparent" minH="100vh" py={8}>
        <Container maxW="container.xl">
          <Flex justify="space-between" 
            align="center" 
            mb={8} 
            marginTop={50} 
            bgColor="blue.500"
            padding={10}
            marginBottom="-35px"
            borderTopRadius="20px"
          >
            <VStack align="flex-start" spacing={1}>
              <Heading size="lg" color="white">{getTeamTitle(player.gameType, player.team)}</Heading>
              <Text color="white">{getSubtitle(player.gameType)}</Text>
            </VStack>
            <HStack spacing={4}>
              <Select 
                value={player.gameType} 
                onChange={(e) => setSelectedGameType(e.target.value as GameType)}
                width="180px"
                bg="white"
                color="gray.800"
                fontWeight="medium"
              >
                <option value="football">Futebol</option>
                <option value="rpg">RPG</option>
                <option value="csgo">CS:GO</option>
                <option value="other">Outro Jogo</option>
              </Select>
              <IconButton
                aria-label="Compartilhar"
                icon={<FiShare2 />}
                variant="outline"
                colorScheme="blue"
              />
              <IconButton
                aria-label="Favorito"
                icon={<FiHeart />}
                variant={isFavorite ? "solid" : "outline"}
                colorScheme="red"
                onClick={() => setIsFavorite(!isFavorite)}
              />
            </HStack>
          </Flex>

          <Card bg={cardBg} boxShadow="xl" overflow="hidden" mb={8}>
            <CardBody p={0}>
              <Flex direction={{ base: "column", md: "row" }}>
                <Box 
                  bgGradient="linear(to-b, blue.500, blue.700)" 
                  color="white" 
                  p={8} 
                  width={{ base: "100%", md: "35%" }}
                  display="flex"
                  flexDirection="column"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Avatar 
                    src={player.avatar} 
                    size="2xl" 
                    mb={4} 
                    border="4px solid"
                    borderColor="white"
                  />
                  <Heading size="lg" mb={1}>{player.nickname}</Heading>
                  <Text fontSize="lg" mb={2}>{player.role} - Posição {player.position}</Text>
                  <Badge colorScheme="yellow" fontSize="lg" px={3} py={1} borderRadius="full">
                    {player.gameType === 'football' ? `Camisa ${player.number}` : `Nível ${player.number}`}
                  </Badge>
                  
                  <Divider my={6} borderColor="whiteAlpha.400" />
                  
                  <VStack spacing={3} align="flex-start" width="100%">
                    <HStack>
                      <FiCalendar color="white" />
                      <Text>{player.age} anos</Text>
                    </HStack>
                    <HStack>
                      <FiMapPin color="white" />
                      <Text>{player.nationality}</Text>
                    </HStack>
                    <HStack>
                      <FiBarChart2 color="white" />
                      <Text>{player.height} / {player.weight}</Text>
                    </HStack>
                  </VStack>
                  
                  <HStack spacing={4} mt={6}>
                    <IconButton
                      aria-label="Instagram"
                      icon={<FiInstagram />}
                      variant="outline"
                      colorScheme="whiteAlpha"
                    />
                    <IconButton
                      aria-label="Twitter"
                      icon={<FiTwitter />}
                      variant="outline"
                      colorScheme="whiteAlpha"
                    />
                    <IconButton
                      aria-label="Facebook"
                      icon={<FiFacebook />}
                      variant="outline"
                      colorScheme="whiteAlpha"
                    />
                  </HStack>
                </Box>
                
                <Box p={8} width={{ base: "100%", md: "65%" }}>
                  <Tabs colorScheme="yellow" variant="enclosed">
                    <TabList mb={6}>
                      <Tab fontWeight="semibold">Estatísticas</Tab>
                      <Tab fontWeight="semibold">Últimos Jogos</Tab>
                      <Tab fontWeight="semibold">Biografia</Tab>
                    </TabList>
                    
                    <TabPanels>
                      <TabPanel>
                        <SimpleGrid columns={{ base: 2, md: 3 }} spacing={6} mb={8}>
                          <Stat textAlign="center" p={4} bg="blue.50" borderRadius="lg">
                            <StatLabel color="gray.600">
                              {player.gameType === 'football' ? 'Jogos' : 'Partidas'}
                            </StatLabel>
                            <StatNumber color={primaryColor}>{player.stats.matches}</StatNumber>
                          </Stat>
                          <Stat textAlign="center" p={4} bg="blue.50" borderRadius="lg">
                            <StatLabel color="gray.600">
                              {player.gameType === 'football' ? 'Gols' : 
                               player.gameType === 'csgo' ? 'Eliminações' : 'Vitórias'}
                            </StatLabel>
                            <StatNumber color={primaryColor}>{player.stats.goals}</StatNumber>
                            {player.gameType === 'football' && (
                              <StatHelpText>Média: {(player.stats.goals / player.stats.matches).toFixed(2)} por jogo</StatHelpText>
                            )}
                          </Stat>
                          <Stat textAlign="center" p={4} bg="blue.50" borderRadius="lg">
                            <StatLabel color="gray.600">
                              {player.gameType === 'football' ? 'Assistências' : 
                               player.gameType === 'csgo' ? 'Mortes' : 'Derrotas'}
                            </StatLabel>
                            <StatNumber color={primaryColor}>{player.stats.assists}</StatNumber>
                          </Stat>
                          
                          {renderGameSpecificStats(player)}
                        </SimpleGrid>
                        
                        <Heading size="md" mb={4}>
                          {player.gameType === 'football' ? 'Desempenho nos Últimos Jogos' : 
                           player.gameType === 'rpg' ? 'Desempenho nas Últimas Sessões' : 
                           'Desempenho nas Últimas Partidas'}
                        </Heading>
                        <VStack spacing={4} align="stretch">
                          {player.performance.map((rating, index) => (
                            <Box key={index}>
                              <Flex justify="space-between" mb={1}>
                                <Text fontWeight="medium">
                                  {player.gameType === 'football' ? 'Jogo' : 
                                   player.gameType === 'rpg' ? 'Sessão' : 'Partida'} {index + 1}
                                </Text>
                                <Text color={rating >= 8 ? "green.500" : rating >= 7 ? "blue.500" : "orange.500"} fontWeight="bold">
                                  {rating.toFixed(1)}
                                </Text>
                              </Flex>
                              <Progress 
                                value={rating * 10} 
                                colorScheme={rating >= 8 ? "green" : rating >= 7 ? "blue" : "orange"} 
                                size="lg" 
                                borderRadius="full"
                              />
                            </Box>
                          ))}
                        </VStack>
                      </TabPanel>
                      
                      <TabPanel>
                        <Table variant="simple">
                          <Thead>
                            <Tr>
                              <Th>Adversário</Th>
                              <Th>Data</Th>
                              <Th>Resultado</Th>
                              {renderGameSpecificTableHeaders(player.gameType)}
                              <Th>Avaliação</Th>
                            </Tr>
                          </Thead>
                          <Tbody>
                            {player.lastMatches.map((match, index) => (
                              <Tr key={index}>
                                <Td fontWeight="medium">{match.opponent}</Td>
                                <Td>{match.date}</Td>
                                <Td>
                                  <Badge 
                                    colorScheme={match.result.includes('V') || match.result.includes('Vitória') ? "green" : 
                                               match.result.includes('E') || match.result.includes('Empate') ? "yellow" : "red"}
                                    fontSize="sm"
                                  >
                                    {match.result}
                                  </Badge>
                                </Td>
                                {renderGameSpecificTableCells(match, player.gameType)}
                                <Td>
                                  <Badge 
                                    colorScheme={match.rating >= 8 ? "green" : match.rating >= 7 ? "blue" : "orange"}
                                    fontSize="sm"
                                  >
                                    {match.rating.toFixed(1)}
                                  </Badge>
                                </Td>
                              </Tr>
                            ))}
                          </Tbody>
                        </Table>
                      </TabPanel>
                      
                      <TabPanel>
                        <Heading size="md" mb={4}>Sobre {player.nickname}</Heading>
                        <Text mb={6} lineHeight="tall">{player.biography}</Text>
                        
                        <Heading size="md" mb={4}>Características Técnicas</Heading>
                        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} mb={6}>
                          <List spacing={3}>
                            <ListItem>
                              <ListIcon as={FiCheckCircle} color={secondaryColor} />
                              {player.gameType === 'football' ? 'Finalização' : 
                               player.gameType === 'rpg' ? 'Estratégia' : 
                               player.gameType === 'csgo' ? 'Mira' : 'Habilidade Principal'}
                            </ListItem>
                            <ListItem>
                              <ListIcon as={FiCheckCircle} color={secondaryColor} />
                              {player.gameType === 'football' ? 'Velocidade' : 
                               player.gameType === 'rpg' ? 'Coordenação' : 
                               player.gameType === 'csgo' ? 'Posicionamento' : 'Estratégia'}
                            </ListItem>
                            <ListItem>
                              <ListIcon as={FiCheckCircle} color={secondaryColor} />
                              {player.gameType === 'football' ? 'Drible' : 
                               player.gameType === 'rpg' ? 'Conhecimento de Regras' : 
                               player.gameType === 'csgo' ? 'Comunicação' : 'Trabalho em Equipe'}
                            </ListItem>
                          </List>
                          <List spacing={3}>
                            <ListItem>
                              <ListIcon as={FiCheckCircle} color={secondaryColor} />
                              {player.gameType === 'football' ? 'Passe curto' : 
                               player.gameType === 'rpg' ? 'Interpretação' : 
                               player.gameType === 'csgo' ? 'Conhecimento de Mapas' : 'Adaptabilidade'}
                            </ListItem>
                            <ListItem>
                              <ListIcon as={FiCheckCircle} color={secondaryColor} />
                              {player.gameType === 'football' ? 'Visão de jogo' : 
                               player.gameType === 'rpg' ? 'Trabalho em Equipe' : 
                               player.gameType === 'csgo' ? 'Reação Rápida' : 'Versatilidade'}
                            </ListItem>
                            <ListItem>
                              <ListIcon as={FiCheckCircle} color={secondaryColor} />
                              {player.gameType === 'football' ? 'Resistência física' : 
                               player.gameType === 'rpg' ? 'Criatividade' : 
                               player.gameType === 'csgo' ? 'Controle de Recursos' : 'Persistência'}
                            </ListItem>
                          </List>
                        </SimpleGrid>
                        
                        <Heading size="md" mb={4}>Conquistas</Heading>
                        <List spacing={3}>
                          <ListItem>
                            <ListIcon as={FiAward} color="yellow.500" />
                            {player.gameType === 'football' ? 'Artilheiro do Campeonato Catarinense 2022' : 
                             player.gameType === 'rpg' ? 'Campeã do Torneio Nacional de RPG 2022' : 
                             player.gameType === 'csgo' ? 'Campeão do Brasileiro de CS:GO 2022' : 
                             'Campeã do Torneio Multiplayer 2022'}
                          </ListItem>
                          <ListItem>
                            <ListIcon as={FiAward} color="yellow.500" />
                            {player.gameType === 'football' ? 'Melhor Jogador da Temporada 2021' : 
                             player.gameType === 'rpg' ? 'Melhor Jogadora na Convenção de Games 2021' : 
                             player.gameType === 'csgo' ? 'MVP do Torneio Regional 2021' : 
                             'Melhor Jogadora em Jogo de Estratégia 2021'}
                          </ListItem>
                          <ListItem>
                            <ListIcon as={FiAward} color="yellow.500" />
                            {player.gameType === 'football' ? 'Seleção da Copa do Brasil 2020' : 
                             player.gameType === 'rpg' ? 'Desafio da Masmorra Épica completado em tempo recorde' : 
                             player.gameType === 'csgo' ? 'Top 10 no Ranking Nacional por 6 meses consecutivos' : 
                             'Prêmio de Adaptabilidade em Campeonato Nacional'}
                          </ListItem>
                        </List>
                      </TabPanel>
                    </TabPanels>
                  </Tabs>
                  
                  <Flex justify="center" mt={8}>
                    <Button colorScheme="yellow" size="lg" leftIcon={<GameIcon />}>
                      Ver Estatísticas Completas
                    </Button>
                  </Flex>
                </Box>
              </Flex>
            </CardBody>
          </Card>
          
          <Flex justify="center" pt={4}>
            <Text color="white" fontSize="sm">
              © {new Date().getFullYear()} {player.team}. Todos os direitos reservados.
            </Text>
          </Flex>
        </Container>
      </Box>
    </Sidebar>
  );
};

export default PlayerProfile;