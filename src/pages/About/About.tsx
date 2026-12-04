import { Box, Flex, Heading, SimpleGrid, Text } from "@chakra-ui/react";

const About = () => {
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
            Plataforma de competições de jogos
          </Text>
          <Heading
            as="h1"
            fontSize={{ base: "3xl", sm: "4xl", md: "5xl" }}
            lineHeight="1.1"
            color="#FEE460"
          >
            Sobre a Arena
          </Heading>
          <Box w="3.5rem" h="3px" bg="#EAC53E" borderRadius="full" />
        </Flex>

        <SimpleGrid
          columns={{ base: 1, md: 2 }}
          spacing={{ base: 4, md: 6 }}
          w="100%"
          minW={0}
        >
          <Box
            gridColumn={{ base: "auto", md: "1 / -1" }}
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
              A Real Deal Arena E-Sports está sendo desenvolvida para conectar{" "}
              <Text
                as="span"
                display="inline"
                color="#FEE460"
                fontWeight="semibold"
              >
                jogadores, equipes e torneios
              </Text>{" "}
              em uma plataforma dedicada a competições de jogos.
            </Text>
            <Text
              mt={{ base: 4, md: 5 }}
              fontSize={{ base: "sm", sm: "md" }}
              lineHeight="1.8"
              color="#A8B4C1"
            >
              Na Arena, será possível criar um perfil, montar um time e
              participar de campeonatos e desafios X1 em diferentes modalidades.
            </Text>
          </Box>

          <Box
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
              Como funciona
            </Text>
            <Heading
              as="h2"
              size={{ base: "md", md: "lg" }}
              color="#FEE460"
              mt={3}
            >
              Compita do seu jeito
            </Heading>
            <Text
              mt={4}
              fontSize={{ base: "sm", sm: "md" }}
              lineHeight="1.8"
              color="#A8B4C1"
            >
              Encontre desafios, forme sua equipe e participe de torneios de
              diferentes jogos.
            </Text>
          </Box>

          <Flex
            direction="column"
            align="center"
            justify="center"
            minW={0}
            minH={{ base: "10rem", md: "100%" }}
            p={{ base: 5, sm: 7, md: 8 }}
            textAlign="center"
            bg="linear-gradient(145deg, rgba(234, 197, 62, 0.12), rgba(8, 22, 38, 0.94) 58%)"
            border="1px solid rgba(234, 197, 62, 0.3)"
            borderRadius="2xl"
            boxShadow="0 14px 36px rgba(0, 0, 0, 0.18)"
          >
            <Text
              color="#EAC53E"
              fontSize="xs"
              fontWeight="bold"
              letterSpacing="0.18em"
              textTransform="uppercase"
            >
              Nosso propósito
            </Text>
            <Heading
              as="h2"
              size={{ base: "lg", sm: "xl", md: "2xl" }}
              color="#FEE460"
              mt={3}
              lineHeight="1.25"
            >
              Mais espaço para novos talentos
            </Heading>
            <Text
              mt={4}
              color="#C5D0DC"
              fontSize={{ base: "sm", sm: "md" }}
              lineHeight="1.7"
            >
              A Arena quer aproximar a comunidade gamer e ampliar as
              oportunidades para quem busca competir.
            </Text>
          </Flex>
        </SimpleGrid>
      </Flex>
    </Box>
  );
};

export default About;
