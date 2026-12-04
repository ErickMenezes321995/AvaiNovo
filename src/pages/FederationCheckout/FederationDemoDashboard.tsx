import {
  Badge,
  Box,
  Button,
  Container,
  Flex,
  Heading,
  HStack,
  Text,
  VStack,
} from "@chakra-ui/react";
import { CheckCircleIcon, InfoIcon } from "@chakra-ui/icons";
import { useNavigate } from "react-router-dom";
import {
  FederationDemoOrder,
  federationDemoService,
  federationPlan,
  subscriptionRates,
} from "../../services/federationDemoService";

const FederationDemoDashboard = () => {
  const navigate = useNavigate();
  const order: FederationDemoOrder | null = federationDemoService.getCurrentOrder();
  const isActive = order?.status === "federacao_ativa";

  return (
    <Box
      as="main"
      minH="100vh"
      bg="#07111D"
      bgImage="radial-gradient(ellipse at 90% 0%, rgba(234,197,62,0.08), transparent 32%), linear-gradient(145deg, #07111D, #08182B 55%, #060D18)"
      color="white"
      py={{ base: 8, md: 14 }}
      px={{ base: 4, sm: 6 }}
    >
      <Container maxW="5xl" px={0}>
        <VStack align="stretch" spacing={7}>
          <Flex align="center" justify="space-between" gap={4}>
            <HStack spacing={3}>
              <Flex align="center" justify="center" w="2.75rem" h="2.75rem" bg="rgba(234,197,62,0.1)" border="1px solid rgba(234,197,62,0.3)" borderRadius="xl" color="#EAC53E" fontWeight="900">AS</Flex>
              <Box><Text fontSize="sm" fontWeight="800" letterSpacing="0.08em">AVAI SPORTS</Text><Text color="#91A0AE" fontSize="xs">Painel federativo</Text></Box>
            </HStack>
            <Badge colorScheme="yellow" px={3} py={1.5} borderRadius="full">Demonstração</Badge>
          </Flex>

          {!isActive || !order ? (
            <Box p={{ base: 6, md: 10 }} bg="rgba(15,36,56,0.92)" border="1px solid rgba(255,255,255,0.1)" borderRadius="2xl" textAlign="center">
              <InfoIcon boxSize={7} color="#EAC53E" />
              <Heading mt={4} fontSize="2xl">O painel ainda não está ativo</Heading>
              <Text mt={3} color="#A8B4C1" lineHeight="1.7">
                Conclua a confirmação do pagamento simulado para acessar este espaço demonstrativo.
              </Text>
              <Button mt={6} onClick={() => navigate(order ? "/cadastro-federacao/pagamento" : "/cadastro-federacao")} color="#07111D" bg="#EAC53E" borderRadius="xl">
                {order ? "Retomar pagamento" : "Iniciar cadastro"}
              </Button>
            </Box>
          ) : (
            <>
              <Box p={{ base: 6, md: 9 }} bg="linear-gradient(145deg, rgba(15,36,56,0.98), rgba(8,21,35,0.98))" border="1px solid rgba(234,197,62,0.22)" borderRadius="2xl" boxShadow="0 24px 70px rgba(0,0,0,0.28)">
                <HStack color="#68D391" spacing={2}>
                  <CheckCircleIcon />
                  <Text fontSize="sm" fontWeight="bold">Federação ativa neste ambiente demonstrativo</Text>
                </HStack>
                <Heading mt={4} fontSize={{ base: "2xl", md: "4xl" }}>{order.federationName}</Heading>
                <Text mt={1} color="#EAC53E" fontSize="lg" fontWeight="bold">{order.acronym}</Text>
                <Text mt={5} maxW="42rem" color="#A8B4C1" lineHeight="1.7">
                  Este painel de demonstração confirma o destino do fluxo de contratação. Ele não usa a autenticação atual nem concede permissões reais na plataforma.
                </Text>
              </Box>

              <Box p={{ base: 5, md: 7 }} bg="rgba(10,25,40,0.88)" border="1px solid rgba(255,255,255,0.1)" borderRadius="2xl">
                <Heading as="h2" fontSize="lg">Resumo da federação</Heading>
                <VStack mt={5} align="stretch" spacing={4}>
                  <Flex justify="space-between" gap={4}><Text color="#91A0AE" fontSize="sm">Administrador</Text><Text color="white" textAlign="right" fontSize="sm" fontWeight="semibold">{order.administratorName}</Text></Flex>
                  <Flex justify="space-between" gap={4}><Text color="#91A0AE" fontSize="sm">Pacote ativo</Text><Text color="white" textAlign="right" fontSize="sm" fontWeight="semibold">{federationPlan.name}</Text></Flex>
                  <Flex justify="space-between" gap={4}><Text color="#91A0AE" fontSize="sm">Periodicidade</Text><Text color="white" textAlign="right" fontSize="sm" fontWeight="semibold">{subscriptionRates[order.billingPeriod].cycle}</Text></Flex>
                  <Flex justify="space-between" gap={4}><Text color="#91A0AE" fontSize="sm">Pedido demonstrativo</Text><Text color="white" textAlign="right" fontSize="sm" fontWeight="semibold">{order.id}</Text></Flex>
                </VStack>
              </Box>
            </>
          )}

          <Button alignSelf="flex-start" variant="ghost" color="#C5D0DC" onClick={() => navigate("/")} _hover={{ bg: "whiteAlpha.100", color: "white" }}>
            Voltar à página inicial
          </Button>
        </VStack>
      </Container>
    </Box>
  );
};

export default FederationDemoDashboard;
