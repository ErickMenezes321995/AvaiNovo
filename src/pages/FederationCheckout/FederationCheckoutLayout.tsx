import {
  Box,
  Button,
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
import { CheckIcon, LockIcon } from "@chakra-ui/icons";
import { Link as RouterLink } from "react-router-dom";
import {
  federationPlan,
  formatPrice,
  FederationPackageId,
  getFederationPackage,
} from "../../services/federationPaymentService";
import ArenaLogo from "../../assets/LogoRealDeal.png";

const steps = ["Cadastro", "Pagamento", "Confirmação"];

interface FederationCheckoutLayoutProps {
  step: 1 | 2 | 3;
  packageId: FederationPackageId | null;
  children: React.ReactNode;
  onContinue?: () => void;
  continueLabel?: string;
  isContinuing?: boolean;
  continueDisabled?: boolean;
}

export const FederationCheckoutLayout = ({
  step,
  packageId,
  children,
  onContinue,
  continueLabel = "Ir para o checkout do Mercado Pago",
  isContinuing = false,
  continueDisabled = false,
}: FederationCheckoutLayoutProps) => {
  const packageConfig = packageId ? getFederationPackage(packageId) : null;

  return (
    <Box
      as="main"
      minH="100vh"
      bg="#07111D"
      bgImage="radial-gradient(ellipse at 10% 0%, rgba(8, 120, 194, 0.13), transparent 34%), radial-gradient(ellipse at 90% 90%, rgba(234, 197, 62, 0.08), transparent 34%), linear-gradient(145deg, #07111D, #08182B 55%, #060D18)"
      color="white"
      py={{ base: 6, md: 10 }}
      px={{ base: 3, sm: 5 }}
    >
      <Container maxW="7xl" px={0}>
        <VStack align="stretch" spacing={{ base: 6, md: 8 }}>
          <Flex align="center" justify="space-between" gap={4}>
            <Flex align="center" gap={3}>
              <Image
                src={ArenaLogo}
                alt="Real Deal Arena E-Sports"
                h="3.5rem"
                w="5.75rem"
                objectFit="contain"
                filter="drop-shadow(0 3px 10px rgba(0, 0, 0, 0.18))"
              />
              <Box>
                <Text fontSize="sm" fontWeight="800" letterSpacing="0.04em">
                  Real Deal Arena E-Sports
                </Text>
                <Text color="#91A0AE" fontSize="xs">
                  Checkout federativo em homologação
                </Text>
              </Box>
            </Flex>
            <HStack spacing={2} color="#91A0AE" display={{ base: "none", sm: "flex" }}>
              <LockIcon boxSize={3} />
              <Text fontSize="xs">Ambiente de homologação</Text>
            </HStack>
          </Flex>

          <Box>
            <Flex
              align="center"
              justify="space-between"
              maxW="48rem"
              mx="auto"
              position="relative"
            >
              <Box
                position="absolute"
                left="10%"
                right="10%"
                top="1rem"
                h="2px"
                bg="rgba(255,255,255,0.12)"
                zIndex={0}
              />
              <Box
                position="absolute"
                left="10%"
                top="1rem"
                h="2px"
                w={step === 1 ? "0%" : step === 2 ? "40%" : "80%"}
                bg="#EAC53E"
                transition="width 250ms ease"
                zIndex={0}
              />
              {steps.map((label, index) => {
                const stepNumber = index + 1;
                const complete = stepNumber < step;
                const active = stepNumber === step;
                return (
                  <VStack key={label} spacing={2} zIndex={1} minW="5.5rem">
                    <Flex
                      align="center"
                      justify="center"
                      w="2rem"
                      h="2rem"
                      borderRadius="full"
                      border="2px solid"
                      borderColor={complete || active ? "#EAC53E" : "#344454"}
                      bg={complete ? "#EAC53E" : active ? "#182A3B" : "#0B1927"}
                      color={complete ? "#07111D" : active ? "#FEE460" : "#718096"}
                      boxShadow={active ? "0 0 0 5px rgba(234,197,62,0.1)" : "none"}
                    >
                      {complete ? <CheckIcon boxSize={3} /> : <Text fontSize="xs" fontWeight="bold">{stepNumber}</Text>}
                    </Flex>
                    <Text
                      color={active || complete ? "#F4F7FA" : "#718096"}
                      fontSize={{ base: "xs", sm: "sm" }}
                      fontWeight={active ? "bold" : "medium"}
                    >
                      {label}
                    </Text>
                  </VStack>
                );
              })}
            </Flex>
          </Box>

          <SimpleGrid columns={{ base: 1, lg: 12 }} spacing={{ base: 5, lg: 7 }} alignItems="start">
            <Box
              gridColumn={{ base: "auto", lg: "span 8" }}
              minW={0}
              p={{ base: 5, sm: 7, lg: 8 }}
              bg="linear-gradient(155deg, rgba(15, 36, 56, 0.97), rgba(8, 21, 35, 0.97))"
              border="1px solid rgba(255,255,255,0.1)"
              borderRadius="2xl"
              boxShadow="0 24px 70px rgba(0,0,0,0.28)"
            >
              {children}
            </Box>

            <Box
              gridColumn={{ base: "auto", lg: "span 4" }}
              position={{ base: "static", lg: "sticky" }}
              top="1.5rem"
              minW={0}
              p={{ base: 5, sm: 6 }}
              bg="rgba(10, 25, 40, 0.88)"
              border="1px solid rgba(234,197,62,0.22)"
              borderRadius="2xl"
              boxShadow="0 18px 52px rgba(0,0,0,0.22)"
            >
              <Text color="#EAC53E" fontSize="xs" fontWeight="800" letterSpacing="0.14em" textTransform="uppercase">
                Resumo da contratação
              </Text>
              <Heading as="h2" mt={2} fontSize="2xl" color="white">
                {federationPlan.name}
              </Heading>
              <Text mt={2} color="#A8B4C1" fontSize="sm" lineHeight="1.65">
                {federationPlan.description}
              </Text>

              <Flex mt={5} justify="space-between" gap={4}>
                <Text color="#91A0AE" fontSize="sm">Pacote</Text>
                <Text color="#F4F7FA" fontSize="sm" fontWeight="semibold" textAlign="right">
                  {packageId ?? "Não configurado"}
                </Text>
              </Flex>
              <Flex mt={3} justify="space-between" gap={4}>
                <Text color="#91A0AE" fontSize="sm">Pagamento</Text>
                <Text color="#F4F7FA" fontSize="sm" fontWeight="semibold">
                  {packageId?.endsWith("_pix") ? "Pix" : packageId ? "Cartão de crédito" : "—"}
                </Text>
              </Flex>

              <Box mt={5} pt={4} borderTop="1px solid rgba(255,255,255,0.1)">
                <Text color="#A8B4C1" fontSize="sm" fontWeight="semibold">
                  Incluído no pacote
                </Text>
                {federationPlan.includedBenefits.map((benefit) => (
                  <HStack key={benefit} mt={3} align="flex-start" spacing={2.5}>
                    <Icon as={CheckIcon} mt="0.25rem" boxSize={3} color="#EAC53E" />
                    <Text color="#D7E0E9" fontSize="sm" lineHeight="1.5">{benefit}</Text>
                  </HStack>
                ))}
              </Box>

              <Flex mt={5} pt={4} align="flex-end" justify="space-between" borderTop="1px solid rgba(255,255,255,0.1)" gap={3}>
                <Box>
                  <Text color="#A8B4C1" fontSize="sm">Valor de teste</Text>
                  <Text color="#8291A1" fontSize="xs">Definido para homologação</Text>
                </Box>
                <Text color="#FEE460" fontSize="2xl" fontWeight="900" whiteSpace="nowrap">
                  {packageConfig ? formatPrice(packageConfig.amountCents) : "Indisponível"}
                </Text>
              </Flex>

              {onContinue && (
                <Button
                  type="button"
                  mt={5}
                  w="100%"
                  minH="3.25rem"
                  onClick={onContinue}
                  isLoading={isContinuing}
                  isDisabled={continueDisabled}
                  loadingText="Preparando pagamento"
                  bg="#EAC53E"
                  color="#07111D"
                  borderRadius="xl"
                  fontWeight="800"
                  _hover={{ bg: "#FEE460", transform: "translateY(-1px)" }}
                  _focusVisible={{ outline: "2px solid #FEE460", outlineOffset: "3px" }}
                >
                  {continueLabel}
                </Button>
              )}
              <Button
                as={RouterLink}
                to="/#plans-title"
                mt={onContinue ? 2 : 5}
                w="100%"
                minH="2.75rem"
                variant="ghost"
                color="#C5D0DC"
                borderRadius="xl"
                _hover={{ bg: "whiteAlpha.100", color: "white" }}
              >
                Voltar aos pacotes
              </Button>
            </Box>
          </SimpleGrid>
        </VStack>
      </Container>
    </Box>
  );
};
