import {
  Alert,
  AlertDescription,
  AlertIcon,
  Badge,
  Box,
  Button,
  Flex,
  Grid,
  Heading,
  HStack,
  Icon,
  SimpleGrid,
  Skeleton,
  Stack,
  Table,
  TableContainer,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  Tooltip,
  VStack,
} from "@chakra-ui/react";
import {
  FiActivity,
  FiAlertCircle,
  FiAward,
  FiCalendar,
  FiChevronRight,
  FiEye,
  FiMonitor,
  FiPlus,
  FiShield,
  FiUser,
  FiUsers,
} from "react-icons/fi";
import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import { Navigate } from "react-router-dom";
import SidebarFederacao from "../components/Sidebar/sidebarFederacao";
import { useAuth } from "../Context/AuthContext";

interface DashboardFederacaoProps {
  isLoading?: boolean;
}

interface MetricDefinition {
  label: string;
  icon: IconType;
}

const metrics: MetricDefinition[] = [
  { label: "Campeonatos ativos", icon: FiAward },
  { label: "Times inscritos", icon: FiUsers },
  { label: "Jogadores", icon: FiUser },
  { label: "Partidas pendentes", icon: FiCalendar },
];

const panelStyles = {
  bg: "linear-gradient(150deg, #06234D 0%, #04172E 100%)",
  border: "1px solid rgba(23, 103, 184, 0.52)",
  borderRadius: "16px",
  boxShadow: "0 14px 36px rgba(0, 0, 0, 0.14)",
} as const;

const unavailableMessage =
  "O backend ainda não disponibiliza uma consulta com isolamento pela federação autenticada.";

const readText = (...values: unknown[]): string | undefined =>
  values.find((value): value is string => typeof value === "string" && value.trim().length > 0)?.trim();

const getFederationName = (user: unknown) => {
  const claims = user && typeof user === "object" ? user as Record<string, unknown> : {};
  const federation = claims.federation && typeof claims.federation === "object"
    ? claims.federation as Record<string, unknown>
    : {};

  return readText(
    federation.name,
    claims.federationName,
    claims.federation_name
  );
};

const hasFederationId = (value: unknown) =>
  (typeof value === "number" && Number.isFinite(value)) ||
  (typeof value === "string" && value.trim().length > 0);

const MetricCard = ({ label, icon, isLoading }: MetricDefinition & { isLoading: boolean }) => (
  <Flex
    align="center"
    minW={0}
    minH="126px"
    p={{ base: 4, md: 5 }}
    gap={4}
    {...panelStyles}
    transition="transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease"
    _hover={{
      transform: "translateY(-2px)",
      borderColor: "rgba(52, 143, 229, 0.8)",
      boxShadow: "0 17px 38px rgba(0, 0, 0, 0.22), 0 0 14px rgba(23, 103, 184, 0.14)",
    }}
  >
    <Flex
      align="center"
      justify="center"
      w="48px"
      h="48px"
      flexShrink={0}
      bg="rgba(255, 208, 0, 0.08)"
      border="1px solid rgba(255, 208, 0, 0.2)"
      borderRadius="14px"
    >
      <Icon as={icon} boxSize="1.35rem" color="#FFD700" />
    </Flex>
    <Box minW={0} flex={1} pl={4} borderLeft="1px solid rgba(181, 196, 216, 0.2)">
      <Text color="#B5C4D8" fontSize="xs" fontWeight="semibold" noOfLines={1}>
        {label}
      </Text>
      <Skeleton
        mt={1}
        isLoaded={!isLoading}
        startColor="#0B315E"
        endColor="#1767B8"
        borderRadius="md"
      >
        <Text color="#F5F7FA" fontSize="2xl" fontWeight="800" lineHeight="1.15">
          {isLoading ? " " : "—"}
        </Text>
      </Skeleton>
      {!isLoading && (
        <Text mt={1} color="#7890AF" fontSize="10px" noOfLines={1}>
          Integração federativa indisponível
        </Text>
      )}
    </Box>
  </Flex>
);

