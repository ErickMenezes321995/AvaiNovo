import React, { useState, useEffect } from "react";
import { keyframes } from "@emotion/react";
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
  Divider,
  IconButton,
  Button,
  Card,
  CardBody,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  SimpleGrid,
  Image,
  Spinner,
  useToast
} from "@chakra-ui/react";
import { 
  FiShare2,
  FiHeart,
  FiAward,
  FiCalendar,
  FiMapPin,
  FiMail,
  FiEdit,
  FiArrowLeft
} from "react-icons/fi";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Sidebar from "../../componente_gamer/sidebar";

// Interface para os dados do jogador
interface Jogador {
  id: number;
  created_at: string;
  nickname: string;
  role: string;
  position: string;
  user_id: number;
  team_id: number;
  nome_completo?: string;
  data_nascimento?: string;
  localizacao?: string;
  email?: string;
  plataforma?: string;
  sobre?: string;
  avatar?: string;
}

interface Time {
  id: number;
  name: string;
  logo: string;
}

interface Torneio {
  id: number;
  nome: string;
  data: string;
}

// Animação de brilho pulsante
const pulse = keyframes`
  0% { box-shadow: 0 0 5px #00ccff, 0 0 10px #00ccff, 0 0 15px #00ccff; }
  50% { box-shadow: 0 0 10px #00ccff, 0 0 20px #00ccff, 0 0 25px #00ccff; }
  100% { box-shadow: 0 0 5px #00ccff, 0 0 10px #00ccff, 0 0 15px #00ccff; }
`;

// Animação de brilho nas bordas
const borderGlow = keyframes`
  0% { border-color: rgba(0, 204, 255, 0.5); }
  50% { border-color: rgba(0, 204, 255, 1); }
  100% { border-color: rgba(0, 204, 255, 0.5); }
`;

// Cores do tema gamer
const azulNeon = "#00ccff";
const roxoNeon = "#7700ff";
const azulEscuro = "#0a0a2a";
const roxoEscuro = "#1a1a4a";
const branco = "#ffffff";
const preto = "#000000";

