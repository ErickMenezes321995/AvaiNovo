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
import { CheckCircleIcon, InfoIcon, WarningIcon } from "@chakra-ui/icons";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  demoStatusDetails,
  FederationDemoOrder,
  federationDemoService,
  federationPlan,
  formatPrice,
  PaymentMethod,
  priceFor,
  subscriptionRates,
} from "../../services/federationDemoService";
import { FederationCheckoutLayout } from "./FederationCheckoutLayout";

const FederationPaymentPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const requestedOrderId = new URLSearchParams(location.search).get("order");
  const [order, setOrder] = useState<FederationDemoOrder | null>(() =>
    federationDemoService.getCurrentOrder()
  );
  const [isPreparing, setIsPreparing] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    let current = federationDemoService.getCurrentOrder();
    if (!current || (requestedOrderId && current.id !== requestedOrderId)) {
      navigate("/cadastro-federacao", { replace: true });
      return;
    }
    if (current.status === "pagamento_confirmado" || current.status === "federacao_ativa") {
      navigate("/cadastro-federacao/confirmacao", { replace: true });
      return;
    }
    if (current.status === "cadastro_pendente") {
      current = federationDemoService.startPayment(current.id);
    }
    setOrder(current);
    setIsPreparing(false);
  }, [navigate, requestedOrderId]);

  const updateMethod = (method: PaymentMethod) => {
    if (!order) return;
    const updated = federationDemoService.updatePaymentMethod(order.id, method);
    if (updated) setOrder(updated);
  };

  const retryPayment = () => {
    if (!order) return;
    const updated = federationDemoService.startPayment(order.id);
    if (updated) setOrder(updated);
  };

  const simulateOutcome = async (outcome: "approved" | "declined" | "expired") => {
    if (!order) return;
    setIsProcessing(true);
    const updated = await federationDemoService.simulatePaymentOutcome(order.id, outcome);
    if (updated) {
      setOrder(updated);
      if (outcome === "approved") {
        navigate(`/cadastro-federacao/confirmacao?order=${encodeURIComponent(updated.id)}`);
        return;
      }
    }
    setIsProcessing(false);
  };

  if (isPreparing || !order) {
    return (
      <Box minH="100vh" bg="#07111D" color="white" display="grid" placeItems="center" px={6}>
        <VStack spacing={4}>
          <Spinner color="#EAC53E" size="lg" thickness="3px" />
          <Text color="#C5D0DA">Preparando o pagamento simulado...</Text>
        </VStack>
      </Box>
    );
  }

  const currentStatus = demoStatusDetails[order.status];
  const canRetry = order.status === "pagamento_recusado" || order.status === "pagamento_expirado";
  const isWaiting = order.status === "aguardando_pagamento";
  const planPrice = subscriptionRates[order.billingPeriod];

  return (
    <FederationCheckoutLayout
      step={2}
      billingPeriod={order.billingPeriod}
      paymentMethod={order.paymentMethod}
    >
      <VStack align="stretch" spacing={6}>
        <Box>
          <Text color="#EAC53E" fontSize="xs" fontWeight="800" letterSpacing="0.14em" textTransform="uppercase">
            Etapa 2 de 3
          </Text>
          <Heading as="h1" mt={2} fontSize={{ base: "2xl", md: "3xl" }} letterSpacing="-0.025em">
            Pagamento simulado
          </Heading>
          <Text mt={2} color="#A8B4C1" fontSize="sm" lineHeight="1.65">
            Selecione uma das formas disponíveis no pacote e use os controles de demonstração para avançar o pedido.
          </Text>
        </Box>

        <Alert status="info" alignItems="flex-start" bg="rgba(8,120,194,0.12)" border="1px solid rgba(8,120,194,0.35)" borderRadius="xl" color="white">
          <AlertIcon color="#72C5F4" mt={1} />
          <Box>
            <Text fontWeight="bold">Ambiente de pagamento simulado</Text>
            <Text mt={1} color="#B9C8D6" fontSize="sm">Nenhuma cobrança real será feita e nenhum dado de pagamento é solicitado.</Text>
          </Box>
        </Alert>

        <Box p={{ base: 4, sm: 5 }} bg="rgba(7,17,29,0.48)" border="1px solid rgba(255,255,255,0.1)" borderRadius="xl">
          <Flex align={{ base: "flex-start", sm: "center" }} justify="space-between" gap={3} wrap="wrap">
            <HStack align="flex-start" spacing={3}>
              <Box color="#EAC53E" pt={1}><InfoIcon /></Box>
              <Box>
                <Text color="#91A0AE" fontSize="xs" fontWeight="bold" letterSpacing="0.1em" textTransform="uppercase">Status do pedido</Text>
                <Text mt={1} color="white" fontWeight="bold">{currentStatus.label}</Text>
              </Box>
            </HStack>
            <Badge colorScheme={currentStatus.color} px={3} py={1.5} borderRadius="full" whiteSpace="nowrap">
              {currentStatus.label}
            </Badge>
          </Flex>
          <Text mt={3} color="#A8B4C1" fontSize="sm">{currentStatus.description}</Text>
          {isWaiting && (
            <HStack mt={4} color="#C5D0DA" spacing={3}>
              <Spinner size="sm" color="#EAC53E" />
              <Text fontSize="sm">Consultando a confirmação do pagamento...</Text>
            </HStack>
          )}
        </Box>

        <Box>
          <Heading as="h2" fontSize="md" color="white">Forma de pagamento</Heading>
          <Text mt={1} color="#8291A1" fontSize="sm">O valor é o mesmo informado na página de pacotes.</Text>
          <Flex mt={3} direction={{ base: "column", sm: "row" }} gap={3}>
            {([
              ["pix", "Pix", planPrice.pix],
              ["credit", "Cartão de crédito", planPrice.credit],
            ] as [PaymentMethod, string, number][]).map(([method, label, amount]) => (
              <Button
                key={method}
                type="button"
                flex="1"
                minH="4.25rem"
                h="auto"
                py={3}
                onClick={() => updateMethod(method)}
                aria-pressed={order.paymentMethod === method}
                border="1px solid"
                borderColor={order.paymentMethod === method ? "#EAC53E" : "rgba(255,255,255,0.12)"}
                bg={order.paymentMethod === method ? "rgba(234,197,62,0.1)" : "rgba(255,255,255,0.025)"}
                color="white"
                borderRadius="xl"
                _hover={{ borderColor: "#EAC53E", bg: "rgba(234,197,62,0.08)" }}
              >
                <Flex w="100%" align="center" justify="space-between" gap={3}>
                  <Text fontSize="sm">{label}</Text>
                  <Text color="#FEE460" fontWeight="bold">{formatPrice(amount)}</Text>
                </Flex>
              </Button>
            ))}
          </Flex>
        </Box>

        <Box p={{ base: 4, sm: 5 }} bg="rgba(7,17,29,0.48)" border="1px solid rgba(255,255,255,0.1)" borderRadius="xl">
          <Heading as="h2" fontSize="md" color="white">Dados do pedido</Heading>
          <VStack mt={4} align="stretch" spacing={3}>
            <Flex justify="space-between" gap={4}><Text color="#91A0AE" fontSize="sm">Federação</Text><Text textAlign="right" color="white" fontSize="sm" fontWeight="semibold">{order.federationName}</Text></Flex>
            <Flex justify="space-between" gap={4}><Text color="#91A0AE" fontSize="sm">Administrador</Text><Text textAlign="right" color="white" fontSize="sm" fontWeight="semibold">{order.administratorName}</Text></Flex>
            <Flex justify="space-between" gap={4}><Text color="#91A0AE" fontSize="sm">Pacote</Text><Text textAlign="right" color="white" fontSize="sm" fontWeight="semibold">{federationPlan.name} · {planPrice.label}</Text></Flex>
            <Flex justify="space-between" gap={4}><Text color="#91A0AE" fontSize="sm">Pedido demonstrativo</Text><Text textAlign="right" color="white" fontSize="sm" fontWeight="semibold">{order.id}</Text></Flex>
            <Flex justify="space-between" align="baseline" gap={4} pt={3} borderTop="1px solid rgba(255,255,255,0.1)"><Text color="#C5D0DA" fontSize="sm" fontWeight="bold">Valor da contratação</Text><Text textAlign="right" color="#FEE460" fontSize="xl" fontWeight="900">{formatPrice(priceFor(order.billingPeriod, order.paymentMethod))}</Text></Flex>
          </VStack>
        </Box>

        {canRetry ? (
          <Alert status={order.status === "pagamento_recusado" ? "error" : "warning"} borderRadius="xl" bg={order.status === "pagamento_recusado" ? "rgba(197,41,42,0.12)" : "rgba(221,139,40,0.12)"}>
            <AlertIcon />
            <Box flex="1"><Text fontSize="sm">{currentStatus.description}</Text><Button mt={3} size="sm" onClick={retryPayment} color="#07111D" bg="#EAC53E">Tentar novamente</Button></Box>
          </Alert>
        ) : (
          <Box p={{ base: 4, sm: 5 }} border="1px dashed rgba(234,197,62,0.35)" borderRadius="xl" bg="rgba(234,197,62,0.045)">
            <HStack align="flex-start" spacing={3}>
              <WarningIcon mt={1} color="#EAC53E" />
              <Box><Text color="white" fontWeight="bold">Controles de demonstração</Text><Text mt={1} color="#A8B4C1" fontSize="sm">Escolha um resultado para testar as próximas etapas do fluxo.</Text></Box>
            </HStack>
            <Flex mt={4} direction={{ base: "column", sm: "row" }} gap={2}>
              <Button flex="1" minH="2.75rem" onClick={() => void simulateOutcome("approved")} isLoading={isProcessing} loadingText="Confirmando" leftIcon={<CheckCircleIcon />} color="#07111D" bg="#EAC53E" _hover={{ bg: "#FEE460" }}>
                Aprovar pagamento
              </Button>
              <Button flex="1" minH="2.75rem" onClick={() => void simulateOutcome("declined")} isDisabled={isProcessing} variant="outline" borderColor="rgba(248,113,113,0.5)" color="#FCA5A5" _hover={{ bg: "rgba(248,113,113,0.1)" }}>
                Recusar pagamento
              </Button>
              <Button flex="1" minH="2.75rem" onClick={() => void simulateOutcome("expired")} isDisabled={isProcessing} variant="ghost" color="#C5D0DA" _hover={{ bg: "whiteAlpha.100" }}>
                Simular expiração
              </Button>
            </Flex>
          </Box>
        )}
      </VStack>
    </FederationCheckoutLayout>
  );
};

export default FederationPaymentPage;
