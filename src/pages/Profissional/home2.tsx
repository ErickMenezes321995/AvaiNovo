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
  SimpleGrid,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaChartLine,
  FaGamepad,
  FaTrophy,
  FaUserCircle,
  FaUsers,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const brandBlue = "#006CB5";
const brandLime = "#DDDA10";
const pageBackground = "#07101E";
const cardBackground = "#0C1C2D";

const features = [
  {
    icon: FaUsers,
    title: "Times profissionais",
    description: "Acompanhe as equipes competitivas do Avaí.",
    route: "/Timesp",
    comingSoon: true,
  },
  {
    icon: FaGamepad,
    title: "Jogadores",
    description: "Conheça os atletas e seus perfis competitivos.",
    route: "/profissional",
    comingSoon: true,
  },
  {
    icon: FaTrophy,
    title: "Campeonatos",
    description: "Consulte torneios e competições.",
    route: "/campeonatos",
    comingSoon: false,
  },
  // {
  //   icon: FaUserCircle,
  //   title: "Perfis",
  //   description: "Informações de jogadores e equipes.",
  //   route: "/perfil",
  // },
  // {
  //   icon: FaChartLine,
  //   title: "Estatísticas",
  //   description: "Acompanhe os números de desempenho.",
  //   route: "/estatisticas",
  // },
  // {
  //   icon: FaCalendarAlt,
  //   title: "Calendário",
  //   description: "Veja a agenda de jogos e eventos.",
  //   route: "/calendario",
  // },
];

