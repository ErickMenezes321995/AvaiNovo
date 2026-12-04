import {
  Box,
  Button,
  Flex,
  Heading,
  Image,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import { FaGamepad } from "react-icons/fa";

const games = [
  {
    name: "League of Legends",
    imagePath: "assets/images/games/logo-lol.png",
  },
  {
    name: "Free Fire",
    imagePath: "assets/images/games/logo-ff.png",
  },
  {
    name: "FIFA",
    imagePath: "assets/images/logo-fifa.png",
  },
  {
    name: "Valorant",
    imagePath: "assets/images/games/logo-valorant.png",
  },
];

const highlights = [
  {
    label: "Competições",
    title: "Torneios e desafios",
    description:
      "Participe de campeonatos e desafios X1 em diferentes modalidades.",
  },
  {
    label: "Comunidade",
    title: "Jogadores e equipes",
    description:
      "Crie seu perfil, monte seu time e conecte-se com quem também gosta de competir.",
  },
];

const ESports = () => {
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
            Real Deal Arena E-Sports · Plataforma de competições
          </Text>
          <Heading
            as="h1"
            fontSize={{ base: "3xl", sm: "4xl", md: "5xl" }}
            lineHeight="1.1"
            color="#FEE460"
          >
            O que é E-Sports?
          </Heading>
          <Box w="3.5rem" h="3px" bg="#EAC53E" borderRadius="full" />
        </Flex>

        <Box
          w="100%"
          minW={0}
          p={{ base: 5, sm: 7, md: 9 }}
          bg="linear-gradient(135deg, rgba(13, 32, 51, 0.96), rgba(8, 22, 38, 0.96))"
          border="1px solid rgba(234, 197, 62, 0.24)"
          borderLeft={{ base: "1px solid", md: "3px solid" }}
          borderLeftColor="#EAC53E"
          borderRadius="2xl"
          boxShadow="0 18px 48px rgba(0, 0, 0, 0.22)"
        >
          <Text
            fontSize={{ base: "md", sm: "lg", md: "xl" }}
            lineHeight="1.8"
            color="#D7E0E9"
          >
            E-Sports são competições de jogos eletrônicos disputadas
            individualmente ou em equipe. A Real Deal Arena E-Sports está sendo
            desenvolvida como uma plataforma para reunir{" "}
            <Text
              as="span"
              display="inline"
              color="#FEE460"
              fontWeight="semibold"
            >
              jogadores, times e torneios
            </Text>{" "}
            em diferentes modalidades.
          </Text>
          <Text
            mt={{ base: 4, md: 5 }}
            fontSize={{ base: "sm", sm: "md" }}
            lineHeight="1.8"
            color="#A8B4C1"
          >
            A proposta é permitir que os participantes criem perfis, montem
            equipes e disputem campeonatos e desafios X1 em um só lugar.
          </Text>
        </Box>

        <SimpleGrid
          columns={{ base: 1, md: 2 }}
          spacing={{ base: 4, md: 6 }}
          w="100%"
          minW={0}
        >
          {highlights.map((highlight) => (
            <Box
              key={highlight.title}
              minW={0}
              h="100%"
              p={{ base: 5, sm: 7, md: 8 }}
              bg="rgba(7, 17, 29, 0.72)"
              border="1px solid rgba(255, 255, 255, 0.12)"
              borderRadius="2xl"
              boxShadow="0 14px 36px rgba(0, 0, 0, 0.18)"
            >
              <Text
                color="#EAC53E"
                fontSize="xs"
                fontWeight="bold"
                letterSpacing="0.16em"
                textTransform="uppercase"
              >
                {highlight.label}
              </Text>
              <Heading
                as="h2"
                size={{ base: "md", md: "lg" }}
                color="#FEE460"
                mt={3}
              >
                {highlight.title}
              </Heading>
              <Text
                mt={4}
                fontSize={{ base: "sm", sm: "md" }}
                lineHeight="1.8"
                color="#A8B4C1"
              >
                {highlight.description}
              </Text>
            </Box>
          ))}
        </SimpleGrid>

        <Box w="100%" minW={0}>
          <Flex
            direction={{ base: "column", sm: "row" }}
            align={{ base: "flex-start", sm: "center" }}
            justify="space-between"
            gap={4}
            mb={{ base: 4, md: 5 }}
          >
            <Box>
              <Text
                color="#EAC53E"
                fontSize="xs"
                fontWeight="bold"
                letterSpacing="0.18em"
                textTransform="uppercase"
              >
                Diversas modalidades
              </Text>
              <Heading
                as="h2"
                size={{ base: "lg", md: "xl" }}
                color="#FEE460"
                mt={2}
              >
                Jogos em destaque
              </Heading>
            </Box>
            <Text
              maxW={{ base: "100%", sm: "32rem" }}
              fontSize={{ base: "sm", sm: "md" }}
              lineHeight="1.7"
            >
              Explore as modalidades presentes na Arena e encontre seu próximo
              desafio.
            </Text>
          </Flex>

          <SimpleGrid
            columns={{ base: 2, sm: 2, md: 4 }}
            spacing={{ base: 3, md: 5 }}
            w="100%"
            minW={0}
          >
            {games.map((game) => (
              <Flex
                key={game.name}
                align="center"
                justify="center"
                minW={0}
                minH={{ base: "7rem", sm: "8rem", md: "9rem" }}
                p={{ base: 4, md: 5 }}
                bg="linear-gradient(145deg, rgba(13, 32, 51, 0.96), rgba(8, 22, 38, 0.96))"
                border="1px solid rgba(234, 197, 62, 0.22)"
                borderRadius="2xl"
                boxShadow="0 14px 36px rgba(0, 0, 0, 0.18)"
                transition="border-color 180ms ease, transform 180ms ease"
                _hover={{
                  borderColor: "#EAC53E",
                  transform: "translateY(-2px)",
                }}
              >
                <Image
                  src={`${process.env.PUBLIC_URL}${game.imagePath}`}
                  alt={`Logo ${game.name}`}
                  objectFit="contain"
                  maxW="90%"
                  maxH={{ base: "4rem", md: "5rem" }}
                />
              </Flex>
            ))}
          </SimpleGrid>
        </Box>

        <Flex
          position="relative"
          direction={{ base: "column", md: "row" }}
          align={{ base: "flex-start", md: "center" }}
          justify="space-between"
          gap={{ base: 5, md: 8 }}
          w="100%"
          minW={0}
          overflow="hidden"
          p={{ base: 5, sm: 7, md: 9 }}
          bg="linear-gradient(120deg, rgba(3, 57, 108, 0.78), rgba(5, 94, 155, 0.5)), #07111D"
          border="1px solid rgba(234, 197, 62, 0.28)"
          borderRadius="2xl"
          boxShadow="0 18px 48px rgba(0, 0, 0, 0.22)"
        >
          <FaGamepad
            aria-hidden="true"
            style={{
              position: "absolute",
              right: "1rem",
              bottom: "-1rem",
              fontSize: "clamp(4rem, 12vw, 8rem)",
              opacity: 0.08,
              color: "#FEE460",
              pointerEvents: "none",
            }}
          />
          <Box position="relative" zIndex={1} minW={0}>
            <Text
              color="#EAC53E"
              fontSize="xs"
              fontWeight="bold"
              letterSpacing="0.18em"
              textTransform="uppercase"
            >
              Seu próximo desafio
            </Text>
            <Heading
              as="h2"
              fontSize={{ base: "xl", sm: "2xl", md: "3xl" }}
              color="#FEE460"
              mt={2}
              lineHeight="1.2"
            >
              Encontre seu time e entre na competição.
            </Heading>
            <Text mt={3} maxW="60ch" lineHeight="1.7" color="#D7E0E9">
              Acesse a área de times e jogadores da plataforma.
            </Text>
          </Box>
          <Button
            as={RouterLink}
            to="/times"
            position="relative"
            zIndex={1}
            w={{ base: "100%", md: "auto" }}
            flexShrink={0}
            bg="#EAC53E"
            color="#07111D"
            _hover={{ bg: "#FEE460", transform: "translateY(-1px)" }}
            _focusVisible={{ outline: "2px solid #FEE460", outlineOffset: "3px" }}
            transition="background-color 180ms ease, transform 180ms ease"
          >
            Ver times e jogadores
          </Button>
        </Flex>
      </Flex>
    </Box>
  );
};

export default ESports;