const SectionUnavailable = ({
  icon,
  title,
}: {
  icon: IconType;
  title: string;
}) => (
  <Flex
    direction="column"
    align="center"
    justify="center"
    minH="190px"
    px={5}
    py={6}
    textAlign="center"
    bg="rgba(3, 19, 43, 0.54)"
    border="1px dashed rgba(85, 130, 178, 0.34)"
    borderRadius="12px"
  >
    <Flex
      align="center"
      justify="center"
      w="44px"
      h="44px"
      mb={3}
      bg="rgba(23, 103, 184, 0.14)"
      borderRadius="14px"
    >
      <Icon as={icon} boxSize="1.25rem" color="#91A8C2" />
    </Flex>
    <Text color="#E6EDF5" fontSize="sm" fontWeight="semibold">
      {title}
    </Text>
    <Text mt={1.5} maxW="25rem" color="#8FA3BC" fontSize="xs" lineHeight="1.6">
      {unavailableMessage}
    </Text>
  </Flex>
);

const SectionHeading = ({
  icon,
  title,
  action,
}: {
  icon: IconType;
  title: string;
  action?: ReactNode;
}) => (
  <Flex align="center" justify="space-between" gap={3} mb={4}>
    <HStack minW={0} spacing={2.5}>
      <Icon as={icon} boxSize="1.15rem" flexShrink={0} color="#FFD700" />
      <Heading as="h2" minW={0} color="#F5F7FA" fontSize="lg" fontWeight="bold" noOfLines={1}>
        {title}
      </Heading>
    </HStack>
    {action}
  </Flex>
);