const stats = [
  { number: "50+", label: "Jogadores profissionais" },
  { number: "10+", label: "Times competitivos" },
  { number: "25+", label: "Campeonatos" },
  { number: "100+", label: "Títulos conquistados" },
];

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <Box
      minH="100vh"
      bg={pageBackground}
      color="white"
      position="relative"
      overflow="hidden"
      marginTop="-120px"
      _before={{
        content: '""',
        position: "absolute",
        inset: 0,
        backgroundImage:
          "radial-gradient(circle at 12% 18%, rgba(0, 108, 181, 0.28) 0%, transparent 32%), radial-gradient(circle at 88% 42%, rgba(221, 218, 16, 0.09) 0%, transparent 26%)",
        pointerEvents: "none",
      }}
    >
      <Box
        as="section"
        position="relative"
        pt={{ base: 32, md: 40 }}
        pb={{ base: 14, md: 20 }}
        bgGradient="linear(120deg, #071A2C 0%, #0B3154 52%, #064B7A 100%)"
        borderBottom="1px solid"
        borderColor="rgba(91, 174, 229, 0.35)"
      >
        <Container maxW="1240px" px={{ base: 5, md: 8 }} position="relative">
          <Flex
            direction={{ base: "column", lg: "row" }}
            align="center"
            gap={{ base: 10, lg: 14 }}
          >
            <VStack
              flex={1}
              align={{ base: "center", lg: "flex-start" }}
              textAlign={{ base: "center", lg: "left" }}
              spacing={6}
            >
              <Badge
                display="inline-flex"
                alignItems="center"
                bg="rgba(221, 218, 16, 0.1)"
                color="#E9E66B"
                border="1px solid"
                borderColor="rgba(221, 218, 16, 0.32)"
                borderRadius="full"
                px={3.5}
                py={2}
                fontSize="xs"
                fontWeight="bold"
                letterSpacing="0.12em"
              >
                <Icon as={FaGamepad} mr={2} />
                PLATAFORMA OFICIAL
              </Badge>

              <Box>
                <Heading
                  as="h1"
                  fontSize={{ base: "4xl", sm: "5xl", lg: "6xl" }}
                  lineHeight="1.02"
                  letterSpacing="-0.045em"
                  fontWeight="800"
                >
                  AVAÍ{" "}
                  <Box as="span" color={brandLime}>
                    E-SPORTS
                  </Box>
                </Heading>
                <Box
                  mt={5}
                  w={{ base: "54px", lg: "68px" }}
                  h="3px"
                  mx={{ base: "auto", lg: 0 }}
                  borderRadius="full"
                  bg={brandLime}
                />
              </Box>

              <Text
                maxW="590px"
                color="whiteAlpha.800"
                fontSize={{ base: "md", md: "lg" }}
                lineHeight="1.8"
              >
                Times, atletas e competições do Avaí E-Sports. Acesse o elenco,
                acompanhe os torneios e fique por dentro da temporada.
              </Text>

              <HStack spacing={4} pt={1}>
                <Button
                  size="lg"
                  h="54px"
                  px={6}
                  bg={brandLime}
                  color="#111820"
                  borderRadius="lg"
                  fontWeight="bold"
                  rightIcon={<FaArrowRight />}
                  onClick={() => navigate("/campeonatos")}
                  _hover={{
                    bg: "#F0ED42",
                    transform: "translateY(-2px)",
                    boxShadow: "0 10px 28px rgba(221, 218, 16, 0.18)",
                  }}
                  _active={{ transform: "translateY(0)" }}
                  transition="all 180ms ease"
                >
                  Explorar campeonatos
                </Button>
              </HStack>
            </VStack>

            <Box
              flex={1}
              w="100%"
              maxW={{ base: "560px", lg: "none" }}
              p={{ base: 3, md: 4 }}
              bg="rgba(0, 108, 181, 0.18)"
              border="1px solid"
              borderColor="rgba(134, 203, 245, 0.34)"
              borderRadius="2xl"
              boxShadow="0 28px 70px rgba(0, 0, 0, 0.32)"
            >
              <Image
                src={process.env.PUBLIC_URL + "assets/images/banner_avai_esport.png"}
                alt="Identidade visual do Avaí E-Sports"
                w="100%"
                maxH={{ base: "240px", md: "340px" }}
                objectFit="contain"
                borderRadius="xl"
              />
            </Box>
          </Flex>
        </Container>
      </Box>

      <Box as="section" position="relative" zIndex={1} py={{ base: 8, md: 10 }}>
        <Container maxW="1240px" px={{ base: 5, md: 8 }}>
          <SimpleGrid columns={{ base: 2, md: 4 }} spacing={{ base: 3, md: 5 }}>
            {stats.map((stat) => (
              <Box
                key={stat.label}
                p={{ base: 4, md: 5 }}
                bgGradient="linear(145deg, #006CB5 0%, #07518A 54%, #0B3153 100%)"
                border="1px solid"
                borderColor="rgba(134, 203, 245, 0.38)"
                borderTop="3px solid"
                borderTopColor={brandLime}
                borderRadius="xl"
                textAlign="center"
                boxShadow="0 14px 30px rgba(0, 57, 101, 0.24)"
                transition="transform 180ms ease, box-shadow 180ms ease"
                _hover={{
                  transform: "translateY(-3px)",
                  boxShadow: "0 18px 36px rgba(0, 80, 140, 0.34)",
                }}
              >
                <Text
                  fontSize={{ base: "2xl", md: "3xl" }}
                  fontWeight="800"
                  letterSpacing="-0.03em"
                  color={brandLime}
                  mb={1}
                >
                  {stat.number}
                </Text>
                <Text color="#D7EAF6" fontSize={{ base: "xs", sm: "sm" }}>
                  {stat.label}
                </Text>
              </Box>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      <Box
        as="section"
        position="relative"
        zIndex={1}
        py={{ base: 14, md: 20 }}
        bg="rgba(0, 108, 181, 0.035)"
      >
        <Container maxW="1240px" px={{ base: 5, md: 8 }}>
          <VStack spacing={{ base: 8, md: 12 }} align="stretch">
            <Flex
              direction={{ base: "column", md: "row" }}
              align={{ base: "flex-start", md: "end" }}
              justify="space-between"
              gap={4}
            >
              <Box>
                <Text
                  color="#A7C9E3"
                  fontSize="xs"
                  fontWeight="bold"
                  letterSpacing="0.14em"
                  textTransform="uppercase"
                  mb={3}
                >
                  Avaí E-Sports
                </Text>
                <Heading
                  as="h2"
                  fontSize={{ base: "2xl", md: "4xl" }}
                  letterSpacing="-0.035em"
                >
                  Explore a plataforma
                </Heading>
              </Box>
              <Text
                maxW="460px"
                color="whiteAlpha.700"
                lineHeight="1.7"
                fontSize={{ base: "sm", md: "md" }}
              >
                Acesse equipes, atletas, torneios e informações da temporada.
              </Text>
            </Flex>

            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={5}>
              {features.map((feature) => {
                const isComingSoon = feature.comingSoon;

                return (
                  <Card
                    key={feature.title}
                    role={isComingSoon ? undefined : "button"}
                    aria-disabled={isComingSoon || undefined}
                    tabIndex={isComingSoon ? undefined : 0}
                    bg={isComingSoon ? "gray.700" : cardBackground}
                    color={isComingSoon ? "gray.200" : "white"}
                    border="1px solid"
                    borderColor={
                      isComingSoon ? "gray.600" : "rgba(91, 174, 229, 0.2)"
                    }
                    borderRadius="xl"
                    textAlign="left"
                    cursor={isComingSoon ? "default" : "pointer"}
                    transition="all 180ms ease"
                    onClick={
                      isComingSoon ? undefined : () => navigate(feature.route)
                    }
                    onKeyDown={
                      isComingSoon
                        ? undefined
                        : (event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              navigate(feature.route);
                            }
                          }
                    }
                    _hover={
                      isComingSoon
                        ? undefined
                        : {
                            transform: "translateY(-4px)",
                            bg: "#112943",
                            borderColor: brandBlue,
                            boxShadow: "0 18px 40px rgba(0, 51, 92, 0.3)",
                          }
                    }
                    _focusVisible={
                      isComingSoon
                        ? undefined
                        : {
                            outline: "2px solid " + brandLime,
                            outlineOffset: "3px",
                          }
                    }
                  >
                    <CardBody p={{ base: 5, md: 6 }}>
                      <Flex direction="column" align="flex-start" minH="190px">
                        <Flex
                          align="center"
                          justify="center"
                          w="48px"
                          h="48px"
                          mb={6}
                          bg={
                            isComingSoon ? "gray.600" : "rgba(0, 108, 181, 0.3)"
                          }
                          border="1px solid"
                          borderColor={
                            isComingSoon ? "gray.500" : "rgba(87, 174, 235, 0.34)"
                          }
                          borderRadius="lg"
                          color={isComingSoon ? "gray.300" : "#82C7F5"}
                        >
                          <Icon as={feature.icon} boxSize={5} />
                        </Flex>

                        <Heading as="h3" size="md" mb={2}>
                          {feature.title}
                        </Heading>
                        <Text
                          color={isComingSoon ? "gray.300" : "whiteAlpha.700"}
                          fontSize="sm"
                          lineHeight="1.65"
                        >
                          {feature.description}
                        </Text>

                        <HStack
                          mt="auto"
                          pt={6}
                          spacing={2}
                          color={isComingSoon ? "gray.300" : "#A7C9E3"}
                          fontSize="sm"
                          fontWeight="semibold"
                        >
                          <Text>{isComingSoon ? "Em breve" : "Acessar"}</Text>
                          {!isComingSoon && <Icon as={FaArrowRight} boxSize={3} />}
                        </HStack>
                      </Flex>
                    </CardBody>
                  </Card>
                );
              })}
            </SimpleGrid>
          </VStack>
        </Container>
      </Box>

      <Box
        as="section"
        position="relative"
        zIndex={1}
        px={{ base: 5, md: 8 }}
        pb={{ base: 12, md: 16 }}
      >
        <Container maxW="1240px" px={0}>
          <Flex
            direction="column"
            align="center"
            textAlign="center"
            gap={5}
            px={{ base: 6, md: 12 }}
            py={{ base: 10, md: 14 }}
            bgGradient="linear(120deg, #064B7A 0%, #006CB5 68%, #0B3154 100%)"
            border="1px solid"
            borderColor="rgba(134, 203, 245, 0.3)"
            borderRadius="2xl"
          >
            <Text
              color="#A7C9E3"
              fontSize="xs"
              fontWeight="bold"
              letterSpacing="0.14em"
              textTransform="uppercase"
            >
              Avaí E-Sports
            </Text>
            <Heading
              as="h2"
              fontSize={{ base: "2xl", md: "4xl" }}
              letterSpacing="-0.035em"
            >
              Pronto para acompanhar?
            </Heading>
            <Text color="whiteAlpha.700" maxW="560px" lineHeight="1.7">
              Acesse o elenco e conheça as equipes do Avaí E-Sports.
            </Text>
            <Button
              size="lg"
              h="52px"
              px={6}
              mt={2}
              bg={brandLime}
              color="#101722"
              borderRadius="lg"
              fontWeight="bold"
              rightIcon={<FaArrowRight />}
              onClick={() => navigate("/campeonatos")}
              _hover={{
                bg: "#F0ED42",
                transform: "translateY(-2px)",
              }}
              transition="all 180ms ease"
            >
              Conhecer os campeonatos
            </Button>
          </Flex>
        </Container>
      </Box>
    </Box>
  );
};

export default HomePage;
