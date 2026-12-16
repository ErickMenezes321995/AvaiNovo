import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  Avatar,
  Badge,
  Box,
  Button,
  Flex,
  Grid,
  HStack,
  Icon,
  SimpleGrid,
  Skeleton,
  Stack,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  Tooltip,
  VStack,
} from "@chakra-ui/react";
import {
  FiAward,
  FiBriefcase,
  FiCalendar,
  FiEdit2,
  FiExternalLink,
  FiEye,
  FiFlag,
  FiGlobe,
  FiHash,
  FiImage,
  FiLink2,
  FiMail,
  FiMapPin,
  FiPhone,
  FiShield,
  FiUploadCloud,
  FiUsers,
} from "react-icons/fi";
import { Navigate } from "react-router-dom";
import { api } from "../../API";
import SidebarFederacao from "../../components/Sidebar/sidebarFederacao";
import { useAuth } from "../../Context/AuthContext";
import {
  loadApiList,
} from "./federationDashboardApi";
import {
  FederationTournamentRecord,
  selectFederationTournaments,
  selectRecordsForTournamentIds,
  TournamentScopedRecord,
} from "./federationDashboardSelectors";

type EntityId = number | string;

interface FederationTournament extends FederationTournamentRecord {
  description?: string | null;
  status?: string | null;
  type?: string | null;
  federation?: (NonNullable<FederationTournamentRecord["federation"]> & { name?: string | null }) | null;
}

interface FederationRegistration extends TournamentScopedRecord {
  team_id?: EntityId | null;
  teamId?: EntityId | null;
}

interface FederationMatch extends TournamentScopedRecord {
  status?: string | null;
}

interface AuthenticatedUserProfile {
  federationName?: string | null;
  federation_name?: string | null;
}

interface FederationMetrics {
  tournaments: number | null;
  teams: number | null;
  finishedMatches: number | null;
  errors: string[];
}

const panelStyles = {
  bg: "linear-gradient(150deg, #06234D 0%, #04172E 100%)",
  border: "1px solid rgba(23, 103, 184, 0.46)",
  borderRadius: "16px",
  boxShadow: "0 14px 36px rgba(0, 0, 0, 0.14)",
} as const;

const hasId = (value: unknown): value is EntityId =>
  (typeof value === "number" && Number.isFinite(value)) ||
  (typeof value === "string" && value.trim().length > 0);

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;

const firstText = (...values: unknown[]): string | undefined =>
  values.find((value): value is string => typeof value === "string" && value.trim().length > 0)?.trim();

const getFederationName = (user: unknown, profile: AuthenticatedUserProfile | null) => {
  const claims = asRecord(user);
  const federation = asRecord(claims?.federation);
  return firstText(
    profile?.federationName,
    profile?.federation_name,
    federation?.name,
    claims?.federationName,
    claims?.federation_name
  );
};