const DashboardFederacao = ({ isLoading = false }: DashboardFederacaoProps) => {
  const { user } = useAuth();
  const federationName = getFederationName(user);
  const isAdmin = user?.role?.toLocaleLowerCase("pt-BR") === "admin";

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  if (!hasFederationId(user?.federation_id)) {
    return <Navigate to="/usuarios" replace />;
  }

  return (
    <SidebarFederacao>
      <Stack spacing={{ base: 5, lg: 6 }} maxW="1600px" mx="auto">
        <Flex
          direction={{ base: "column", lg: "row" }}
          align={{ base: "stretch", lg: "center" }}
          justify="space-between"
          gap={5}
        >
          <Box minW={0}>
            <Heading as="h1" color="#F5F7FA" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="800" lineHeight="1.2">
              Painel da federação
            </Heading>
            <Text mt={2} color="#B5C4D8" fontSize={{ base: "sm", md: "md" }} lineHeight="1.6">
              Gerencie suas competições e acompanhe o desempenho da sua federação.
            </Text>
            <Badge
              mt={4}
              display="inline-flex"
              alignItems="center"
              gap={2}
              maxW="100%"
              px={3}
              py={2}
              color="#F5F7FA"
              bg="rgba(6, 35, 77, 0.7)"
              border="1px solid rgba(255, 215, 0, 0.28)"
              borderRadius="full"
              textTransform="none"
            >
              <Icon as={FiShield} boxSize="0.95rem" flexShrink={0} color="#FFD700" />
              <Text as="span" minW={0} noOfLines={1} title={federationName || undefined}>
                {federationName || "Federação não identificada no usuário autenticado"}
              </Text>
            </Badge>
          </Box>

          <Tooltip label="O fluxo de criação federativa ainda não está disponível." hasArrow>
            <Button
              alignSelf={{ base: "stretch", lg: "center" }}
              flexShrink={0}
              minH="46px"
              px={5}
              isDisabled
              leftIcon={<FiPlus />}
              bgGradient="linear(to-r, #FFE15C, #FFC400)"
              color="#03132B"
              borderRadius="12px"
              fontWeight="800"
              opacity={0.62}
              _disabled={{ cursor: "not-allowed", opacity: 0.62 }}
            >
              Novo campeonato
            </Button>
          </Tooltip>
        </Flex>

        <Alert
          status="info"
          alignItems="flex-start"
          bg="rgba(8, 43, 82, 0.66)"
          color="#D9E7F5"
          border="1px solid rgba(23, 103, 184, 0.45)"
          borderRadius="14px"
        >
          <AlertIcon color="#FFD700" mt="1px" />
          <AlertDescription fontSize="sm" lineHeight="1.6">
            Os endpoints encontrados no frontend não confirmam isolamento pela federação autenticada. Para evitar exibir dados de outras federações, os indicadores e listas permanecerão indisponíveis até existir uma integração federativa segura.
          </AlertDescription>
        </Alert>

        <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} spacing={{ base: 3, md: 4 }}>
          {metrics.map((metric) => (
            <MetricCard key={metric.label} {...metric} isLoading={isLoading} />
          ))}
        </SimpleGrid>

        <Grid
          templateColumns={{ base: "minmax(0, 1fr)", xl: "minmax(0, 58fr) minmax(0, 42fr)" }}
          gap={{ base: 4, lg: 5 }}
          alignItems="stretch"
        >
          <Box minW={0} p={{ base: 4, md: 5 }} {...panelStyles}>
            <SectionHeading icon={FiAward} title="Campeonatos da federação" />
            {isLoading ? (
              <VStack align="stretch" spacing={3}>
                {[0, 1].map((item) => (
                  <Skeleton key={item} h="112px" startColor="#0B315E" endColor="#1767B8" borderRadius="12px" />
                ))}
              </VStack>
            ) : (
              <SectionUnavailable icon={FiMonitor} title="Campeonatos indisponíveis" />
            )}
          </Box>

          <Box minW={0} p={{ base: 4, md: 5 }} {...panelStyles}>
            <SectionHeading
              icon={FiCalendar}
              title="Próximas partidas"
              action={(
                <Button
                  size="sm"
                  variant="ghost"
                  rightIcon={<FiChevronRight />}
                  isDisabled
                  color="#FFD700"
                  _disabled={{ opacity: 0.48, cursor: "not-allowed" }}
                  _hover={{ bg: "rgba(255, 215, 0, 0.08)" }}
                >
                  Ver partidas
                </Button>
              )}
            />
            {isLoading ? (
              <VStack align="stretch" spacing={3}>
                {[0, 1, 2].map((item) => (
                  <Skeleton key={item} h="56px" startColor="#0B315E" endColor="#1767B8" borderRadius="10px" />
                ))}
              </VStack>
            ) : (
              <SectionUnavailable icon={FiActivity} title="Partidas indisponíveis" />
            )}
          </Box>
        </Grid>

        <Box minW={0} p={{ base: 4, md: 5 }} {...panelStyles}>
          <SectionHeading icon={FiUsers} title="Inscrições recentes" />
          {isLoading ? (
            <VStack align="stretch" spacing={3}>
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} h="42px" startColor="#0B315E" endColor="#1767B8" borderRadius="8px" />
              ))}
            </VStack>
          ) : (
            <TableContainer
              maxW="100%"
              overflowX="auto"
              border="1px solid rgba(23, 103, 184, 0.28)"
              borderRadius="12px"
            >
              <Table minW={{ base: "620px", lg: "100%" }} size="sm" variant="unstyled">
                <Thead bg="rgba(3, 19, 43, 0.72)">
                  <Tr>
                    {["Time", "Campeonato", "Data da inscrição", "Status", "Ações"].map((label) => (
                      <Th
                        key={label}
                        px={4}
                        py={3.5}
                        color="#91A8C2"
                        borderBottom="1px solid rgba(23, 103, 184, 0.28)"
                        fontSize="10px"
                        letterSpacing="0.08em"
                        textTransform="uppercase"
                      >
                        {label}
                      </Th>
                    ))}
                  </Tr>
                </Thead>
                <Tbody>
                  <Tr>
                    <Td colSpan={5} px={4} py={7} textAlign="center">
                      <HStack justify="center" spacing={2} color="#91A8C2">
                        <Icon as={FiAlertCircle} color="#FFD700" />
                        <Text fontSize="sm">{unavailableMessage}</Text>
                      </HStack>
                    </Td>
                  </Tr>
                </Tbody>
              </Table>
            </TableContainer>
          )}
        </Box>

        <HStack justify="flex-end" color="#738BA7" fontSize="xs" spacing={2}>
          <Icon as={FiEye} />
          <Text>Os dados serão exibidos após a integração federativa segura do backend.</Text>
        </HStack>
      </Stack>
    </SidebarFederacao>
  );
};

export default DashboardFederacao;
