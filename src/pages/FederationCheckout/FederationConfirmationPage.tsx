import {
  Alert,
  AlertIcon,
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  Spinner,
  Text,
  VStack,
} from "@chakra-ui/react";
import { CheckCircleIcon, TimeIcon } from "@chakra-ui/icons";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FederationRegistrationStatus,
  federationPaymentService,
} from "../../services/federationPaymentService";
import { FederationCheckoutLayout } from "./FederationCheckoutLayout";

const FederationConfirmationPage = () => {
  const navigate = useNavigate();
  const [registration] = useState(() => federationPaymentService.getSavedRegistration());
  const [status, setStatus] = useState<FederationRegistrationStatus | null>(null);
  const [error, setError] = useState("");
  const [isChecking, setIsChecking] = useState(true);
  const active = status?.status === "ACTIVE" && status.activated === true;

  useEffect(() => {
    if (!registration) {
      setIsChecking(false);
      return undefined;
    }

    const controller = new AbortController();
    let cancelled = false;
    setIsChecking(true);
    federationPaymentService.getRegistrationStatus(registration.registrationId, controller.signal)
      .then((result) => {
        if (!cancelled) setStatus(result);
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return;
        if (!cancelled) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Não foi possível consultar a ativação da federação."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsChecking(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [registration]);

  const statusLabel = isChecking
    ? "Consultando status"
    : active
      ? "Federação ativa"
      : status?.status === "PENDING_PAYMENT"
        ? "Aguardando pagamento"
        : status?.status === "ACTIVE"
          ? "Aguardando ativação"
          : status?.status?.replace(/_/g, " ") ?? "Status indisponível";

  const goToLogin = () => {
    federationPaymentService.clearSavedRegistration();
    navigate("/login");
  };

  return (
    <FederationCheckoutLayout
      step={3}
      packageId={registration?.packageId ?? null}
    >
      <VStack align="stretch" spacing={6}>
        <Box>
          <Text color="#EAC53E" fontSize="xs" fontWeight="800" letterSpacing="0.14em" textTransform="uppercase">
            Etapa 3 de 3
          </Text>
          <Heading as="h1" mt={2} fontSize={{ base: "2xl", md: "3xl" }} letterSpacing="-0.025em">
            {active ? "Federação ativa" : "Confirmação de ativação"}
          </Heading>
          <Text mt={2} color="#A8B4C1" fontSize="sm" lineHeight="1.65">
            A ativação é confirmada somente após a resposta do backend indicar status ACTIVE e activated true.
          </Text>
        </Box>

        {error && (
          <Alert status="error" borderRadius="xl">
            <AlertIcon />
            <Text fontSize="sm">{error}</Text>
          </Alert>
        )}

        {!registration ? (
          <Alert status="warning" borderRadius="xl">
            <AlertIcon />
            <Text fontSize="sm">Não encontramos um cadastro para confirmar neste navegador.</Text>
          </Alert>
        ) : (
          <>
            <Alert status={active ? "success" : "info"} alignItems="flex-start" bg={active ? "rgba(56,161,105,0.12)" : "rgba(8,120,194,0.12)"} border="1px solid" borderColor={active ? "rgba(56,161,105,0.38)" : "rgba(8,120,194,0.35)"} borderRadius="xl" color="white">
              <AlertIcon mt={1} />
              <Box>
                <Text fontWeight="bold">{active ? "Ativação confirmada" : "Ativação ainda não confirmada"}</Text>
                <Text mt={1} color="#B9C8D6" fontSize="sm">
                  {active
                    ? "A federação está ativa no backend. Você já pode entrar na plataforma."
                    : "O backend ainda não confirmou a ativação. Continue acompanhando o status do pagamento."}
                </Text>
              </Box>
            </Alert>

            <Box p={{ base: 4, sm: 5 }} bg="rgba(7,17,29,0.48)" border="1px solid rgba(255,255,255,0.1)" borderRadius="xl">
              <Flex align="center" justify="space-between" gap={4} wrap="wrap">
                <HStack spacing={3}>
                  <Box color={active ? "#68D391" : "#FEE460"}>
                    {active ? <CheckCircleIcon boxSize={5} /> : <TimeIcon boxSize={5} />}
                  </Box>
                  <Box>
                    <Text color="#91A0AE" fontSize="xs" fontWeight="bold" letterSpacing="0.1em" textTransform="uppercase">Status do backend</Text>
                    <Text mt={1} color="white" fontWeight="bold">{statusLabel}</Text>
                  </Box>
                </HStack>
                <Badge colorScheme={active ? "green" : "blue"} px={3} py={1.5} borderRadius="full">{statusLabel}</Badge>
              </Flex>
              {isChecking && (
                <HStack mt={4} spacing={3} color="#C5D0DA" aria-live="polite">
                  <Spinner size="sm" color="#EAC53E" />
                  <Text fontSize="sm">Consultando o status do cadastro...</Text>
                </HStack>
              )}
            </Box>

            <Box p={{ base: 4, sm: 5 }} bg="rgba(7,17,29,0.48)" border="1px solid rgba(255,255,255,0.1)" borderRadius="xl">
              <Heading as="h2" fontSize="md" color="white">Identificadores do cadastro</Heading>
              <VStack mt={4} align="stretch" spacing={3}>
                <Flex justify="space-between" gap={4}><Text color="#91A0AE" fontSize="sm">Cadastro</Text><Text textAlign="right" color="white" fontSize="sm" fontWeight="semibold">{registration.registrationId}</Text></Flex>
                <Flex justify="space-between" gap={4}><Text color="#91A0AE" fontSize="sm">Preferência</Text><Text textAlign="right" color="white" fontSize="sm" fontWeight="semibold">{registration.preferenceId}</Text></Flex>
              </VStack>
            </Box>
          </>
        )}

        {active ? (
          <Button
            type="button"
            minH="3.25rem"
            onClick={goToLogin}
            color="#07111D"
            bg="#EAC53E"
            borderRadius="xl"
            fontWeight="800"
            _hover={{ bg: "#FEE460", transform: "translateY(-1px)" }}
          >
            Ir para o login
          </Button>
        ) : (
          <Button
            type="button"
            alignSelf="flex-start"
            variant="ghost"
            color="#C5D0DC"
            onClick={() => navigate(registration ? "/federation-registration/payment" : "/cadastro-federacao")}
            _hover={{ bg: "whiteAlpha.100", color: "white" }}
          >
            {registration ? "Acompanhar pagamento" : "Voltar ao cadastro"}
          </Button>
        )}
      </VStack>
    </FederationCheckoutLayout>
  );
};

export default FederationConfirmationPage;
