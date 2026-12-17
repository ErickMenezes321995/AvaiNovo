import { useEffect, useState } from "react";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Icon,
  Input,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  VStack,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import type { IconType } from "react-icons";
import { FiEdit2, FiFlag, FiHash, FiMapPin, FiPhone } from "react-icons/fi";
import { Navigate } from "react-router-dom";
import { api } from "../../../API";
import SidebarFederacao from "../components/layout/SidebarFederacao";
import { useAuth } from "../../../Context/AuthContext";

interface FederationData {
  name?: string | null;
  acronym?: string | null;
  phone?: string | null;
  state?: string | null;
  city?: string | null;
}

const panelStyles = {
  bg: "linear-gradient(150deg, #06234D 0%, #04172E 100%)",
  border: "1px solid rgba(23, 103, 184, 0.46)",
  borderRadius: "16px",
  boxShadow: "0 14px 36px rgba(0, 0, 0, 0.14)",
} as const;

const hasId = (value: unknown): value is number | string =>
  (typeof value === "number" && Number.isFinite(value)) ||
  (typeof value === "string" && value.trim().length > 0);

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;

const readText = (value: unknown): string | null =>
  typeof value === "string" && value.trim().length > 0 ? value.trim() : null;

interface FederationInfoProps {
  label: string;
  value?: string | null;
  icon: IconType;
  loading: boolean;
}

const FederationInfo = ({ label, value, icon, loading }: FederationInfoProps) => (
  <Flex
    align="center"
    gap={3}
    minW={0}
    p={4}
    bg="rgba(4, 19, 39, 0.48)"
    border="1px solid rgba(80, 121, 168, 0.24)"
    borderRadius="12px"
  >
    <Flex
      align="center"
      justify="center"
      w="40px"
      h="40px"
      flexShrink={0}
      borderRadius="10px"
      bg="rgba(255, 215, 0, 0.1)"
    >
      <Icon as={icon} boxSize="4" color="#FFD700" />
    </Flex>
    <Box minW={0}>
      <Text color="#8FA5C0" fontSize="xs" fontWeight="semibold">{label}</Text>
      {loading ? (
        <Skeleton mt={1} h="20px" w="140px" maxW="100%" startColor="#102B4C" endColor="#193B61" borderRadius="md" />
      ) : (
        <Text mt={1} color="#F4F7FA" fontSize="sm" fontWeight="medium" noOfLines={2}>
          {value || "—"}
        </Text>
      )}
    </Box>
  </Flex>
);

