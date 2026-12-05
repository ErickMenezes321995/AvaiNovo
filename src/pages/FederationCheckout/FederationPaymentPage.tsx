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
import { InfoIcon } from "@chakra-ui/icons";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FederationRegistrationStatus,
  federationPaymentService,
} from "../../services/federationPaymentService";
import { FederationCheckoutLayout } from "./FederationCheckoutLayout";

const STATUS_POLL_INTERVAL_MS = 5000;

const FederationPaymentPage = () => {
  const navigate = useNavigate();
  const [registration] = useState(() => federationPaymentService.getSavedRegistration());
  const [status, setStatus] = useState<FederationRegistrationStatus | null>(null);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!registration) return undefined;

    const controller = new AbortController();
    let cancelled = false;
    let timeoutId: number | undefined;

    const pollStatus = async () => {
      try {
        const result = await federationPaymentService.getRegistrationStatus(
          registration.registrationId,
          controller.signal
        );
        if (cancelled) return;
        setStatus(result);
        setError("");
        if (result.status === "ACTIVE" && result.activated === true) {
          navigate("/cadastro-federacao/confirmacao", { replace: true });
          return;
        }
      } catch (requestError) {
        if (controller.signal.aborted) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Não foi possível consultar o status do cadastro."
        );
      }

      if (!cancelled) {
        timeoutId = window.setTimeout(() => void pollStatus(), STATUS_POLL_INTERVAL_MS);
      }
    };

    void pollStatus();
    return () => {
      cancelled = true;
      controller.abort();
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [navigate, registration, retryCount]);

  const statusLabel = !status
    ? "Consultando status"
    : status.status === "PENDING_PAYMENT"
      ? "Aguardando pagamento"
      : status.status === "ACTIVE" && status.activated
        ? "Ativa"
        : status.status === "ACTIVE"
          ? "Aguardando ativação"
          : status.status.replace(/_/g, " ");

  return (
    <FederationCheckoutLayout
      step={2}
      packageId={registration?.packageId ?? null}
    >
      <VStack align="stretch" spacing={6}>
        <Box>
          <Text color="#EAC53E" fontSize="xs" fontWeight="800" letterSpacing="0.14em" textTransform="uppercase">
            Retorno do checkout
          </Text>
          <Heading as="h1" mt={2} fontSize={{ base: "2xl", md: "3xl" }} letterSpacing="-0.025em">
            Acompanhamento do pagamento
          </Heading>
          <Text mt={2} color="#A8B4C1" fontSize="sm" lineHeight="1.65">
            Consultamos o status diretamente no backend. Os parâmetros retornados na URL não confirmam o pagamento.
          </Text>
        </Box>

        {!registration ? (
          <Alert status="warning" borderRadius="xl">
            <AlertIcon />
            <Text fontSize="sm">Não encontramos os identificadores do cadastro neste navegador. Volte ao cadastro para iniciar novamente.</Text>
          </Alert>
        ) : (
          <>
            <Box p={{ base: 4, sm: 5 }} bg="rgba(7,17,29,0.48)" border="1px solid rgba(255,255,255,0.1)" borderRadius="xl">
              <Flex align="center" justify="space-between" gap={4} wrap="wrap">
                <HStack spacing={3}>
                  <InfoIcon color="#EAC53E" />
                  <Box>
                    <Text color="#91A0AE" fontSize="xs" fontWeight="bold" letterSpacing="0.1em" textTransform="uppercase">Status no backend</Text>
                    <Text mt={1} color="white" fontWeight="bold">{statusLabel}</Text>
                  </Box>
                </HStack>
                <Badge colorScheme={status?.status === "ACTIVE" && status.activated ? "green" : "blue"} px={3} py={1.5} borderRadius="full">
                  {statusLabel}
                </Badge>
              </Flex>
              <HStack mt={4} color="#C5D0DA" spacing={3} aria-live="polite">
                <Spinner size="sm" color="#EAC53E" />
                <Text fontSize="sm">A consulta é repetida automaticamente até a ativação.</Text>
              </HStack>
            </Box>

            {error && (
              <Alert status="error" borderRadius="xl" alignItems="flex-start">
                <AlertIcon mt={1} />
                <Box flex="1">
                  <Text fontSize="sm">{error}</Text>
                  <Button mt={3} size="sm" onClick={() => setRetryCount((count) => count + 1)} color="#07111D" bg="#EAC53E">
                    Tentar consultar novamente
                  </Button>
                </Box>
              </Alert>
            )}

            <Box p={{ base: 4, sm: 5 }} bg="rgba(7,17,29,0.48)" border="1px solid rgba(255,255,255,0.1)" borderRadius="xl">
              <Heading as="h2" fontSize="md" color="white">Identificadores do cadastro</Heading>
              <VStack mt={4} align="stretch" spacing={3}>
                <Flex justify="space-between" gap={4}><Text color="#91A0AE" fontSize="sm">Cadastro</Text><Text textAlign="right" color="white" fontSize="sm" fontWeight="semibold">{registration.registrationId}</Text></Flex>
                <Flex justify="space-between" gap={4}><Text color="#91A0AE" fontSize="sm">Preferência</Text><Text textAlign="right" color="white" fontSize="sm" fontWeight="semibold">{registration.preferenceId}</Text></Flex>
              </VStack>
            </Box>
          </>
        )}

        <Button
          type="button"
          alignSelf="flex-start"
          variant="ghost"
          color="#C5D0DC"
          onClick={() => navigate(registration ? "/cadastro-federacao/confirmacao" : "/cadastro-federacao")}
          _hover={{ bg: "whiteAlpha.100", color: "white" }}
        >
          {registration ? "Ver confirmação" : "Voltar ao cadastro"}
        </Button>
      </VStack>
    </FederationCheckoutLayout>
  );
};

export default FederationPaymentPage;