const PerfilJogadorEsports: React.FC = () => {
  const [favoritado, setFavoritado] = useState(false);
  const [abaAtiva, setAbaAtiva] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [jogador, setJogador] = useState<Jogador | null>(null);
  const [time, setTime] = useState<Time | null>(null);
  const [torneios, setTorneios] = useState<Torneio[]>([]);
  
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  const API_HEADERS = {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
            apikey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };

  useEffect(() => {
    const carregarDadosJogador = async () => {
      if (!id) return;
      
      setCarregando(true);
      try {
        // Buscar dados do jogador
        const responseJogador = await axios.get(
          `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/players?id=eq.${id}`,
          { headers: API_HEADERS }
        );
        
        if (responseJogador.data && responseJogador.data.length > 0) {
          const jogadorData = responseJogador.data[0];
          setJogador(jogadorData);
          
          // Buscar dados do time se o jogador tiver um team_id
          if (jogadorData.team_id) {
            try {
              const responseTime = await axios.get(
                `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/teams?id=eq.${jogadorData.team_id}`,
                { headers: API_HEADERS }
              );
              
              if (responseTime.data && responseTime.data.length > 0) {
                setTime(responseTime.data[0]);
              }
            } catch (error) {
              console.error("Erro ao buscar time:", error);
            }
          }
          
          // Buscar torneios do jogador
          try {
            const responseTorneios = await axios.get(
              `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/torneios_jogadores?player_id=eq.${id}`,
              { headers: API_HEADERS }
            );
            
            if (responseTorneios.data) {
              setTorneios(responseTorneios.data);
            }
          } catch (error) {
            console.error("Erro ao buscar torneios:", error);
            // Dados mockados para exemplo
            setTorneios([
              { id: 1, nome: "Torneio FIFA 2025", data: "2025-06-05" },
              { id: 2, nome: "Campeonato de Verão PS5", data: "2024-08-12" },
              { id: 3, nome: "Copa E-Sports", data: "2024-03-15" }
            ]);
          }
        } else {
          toast({
            title: "Jogador não encontrado",
            status: "error",
            duration: 3000,
          });
          navigate("/jogadores");
        }
      } catch (error) {
        console.error("Erro ao carregar dados do jogador:", error);
        toast({
          title: "Erro ao carregar dados",
          status: "error",
          duration: 3000,
        });
      } finally {
        setCarregando(false);
      }
    };

    carregarDadosJogador();
  }, [id, navigate, toast]);

  if (carregando) {
    return (
      <Sidebar>
        <Box 
          display="flex" 
          justifyContent="center" 
          alignItems="center" 
          minH="100vh"
          bg="radial-gradient(ellipse at center, #0a0a2a 0%, #000000 70%)"
        >
          <Spinner 
            size="xl" 
            color={azulNeon} 
            thickness="4px" 
            emptyColor="rgba(0, 204, 255, 0.2)"
          />
        </Box>
      </Sidebar>
    );
  }

  if (!jogador) {
    return (
      <Sidebar>
        <Box 
          textAlign="center" 
          py={10}
          bg="radial-gradient(ellipse at center, #0a0a2a 0%, #000000 70%)"
          minH="100vh"
          display="flex"
          flexDirection="column"
          justifyContent="center"
          alignItems="center"
        >
          <Heading 
            color={azulNeon}
            bgGradient="linear(to-r, #00ccff, #ffffff)"
            bgClip="text"
            mb={4}
          >
            Jogador não encontrado
          </Heading>
          <Button 
            leftIcon={<FiArrowLeft />} 
            bg={azulNeon}
            color={preto}
            size="md" 
            borderRadius="md"
            _hover={{ 
              bg: "white", 
              transform: "translateY(-2px)", 
              boxShadow: `0 0 15px ${azulNeon}` 
            }}
            transition="all 0.2s"
            fontWeight="bold"
            onClick={() => navigate("/jogadores")}
          >
            Voltar para Jogadores
          </Button>
        </Box>
      </Sidebar>
    );
  }

  // Dados padrão caso não estejam preenchidos no banco
  const dadosJogador = {
    nome: jogador.nome_completo || "Nome não informado",
    apelido: jogador.nickname,
    tag: "JOGADOR PROFISSIONAL",
    posicao: jogador.position || "Posição não definida",
    time: time?.name || "Sem time",
    plataforma: jogador.plataforma || "Plataforma não informada",
    dataNascimento: jogador.data_nascimento ? new Date(jogador.data_nascimento).toLocaleDateString('pt-BR') : "Não informada",
    localizacao: jogador.localizacao || "Localização não informada",
    email: jogador.email || "E-mail não informado",
    tags: [jogador.role, jogador.position, "Esportes"].filter(Boolean) as string[],
    avatar: jogador.avatar || "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?auto=format&fit=crop&q=80&w=400",
    vitoriasTorneios: torneios.map(t => ({
      nome: t.nome,
      data: new Date(t.data).toLocaleDateString('pt-BR')
    })),
    sobre: jogador.sobre || "Jogador profissional competindo no cenário de e-sports."
  };

  return (
    <Sidebar>
      <Box 
        bg="radial-gradient(ellipse at center, #0a0a2a 0%, #000000 70%)" 
        minH="100vh" 
        py={8}  
        marginTop="60px" 
        position="relative"
        overflow="hidden"
        _before={{
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `
            radial-gradient(circle at 15% 50%, rgba(0, 204, 255, 0.15) 0%, transparent 25%),
            radial-gradient(circle at 85% 30%, rgba(119, 0, 255, 0.15) 0%, transparent 25%),
            linear-gradient(to bottom, rgba(0, 0, 0, 0.9) 0%, rgba(26, 32, 44, 0.9) 100%)
          `,
          zIndex: 0
        }}
      >
        <Container maxW="container.lg" position="relative" zIndex={1}>
          {/* Botão Voltar */}
          <Button 
            leftIcon={<FiArrowLeft />} 
            bg="rgba(0, 0, 0, 0.3)"
            color={azulNeon}
            border="1px solid"
            borderColor="rgba(0, 204, 255, 0.5)"
            size="md" 
            borderRadius="md"
            mb={6}
            _hover={{ 
              bg: "rgba(0, 204, 255, 0.2)", 
              color: "white",
              animation: `${borderGlow} 1.5s infinite ease-in-out`
            }}
            onClick={() => navigate(-1)}
          >
            Voltar
          </Button>

          {/* Cartão principal */}
          <Card 
            bg="linear-gradient(180deg, #0a0a2a 0%, #1a1a4a 100%)"
            boxShadow="0 10px 30px rgba(0, 0, 0, 0.8)" 
            overflow="hidden" 
            borderRadius="xl"
            border="2px solid"
            borderColor="rgba(0, 204, 255, 0.3)"
            position="relative"
            _before={{
              content: '""',
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "4px",
              background: "linear-gradient(90deg, #00ccff, #0077ff, #7700ff)",
              animation: `${pulse} 3s infinite ease-in-out`,
              zIndex: 1
            }}
          >
            <CardBody p={0}>
              {/* Seção superior com tema gamer */}
              <Box 
                bg="linear-gradient(135deg, #0a0a2a 0%, #1a1a4a 100%)"
                color={branco} 
                p={8}
                position="relative"
                overflow="hidden"
                _after={{
                  content: '""',
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundImage: "radial-gradient(circle at 75% 30%, rgba(0, 204, 255, 0.2) 0%, transparent 30%)",
                  pointerEvents: "none"
                }}
              >
                <Flex direction={{ base: "column", md: "row" }} align="center">
                  <Box position="relative">
                    <Avatar 
                      src={dadosJogador.avatar} 
                      size="2xl" 
                      mr={{ base: 0, md: 8 }} 
                      mb={{ base: 4, md: 0 }}
                      border={`4px solid ${azulNeon}`}
                      boxShadow="0 0 20px rgba(0, 204, 255, 0.7)"
                    />
                    <Box
                      position="absolute"
                      bottom={0}
                      right={{ base: "30%", md: 6 }}
                      bg={azulNeon}
                      color={preto}
                      px={3}
                      py={1}
                      borderRadius="full"
                      fontSize="sm"
                      fontWeight="bold"
                      boxShadow="0 0 10px rgba(0, 204, 255, 0.7)"
                    >
                      #{dadosJogador.posicao}
                    </Box>
                  </Box>
                  
                  <VStack align={{ base: "center", md: "flex-start" }} spacing={2} flex="1">
                    <Heading 
                      size="lg" 
                      fontWeight="800"
                      textShadow="0 2px 4px rgba(0,0,0,0.5)"
                      bgGradient="linear(to-r, #00ccff, #ffffff)"
                      bgClip="text"
                    >
                      {dadosJogador.apelido}
                    </Heading>
                    <Badge 
                      bg={azulNeon}
                      color={preto}
                      fontSize="0.8em" 
                      px={3} 
                      py={1} 
                      borderRadius="full"
                      boxShadow="0 0 10px rgba(0, 204, 255, 0.7)"
                    >
                      {dadosJogador.tag}
                    </Badge>
                    <Text fontSize="lg" opacity={0.9}>
                      {dadosJogador.posicao} • {dadosJogador.time}
                    </Text>
                    <HStack spacing={3} mt={2}>
                      {dadosJogador.tags.map((tag, index) => (
                        <Badge 
                          key={index} 
                          bg="rgba(0, 0, 0, 0.3)"
                          color={azulNeon}
                          border="1px solid"
                          borderColor="rgba(0, 204, 255, 0.5)"
                          px={3} 
                          py={1} 
                          borderRadius="full"
                          fontSize="sm"
                          boxShadow="0 0 8px rgba(0, 204, 255, 0.5)"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </HStack>
                  </VStack>
                  
                  <Box position="absolute" top="24px" right="24px">
                    <Button 
                      leftIcon={<FiEdit />} 
                      bg={azulNeon}
                      color={preto}
                      size="sm" 
                      borderRadius="md"
                      _hover={{ 
                        bg: "white", 
                        transform: "translateY(-2px)", 
                        boxShadow: `0 0 15px ${azulNeon}` 
                      }}
                      transition="all 0.2s"
                      fontWeight="bold"
                    >
                      Editar
                    </Button>
                  </Box>
                </Flex>
              </Box>
              
              <Tabs 
                variant="unstyled" 
                mb={8} 
                onChange={(index) => setAbaAtiva(index)}
                isFitted
              >
                <TabList 
                  bg="rgba(0, 0, 0, 0.3)" 
                  borderRadius="md" 
                  p={1} 
                  mx={6} 
                  mt={6}
                  border="1px solid"
                  borderColor="rgba(0, 204, 255, 0.3)"
                >
                  <Tab 
                    fontWeight="bold" 
                    color="gray.300"
                    _selected={{ 
                      color: branco, 
                      bg: "rgba(0, 204, 255, 0.2)", 
                      borderRadius: "md", 
                      boxShadow: `0 0 10px ${azulNeon}`,
                      border: "1px solid",
                      borderColor: azulNeon
                    }}
                    py={3}
                    transition="all 0.3s"
                    _hover={{ color: branco, transform: "translateY(-2px)" }}
                  >
                    Visão Geral
                  </Tab>
                  <Tab 
                    fontWeight="bold" 
                    color="gray.300"
                    _selected={{ 
                      color: branco, 
                      bg: "rgba(0, 204, 255, 0.2)", 
                      borderRadius: "md", 
                      boxShadow: `0 0 10px ${azulNeon}`,
                      border: "1px solid",
                      borderColor: azulNeon
                    }}
                    py={3}
                    transition="all 0.3s"
                    _hover={{ color: branco, transform: "translateY(-2px)" }}
                  >
                    Torneios
                  </Tab>
                  <Tab 
                    fontWeight="bold" 
                    color="gray.300"
                    _selected={{ 
                      color: branco, 
                      bg: "rgba(0, 204, 255, 0.2)", 
                      borderRadius: "md", 
                      boxShadow: `0 0 10px ${azulNeon}`,
                      border: "1px solid",
                      borderColor: azulNeon
                    }}
                    py={3}
                    transition="all 0.3s"
                    _hover={{ color: branco, transform: "translateY(-2px)" }}
                  >
                    Estatísticas
                  </Tab>
                  <Tab 
                    fontWeight="bold" 
                    color="gray.300"
                    _selected={{ 
                      color: branco, 
                      bg: "rgba(0, 204, 255, 0.2)", 
                      borderRadius: "md", 
                      boxShadow: `0 0 10px ${azulNeon}`,
                      border: "1px solid",
                      borderColor: azulNeon
                    }}
                    py={3}
                    transition="all 0.3s"
                    _hover={{ color: branco, transform: "translateY(-2px)" }}
                  >
                    Sobre
                  </Tab>
                </TabList>
              </Tabs>

              <Box p={8}>
                {abaAtiva === 0 && ( 
                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={8}>
                    <Box>
                      <Heading 
                        size="md" 
                        mb={4} 
                        fontWeight="700" 
                        bgGradient="linear(to-r, #00ccff, #ffffff)"
                        bgClip="text"
                      >
                        <Box as="span" borderBottom="2px solid" borderColor={azulNeon} pb={1}>
                          Informações Pessoais
                        </Box>
                      </Heading>
                      <VStack align="flex-start" spacing={4}>
                        {[
                          { icon: null, label: "Nome", value: dadosJogador.nome },
                          { icon: <FiCalendar />, label: "Data de Nascimento", value: dadosJogador.dataNascimento },
                          { icon: <FiMapPin />, label: "Localização", value: dadosJogador.localizacao },
                          { icon: <FiMail />, label: "Email", value: dadosJogador.email }
                        ].map((item, index) => (
                          <Box 
                            key={index} 
                            w="100%" 
                            p={4} 
                            bg="rgba(0, 0, 0, 0.2)" 
                            borderRadius="md"
                            border="1px solid"
                            borderColor="rgba(0, 204, 255, 0.3)"
                            transition="all 0.2s"
                            _hover={{ 
                              transform: "translateX(5px)", 
                              boxShadow: "0 0 10px rgba(0, 204, 255, 0.3)",
                              borderColor: azulNeon
                            }}
                          >
                            <Text fontWeight="bold" color={azulNeon} fontSize="sm">{item.label}</Text>
                            <HStack mt={1} color={branco}>
                              {item.icon}
                              <Text fontWeight="medium">{item.value}</Text>
                            </HStack>
                          </Box>
                        ))}
                      </VStack>
                    </Box>
                    
                    <Box>
                      <Heading 
                        size="md" 
                        mb={4} 
                        fontWeight="700" 
                        bgGradient="linear(to-r, #7700ff, #ffffff)"
                        bgClip="text"
                      >
                        <Box as="span" borderBottom="2px solid" borderColor={roxoNeon} pb={1}>
                          Detalhes do Jogador
                        </Box>
                      </Heading>
                      <VStack align="flex-start" spacing={4}>
                        {[
                          { label: "Apelido", value: dadosJogador.apelido },
                          { label: "Posição", value: dadosJogador.posicao },
                          { label: "Time", value: dadosJogador.time },
                          { label: "Plataforma", value: dadosJogador.plataforma }
                        ].map((item, index) => (
                          <Box 
                            key={index} 
                            w="100%" 
                            p={4} 
                            bg="rgba(0, 0, 0, 0.2)" 
                            borderRadius="md"
                            border="1px solid"
                            borderColor="rgba(119, 0, 255, 0.3)"
                            transition="all 0.2s"
                            _hover={{ 
                              transform: "translateX(5px)", 
                              boxShadow: "0 0 10px rgba(119, 0, 255, 0.3)",
                              borderColor: roxoNeon
                            }}
                          >
                            <Text fontWeight="bold" color={roxoNeon} fontSize="sm">{item.label}</Text>
                            <Text fontWeight="medium" mt={1} color={branco}>{item.value}</Text>
                          </Box>
                        ))}
                      </VStack>
                    </Box>
                  </SimpleGrid>
                )}
                
                {abaAtiva === 1 && ( 
                  <Box>
                    <Heading 
                      size="md" 
                      mb={6} 
                      fontWeight="700" 
                      bgGradient="linear(to-r, #00ccff, #ffffff)"
                      bgClip="text"
                    >
                      <Box as="span" borderBottom="2px solid" borderColor={azulNeon} pb={1}>
                        Torneios Participados
                      </Box>
                    </Heading>
                    {dadosJogador.vitoriasTorneios.length > 0 ? (
                      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                        {dadosJogador.vitoriasTorneios.map((torneio, index) => (
                          <Box 
                            key={index} 
                            p={5} 
                            border="1px solid"
                            borderColor="rgba(0, 204, 255, 0.3)"
                            borderRadius="lg"
                            bg="rgba(0, 0, 0, 0.2)"
                            boxShadow="md"
                            transition="all 0.3s"
                            _hover={{ 
                              transform: "translateY(-5px)", 
                              boxShadow: "0 10px 25px rgba(0, 204, 255, 0.5)",
                              borderColor: azulNeon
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
                              background: "linear-gradient(90deg, #00ccff, #0077ff, #7700ff)",
                            }}
                          >
                            <Flex justify="space-between" align="center">
                              <VStack align="flex-start" spacing={1}>
                                <Text fontWeight="bold" fontSize="lg" color={branco}>{torneio.nome}</Text>
                                <HStack color={azulNeon}>
                                  <FiCalendar size={16} />
                                  <Text fontSize="sm">{torneio.data}</Text>
                                </HStack>
                              </VStack>
                              <Badge 
                                bg={azulNeon}
                                color={preto}
                                p={2} 
                                borderRadius="full" 
                                fontSize="md"
                                boxShadow={`0 0 10px ${azulNeon}`}
                              >
                                <FiAward size={20} />
                              </Badge>
                            </Flex>
                          </Box>
                        ))}
                      </SimpleGrid>
                    ) : (
                      <Text color="gray.400" textAlign="center" py={8}>
                        Este jogador ainda não participou de torneios.
                      </Text>
                    )}
                  </Box>
                )}
                
                {abaAtiva === 2 && ( 
                  <Box textAlign="center" py={10}>
                    <Heading 
                      size="md" 
                      mb={3} 
                      fontWeight="700" 
                      bgGradient="linear(to-r, #00ccff, #ffffff)"
                      bgClip="text"
                    >
                      <Box as="span" borderBottom="2px solid" borderColor={azulNeon} pb={1}>
                        Estatísticas de Performance
                      </Box>
                    </Heading>
                    <SimpleGrid columns={{ base: 2, md: 4 }} spacing={5} mt={8}>
                      {[
                        { label: "Vitórias", value: "87%", color: azulNeon },
                        { label: "Gols", value: "245", color: roxoNeon },
                        { label: "Assistências", value: "132", color: "#00ff99" },
                        { label: "Partidas", value: "156", color: "#ff9900" }
                      ].map((stat, index) => (
                        <Box 
                          key={index}
                          p={5}
                          bg="rgba(0, 0, 0, 0.2)"
                          borderRadius="lg"
                          boxShadow="md"
                          border="1px solid"
                          borderColor={`rgba(${stat.color === azulNeon ? "0,204,255" : stat.color === roxoNeon ? "119,0,255" : "0,255,153"}, 0.3)`}
                          transition="all 0.3s"
                          _hover={{ 
                            transform: "translateY(-5px)", 
                            boxShadow: `0 10px 25px ${stat.color}40`,
                            borderColor: stat.color
                          }}
                        >
                          <Text fontSize="2xl" fontWeight="bold" color={stat.color}>
                            {stat.value}
                          </Text>
                          <Text color="gray.400" mt={2}>
                            {stat.label}
                          </Text>
                        </Box>
                      ))}
                    </SimpleGrid>
                  </Box>
                )}
                
                {abaAtiva === 3 && ( 
                  <Box>
                    <Heading 
                      size="md" 
                      mb={4} 
                      fontWeight="700" 
                      bgGradient="linear(to-r, #00ccff, #ffffff)"
                      bgClip="text"
                    >
                      <Box as="span" borderBottom="2px solid" borderColor={azulNeon} pb={1}>
                        Sobre
                      </Box>
                    </Heading>
                    <Text 
                      mb={6} 
                      fontSize="lg" 
                      color={branco} 
                      bg="rgba(0, 0, 0, 0.2)" 
                      p={5} 
                      borderRadius="md"
                      border="1px solid"
                      borderColor="rgba(0, 204, 255, 0.3)"
                    >
                      {dadosJogador.sobre}
                    </Text>
                    
                    <Divider my={6} borderColor="rgba(0, 204, 255, 0.3)" />
                    
                    <Heading 
                      size="md" 
                      mb={4} 
                      fontWeight="700" 
                      bgGradient="linear(to-r, #7700ff, #ffffff)"
                      bgClip="text"
                    >
                      <Box as="span" borderBottom="2px solid" borderColor={roxoNeon} pb={1}>
                        Destaques da Carreira
                      </Box>
                    </Heading>
                    <VStack align="stretch" spacing={3}>
                      {[
                        `Jogador profissional representando ${dadosJogador.time}`,
                        "Competidor ativo no cenário de e-sports",
                        "Dedicado ao aprimoramento contínuo",
                        "Comprometido com o trabalho em equipe"
                      ].map((item, index) => (
                        <HStack 
                          key={index} 
                          p={4} 
                          bg="rgba(0, 0, 0, 0.2)" 
                          borderRadius="md"
                          border="1px solid"
                          borderColor="rgba(0, 204, 255, 0.3)"
                          transition="all 0.2s"
                          _hover={{ 
                            bg: "rgba(0, 204, 255, 0.1)", 
                            transform: "translateX(5px)",
                            borderColor: azulNeon
                          }}
                        >
                          <Box color={azulNeon}>
                            <FiAward />
                          </Box>
                          <Text color={branco}>{item}</Text>
                        </HStack>
                      ))}
                    </VStack>
                  </Box>
                )}
              </Box>
            </CardBody>
          </Card>
          
          <Box mt={8} textAlign="center">
            <Text fontSize="sm" color="gray.500">
              © {new Date().getFullYear()} E-Sports Gaming Hub. Todos os direitos reservados.
            </Text>
          </Box>
        </Container>
      </Box>
    </Sidebar>
  );
};

export default PerfilJogadorEsports;