const normalizeStatus = (status?: string | null) =>
  (status || "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleUpperCase("pt-BR")
    .replace(/[^A-Z0-9]/g, "");

const emptyMetrics: FederationMetrics = {
  tournaments: null,
  teams: null,
  finishedMatches: null,
  errors: [],
};

const disabledActionReason = "Esta ação ainda não é suportada pelos contratos disponíveis no backend.";

interface MetricCardProps {
  label: string;
  value: string | number | null;
  icon: typeof FiAward;
  loading: boolean;
  helper?: string;
}

const MetricCard = ({ label, value, icon, loading, helper }: MetricCardProps) => (
  <Box {...panelStyles} p={{ base: 4, md: 5 }} minW={0}>
    <HStack align="flex-start" justify="space-between" spacing={3}>
      <Box minW={0}>
        <Text color="#9CB0C8" fontSize="sm" fontWeight="medium">{label}</Text>
        {loading ? (
          <Skeleton mt={2} h="34px" w="92px" startColor="#102B4C" endColor="#193B61" borderRadius="md" />
        ) : (
          <Text mt={1} color="#FFFFFF" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="bold" lineHeight="1.15">
            {value ?? "—"}
          </Text>
        )}
        {helper && <Text mt={2} color="#8198B4" fontSize="xs" lineHeight="1.5">{helper}</Text>}
      </Box>
      <Flex
        align="center"
        justify="center"
        w="44px"
        h="44px"
        flexShrink={0}
        borderRadius="12px"
        bg="rgba(255, 215, 0, 0.12)"
        border="1px solid rgba(255, 215, 0, 0.18)"
      >
        <Icon as={icon} boxSize="5" color="#FFD700" />
      </Flex>
    </HStack>
  </Box>
);

interface InformationItemProps {
  label: string;
  value?: string | null;
  icon: typeof FiAward;
  unavailable?: boolean;
}

const InformationItem = ({ label, value, icon, unavailable = false }: InformationItemProps) => (
  <HStack align="flex-start" spacing={3} minW={0}>
    <Flex
      align="center"
      justify="center"
      w="36px"
      h="36px"
      flexShrink={0}
      borderRadius="10px"
      bg="rgba(255, 215, 0, 0.1)"
    >
      <Icon as={icon} boxSize="4" color="#FFD700" />
    </Flex>
    <Box minW={0}>
      <Text color="#8FA5C0" fontSize="xs" fontWeight="semibold">{label}</Text>
      <Text mt={1} color={unavailable ? "#8298B2" : "#F4F7FA"} fontSize="sm" fontWeight="medium" noOfLines={2}>
        {value || "Não disponibilizado pela API atual"}
      </Text>
    </Box>
  </HStack>
);

const MinhaFederacao = () => {
  const { user, token } = useAuth();
  const federationId = user?.federation_id;
  const isFederationAdmin = user?.role === "admin" && hasId(federationId) && Boolean(token);
  const [profile, setProfile] = useState<AuthenticatedUserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<FederationMetrics>(emptyMetrics);
  const [metricsLoading, setMetricsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadFederationData = async () => {
      setProfileLoading(true);
      setMetricsLoading(true);
      setProfileError(null);
      setMetrics(emptyMetrics);

      if (!token || user?.role !== "admin" || !hasId(federationId)) {
        setProfileLoading(false);
        setMetricsLoading(false);
        setProfileError("A sessão não contém a identificação da federação. Entre novamente.");
        return;
      }

      const [profileResult, tournamentResult] = await Promise.all([
        api.get<unknown>("/users/me", { headers: { Authorization: `Bearer ${token}` } })
          .then((response) => ({ data: asRecord(response.data), error: null as string | null }))
          .catch(() => ({ data: null, error: "Não foi possível carregar os dados do administrador autenticado." })),
        loadApiList<FederationTournament>("/api/tournaments", token),
      ]);

      if (cancelled) return;
      setProfile(profileResult.data as AuthenticatedUserProfile | null);
      setProfileError(profileResult.error);
      setProfileLoading(false);

      if (tournamentResult.error) {
        setMetrics({ ...emptyMetrics, errors: [tournamentResult.error.message] });
        setMetricsLoading(false);
        return;
      }

      const federationTournaments = selectFederationTournaments(tournamentResult.data, federationId);
      const tournamentIds = new Set(federationTournaments.map((tournament) => String(tournament.id)));
      if (tournamentIds.size === 0) {
        setMetrics({ tournaments: 0, teams: 0, finishedMatches: 0, errors: [] });
        setMetricsLoading(false);
        return;
      }

      const [registrationResult, matchResult] = await Promise.all([
        loadApiList<FederationRegistration>("/api/tournament_registrations/federation", token),
        loadApiList<FederationMatch>("/api/matches/active", token),
      ]);
      if (cancelled) return;

      const errors = [registrationResult.error?.message, matchResult.error?.message].filter((message): message is string => Boolean(message));
      const scopedRegistrations = registrationResult.data
        ? selectRecordsForTournamentIds(registrationResult.data, tournamentIds)
        : null;
      const scopedMatches = matchResult.data
        ? selectRecordsForTournamentIds(matchResult.data, tournamentIds)
        : null;
      const teamIds = new Set(
        (scopedRegistrations ?? [])
          .map((registration) => registration.team_id ?? registration.teamId)
          .filter(hasId)
          .map(String)
      );
      const finishedMatches = (scopedMatches ?? []).filter((match) => normalizeStatus(match.status) === "FINALIZADO").length;

      setMetrics({
        tournaments: federationTournaments.length,
        teams: registrationResult.error ? null : teamIds.size,
        finishedMatches: matchResult.error ? null : finishedMatches,
        errors,
      });
      setMetricsLoading(false);
    };

    void loadFederationData();
    return () => { cancelled = true; };
  }, [federationId, token, user?.role]);

  const federationName = useMemo(() => getFederationName(user, profile), [profile, user]);
  const federationInitials = federationName
    ?.split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toLocaleUpperCase("pt-BR"))
    .join("") || "F";

  if (!isFederationAdmin) return <Navigate to="/" replace />;

  return (
    <SidebarFederacao>
      <Stack spacing={{ base: 5, md: 7 }} maxW="1440px" mx="auto">
        <Flex align={{ base: "flex-start", lg: "center" }} justify="space-between" direction={{ base: "column", lg: "row" }} gap={4}>
          <Box>
            <Text color="#FFD700" fontSize="xs" fontWeight="bold" letterSpacing="0.12em" textTransform="uppercase">
              Administração federativa
            </Text>
            <Text mt={1} color="white" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="bold" lineHeight="1.2">
              Minha federação
            </Text>
            <Text mt={2} maxW="760px" color="#91A8C2" fontSize={{ base: "sm", md: "md" }}>
              Gerencie as informações da sua federação, atualize os dados e personalize o perfil público.
            </Text>
          </Box>
        </Flex>

        {profileError && (
          <Alert status="error" bg="rgba(130, 35, 49, 0.28)" border="1px solid rgba(248, 113, 113, 0.38)" borderRadius="12px" color="#FEE2E2">
            <AlertIcon color="#F87171" />
            <AlertDescription>{profileError}</AlertDescription>
          </Alert>
        )}
        {metrics.errors.map((error) => (
          <Alert key={error} status="error" bg="rgba(130, 35, 49, 0.28)" border="1px solid rgba(248, 113, 113, 0.38)" borderRadius="12px" color="#FEE2E2">
            <AlertIcon color="#F87171" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ))}

        <Flex
          {...panelStyles}
          align={{ base: "stretch", lg: "center" }}
          direction={{ base: "column", lg: "row" }}
          gap={{ base: 5, lg: 7 }}
          p={{ base: 4, md: 6 }}
        >
          <HStack align="center" spacing={{ base: 4, md: 5 }} flex="1" minW={0}>
            <Flex
              align="center"
              justify="center"
              w={{ base: "76px", md: "110px" }}
              h={{ base: "76px", md: "110px" }}
              flexShrink={0}
              borderRadius="16px"
              bg="#0A1D36"
              border="1px solid rgba(59, 105, 159, 0.38)"
              color="#FFD700"
              fontSize={{ base: "2xl", md: "3xl" }}
              fontWeight="bold"
              aria-label="Logo da federação não disponibilizada pela API"
            >
              {federationInitials}
            </Flex>
            <Box minW={0}>
              <Text color="#8FA5C0" fontSize="xs" fontWeight="semibold" letterSpacing="0.1em" textTransform="uppercase">
                Federação
              </Text>
              {profileLoading ? (
                <Skeleton mt={2} h="30px" w="260px" maxW="100%" startColor="#102B4C" endColor="#193B61" borderRadius="md" />
              ) : (
                <Text mt={1} color="#FFFFFF" fontSize={{ base: "xl", md: "2xl" }} fontWeight="bold" noOfLines={2}>
                  {federationName || "Nome não disponibilizado"}
                </Text>
              )}
              <HStack mt={3} spacing={2} flexWrap="wrap">
                <Badge px={2.5} py={1} color="#D4DFEC" bg="rgba(132, 151, 173, 0.16)" border="1px solid rgba(132, 151, 173, 0.24)" borderRadius="full">
                  Status não disponibilizado
                </Badge>
                <Text color="#8198B4" fontSize="xs">
                  Tipo e categoria não constam no contrato atual
                </Text>
              </HStack>
            </Box>
          </HStack>

          <Box alignSelf={{ base: "stretch", lg: "stretch" }} w={{ base: "full", lg: "1px" }} h={{ base: "1px", lg: "auto" }} bg="rgba(80, 121, 168, 0.28)" />

          <Stack direction={{ base: "column", sm: "row" }} spacing={3} flexShrink={0}>
            <Tooltip label={disabledActionReason} hasArrow>
              <Box>
                <Button
                  isDisabled
                  leftIcon={<FiEdit2 />}
                  variant="outline"
                  w={{ base: "full", sm: "auto" }}
                  color="#E4EDF7"
                  borderColor="rgba(116, 154, 196, 0.48)"
                  _disabled={{ opacity: 0.58, cursor: "not-allowed" }}
                >
                  Editar federação
                </Button>
              </Box>
            </Tooltip>
            <Tooltip label="O projeto ainda não possui uma rota de perfil público da federação." hasArrow>
              <Box>
                <Button
                  isDisabled
                  leftIcon={<FiEye />}
                  rightIcon={<FiExternalLink />}
                  w={{ base: "full", sm: "auto" }}
                  bg="#FFD700"
                  color="#142034"
                  _hover={{ bg: "#FFD700" }}
                  _disabled={{ opacity: 0.46, cursor: "not-allowed" }}
                >
                  Ver perfil público
                </Button>
              </Box>
            </Tooltip>
          </Stack>
        </Flex>

        <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} spacing={4}>
          <MetricCard label="Torneios" value={metrics.tournaments} icon={FiAward} loading={metricsLoading} helper="Torneios associados à federação autenticada" />
          <MetricCard label="Times inscritos" value={metrics.teams} icon={FiUsers} loading={metricsLoading} helper="Equipes distintas nas inscrições vinculadas" />
          <MetricCard label="Partidas" value={metrics.finishedMatches} icon={FiCalendar} loading={metricsLoading} helper="Partidas com status finalizado" />
          <MetricCard label="Status" value="Indisponível" icon={FiShield} loading={false} helper="O status institucional não é retornado pelos contratos atuais" />
        </SimpleGrid>

        <Box {...panelStyles} overflow="hidden">
          <Tabs variant="unstyled" isLazy>
            <TabList
              px={{ base: 4, md: 6 }}
              pt={2}
              gap={{ base: 4, md: 7 }}
              borderBottom="1px solid rgba(80, 121, 168, 0.24)"
              overflowX="auto"
              sx={{ scrollbarWidth: "thin" }}
            >
              {["Informações gerais", "Identidade visual", "Equipe de administração", "Links e contato"].map((label) => (
                <Tab
                  key={label}
                  flexShrink={0}
                  px={0}
                  py={4}
                  color="#8FA5C0"
                  fontSize="sm"
                  fontWeight="semibold"
                  borderBottom="2px solid transparent"
                  _selected={{ color: "#FFD700", borderColor: "#FFD700" }}
                  _focusVisible={{ boxShadow: "0 0 0 2px #FFD700" }}
                >
                  {label}
                </Tab>
              ))}
            </TabList>
            <TabPanels>
              <TabPanel p={{ base: 4, md: 6 }}>
                <VStack align="stretch" spacing={5}>
                  <Box>
                    <Text color="white" fontSize="lg" fontWeight="bold">Informações gerais</Text>
                    <Text mt={1} color="#8FA5C0" fontSize="sm">Dados confirmados pelos contratos disponíveis no painel.</Text>
                  </Box>
                  <Grid templateColumns={{ base: "1fr", md: "minmax(0, 1fr) 1px minmax(0, 1fr)" }} gap={{ base: 5, md: 7 }}>
                    <VStack align="stretch" spacing={5}>
                      <InformationItem label="Nome da federação" value={federationName} icon={FiFlag} unavailable={!federationName} />
                      <InformationItem label="Identificador da federação" value={String(federationId)} icon={FiHash} />
                      <InformationItem label="Tipo ou categoria" icon={FiBriefcase} unavailable />
                    </VStack>
                    <Box display={{ base: "none", md: "block" }} w="1px" bg="rgba(80, 121, 168, 0.24)" />
                    <VStack align="stretch" spacing={5}>
                      <InformationItem label="CPF ou CNPJ" icon={FiShield} unavailable />
                      <InformationItem label="Estado e cidade" icon={FiMapPin} unavailable />
                      <InformationItem label="Data de criação" icon={FiCalendar} unavailable />
                      <InformationItem label="E-mail de contato" icon={FiMail} unavailable />
                      <InformationItem label="Site oficial" icon={FiGlobe} unavailable />
                    </VStack>
                  </Grid>
                  <Alert status="info" bg="rgba(27, 72, 117, 0.25)" border="1px solid rgba(73, 133, 195, 0.25)" borderRadius="12px" color="#C8D7E8">
                    <AlertIcon color="#75B7F0" />
                    <AlertDescription fontSize="sm">Os campos sem valor ainda não são fornecidos por uma consulta de perfil federativo no backend.</AlertDescription>
                  </Alert>
                </VStack>
              </TabPanel>

              <TabPanel p={{ base: 4, md: 6 }}>
                <VStack align="stretch" spacing={5}>
                  <Box>
                    <Text color="white" fontSize="lg" fontWeight="bold">Identidade visual</Text>
                    <Text mt={1} color="#8FA5C0" fontSize="sm">A logo e os arquivos da federação ainda não possuem integração de leitura ou gravação.</Text>
                  </Box>
                  <Flex
                    align="center"
                    direction={{ base: "column", sm: "row" }}
                    gap={5}
                    p={{ base: 4, md: 5 }}
                    border="1px dashed rgba(100, 140, 184, 0.42)"
                    borderRadius="14px"
                    bg="rgba(4, 19, 39, 0.5)"
                  >
                    <Flex align="center" justify="center" w="104px" h="104px" flexShrink={0} bg="#0A1D36" border="1px solid rgba(59, 105, 159, 0.38)" borderRadius="16px">
                      <Icon as={FiImage} boxSize="9" color="#FFD700" />
                    </Flex>
                    <Box flex="1">
                      <Text color="white" fontWeight="semibold">Logo atual não disponibilizada</Text>
                      <Text mt={1} color="#8FA5C0" fontSize="sm">Nenhum endereço de imagem da federação é retornado pelos endpoints disponíveis.</Text>
                    </Box>
                    <Tooltip label="Não há serviço de upload de logo configurado neste projeto." hasArrow>
                      <Button isDisabled leftIcon={<FiUploadCloud />} variant="outline" color="#E4EDF7" borderColor="rgba(116, 154, 196, 0.4)" _disabled={{ opacity: 0.55 }}>
                        Enviar nova logo
                      </Button>
                    </Tooltip>
                  </Flex>
                  <Alert status="info" bg="rgba(27, 72, 117, 0.25)" border="1px solid rgba(73, 133, 195, 0.25)" borderRadius="12px" color="#C8D7E8">
                    <AlertIcon color="#75B7F0" />
                    <AlertDescription fontSize="sm">A busca no projeto não encontrou serviço Cloudinary, endpoint de upload ou contrato de exclusão de imagem.</AlertDescription>
                  </Alert>
                </VStack>
              </TabPanel>

              <TabPanel p={{ base: 4, md: 6 }}>
                <VStack align="stretch" spacing={5}>
                  <Box>
                    <Text color="white" fontSize="lg" fontWeight="bold">Equipe de administração</Text>
                    <Text mt={1} color="#8FA5C0" fontSize="sm">Administradores vinculados à federação.</Text>
                  </Box>
                  <Box p={{ base: 5, md: 8 }} textAlign="center" border="1px solid rgba(80, 121, 168, 0.24)" borderRadius="14px" bg="rgba(4, 19, 39, 0.38)">
                    <Avatar icon={<FiUsers />} size="md" bg="rgba(255, 215, 0, 0.12)" color="#FFD700" />
                    <Text mt={3} color="white" fontWeight="semibold">Consulta de administradores indisponível</Text>
                    <Text mt={1} color="#8FA5C0" fontSize="sm">Não foi encontrado endpoint que liste a equipe administrativa com vínculo federativo.</Text>
                  </Box>
                </VStack>
              </TabPanel>

              <TabPanel p={{ base: 4, md: 6 }}>
                <VStack align="stretch" spacing={5}>
                  <Box>
                    <Text color="white" fontSize="lg" fontWeight="bold">Links e contato</Text>
                    <Text mt={1} color="#8FA5C0" fontSize="sm">Canais oficiais associados ao cadastro da federação.</Text>
                  </Box>
                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                    <InformationItem label="E-mail de contato" icon={FiMail} unavailable />
                    <InformationItem label="Telefone" icon={FiPhone} unavailable />
                    <InformationItem label="WhatsApp" icon={FiPhone} unavailable />
                    <InformationItem label="Site oficial" icon={FiGlobe} unavailable />
                    <InformationItem label="Instagram" icon={FiLink2} unavailable />
                    <InformationItem label="Outras redes sociais" icon={FiLink2} unavailable />
                  </SimpleGrid>
                  <Alert status="info" bg="rgba(27, 72, 117, 0.25)" border="1px solid rgba(73, 133, 195, 0.25)" borderRadius="12px" color="#C8D7E8">
                    <AlertIcon color="#75B7F0" />
                    <AlertDescription fontSize="sm">Nenhum campo de contato ou rede social da federação consta no contrato de perfil disponível.</AlertDescription>
                  </Alert>
                </VStack>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </Box>
      </Stack>
    </SidebarFederacao>
  );
};

export default MinhaFederacao;
