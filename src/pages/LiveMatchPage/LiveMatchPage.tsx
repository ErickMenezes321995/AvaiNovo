import React, { useEffect, useState } from "react";
import { 
  Box, 
  Text, 
  Flex, 
  Grid, 
  GridItem, 
  Image, 
  Spinner, 
  Divider,
  Card,
  CardBody,
  Stack,
  useColorModeValue,
  Badge,
  Progress,
  Icon,
  Center
} from "@chakra-ui/react";
import { FaFutbol, FaRegIdCard, FaFlag } from "react-icons/fa";
import { GiSoccerBall, GiWhistle } from "react-icons/gi";
import Sidebar from "../../components/Sidebar/Sidebar";

// Avaí SC theme colors
const avaiColors = {
  primary: "#0066CC", // Avaí blue
  secondary: "#FFFFFF", // White
  accent: "#FFD700",   // Gold for highlights
  darkBlue: "#004A99"  // Darker blue for gradients
};

// Type definitions
type MatchEvent = {
  minute: number;
  team: "home" | "away";
  event: "Gol" | "Cartão Amarelo" | "Cartão Vermelho" | "Falta";
  player: string;
};

type MatchStats = {
  shotsTeam1: number;
  shotsTeam2: number;
  goalsTeam1: number;
  goalsTeam2: number;
  cornersTeam1: number;
  cornersTeam2: number;
  foulsTeam1: number;
  foulsTeam2: number;
  possessionTeam1: number;
  possessionTeam2: number;
  offsidesTeam1: number;
  offsidesTeam2: number;
  yellowCardsTeam1: number;
  yellowCardsTeam2: number;
  redCardsTeam1: number;
  redCardsTeam2: number;
};

type Match = {
  team1: string;
  team2: string;
  score1: number;
  score2: number;
  date: string;
  stadium: string;
  competition: string;
};

// Mock data with Avaí as team1
const mockData = {
  match: {
    team1: "Avaí",
    team2: "Figueirense",
    score1: 2,
    score2: 1,
    date: "2023-11-25",
    stadium: "PS5",
    competition: "Campeonato"
  },
  stats: {
    shotsTeam1: 14,
    shotsTeam2: 8,
    goalsTeam1: 2,
    goalsTeam2: 1,
    cornersTeam1: 5,
    cornersTeam2: 3,
    foulsTeam1: 12,
    foulsTeam2: 15,
    possessionTeam1: 58,
    possessionTeam2: 42,
    offsidesTeam1: 2,
    offsidesTeam2: 1,
    yellowCardsTeam1: 3,
    yellowCardsTeam2: 4,
    redCardsTeam1: 0,
    redCardsTeam2: 1
  }
};

const teamLogos: Record<string, string> = {
  Avaí: "https://logodetimes.com/times/avai/logo-avai-256.png",
  Figueirense: "https://logodetimes.com/times/figueirense/logo-figueirense-256.png",
  "Atlético Mineiro": "https://logodetimes.com/times/atletico-mineiro/logo-atletico-mineiro-256.png",
  Grêmio: "https://logodetimes.com/times/gremio/logo-gremio-256.png"
};

const getTeamLogo = (teamName: string): string => {
  return teamLogos[teamName] || "https://via.placeholder.com/70?text=LOGO";
};

const getEventIcon = (eventType: string) => {
  switch(eventType) {
    case "Gol":
      return <Icon as={GiSoccerBall} color="green.400" />;
    case "Cartão Amarelo":
      return <Icon as={FaFlag} color="yellow.400" />;
    case "Cartão Vermelho":
      return <Icon as={FaRegIdCard} color="red.400" />;
    case "Falta":
      return <Icon as={GiWhistle} color="orange.400" />;
    default:
      return <Icon as={FaFutbol} />;
  }
};

