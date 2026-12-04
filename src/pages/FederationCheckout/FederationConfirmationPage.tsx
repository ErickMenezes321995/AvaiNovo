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
import { useLocation, useNavigate } from "react-router-dom";
import {
  demoStatusDetails,
  FederationDemoOrder,
  federationDemoService,
  federationPlan,
  formatPrice,
  priceFor,
  subscriptionRates,
} from "../../services/federationDemoService";
import { FederationCheckoutLayout } from "./FederationCheckoutLayout";

const FederationConfirmationPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const requestedOrderId = new URLSearchParams(location.search).get("order");
  const [order, setOrder] = useState<FederationDemoOrder | null>(() =>
    federationDemoService.getCurrentOrder()
  );
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const current = federationDemoService.getCurrentOrder();
    if (!current || (requestedOrderId && current.id !== requestedOrderId)) {
      navigate("/cadastro-federacao", { replace: true });
      return () => { cancelled = true; };
    }
    if (current.status !== "pagamento_confirmado" && current.status !== "federacao_ativa") {
      navigate(`/cadastro-federacao/pagamento?order=${encodeURIComponent(current.id)}`, { replace: true });
      return () => { cancelled = true; };
    }

    setOrder(current);
    if (current.status === "federacao_ativa") {
      setIsChecking(false);
      return () => { cancelled = true; };
    }

    void federationDemoService.pollOrderStatus(current.id).then((updated) => {
      if (cancelled) return;
      if (updated) setOrder(updated);
      setIsChecking(false);
    });
    return () => { cancelled = true; };
  }, [navigate, requestedOrderId]);

  if (!order) {
    return (
      <Box minH="100vh" bg="#07111D" color="white" display="grid" placeItems="center" px={6}>
        <VStack spacing={4}><Spinner color="#EAC53E" size="lg" /><Text color="#C5D0DA">Consultando seu pedido...</Text></VStack>
      </Box>
    );
  }

  const active = order.status === "federacao_ativa" && !isChecking;
  const status = demoStatusDetails[order.status];
  const planPrice = subscriptionRates[order.billingPeriod];

  return (
    <FederationCheckoutLayout
      step={3}
      billingPeriod={order.billingPeriod}
      paymentMethod={order.paymentMethod}
    >
      <VStack align="stretch" spacing={6}>
        <Box>
          <Text color="#EAC53E" fontSize="xs" fontWeight="800" letterSpacing="0.14em" textTransform="uppercase">
            Etapa 3 de 3
          </Text>
          <Heading as="h1" mt={2} fontSize={{ base: "2xl", md: "3xl" }} letterSpacing="-0.025em">
            {active ? "Federação ativa" : "Acompanhamento do pedido"}
          </Heading>
          <Text mt={2} color="#A8B4C1" fontSize="sm" lineHeight="1.65">
            Seu cadastro foi recebido. Assim que o pagamento for confirmado, sua federação será ativada e você poderá acessar a plataforma.
          </Text>
        </Box>

        <Alert status={active ? "success" : "info"} alignItems="flex-start" bg={active ? "rgba(56,161,105,0.12)" : "rgba(8,120,194,0.12)"} border="1px solid" borderColor={active ? "rgba(56,161,105,0.38)" : "rgba(8,120,194,0.35)"} borderRadius="xl" color="white">
          <AlertIcon mt={1} />
          <Box>
            <Text fontWeight="bold">{active ? "Acesso demonstrativo liberado" : "Pagamento confirmado"}</Text>
            <Text mt={1} color="#B9C8D6" fontSize="sm">
              {active ? "Sua federação está ativa neste ambiente demonstrativo." : "Estamos consultando o status e preparando a liberação demonstrativa do acesso."}
            </Text>
          </Box>
        </Alert>

        <Box p={{ base: 5, sm: 6 }} bg="rgba(7,17,29,0.48)" border="1px solid rgba(255,255,255,0.1)" borderRadius="xl">
          <Flex align="center" justify="space-between" gap={4} wrap="wrap">
            <HStack spacing={3}>
              <Box color={active ? "#68D391" : "#FEE460"}>
                {active ? <CheckCircleIcon boxSize={5} /> : <TimeIcon boxSize={5} />}
              </Box>
              <Box>
                <Text color="#91A0AE" fontSize="xs" fontWeight="bold" letterSpacing="0.1em" textTransform="uppercase">Status do pagamento</Text>
                <Text mt={1} color="white" fontWeight="bold">{status.label}</Text>
              </Box>
            </HStack>
            <Badge colorScheme={status.color} px={3} py={1.5} borderRadius="full">{status.label}</Badge>
          </Flex>
          <Text mt={4} color="#A8B4C1" fontSize="sm">{status.description}</Text>
          {isChecking && (
            <HStack mt={5} spacing={3} color="#C5D0DA" aria-live="polite">
              <Spinner size="sm" color="#EAC53E" />
              <Text fontSize="sm">Consultando o status do pedido...</Text>
            </HStack>
          )}
        </Box>

        <Box p={{ base: 5, sm: 6 }} bg="rgba(15,36,56,0.62)" border="1px solid rgba(255,255,255,0.1)" borderRadius="xl">
          <Heading as="h2" fontSize="md" color="white">Resumo do pedido</Heading>
          <VStack mt={4} align="stretch" spacing={3}>
            <Flex justify="space-between" gap={4}><Text color="#91A0AE" fontSize="sm">Federação</Text><Text textAlign="right" color="white" fontSize="sm" fontWeight="semibold">{order.federationName} ({order.acronym})</Text></Flex>
            <Flex justify="space-between" gap={4}><Text color="#91A0AE" fontSize="sm">Administrador</Text><Text textAlign="right" color="white" fontSize="sm" fontWeight="semibold">{order.administratorName}</Text></Flex>
            <Flex justify="space-between" gap={4}><Text color="#91A0AE" fontSize="sm">Pacote contratado</Text><Text textAlign="right" color="white" fontSize="sm" fontWeight="semibold">{federationPlan.name} · {planPrice.label}</Text></Flex>
            <Flex justify="space-between" gap={4}><Text color="#91A0AE" fontSize="sm">Código demonstrativo</Text><Text textAlign="right" color="white" fontSize="sm" fontWeight="semibold">{order.id}</Text></Flex>
            <Flex justify="space-between" align="baseline" gap={4} pt={3} borderTop="1px solid rgba(255,255,255,0.1)"><Text color="#C5D0DA" fontSize="sm" fontWeight="bold">Valor da contratação</Text><Text textAlign="right" color="#FEE460" fontSize="xl" fontWeight="900">{formatPrice(priceFor(order.billingPeriod, order.paymentMethod))}</Text></Flex>
          </VStack>
        </Box>

        {active ? (
          <Button
            type="button"
            minH="3.25rem"
            onClick={() => navigate("/dashboard-federacao-demo")}
            color="#07111D"
            bg="#EAC53E"
            borderRadius="xl"
            fontWeight="800"
            _hover={{ bg: "#FEE460", transform: "translateY(-1px)" }}
          >
            Acessar dashboard
          </Button>
        ) : (
          <Text color="#718096" fontSize="xs" textAlign="center">
            Pedido {order.id} · {formatPrice(priceFor(order.billingPeriod, order.paymentMethod))}
          </Text>
        )}
      </VStack>
    </FederationCheckoutLayout>
  );
};

export default FederationConfirmationPage;
