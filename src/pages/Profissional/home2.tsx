import React from "react";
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
  FaArrowRight
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";


const HomePage = () => {
  const navigate = useNavigate();

  const azulAvaí = "#006CB5";
  const verdeAvaí = "#ddda10";
  const branco = "#FFFFFF";
  const cinzaEscuro = "#1A202C";

  const features = [
    {
      icon: FaUsers,
      title: "Times Profissionais",
      description: "Gerencie e acompanhe todos os times competitivos do Avaí",
      color: azulAvaí,
      route: "/Timesp"
    },
    {
      icon: FaGamepad,
      title: "Jogadores",
      description: "Conheça o elenco completo de jogadores profissionais",
      color: verdeAvaí,
      route: "/profissional"
    },
    {
      icon: FaTrophy,
      title: "Campeonatos",
      description: "Acompanhe todos os torneios e competições",
      color: "#FFD700",
      route: "/torneio"
    },
    {
      icon: FaUserCircle,
      title: "Perfis Personalizados",
      description: "Perfis detalhados de jogadores e times",
      color: "#00D2FF",
      route: "/perfil"
    },
    {
      icon: FaChartLine,
      title: "Estatísticas",
      description: "Dados e analytics de desempenho",
      color: "#00FF9D",
      route: "/estatisticas"
    },
    {
      icon: FaCalendarAlt,
      title: "Calendário",
      description: "Agenda de jogos e eventos",
      color: "#FF6B6B",
      route: "/calendario"
    }
  ];

  const stats = [
    { number: "50+", label: "Jogadores Profissionais" },
    { number: "10+", label: "Times Competitivos" },
    { number: "25+", label: "Campeonatos" },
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

      <Box 
        position="relative"
        py={40}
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
        <Container maxW="container.xl" position="relative" zIndex={2}>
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
                🎮 PLATAFORMA OFICIAL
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
                AVAÍ SPORT GAMER
              </Heading>
              
              <Text fontSize="xl" mb={8} opacity={0.9} maxW="600px">
                A plataforma definitiva para gerenciamento do ecossistema de eSports 
                do Avaí Futebol Clube. Conectamos jogadores, times e torcedores em 
                uma experiência imersiva.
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
                  Explorar Agora
                </Button>
                
              </HStack>
            </Box>
            
            <Box flex={1} textAlign="center">
              <Image
                src="https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&q=80&w=600"
                alt="Avaí E-Sports"
                borderRadius="2xl"
                boxShadow="0 20px 40px rgba(0, 0, 0, 0.6)"
                border={`4px solid ${verdeAvaí}`}
              />
            </Box>
          </Flex>
        </Container>
      </Box>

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

      <Box py={16} position="relative" zIndex={1}>
        <Container maxW="container.xl">
          <VStack spacing={16} align="center">
            <Box textAlign="center">
              <Heading 
                as="h2" 
                size="xl" 
                mb={4}
                bgGradient={`linear(to-r, ${azulAvaí}, ${verdeAvaí})`}
                bgClip="text"
              >
                O QUE VOCÊ ENCONTRARÁ AQUI
              </Heading>
              <Text fontSize="lg" opacity={0.8} maxW="800px">
                Descubra todas as funcionalidades desenvolvidas para elevar 
                a experiência do eSports do Avaí a outro nível
              </Text>
            </Box>

            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={8} w="100%">
              {features.map((feature, index) => (
                <Card
                  key={index}
                  bg="linear-gradient(135deg, #1a1a4a 0%, #2d2d5a 100%)"
                  color={branco}
                  borderRadius="2xl"
                  boxShadow="0 10px 30px rgba(0, 0, 0, 0.5)"
                  border="1px solid"
                  borderColor="rgba(255, 255, 255, 0.1)"
                  transition="all 0.3s ease"
                  _hover={{
                    transform: "translateY(-8px)",
                    boxShadow: `0 15px 35px ${feature.color}40`,
                    borderColor: feature.color,
                    cursor: "pointer"
                  }}
                  onClick={() => navigate(feature.route)}
                >
                  <CardBody p={8}>
                    <VStack spacing={4} align="center" textAlign="center">
                      <Box
                        p={4}
                        borderRadius="xl"
                        bg={`linear-gradient(135deg, ${feature.color} 0%, ${feature.color}22 100%)`}
                        boxShadow={`0 0 20px ${feature.color}40`}
                      >
                        <Icon as={feature.icon} boxSize={8} color={branco} />
                      </Box>
                      
                      <Heading as="h3" size="lg" color={branco}>
                        {feature.title}
                      </Heading>
                      
                      <Text opacity={0.8}>
                        {feature.description}
                      </Text>
                      
                      <Button
                        variant="ghost"
                        color={feature.color}
                        rightIcon={<FaArrowRight />}
                        size="sm"
                        _hover={{ bg: "rgba(255, 255, 255, 0.1)" }}
                      >
                        Explorar
                      </Button>
                    </VStack>
                  </CardBody>
                </Card>
              ))}
            </SimpleGrid>
          </VStack>
        </Container>
      </Box>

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
              PRONTO PARA ENTRAR NO JOGO?
            </Heading>
            
            <Text fontSize="lg" opacity={0.8} maxW="600px">
              Junte-se à comunidade de eSports do Avaí e faça parte dessa 
              revolução digital no mundo dos games competitivos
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
                Começar Agora
              </Button>
              
            </HStack>
          </VStack>
        </Container>
      </Box>
    </Box>
  );
};

export default HomePage;