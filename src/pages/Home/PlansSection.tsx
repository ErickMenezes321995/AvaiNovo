import {
  Box,
  Button,
  Flex,
  Heading,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import { useState } from "react";

type BillingPeriod = "monthly" | "quarterly";

const subscriptionRates = {
  monthly: {
    label: "Mensal",
    cycle: "Cobrança mensal",
    pix: "R$ 24,90",
    credit: "R$ 29,90",
  },
  quarterly: {
    label: "Trimestral",
    cycle: "Cobrança a cada 3 meses",
    pix: "R$ 64,90",
    credit: "R$ 69,90",
  },
} satisfies Record<BillingPeriod, {
  label: string;
  cycle: string;
  pix: string;
  credit: string;
}>;

const PlansSection = () => {
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("monthly");
  const pricing = subscriptionRates[billingPeriod];

  return (
    <Box
      as="section"
      aria-labelledby="plans-title"
      position="relative"
      w="100%"
      maxW="100%"
      minW={0}
      overflow="hidden"
      bgImage="radial-gradient(ellipse at 50% 0%, rgba(234, 197, 62, 0.08), transparent 42%), linear-gradient(160deg, #07111D 0%, #091827 52%, #07111D 100%)"
      color="white"
      px={{ base: 4, sm: 6, lg: 10 }}
      py={{ base: 12, md: 16, lg: 20 }}
      borderTop="1px solid rgba(234, 197, 62, 0.12)"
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
            Assinatura Arena E-Sports
          </Text>
          <Heading
            id="plans-title"
            as="h2"
            maxW="18ch"
            color="white"
            fontSize={{ base: "2xl", sm: "3xl", md: "4xl" }}
            lineHeight="1.15"
            letterSpacing="-0.025em"
          >
            Leve a Arena para sua competição
          </Heading>
          <Text
            maxW="48rem"
            color="#A8B4C1"
            fontSize={{ base: "md", md: "lg" }}
            lineHeight="1.7"
          >
            Uma plataforma completa para quem deseja organizar e gerenciar
            campeonatos de E-Sports.
          </Text>
          <Box w="3.5rem" h="2px" mt={1} bg="#EAC53E" borderRadius="full" />
        </Flex>

        <Box
          as="article"
          w="100%"
          maxW="56rem"
          minW={0}
          mx="auto"
          p={{ base: 5, sm: 7, md: 9 }}
          bg="linear-gradient(150deg, rgba(234, 197, 62, 0.09), rgba(12, 29, 46, 0.98) 34%, rgba(7, 17, 29, 0.98))"
          border="1px solid rgba(234, 197, 62, 0.64)"
          borderRadius="3xl"
          boxShadow="0 24px 64px rgba(0, 0, 0, 0.32), 0 0 36px rgba(234, 197, 62, 0.06)"
        >
          <Flex
            direction={{ base: "column", sm: "row" }}
            align={{ base: "flex-start", sm: "center" }}
            justify="space-between"
            gap={3}
          >
            <Box>
              <Text
                color="#EAC53E"
                fontSize="xs"
                fontWeight="bold"
                letterSpacing="0.15em"
                textTransform="uppercase"
              >
                Plano único
              </Text>
              <Heading
                as="h3"
                mt={2}
                color="white"
                fontSize={{ base: "2xl", md: "3xl" }}
                lineHeight="1.15"
              >
                Arena E-Sports
              </Heading>
            </Box>
            <Text
              px={3}
              py={1.5}
              border="1px solid rgba(255, 255, 255, 0.12)"
              borderRadius="full"
              color="#C5D0DC"
              fontSize="sm"
            >
              Valores por assinatura
            </Text>
          </Flex>

          <Box
            mt={{ base: 6, md: 7 }}
            p={1}
            w="100%"
            maxW="30rem"
            mx="auto"
            role="group"
            aria-label="Selecione a periodicidade da assinatura"
            bg="rgba(7, 17, 29, 0.72)"
            border="1px solid rgba(255, 255, 255, 0.12)"
            borderRadius="2xl"
          >
            <Flex gap={1}>
              <Button
                type="button"
                flex="1"
                minW={0}
                h="3.5rem"
                aria-pressed={billingPeriod === "monthly"}
                onClick={() => setBillingPeriod("monthly")}
                bg={billingPeriod === "monthly" ? "#EAC53E" : "transparent"}
                color={billingPeriod === "monthly" ? "#07111D" : "#D7E0E9"}
                borderRadius="xl"
                _hover={{
                  bg: billingPeriod === "monthly" ? "#FEE460" : "whiteAlpha.100",
                }}
                _focusVisible={{ outline: "2px solid #FEE460", outlineOffset: "2px" }}
              >
                Mensal
              </Button>
              <Button
                type="button"
                flex="1"
                minW={0}
                h="3.5rem"
                aria-pressed={billingPeriod === "quarterly"}
                onClick={() => setBillingPeriod("quarterly")}
                bg={billingPeriod === "quarterly" ? "#EAC53E" : "transparent"}
                color={billingPeriod === "quarterly" ? "#07111D" : "#D7E0E9"}
                borderRadius="xl"
                _hover={{
                  bg: billingPeriod === "quarterly" ? "#FEE460" : "whiteAlpha.100",
                }}
                _focusVisible={{ outline: "2px solid #FEE460", outlineOffset: "2px" }}
              >
                <Flex direction="column" align="center" gap={0} lineHeight="short">
                  <Text>Trimestral</Text>
                  <Text
                    color={billingPeriod === "quarterly" ? "#07111D" : "#EAC53E"}
                    fontSize="xs"
                  >
                    Mais economia
                  </Text>
                </Flex>
              </Button>
            </Flex>
          </Box>

          <Flex
            mt={6}
            direction={{ base: "column", sm: "row" }}
            align={{ base: "flex-start", sm: "center" }}
            justify="space-between"
            gap={2}
          >
            <Text color="#F4F7FA" fontSize="lg" fontWeight="semibold">
              Assinatura {pricing.label}
            </Text>
            <Text color="#A8B4C1" fontSize="sm">
              {pricing.cycle}
            </Text>
          </Flex>

          <SimpleGrid
            columns={{ base: 1, sm: 2 }}
            spacing={4}
            mt={4}
            w="100%"
            minW={0}
          >
            <Box
              minW={0}
              p={{ base: 4, sm: 5 }}
              bg="rgba(7, 17, 29, 0.72)"
              border="1px solid rgba(255, 255, 255, 0.12)"
              borderRadius="2xl"
            >
              <Text
                color="#A8B4C1"
                fontSize="sm"
                fontWeight="bold"
                letterSpacing="0.1em"
                textTransform="uppercase"
              >
                Pix
              </Text>
              <Heading
                mt={2}
                color="#FEE460"
                fontSize={{ base: "3xl", sm: "4xl" }}
                lineHeight="1.1"
              >
                {pricing.pix}
              </Heading>
              <Text mt={2} color="#8291A1" fontSize="sm">
                Pagamento via Pix
              </Text>
            </Box>

            <Box
              minW={0}
              p={{ base: 4, sm: 5 }}
              bg="rgba(7, 17, 29, 0.72)"
              border="1px solid rgba(255, 255, 255, 0.12)"
              borderRadius="2xl"
            >
              <Text
                color="#A8B4C1"
                fontSize="sm"
                fontWeight="bold"
                letterSpacing="0.1em"
                textTransform="uppercase"
              >
                Cartão de crédito
              </Text>
              <Heading
                mt={2}
                color="#FEE460"
                fontSize={{ base: "3xl", sm: "4xl" }}
                lineHeight="1.1"
              >
                {pricing.credit}
              </Heading>
              <Text mt={2} color="#8291A1" fontSize="sm">
                Pagamento no cartão
              </Text>
            </Box>
          </SimpleGrid>

          {billingPeriod === "quarterly" && (
            <Flex
              align="flex-start"
              gap={3}
              mt={4}
              p={{ base: 4, sm: 5 }}
              bg="rgba(234, 197, 62, 0.09)"
              border="1px solid rgba(234, 197, 62, 0.35)"
              borderRadius="xl"
            >
              <Box
                w="0.5rem"
                h="0.5rem"
                mt="0.4rem"
                flexShrink={0}
                borderRadius="full"
                bg="#EAC53E"
                boxShadow="0 0 12px rgba(234, 197, 62, 0.55)"
              />
              <Box>
                <Text color="#FEE460" fontSize="sm" fontWeight="bold">
                  Economia no plano trimestral
                </Text>
                <Text mt={1} color="#D7E0E9" fontSize="sm" lineHeight="1.6">
                  Em comparação com três mensalidades, você economiza R$ 9,80 no
                  Pix ou R$ 19,80 no cartão.
                </Text>
              </Box>
            </Flex>
          )}

          <Button
            as={RouterLink}
            to="/cadastro-federacao"
            mt={6}
            w="100%"
            minH="3.25rem"
            bg="#EAC53E"
            color="#07111D"
            borderRadius="xl"
            fontWeight="bold"
            boxShadow="0 10px 26px rgba(234, 197, 62, 0.14)"
            transition="background-color 180ms ease, transform 180ms ease, box-shadow 180ms ease"
            _hover={{
              bg: "#FEE460",
              transform: "translateY(-2px)",
              boxShadow: "0 14px 32px rgba(234, 197, 62, 0.2)",
            }}
            _focusVisible={{ outline: "2px solid #FEE460", outlineOffset: "3px" }}
          >
            Contratar agora
          </Button>
        </Box>
      </Flex>
    </Box>
  );
};

export default PlansSection;
