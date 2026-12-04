import { Box, Button, Flex, Heading, Image, Text } from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";

const News = () => {
  return (
    <Box
      as="main"
      w="100%"
      maxW="100%"
      minW={0}
      minH={{ base: "calc(100vh - 5.75em)", lg: "calc(100vh - 94px)" }}
      bgImage="radial-gradient(ellipse at 12% 0%, rgba(8, 120, 194, 0.16), transparent 34%), radial-gradient(ellipse at 90% 20%, rgba(234, 197, 62, 0.08), transparent 28%), linear-gradient(145deg, #07111D 0%, #08182B 55%, #060D18 100%)"
      color="#A8B4C1"
      px={{ base: 4, sm: 6, lg: 10 }}
      py={{ base: 10, md: 16, lg: 20 }}
    >
      <Flex
        direction="column"
        w="100%"
        maxW="72rem"
        minW={0}
        mx="auto"
        gap={{ base: 7, md: 10 }}
      >
        <Flex direction="column" align="center" textAlign="center" gap={3}>
          <Text
            color="#EAC53E"
            fontSize="xs"
            fontWeight="bold"
            letterSpacing="0.2em"
            textTransform="uppercase"
          >
            Real Deal Arena E-Sports · Competições de jogos
          </Text>
          <Heading
            as="h1"
            fontSize={{ base: "3xl", sm: "4xl", md: "5xl" }}
            lineHeight="1.1"
            color="#FEE460"
          >
            Notícias
          </Heading>
          <Box w="3.5rem" h="3px" bg="#EAC53E" borderRadius="full" />
        </Flex>

        <Box
          as="article"
          w="100%"
          minW={0}
          overflow="hidden"
          bg="#0B1A2A"
          border="1px solid rgba(234, 197, 62, 0.24)"
          borderRadius="2xl"
          boxShadow="0 18px 48px rgba(0, 0, 0, 0.22)"
        >
          <Image
            src={`${process.env.PUBLIC_URL}/assets/images/Arena.png`}
            alt="Identidade visual da plataforma Real Deal Arena E-Sports"
            display="block"
            w="100%"
            h="auto"
            objectFit="cover"
          />

          <Box p={{ base: 5, sm: 7, md: 9 }}>
            <Text
              color="#EAC53E"
              fontSize="xs"
              fontWeight="bold"
              letterSpacing="0.16em"
              textTransform="uppercase"
            >
              Plataforma de competições
            </Text>
            <Heading
              as="h2"
              fontSize={{ base: "xl", sm: "2xl", md: "3xl" }}
              lineHeight="1.2"
              color="#FEE460"
              mt={3}
            >
              Real Deal Arena E-Sports: uma nova plataforma para competir
            </Heading>
            <Text
              mt={{ base: 4, md: 5 }}
              maxW="68ch"
              fontSize={{ base: "sm", sm: "md" }}
              lineHeight="1.8"
              color="#A8B4C1"
            >
              A Real Deal Arena E-Sports está sendo desenvolvida para aproximar jogadores,
              equipes e competições em um só lugar. A proposta é permitir que
              cada pessoa crie seu perfil, monte um time e participe de torneios
              e desafios X1 em diferentes modalidades. Queremos fortalecer a
              comunidade gamer e abrir espaço para novos talentos.
            </Text>

            <Button
              as={RouterLink}
              to="/e-sports"
              mt={{ base: 5, md: 7 }}
              w={{ base: "100%", sm: "fit-content" }}
              whiteSpace="normal"
              bg="#EAC53E"
              color="#07111D"
              transition="background-color 180ms ease, transform 180ms ease"
              _hover={{ bg: "#FEE460", transform: "translateY(-1px)" }}
              _focusVisible={{ outline: "2px solid #FEE460", outlineOffset: "3px" }}
            >
              Conheça a plataforma
            </Button>
          </Box>
        </Box>
      </Flex>
    </Box>
  );
};

export default News;