const LiveMatchPage: React.FC = () => {
  const [stats, setStats] = useState<MatchStats>(mockData.stats);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [match, setMatch] = useState<Match>(mockData.match);
  const [matchEvents, setMatchEvents] = useState<MatchEvent[]>([
    { minute: 23, team: "home", event: "Gol", player: "Bissoli" },
    { minute: 45, team: "away", event: "Cartão Amarelo", player: "Marcinho" },
    { minute: 52, team: "away", event: "Gol", player: "Yago" },
    { minute: 67, team: "home", event: "Gol", player: "Rômulo" },
    { minute: 89, team: "away", event: "Cartão Vermelho", player: "Thiago Lopes" }
  ]);
  const [matchTime, setMatchTime] = useState<number>(67);

  const bgColor = avaiColors.secondary;
  const cardBg = avaiColors.secondary;
  const textColor = "gray.800";
  const secondaryText = "gray.600";
  const borderColor = "gray.200";

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      
      const matchInterval = setInterval(() => {
        setMatchTime(prev => (prev < 90 ? prev + 1 : 90));
        
        setStats(prev => ({
          ...prev,
          shotsTeam1: prev.shotsTeam1 + Math.floor(Math.random() * 2),
          shotsTeam2: prev.shotsTeam2 + Math.floor(Math.random() * 2),
          foulsTeam1: prev.foulsTeam1 + Math.floor(Math.random() * 1),
          foulsTeam2: prev.foulsTeam2 + Math.floor(Math.random() * 1),
          cornersTeam1: prev.cornersTeam1 + Math.floor(Math.random() * 1),
          cornersTeam2: prev.cornersTeam2 + Math.floor(Math.random() * 1),
        }));
      }, 30000);

      return () => clearInterval(matchInterval);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  const { team1, team2, score1, score2, competition, stadium } = match;

  if (isLoading) {
    return (
      <Sidebar>
        <Center minH="100vh" bg={bgColor}>
          <Stack align="center" spacing={6}>
            <Spinner
              thickness="4px"
              speed="0.65s"
              emptyColor="gray.200"
              color={avaiColors.primary}
              size="xl"
            />
            <Text fontSize="xl" color={textColor}>
              Carregando dados da partida...
            </Text>
          </Stack>
        </Center>
      </Sidebar>
    );
  }

  return (
    <Sidebar>
      <Box minH="100vh" bg={bgColor} color={textColor}>
      {/* Match Header with Avaí theme */}
      <Box 
        bgGradient={`linear(to-r, ${avaiColors.darkBlue}, ${avaiColors.primary})`}
        color="white"
        py={6}
        boxShadow="lg"
      >
        <Flex direction="column" align="center" maxW="1200px" mx="auto" px={4}>
          <Badge 
            bg={avaiColors.accent}
            color="gray.800"
            mb={2} 
            fontSize="sm" 
            px={3} 
            py={1} 
            borderRadius="full"
            fontWeight="bold"
          >
            {competition}
          </Badge>
          <Text fontSize="sm" mb={1}>{stadium}</Text>
          
          <Flex 
            justify="space-between" 
            align="center" 
            w="100%" 
            maxW="800px" 
            mt={4}
          >
            {/* Team 1 - Avaí */}
            <Flex direction="column" align="center" flex={1}>
              <Image
                src={getTeamLogo(team1)}
                alt={team1}
                w="80px"
                h="80px"
                objectFit="contain"
                mb={3}
              />
              <Text fontWeight="bold" fontSize="lg" textAlign="center">
                {team1}
              </Text>
            </Flex>

            {/* Score */}
            <Flex direction="column" align="center" mx={8}>
              <Flex align="baseline">
                <Text fontSize="5xl" fontWeight="extrabold" lineHeight="1">
                  {score1}
                </Text>
                <Text fontSize="3xl" mx={2}>x</Text>
                <Text fontSize="5xl" fontWeight="extrabold" lineHeight="1">
                  {score2}
                </Text>
              </Flex>
              <Badge 
                bg={avaiColors.primary} 
                color="white" 
                mt={2} 
                px={2} 
                py={1}
                border={`2px solid ${avaiColors.accent}`}
              >
                {matchTime}'
              </Badge>
            </Flex>

            {/* Team 2 */}
            <Flex direction="column" align="center" flex={1}>
              <Image
                src={getTeamLogo(team2)}
                alt={team2}
                w="80px"
                h="80px"
                objectFit="contain"
                mb={3}
              />
              <Text fontWeight="bold" fontSize="lg" textAlign="center">
                {team2}
              </Text>
            </Flex>
          </Flex>
        </Flex>
      </Box>

    {/* Video ao vivo (mock) */}
<Card 
  bg={cardBg} 
  border="1px" 
  borderColor={borderColor} 
  mb={6}
  boxShadow="sm"
  maxW="800px" // largura máxima
  mx="auto"   // centraliza horizontalmente
>
  <CardBody p={0}>
    <Box
      position="relative"
      height="600px" // altura fixa menor
      overflow="hidden"
      borderRadius="md"
    >
      <iframe
        src="https://www.youtube.com/embed/fwZ2I15XBio?autoplay=1&mute=1"
        title="Live Match Mock"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%"
        }}
      ></iframe>
    </Box>
  </CardBody>
