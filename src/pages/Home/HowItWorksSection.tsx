import { Box, Flex, Heading, Icon, SimpleGrid, Text } from "@chakra-ui/react";
import {
  FaCalendarAlt,
  FaChartLine,
  FaTrophy,
  FaUsers,
} from "react-icons/fa";

const steps = [
  {
    number: "01",
    icon: FaTrophy,
    title: "Crie seu campeonato",
    description: "Organize seus torneios pela plataforma.",
  },
  {
    number: "02",
    icon: FaUsers,
    title: "Gerencie equipes",
    description: "Acompanhe jogadores, times e inscrições.",
  },
  {
    number: "03",
    icon: FaCalendarAlt,
    title: "Organize partidas",
    description: "Gerencie confrontos, rodadas e resultados.",
  },
  {
    number: "04",
    icon: FaChartLine,
    title: "Acompanhe a competição",
    description: "Visualize partidas e informações dos torneios.",
  },
];

const HowItWorksSection = () => (
  <Box
    as="section"
    aria-labelledby="how-it-works-title"
    w="100%"
    maxW="100%"
    minW={0}
    overflow="hidden"
    bg="#081625"
    color="white"
    px={{ base: 4, sm: 6, lg: 10 }}
    py={{ base: 12, md: 16, lg: 20 }}
  >
    <Flex
      direction="column"
      w="100%"
      maxW="80rem"
      minW={0}
      mx="auto"
      gap={{ base: 7, md: 10 }}
    >
      <Flex direction="column" align="center" textAlign="center" gap={3}>
        <Text
          color="#EAC53E"
          fontSize="xs"
          fontWeight="bold"
          letterSpacing="0.18em"
          textTransform="uppercase"
        >
          Da organização à disputa
        </Text>
        <Heading
          id="how-it-works-title"
          as="h2"
          color="white"
          fontSize={{ base: "2xl", sm: "3xl", md: "4xl" }}
          lineHeight="1.15"
          letterSpacing="-0.025em"
        >
          Sua competição começa aqui
        </Heading>
        <Text
          maxW="42rem"
          color="#A8B4C1"
          fontSize={{ base: "md", md: "lg" }}
          lineHeight="1.7"
        >
          Tudo o que você precisa para organizar campeonatos em um só lugar.
        </Text>
        <Box w="3.5rem" h="2px" mt={1} bg="#EAC53E" borderRadius="full" />
      </Flex>

      <SimpleGrid
        columns={{ base: 1, sm: 2, lg: 4 }}
        spacing={{ base: 3, md: 4 }}
        w="100%"
        minW={0}
      >
        {steps.map((step) => (
          <Flex
            key={step.number}
            as="article"
            direction="column"
            minW={0}
            minH={{ base: "13rem", md: "14rem" }}
            p={{ base: 5, md: 6 }}
            bg="linear-gradient(145deg, rgba(13, 32, 51, 0.96), rgba(7, 17, 29, 0.98))"
            border="1px solid rgba(234, 197, 62, 0.2)"
            borderRadius="2xl"
            boxShadow="0 12px 32px rgba(0, 0, 0, 0.18)"
            transition="border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease"
            _hover={{
              borderColor: "rgba(234, 197, 62, 0.72)",
              boxShadow: "0 18px 38px rgba(0, 0, 0, 0.28)",
              transform: "translateY(-3px)",
            }}
            _focusWithin={{ borderColor: "#EAC53E" }}
            sx={{
              "@media (prefers-reduced-motion: reduce)": {
                transition: "none",
                "&:hover": { transform: "none" },
              },
            }}
          >
            <Flex align="center" justify="space-between" mb={5}>
              <Flex
                align="center"
                justify="center"
                w="3rem"
                h="3rem"
                border="1px solid rgba(234, 197, 62, 0.32)"
                borderRadius="xl"
                bg="rgba(234, 197, 62, 0.08)"
                color="#EAC53E"
              >
                <Icon as={step.icon} boxSize="1.2rem" aria-hidden="true" />
              </Flex>
              <Text
                color="rgba(234, 197, 62, 0.7)"
                fontSize="sm"
                fontWeight="bold"
                letterSpacing="0.12em"
              >
                {step.number}
              </Text>
            </Flex>

            <Heading
              as="h3"
              color="white"
              fontSize={{ base: "lg", md: "xl" }}
              lineHeight="1.25"
            >
              {step.title}
            </Heading>
            <Text mt={2} color="#A8B4C1" fontSize="md" lineHeight="1.65">
              {step.description}
            </Text>
          </Flex>
        ))}
      </SimpleGrid>
    </Flex>
  </Box>
);

export default HowItWorksSection;