const MinhaFederacao = () => {
  const { user, token } = useAuth();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const federationId = user?.federation_id;
  const isFederationAdmin = user?.role === "admin" && hasId(federationId) && Boolean(token);
  const [federation, setFederation] = useState<FederationData | null>(null);
  const [federationDraft, setFederationDraft] = useState<FederationData>({});
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [savingFederation, setSavingFederation] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadFederation = async () => {
      setProfileLoading(true);
      setProfileError(null);
      setFederation(null);

      if (!token || user?.role !== "admin" || !hasId(federationId)) {
        setProfileError("A sessão não contém a identificação da federação. Entre novamente.");
        setProfileLoading(false);
        return;
      }

      try {
        const response = await api.get<unknown>("/api/federations/me", {
          headers: { Authorization: "Bearer " + token },
        });
        const responsePayload = asRecord(response.data);
        const payload = asRecord(responsePayload?.data) ?? responsePayload;
        const directFederationPayload = payload && (
          "name" in payload || "acronym" in payload || "phone" in payload || "state" in payload || "city" in payload
        ) ? payload : null;
        const federationPayload = asRecord(payload?.federation)
          ?? asRecord(asRecord(payload?.user)?.federation)
          ?? directFederationPayload;

        if (!federationPayload) {
          throw new Error("O endpoint não retornou os dados da federação.");
        }

        if (!cancelled) {
          setFederation({
            name: readText(federationPayload.name),
            acronym: readText(federationPayload.acronym),
            phone: readText(federationPayload.phone),
            state: readText(federationPayload.state),
            city: readText(federationPayload.city),
          });
        }
      } catch (error) {
        if (!cancelled) {
          setProfileError(error instanceof Error
            ? error.message
            : "Não foi possível carregar os dados da federação.");
        }
      } finally {
        if (!cancelled) setProfileLoading(false);
      }
    };

    void loadFederation();
    return () => { cancelled = true; };
  }, [federationId, token, user?.role]);

  const canEditFederation = Boolean(
    federation?.name &&
    federation.acronym &&
    federation.phone &&
    federation.state &&
    federation.city
  );

  const openFederationEditor = () => {
    if (!federation) return;
    setFederationDraft({ ...federation });
    onOpen();
  };

  const closeFederationEditor = () => {
    if (savingFederation) return;
    setFederationDraft({ ...federation });
    onClose();
  };

  const updateFederationDraft = (field: keyof FederationData, value: string) => {
    setFederationDraft((current) => ({ ...current, [field]: value }));
  };

  const saveFederation = async () => {
    if (savingFederation) return;
    if (!canEditFederation || !token) {
      toast({
        title: "Não foi possível editar a federação",
        description: "Atualize a página e tente novamente.",
        status: "error",
        duration: 4500,
        isClosable: true,
      });
      return;
    }

    const name = federationDraft.name?.trim();
    const acronym = federationDraft.acronym?.trim().toUpperCase();
    const phone = federationDraft.phone?.trim();
    const state = federationDraft.state?.trim().toUpperCase();
    const city = federationDraft.city?.trim();
    if (!name || !acronym || !phone || !state || !city) {
      toast({
        title: "Revise os dados da federação",
        description: "Preencha todos os campos para salvar.",
        status: "warning",
        duration: 4000,
        isClosable: true,
      });
      return;
    }

    const nextFederation: FederationData = { name, acronym, phone, state, city };

    setSavingFederation(true);
    try {
      await api.put(
        "/api/federations/me",
        {
          name,
          acronym,
          phone: phone.replace(/\D/g, ""),
          state,
          city,
        },
        {
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "application/json",
          },
        }
      );

      setFederation(nextFederation);
      setFederationDraft(nextFederation);
      toast({ title: "Dados da federação atualizados com sucesso.", status: "success", duration: 4000, isClosable: true });
      onClose();
    } catch {
      toast({
        title: "Não foi possível atualizar os dados da federação",
        description: "Confira sua conexão e tente novamente.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setSavingFederation(false);
    }
  };

  if (!isFederationAdmin) return <Navigate to="/" replace />;

  return (
    <SidebarFederacao>
      <Stack spacing={{ base: 5, md: 7 }} maxW="1100px" mx="auto">
        <Box>
          <Text color="#FFD700" fontSize="xs" fontWeight="bold" letterSpacing="0.12em" textTransform="uppercase">
            Administração federativa
          </Text>
          <Text mt={1} color="white" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="bold" lineHeight="1.2">
            Minha federação
          </Text>
          <Text mt={2} color="#91A8C2" fontSize={{ base: "sm", md: "md" }}>
            Informações disponíveis no cadastro da federação.
          </Text>
        </Box>

        {profileError && (
          <Alert status="error" bg="rgba(130, 35, 49, 0.28)" border="1px solid rgba(248, 113, 113, 0.38)" borderRadius="12px" color="#FEE2E2">
            <AlertIcon color="#F87171" />
            <AlertDescription>{profileError}</AlertDescription>
          </Alert>
        )}

        <Box {...panelStyles} p={{ base: 4, md: 6 }}>
          <VStack align="stretch" spacing={5}>
            <Flex align={{ base: "flex-start", sm: "center" }} justify="space-between" gap={4} direction={{ base: "column", sm: "row" }}>
              <Box>
                <Text color="white" fontSize="lg" fontWeight="bold">Dados da federação</Text>
                <Text mt={1} color="#8FA5C0" fontSize="sm">Dados recebidos do endpoint da sessão federativa.</Text>
              </Box>
              <Button
                leftIcon={<FiEdit2 />}
                color="#06182F"
                bg="#FFD600"
                borderRadius="10px"
                fontWeight="bold"
                isDisabled={profileLoading || !federation}
                onClick={openFederationEditor}
                _hover={{ bg: "#FFE45E", transform: "translateY(-1px)" }}
                _active={{ bg: "#F1C900", transform: "translateY(0)" }}
                transition="all 160ms ease"
              >
                Editar dados
              </Button>
            </Flex>

            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
              <FederationInfo label="Nome" value={federation?.name} icon={FiFlag} loading={profileLoading} />
              <FederationInfo label="Sigla" value={federation?.acronym} icon={FiHash} loading={profileLoading} />
              <FederationInfo label="Telefone" value={federation?.phone} icon={FiPhone} loading={profileLoading} />
              <FederationInfo label="Estado" value={federation?.state} icon={FiMapPin} loading={profileLoading} />
              <FederationInfo label="Cidade" value={federation?.city} icon={FiMapPin} loading={profileLoading} />
            </SimpleGrid>
          </VStack>
        </Box>
      </Stack>

      <Modal isOpen={isOpen} onClose={closeFederationEditor} isCentered size="lg">
        <ModalOverlay bg="rgba(0, 7, 20, 0.72)" backdropFilter="blur(5px)" />
        <ModalContent p={0} sx={{ padding: "0 !important" }} mx={4} overflow="hidden" bg="#071F40" color="white" border="1px solid rgba(22, 70, 117, 0.78)" borderRadius="20px" boxShadow="0 24px 72px rgba(0, 0, 0, 0.42)">
          <Box px={{ base: 5, sm: 6 }} py={5} borderBottom="1px solid rgba(83, 128, 177, 0.22)">
            <Flex align="center" gap={3} pr={10}>
              <Flex align="center" justify="center" boxSize="42px" flexShrink={0} bg="rgba(255, 214, 0, 0.1)" borderRadius="12px">
                <Icon as={FiEdit2} color="#FFD600" boxSize="5" />
              </Flex>
              <Box>
                <ModalHeader p={0} color="white" fontSize="lg">Editar federação</ModalHeader>
                <Text mt={1} color="#9BAFC7" fontSize="sm">Atualize os dados da sua federação.</Text>
              </Box>
            </Flex>
          </Box>
          <ModalCloseButton top={3} right={3} color="#9BAFC7" borderRadius="lg" isDisabled={savingFederation} _hover={{ bg: "rgba(255,255,255,0.07)", color: "white" }} />

          <ModalBody px={{ base: 5, sm: 6 }} py={5}>
            {!canEditFederation && (
              <Alert mb={4} status="info" bg="rgba(27, 72, 117, 0.25)" border="1px solid rgba(73, 133, 195, 0.25)" borderRadius="12px" color="#C8D7E8">
                <AlertIcon color="#75B7F0" />
                <AlertDescription fontSize="sm">Não foi possível preparar a edição neste momento.</AlertDescription>
              </Alert>
            )}
            <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4}>
              <FormControl isRequired>
                <FormLabel color="#B8C9DC" fontSize="sm">Nome</FormLabel>
                <Input value={federationDraft.name || ""} onChange={(event) => updateFederationDraft("name", event.target.value)} isDisabled={savingFederation} bg="#06182F" borderColor="rgba(83, 128, 177, 0.36)" borderRadius="10px" _hover={{ borderColor: "rgba(255, 214, 0, 0.55)" }} _focus={{ borderColor: "#FFD600", boxShadow: "0 0 0 1px #FFD600" }} />
              </FormControl>
              <FormControl isRequired>
                <FormLabel color="#B8C9DC" fontSize="sm">Sigla</FormLabel>
                <Input value={federationDraft.acronym || ""} onChange={(event) => updateFederationDraft("acronym", event.target.value.toUpperCase())} isDisabled={savingFederation} bg="#06182F" borderColor="rgba(83, 128, 177, 0.36)" borderRadius="10px" _hover={{ borderColor: "rgba(255, 214, 0, 0.55)" }} _focus={{ borderColor: "#FFD600", boxShadow: "0 0 0 1px #FFD600" }} />
              </FormControl>
              <FormControl isRequired>
                <FormLabel color="#B8C9DC" fontSize="sm">Telefone</FormLabel>
                <Input type="tel" value={federationDraft.phone || ""} onChange={(event) => updateFederationDraft("phone", event.target.value)} isDisabled={savingFederation} bg="#06182F" borderColor="rgba(83, 128, 177, 0.36)" borderRadius="10px" _hover={{ borderColor: "rgba(255, 214, 0, 0.55)" }} _focus={{ borderColor: "#FFD600", boxShadow: "0 0 0 1px #FFD600" }} />
              </FormControl>
              <FormControl isRequired>
                <FormLabel color="#B8C9DC" fontSize="sm">Estado</FormLabel>
                <Input value={federationDraft.state || ""} onChange={(event) => updateFederationDraft("state", event.target.value.toUpperCase().slice(0, 2))} maxLength={2} isDisabled={savingFederation} bg="#06182F" borderColor="rgba(83, 128, 177, 0.36)" borderRadius="10px" _hover={{ borderColor: "rgba(255, 214, 0, 0.55)" }} _focus={{ borderColor: "#FFD600", boxShadow: "0 0 0 1px #FFD600" }} />
              </FormControl>
              <FormControl isRequired gridColumn={{ base: "auto", sm: "1 / -1" }}>
                <FormLabel color="#B8C9DC" fontSize="sm">Cidade</FormLabel>
                <Input value={federationDraft.city || ""} onChange={(event) => updateFederationDraft("city", event.target.value)} isDisabled={savingFederation} bg="#06182F" borderColor="rgba(83, 128, 177, 0.36)" borderRadius="10px" _hover={{ borderColor: "rgba(255, 214, 0, 0.55)" }} _focus={{ borderColor: "#FFD600", boxShadow: "0 0 0 1px #FFD600" }} />
              </FormControl>
            </SimpleGrid>
          </ModalBody>

          <ModalFooter gap={3} px={{ base: 5, sm: 6 }} py={4} borderTop="1px solid rgba(83, 128, 177, 0.22)">
            <Button flex={{ base: 1, sm: "initial" }} minH="44px" variant="ghost" color="#B8C9DC" isDisabled={savingFederation} onClick={closeFederationEditor}>Cancelar</Button>
            <Button flex={{ base: 1, sm: "initial" }} minH="44px" leftIcon={<FiEdit2 />} color="#06182F" bg="#FFD600" borderRadius="10px" fontWeight="bold" isLoading={savingFederation} isDisabled={!canEditFederation || savingFederation} onClick={() => void saveFederation()} _hover={{ bg: "#FFE24A" }}>Salvar alterações</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </SidebarFederacao>
  );
};

export default MinhaFederacao;