</Card>



      {/* Main Content */}
      <Box maxW="1200px" mx="auto" px={4} py={8}>
        <Grid templateColumns={{ base: "1fr", lg: "2fr 1fr" }} gap={8}>
          {/* Left Column */}
          <Box>
            {/* Match Highlights */}
            <Card 
              bg={cardBg} 
              border="1px" 
              borderColor={borderColor} 
              mb={6}
              boxShadow="sm"
            >
              <CardBody>
                <Flex justify="space-between" align="center" mb={4}>
                  <Text fontSize="xl" fontWeight="bold" color={avaiColors.primary}>
                    Destaques da Partida
                  </Text>
                  <Badge 
                    bg={avaiColors.primary} 
                    color="white" 
                    px={2} 
                    py={1}
                    border={`1px solid ${avaiColors.accent}`}
                  >
                    AO VIVO
                  </Badge>
                </Flex>
                
                <Stack spacing={3}>
                  {matchEvents.map((event, index) => (
                    <Flex 
                      key={index}
                      align="center"
                      p={3}
                      bg={event.team === "home" ? "blue.50" : "gray.100"}
                      borderRadius="md"
                      borderLeftWidth="4px"
                      borderLeftColor={event.team === "home" ? avaiColors.primary : "gray.400"}
                    >
                      <Box mr={3}>
                        {getEventIcon(event.event)}
                      </Box>
                      <Text fontWeight="medium" flex={1}>
                        {event.player} - {event.event}
                      </Text>
                      <Badge 
                        bg={avaiColors.primary} 
                        color="white" 
                        px={2}
                      >
                        {event.minute}'
                      </Badge>
                    </Flex>
                  ))}
                </Stack>
              </CardBody>
            </Card>

            {/* Match Statistics */}
            <Card 
              bg={cardBg} 
              border="1px" 
              borderColor={borderColor}
              boxShadow="sm"
            >
              <CardBody>
                <Text 
                  fontSize="xl" 
                  fontWeight="bold" 
                  mb={6} 
                  textAlign="center"
                  color={avaiColors.primary}
                >
                  Estatísticas do Jogo
                </Text>

                {/* Possession */}
                <Box mb={8}>
                  <Flex justify="space-between" mb={2}>
                    <Text fontWeight="medium" color={avaiColors.primary}>{team1}</Text>
                    <Text fontWeight="medium">Posse de Bola</Text>
                    <Text fontWeight="medium">{team2}</Text>
                  </Flex>
                  <Flex align="center">
                    <Text w="50px" textAlign="right" pr={2} fontWeight="bold" color={avaiColors.primary}>
                      {stats.possessionTeam1}%
                    </Text>
                    <Progress 
                      value={stats.possessionTeam1} 
                      flex={1} 
                      colorScheme="blue"
                      h="20px"
                      borderRadius="full"
                      bg="gray.100"
                    />
                    <Text w="50px" textAlign="left" pl={2} fontWeight="bold">
                      {stats.possessionTeam2}%
                    </Text>
                  </Flex>
                </Box>

                {/* Stats Grid */}
                <Grid templateColumns={{ base: "1fr 1fr", md: "1fr 1fr 1fr" }} gap={4}>
                  <StatCard 
                    title="Chutes" 
                    value1={stats.shotsTeam1} 
                    value2={stats.shotsTeam2} 
                    icon={FaFutbol}
                    teamColor={avaiColors.primary}
                  />
                  <StatCard 
                    title="Chutes no Gol" 
                    value1={Math.floor(stats.shotsTeam1 * 0.6)} 
                    value2={Math.floor(stats.shotsTeam2 * 0.5)} 
                    icon={GiSoccerBall}
                    color="green"
                    teamColor={avaiColors.primary}
                  />
                  <StatCard 
                    title="Escanteios" 
                    value1={stats.cornersTeam1} 
                    value2={stats.cornersTeam2} 
                    icon={FaFutbol}
                    teamColor={avaiColors.primary}
                  />
                  <StatCard 
                    title="Faltas" 
                    value1={stats.foulsTeam1} 
                    value2={stats.foulsTeam2} 
                    icon={GiWhistle}
                    color="orange"
                    teamColor={avaiColors.primary}
                  />
                  <StatCard 
                    title="Impedimentos" 
                    value1={stats.offsidesTeam1} 
                    value2={stats.offsidesTeam2} 
                    icon={FaFutbol}
                    teamColor={avaiColors.primary}
                  />
                  <StatCard 
                    title="Cartões Amarelos" 
                    value1={stats.yellowCardsTeam1} 
                    value2={stats.yellowCardsTeam2} 
                    icon={FaFlag}
                    color="yellow"
                    teamColor={avaiColors.primary}
                  />
                  <StatCard 
                    title="Cartões Vermelhos" 
                    value1={stats.redCardsTeam1} 
                    value2={stats.redCardsTeam2} 
                    icon={FaRegIdCard}
                    color="red"
                    teamColor={avaiColors.primary}
                  />
                </Grid>
              </CardBody>
            </Card>
          </Box>

          {/* Right Column */}
          <Box>
            {/* Match Timeline */}
            <Card 
              bg={cardBg} 
              border="1px" 
              borderColor={borderColor} 
              mb={6}
              boxShadow="sm"
            >
              <CardBody>
                <Text fontSize="xl" fontWeight="bold" mb={4} color={avaiColors.primary}>
                  Linha do Tempo
                </Text>
                
                <Box position="relative" pl={8}>
                  {/* Timeline */}
                  <Box 
                    position="absolute" 
                    left="28px" 
                    top="0" 
                    bottom="0" 
                    w="2px" 
                    bg={avaiColors.primary}
                    opacity="0.5"
                  />
                  
                  {Array.from({ length: 9 }).map((_, i) => {
                    const minute = i * 10;
                    const events = matchEvents.filter(e => e.minute >= minute && e.minute < minute + 10);
                    
                    return (
                      <Box key={i} mb={6} position="relative">
                        <Flex align="center" mb={2}>
                          <Box 
                            position="absolute" 
                            left="-30px" 
                            w="12px" 
                            h="12px" 
                            borderRadius="full" 
                            bg={avaiColors.primary}
                            border={`2px solid ${avaiColors.secondary}`}
                          />
                          <Text fontWeight="bold" color={avaiColors.primary}>
                            {minute}'
                          </Text>
                        </Flex>
                        
                        {events.length > 0 ? (
                          <Box 
                            bg="gray.50" 
                            borderRadius="md" 
                            p={3} 
                            borderLeft="3px solid" 
                            borderLeftColor={avaiColors.primary}
                          >
                            {events.map((event, idx) => (
                              <Flex key={idx} align="center" mb={idx < events.length - 1 ? 2 : 0}>
                                <Box mr={2}>
                                  {getEventIcon(event.event)}
                                </Box>
                                <Text fontSize="sm">
                                  {event.minute}' - {event.player} ({event.event})
                                </Text>
                              </Flex>
                            ))}
                          </Box>
                        ) : (
                          <Text fontSize="sm" color="gray.400" pl={4}>
                            Sem eventos
                          </Text>
                        )}
                      </Box>
                    );
                  })}
                </Box>
              </CardBody>
            </Card>

            {/* Team Comparison */}
            <Card 
              bg={cardBg} 
              border="1px" 
              borderColor={borderColor}
              boxShadow="sm"
            >
              <CardBody>
                <Text fontSize="xl" fontWeight="bold" mb={4} color={avaiColors.primary}>
                  Comparação das Equipes
                </Text>
                
                <Stack spacing={4}>
                  <ComparisonStat 
                    label="Posse de Bola" 
                    value1={stats.possessionTeam1} 
                    value2={stats.possessionTeam2} 
                    teamColor={avaiColors.primary}
                  />
                  <ComparisonStat 
                    label="Chutes" 
                    value1={stats.shotsTeam1} 
                    value2={stats.shotsTeam2} 
                    teamColor={avaiColors.primary}
                  />
                  <ComparisonStat 
                    label="Chutes no Gol" 
                    value1={Math.floor(stats.shotsTeam1 * 0.6)} 
                    value2={Math.floor(stats.shotsTeam2 * 0.5)} 
                    teamColor={avaiColors.primary}
                  />
                  <ComparisonStat 
                    label="Faltas" 
                    value1={stats.foulsTeam1} 
                    value2={stats.foulsTeam2} 
                    teamColor={avaiColors.primary}
                  />
                </Stack>
              </CardBody>
            </Card>
          </Box>
        </Grid>
      </Box>
      </Box>
    </Sidebar>
  );
};

// Component for statistic cards
const StatCard: React.FC<{
  title: string;
  value1: number;
  value2: number;
  icon: any;
  color?: string;
  teamColor: string;
}> = ({ title, value1, value2, icon, color = "blue", teamColor }) => {
  return (
    <Card 
      variant="outline" 
      borderColor="gray.200"
      boxShadow="sm"
      _hover={{ transform: "translateY(-2px)", boxShadow: "md" }}
      transition="all 0.2s"
    >
      <CardBody>
        <Flex direction="column" align="center">
          <Icon as={icon} color={`${color}.500`} boxSize={6} mb={2} />
          <Text fontWeight="bold" mb={2}>{title}</Text>
          <Flex justify="space-between" w="100%">
            <Text fontWeight="bold" color={teamColor}>{value1}</Text>
            <Text fontWeight="bold">-</Text>
            <Text fontWeight="bold">{value2}</Text>
          </Flex>
        </Flex>
      </CardBody>
    </Card>
  );
};

// Component for comparison stats
const ComparisonStat: React.FC<{
  label: string;
  value1: number;
  value2: number;
  teamColor: string;
}> = ({ label, value1, value2, teamColor }) => {
  const total = value1 + value2;
  const percentage1 = total > 0 ? Math.round((value1 / total) * 100) : 50;
  const percentage2 = total > 0 ? Math.round((value2 / total) * 100) : 50;

  return (
    <Box>
      <Flex justify="space-between" mb={1}>
        <Text fontSize="sm" fontWeight="medium">{label}</Text>
        <Flex>
          <Text fontSize="sm" fontWeight="bold" color={teamColor} w="40px" textAlign="right">
            {value1}
          </Text>
          <Text fontSize="sm" fontWeight="bold" px={1}>-</Text>
          <Text fontSize="sm" fontWeight="bold" w="40px">
            {value2}
          </Text>
        </Flex>
      </Flex>
      <Flex h="8px" borderRadius="full" overflow="hidden">
        <Box bg={teamColor} w={`${percentage1}%`} />
        <Box bg="gray.400" w={`${percentage2}%`} />
      </Flex>
    </Box>
  );
};

export default LiveMatchPage;
