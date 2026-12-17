import { useEffect, useState } from "react";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  Flex,
  FormControl,
  FormLabel,
  HStack,
  Icon,
  IconButton,
  Input,
  InputGroup,
  InputRightElement,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Tooltip,
  VStack,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import {
  FiChevronRight,
  FiEdit2,
  FiEye,
  FiEyeOff,
  FiKey,
  FiLock,
  FiShield,
  FiUser,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { Link as RouterLink, Navigate } from "react-router-dom";
import { api } from "../../../API";
import SidebarFederacao from "../components/layout/SidebarFederacao";
import { useAuth } from "../../../Context/AuthContext";

type EntityId = number | string;
type PasswordField = "currentPassword" | "newPassword" | "confirmPassword";

interface FederationData {
  name?: string | null;
  acronym?: string | null;
  phone?: string | null;
  state?: string | null;
  city?: string | null;
}

interface UserProfile {
  id?: EntityId;
  name?: string | null;
  mail?: string | null;
  email?: string | null;
  birthday?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
}

interface ProfileHeaderUpdate {
  userSub?: string;
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
}

const panelStyles = {
  bg: "linear-gradient(150deg, #071F40 0%, #06182F 100%)",
  border: "1px solid rgba(22, 70, 117, 0.72)",
  borderRadius: "20px",
  boxShadow: "0 18px 42px rgba(0, 0, 0, 0.16)",
} as const;

const hasId = (value: unknown): value is EntityId =>
  (typeof value === "number" && Number.isFinite(value)) ||
  (typeof value === "string" && value.trim().length > 0);

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;

const readText = (value: unknown): string | null =>
  typeof value === "string" && value.trim().length > 0 ? value.trim() : null;

const getFederationPayload = (value: unknown) => {
  const root = asRecord(value);
  const payload = asRecord(root?.data) ?? root;
  const direct = payload && (
    "name" in payload || "acronym" in payload || "phone" in payload || "state" in payload || "city" in payload
  ) ? payload : null;
  return asRecord(payload?.federation)
    ?? asRecord(asRecord(payload?.user)?.federation)
    ?? direct;
};

const getFederationData = (value: unknown): FederationData | null => {
  const record = getFederationPayload(value);
  if (!record) return null;
  return {
    name: readText(record.name),
    acronym: readText(record.acronym),
    phone: readText(record.phone),
    state: readText(record.state),
    city: readText(record.city),
  };
};

interface DetailRowProps {
  label: string;
  value: string;
  loading: boolean;
}

const DetailRow = ({ label, value, loading }: DetailRowProps) => (
  <Box minW={0}>
    <Text color="#9BAFC7" fontSize="sm">{label}</Text>
    {loading ? (
      <Skeleton mt={2} h="22px" w="70%" startColor="#102B4C" endColor="#193B61" borderRadius="md" />
    ) : (
      <Text mt={1} color="white" fontSize="md" fontWeight="medium" overflowWrap="anywhere">
        {value || "—"}
      </Text>
    )}
  </Box>
);

interface SectionHeadingProps {
  icon: IconType;
  title: string;
}

const SectionHeading = ({ icon, title }: SectionHeadingProps) => (
  <HStack spacing={3}>
    <Flex align="center" justify="center" boxSize="42px" flexShrink={0} bg="rgba(255, 214, 0, 0.1)" border="1px solid rgba(255, 214, 0, 0.18)" borderRadius="12px">
      <Icon as={icon} boxSize="5" color="#FFD600" />
    </Flex>
    <Text color="white" fontSize="lg" fontWeight="bold">{title}</Text>
  </HStack>
);

const MeuPerfilFederacao = () => {
  const { user, token } = useAuth();
  const toast = useToast();
  const federationId = user?.federation_id;
  const isFederationAdmin = user?.role === "admin" && hasId(federationId) && Boolean(token);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [federation, setFederation] = useState<FederationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [federationError, setFederationError] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [passwordFields, setPasswordFields] = useState<Record<PasswordField, string>>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [visiblePasswords, setVisiblePasswords] = useState<Record<PasswordField, boolean>>({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });
  const {
    isOpen: isEditProfileOpen,
    onOpen: onEditProfileOpen,
    onClose: onEditProfileClose,
  } = useDisclosure();
  const {
    isOpen: isPasswordOpen,
    onOpen: onPasswordOpen,
    onClose: onPasswordClose,
  } = useDisclosure();

  const profileRecord = profile;
  const administratorName = profileRecord?.name?.trim() || readText(user?.name) || "Administrador";
  const administratorEmail = profileRecord?.mail?.trim()
    || profileRecord?.email?.trim()
    || readText(user?.email)
    || readText(user?.sub)
    || "";
  const avatarUrl = profileRecord?.avatarUrl || readText(user?.avatarUrl) || readText(user?.avatar_url) || readText(user?.picture) || undefined;
  const initial = administratorName.trim().charAt(0).toLocaleUpperCase("pt-BR") || "A";
  const federationName = federation?.name || "—";
  const federationReady = Boolean(
    federation?.name && federation.acronym && federation.phone && federation.state && federation.city
  );
  const canSaveProfile = Boolean(hasId(profile?.id) && federationReady);
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passwordValidationError = !passwordFields.currentPassword
    ? "Informe sua senha atual."
    : !passwordFields.newPassword
      ? "Informe uma nova senha."
      : passwordFields.newPassword.length < 8
        ? "A nova senha deve ter pelo menos 8 caracteres."
        : passwordFields.newPassword !== passwordFields.confirmPassword
          ? "A confirmação da senha não corresponde."
          : null;

  useEffect(() => {
    let cancelled = false;

    const loadPageData = async () => {
      setLoading(true);
      setProfileError(null);
      setFederationError(null);

      if (!token || user?.role !== "admin" || !hasId(federationId)) {
        setProfileError("Não foi possível carregar os dados deste perfil.");
        setFederationError("Não foi possível carregar a federação vinculada.");
        setLoading(false);
        return;
      }

      const config = { headers: { Authorization: "Bearer " + token } };
      const [profileResult, federationResult] = await Promise.allSettled([
        api.get<unknown>("/users/me", config),
        api.get<unknown>("/api/federations/me", config),
      ]);

      if (cancelled) return;

      if (profileResult.status === "fulfilled") {
        const root = asRecord(profileResult.value.data);
        const payload = asRecord(root?.data) ?? root;
        const record = asRecord(payload?.user) ?? payload;

        if (record) {
          const id = hasId(record.id) ? record.id : undefined;
          setProfile({
            id,
            name: readText(record.name) || readText(user?.name),
            mail: readText(record.mail) || readText(record.email) || readText(user?.email) || readText(user?.sub),
            email: readText(record.email),
            birthday: readText(record.birthday),
            phone: readText(record.phone),
            avatarUrl: readText(record.avatarUrl) || readText(record.avatar_url) || readText(record.picture),
          });
          if (!id) setProfileError("Não foi possível carregar os dados deste perfil.");
        } else {
          setProfileError("Não foi possível carregar os dados deste perfil.");
        }
      } else {
        setProfileError("Não foi possível carregar os dados deste perfil.");
        setProfile({
          name: readText(user?.name),
          mail: readText(user?.email) || readText(user?.sub),
          avatarUrl: readText(user?.avatarUrl) || readText(user?.avatar_url) || readText(user?.picture),
        });
      }

      if (federationResult.status === "fulfilled") {
        const data = getFederationData(federationResult.value.data);
        if (data) setFederation(data);
        else setFederationError("Não foi possível carregar a federação vinculada.");
      } else {
        setFederationError("Não foi possível carregar a federação vinculada.");
      }

      setLoading(false);
    };

    void loadPageData();
    return () => { cancelled = true; };
  }, [federationId, token, user, user?.role]);

  const openEditProfile = () => {
    setEditName(administratorName === "Administrador" ? "" : administratorName);
    setEditEmail(administratorEmail);
    onEditProfileOpen();
  };

  const closeEditProfile = () => {
    if (savingProfile) return;
    setEditName(administratorName === "Administrador" ? "" : administratorName);
    setEditEmail(administratorEmail);
    onEditProfileClose();
  };

  const saveProfile = async () => {
    if (savingProfile) return;
    const currentProfile = profile;
    if (!currentProfile || !hasId(currentProfile.id) || !federationReady || !token) {
      toast({ title: "Não foi possível salvar o perfil", description: "Tente novamente mais tarde.", status: "error", duration: 4500, isClosable: true });
      return;
    }

    const name = editName.trim();
    const email = editEmail.trim();
    if (!name || !emailPattern.test(email)) {
      toast({ title: "Revise seus dados", description: "Informe seu nome e um e-mail válido.", status: "warning", duration: 4000, isClosable: true });
      return;
    }

    if (name === administratorName && email === administratorEmail) {
      onEditProfileClose();
      return;
    }

    setSavingProfile(true);
    try {
      const response = await api.put<unknown>(
        `/users/${encodeURIComponent(String(currentProfile.id))}/federation-admin`,
        {
          user: {
            name,
            mail: email,
            birthday: currentProfile.birthday,
            phone: currentProfile.phone?.replace(/\D/g, ""),
          },
          federation: {
            name: federation?.name,
            acronym: federation?.acronym,
            phone: federation?.phone,
            state: federation?.state,
            city: federation?.city,
          },
        },
        { headers: { Authorization: "Bearer " + token } }
      );

      const root = asRecord(response.data);
      const payload = asRecord(root?.data) ?? root;
      const returnedUser = asRecord(payload?.user) ?? payload ?? {};
      const nextProfile: UserProfile = {
        ...currentProfile,
        id: hasId(returnedUser.id) ? returnedUser.id : currentProfile.id,
        name: readText(returnedUser?.name) || name,
        mail: readText(returnedUser?.mail) || readText(returnedUser?.email) || email,
        email: readText(returnedUser?.email) || email,
        avatarUrl: currentProfile.avatarUrl,
      };
      setProfile(nextProfile);
      setEditName(nextProfile.name || name);
      setEditEmail(nextProfile.mail || email);
      window.dispatchEvent(new CustomEvent<ProfileHeaderUpdate>("federation-admin-profile-updated", {
        detail: {
          userSub: user?.sub,
          name: nextProfile.name,
          email: nextProfile.mail,
          avatarUrl: nextProfile.avatarUrl,
        },
      }));
      toast({ title: "Perfil atualizado com sucesso.", status: "success", duration: 4000, isClosable: true });
      onEditProfileClose();
    } catch {
      toast({ title: "Não foi possível salvar o perfil", description: "Confira sua conexão e tente novamente.", status: "error", duration: 5000, isClosable: true });
    } finally {
      setSavingProfile(false);
    }
  };

  const openPasswordModal = () => {
    setPasswordFields({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setVisiblePasswords({ currentPassword: false, newPassword: false, confirmPassword: false });
    onPasswordOpen();
  };

  const closePasswordModal = () => {
    setPasswordFields({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setVisiblePasswords({ currentPassword: false, newPassword: false, confirmPassword: false });
    onPasswordClose();
  };

  const updatePasswordField = (field: PasswordField, value: string) => {
    setPasswordFields((current) => ({ ...current, [field]: value }));
  };

  const togglePasswordVisibility = (field: PasswordField) => {
    setVisiblePasswords((current) => ({ ...current, [field]: !current[field] }));
  };

  if (!isFederationAdmin) return <Navigate to="/" replace />;

  return (
    <SidebarFederacao>
      <Stack spacing={{ base: 5, md: 7 }} maxW="1440px" mx="auto" minW={0}>
        <Box>
          <Text color="#FFD600" fontSize="xs" fontWeight="bold" letterSpacing="0.12em" textTransform="uppercase">
            CONTA
          </Text>
          <Text mt={1} color="white" fontSize={{ base: "2xl", md: "3xl" }} fontWeight="bold" lineHeight="1.2">
            Meu perfil
          </Text>
          <Text mt={2} color="#9BAFC7" fontSize={{ base: "sm", md: "md" }}>
            Gerencie seus dados pessoais e a segurança da sua conta.
          </Text>
        </Box>

        {(profileError || federationError) && (
          <Alert status="error" bg="rgba(130, 35, 49, 0.28)" border="1px solid rgba(248, 113, 113, 0.38)" borderRadius="12px" color="#FEE2E2">
            <AlertIcon color="#F87171" />
            <AlertDescription>{profileError || federationError}</AlertDescription>
          </Alert>
        )}

        <Box
          position="relative"
          overflow="hidden"
          bg="linear-gradient(112deg, #071F40 0%, #082956 57%, #06182F 100%)"
          border="1px solid rgba(22, 70, 117, 0.78)"
          borderRadius="20px"
          boxShadow="0 20px 48px rgba(0, 0, 0, 0.2)"
          p={{ base: 5, md: 8, xl: 9 }}
        >
          <Box position="absolute" top="-140px" right="8%" boxSize="330px" border="1px solid rgba(52, 126, 202, 0.12)" borderRadius="full" pointerEvents="none" />
          <Box position="absolute" top="-76px" right="14%" boxSize="220px" border="1px solid rgba(52, 126, 202, 0.14)" borderRadius="full" pointerEvents="none" />
          <Box position="absolute" right="-90px" bottom="-200px" w="430px" h="280px" transform="rotate(-28deg)" bg="linear-gradient(120deg, transparent, rgba(17, 82, 151, 0.22), transparent)" pointerEvents="none" />

          <Flex
            position="relative"
            zIndex={1}
            align="center"
            justify="space-between"
            direction={{ base: "column", lg: "row" }}
            gap={{ base: 6, lg: 8 }}
            minW={0}
          >
            <HStack
              align="center"
              justify={{ base: "center", lg: "flex-start" }}
              spacing={{ base: 4, md: 6 }}
              flex="1"
              minW={0}
              flexDirection={{ base: "column", sm: "row" }}
              textAlign={{ base: "center", sm: "left" }}
            >
              <Avatar
                src={avatarUrl}
                boxSize={{ base: "106px", md: "130px" }}
                flexShrink={0}
                bg="#06182F"
                color="#FFD600"
                fontSize={{ base: "4xl", md: "5xl" }}
                fontWeight="bold"
                border="2px solid #FFD600"
                boxShadow="0 0 28px rgba(255, 214, 0, 0.12)"
              >
                {!avatarUrl && initial}
              </Avatar>
              <Stack align={{ base: "center", sm: "flex-start" }} spacing={2} minW={0}>
                {loading ? (
                  <Skeleton h="34px" w={{ base: "220px", sm: "300px" }} maxW="100%" startColor="#102B4C" endColor="#193B61" borderRadius="md" />
                ) : (
                  <Text color="white" fontSize={{ base: "xl", md: "2xl" }} fontWeight="bold" lineHeight="1.2" noOfLines={2}>
                    {administratorName}
                  </Text>
                )}
                {loading ? (
                  <Skeleton h="20px" w={{ base: "200px", sm: "260px" }} maxW="100%" startColor="#102B4C" endColor="#193B61" borderRadius="md" />
                ) : (
                  <Text color="#9BAFC7" fontSize="sm" maxW="100%" overflowWrap="anywhere">
                    {administratorEmail || "—"}
                  </Text>
                )}
                <Badge
                  display="inline-flex"
                  alignItems="center"
                  gap={2}
                  px={3}
                  py={2}
                  mt={1}
                  color="#DCE8F6"
                  bg="rgba(5, 25, 52, 0.68)"
                  border="1px solid rgba(76, 130, 190, 0.3)"
                  borderRadius="10px"
                  textTransform="none"
                  fontSize="xs"
                  whiteSpace="normal"
                >
                  <Icon as={FiShield} color="#FFD600" boxSize="4" />
                  Administrador da federação
                </Badge>
              </Stack>
            </HStack>

            <Button
              flexShrink={0}
              w={{ base: "full", lg: "auto" }}
              minW={{ lg: "190px" }}
              minH="54px"
              leftIcon={<FiEdit2 />}
              color="#06182F"
              bg="#FFD600"
              borderRadius="12px"
              fontWeight="bold"
              onClick={openEditProfile}
              _hover={{ bg: "#FFE24A", transform: "translateY(-1px)" }}
              _active={{ bg: "#F1C900", transform: "translateY(0)" }}
              transition="all 160ms ease"
            >
              Editar perfil
            </Button>
          </Flex>
        </Box>

        <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 4, md: 6 }} alignItems="stretch">
          <Box {...panelStyles} h="full" minH={{ lg: "300px" }} p={{ base: 5, md: 7 }}>
            <VStack align="stretch" spacing={5} h="full">
              <SectionHeading icon={FiUser} title="Dados pessoais" />
              <DetailRow label="Nome" value={administratorName} loading={loading} />
              <Divider borderColor="rgba(83, 128, 177, 0.25)" />
              <DetailRow label="E-mail" value={administratorEmail} loading={loading} />
            </VStack>
          </Box>

          <Box {...panelStyles} h="full" minH={{ lg: "300px" }} p={{ base: 5, md: 7 }}>
            <VStack align="stretch" spacing={5} h="full">
              <SectionHeading icon={FiLock} title="Acesso e segurança" />
              <Flex align="center" gap={3} minW={0}>
                <Flex align="center" justify="center" boxSize="40px" flexShrink={0} bg="rgba(255, 214, 0, 0.1)" borderRadius="10px">
                  <Icon as={FiShield} boxSize="4" color="#FFD600" />
                </Flex>
                <Box flex="1" minW={0}>
                  <Text color="#9BAFC7" fontSize="sm">Federação vinculada</Text>
                  {loading ? (
                    <Skeleton mt={1} h="20px" w="70%" startColor="#102B4C" endColor="#193B61" borderRadius="md" />
                  ) : (
                    <Text mt={1} color="white" fontWeight="medium" noOfLines={2}>{federationName}</Text>
                  )}
                </Box>
                <Button
                  as={RouterLink}
                  to="/dashboard-federacao/minha-federacao"
                  variant="ghost"
                  flexShrink={0}
                  rightIcon={<FiChevronRight />}
                  color="#FFD600"
                  px={2}
                  _hover={{ bg: "rgba(255, 214, 0, 0.08)" }}
                >
                  Ver federação
                </Button>
              </Flex>
              <Divider borderColor="rgba(83, 128, 177, 0.25)" />
              <Flex align="center" gap={3} minW={0}>
                <Flex align="center" justify="center" boxSize="40px" flexShrink={0} bg="rgba(255, 214, 0, 0.1)" borderRadius="10px">
                  <Icon as={FiKey} boxSize="4" color="#FFD600" />
                </Flex>
                <Box flex="1" minW={0}>
                  <Text color="#9BAFC7" fontSize="sm">Senha</Text>
                  <Text mt={1} color="white" letterSpacing="0.18em" aria-label="Senha oculta">••••••••</Text>
                </Box>
                <Button
                  flexShrink={0}
                  variant="outline"
                  color="white"
                  borderColor="rgba(255, 214, 0, 0.68)"
                  borderRadius="10px"
                  onClick={openPasswordModal}
                  _hover={{ bg: "rgba(255, 214, 0, 0.1)", borderColor: "#FFD600" }}
                >
                  Alterar senha
                </Button>
              </Flex>
            </VStack>
          </Box>
        </SimpleGrid>
      </Stack>

      <Modal isOpen={isEditProfileOpen} onClose={closeEditProfile} isCentered size="md">
        <ModalOverlay bg="rgba(0, 7, 20, 0.72)" backdropFilter="blur(5px)" />
        <ModalContent p={0} sx={{ padding: "0 !important" }} mx={4} overflow="hidden" bg="#071F40" color="white" border="1px solid rgba(22, 70, 117, 0.78)" borderRadius="20px" boxShadow="0 24px 72px rgba(0, 0, 0, 0.42)">
          <Box px={{ base: 5, sm: 6 }} py={5} borderBottom="1px solid rgba(83, 128, 177, 0.22)">
            <HStack align="flex-start" spacing={3} pr={10}>
              <Flex align="center" justify="center" boxSize="42px" flexShrink={0} bg="rgba(255, 214, 0, 0.1)" borderRadius="12px">
                <Icon as={FiEdit2} color="#FFD600" boxSize="5" />
              </Flex>
              <Box>
                <ModalHeader p={0} color="white" fontSize="lg">Editar perfil</ModalHeader>
                <Text mt={1} color="#9BAFC7" fontSize="sm">Atualize suas informações pessoais.</Text>
              </Box>
            </HStack>
          </Box>
          <ModalCloseButton top={3} right={3} color="#9BAFC7" borderRadius="lg" isDisabled={savingProfile} _hover={{ bg: "rgba(255,255,255,0.07)", color: "white" }} />

          <ModalBody px={{ base: 5, sm: 6 }} py={5}>
            {!canSaveProfile && (
              <Alert mb={4} status="info" bg="rgba(27, 72, 117, 0.25)" border="1px solid rgba(73, 133, 195, 0.25)" borderRadius="12px" color="#C8D7E8">
                <AlertIcon color="#75B7F0" />
                <AlertDescription fontSize="sm">Não foi possível preparar a atualização do perfil neste momento.</AlertDescription>
              </Alert>
            )}
            <VStack align="stretch" spacing={4}>
              <Flex justify="center" pb={1}>
                <Avatar
                  src={avatarUrl}
                  boxSize="88px"
                  bg="#06182F"
                  color="#FFD600"
                  fontSize="3xl"
                  fontWeight="bold"
                  border="2px solid #FFD600"
                >
                  {!avatarUrl && initial}
                </Avatar>
              </Flex>
              <FormControl isRequired>
                <FormLabel color="#B8C9DC" fontSize="sm">Nome</FormLabel>
                <Input value={editName} onChange={(event) => setEditName(event.target.value)} autoComplete="name" bg="#06182F" borderColor="rgba(83, 128, 177, 0.36)" borderRadius="10px" _hover={{ borderColor: "rgba(255, 214, 0, 0.55)" }} _focus={{ borderColor: "#FFD600", boxShadow: "0 0 0 1px #FFD600" }} />
              </FormControl>
              <FormControl isRequired>
                <FormLabel color="#B8C9DC" fontSize="sm">E-mail</FormLabel>
                <Input type="email" value={editEmail} onChange={(event) => setEditEmail(event.target.value)} autoComplete="email" bg="#06182F" borderColor="rgba(83, 128, 177, 0.36)" borderRadius="10px" _hover={{ borderColor: "rgba(255, 214, 0, 0.55)" }} _focus={{ borderColor: "#FFD600", boxShadow: "0 0 0 1px #FFD600" }} />
              </FormControl>
            </VStack>
          </ModalBody>

          <ModalFooter gap={3} px={{ base: 5, sm: 6 }} py={4} borderTop="1px solid rgba(83, 128, 177, 0.22)">
            <Button flex={{ base: 1, sm: "initial" }} minH="44px" variant="ghost" color="#B8C9DC" isDisabled={savingProfile} onClick={closeEditProfile}>
              Cancelar
            </Button>
            <Button flex={{ base: 1, sm: "initial" }} minH="44px" leftIcon={<FiEdit2 />} color="#06182F" bg="#FFD600" borderRadius="10px" fontWeight="bold" isLoading={savingProfile} isDisabled={!canSaveProfile || savingProfile} onClick={() => void saveProfile()} _hover={{ bg: "#FFE24A" }}>
              Salvar alterações
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={isPasswordOpen} onClose={closePasswordModal} isCentered size="md">
        <ModalOverlay bg="rgba(0, 7, 20, 0.72)" backdropFilter="blur(5px)" />
        <ModalContent p={0} sx={{ padding: "0 !important" }} mx={4} overflow="hidden" bg="#071F40" color="white" border="1px solid rgba(22, 70, 117, 0.78)" borderRadius="20px" boxShadow="0 24px 72px rgba(0, 0, 0, 0.42)">
          <Box px={{ base: 5, sm: 6 }} py={5} borderBottom="1px solid rgba(83, 128, 177, 0.22)">
            <HStack align="flex-start" spacing={3} pr={10}>
              <Flex align="center" justify="center" boxSize="42px" flexShrink={0} bg="rgba(255, 214, 0, 0.1)" borderRadius="12px">
                <Icon as={FiLock} color="#FFD600" boxSize="5" />
              </Flex>
              <Box>
                <ModalHeader p={0} color="white" fontSize="lg">Alterar senha</ModalHeader>
                <Text mt={1} color="#9BAFC7" fontSize="sm">Atualize a senha de acesso da sua conta.</Text>
              </Box>
            </HStack>
          </Box>
          <ModalCloseButton top={3} right={3} color="#9BAFC7" borderRadius="lg" _hover={{ bg: "rgba(255,255,255,0.07)", color: "white" }} />

          <ModalBody px={{ base: 5, sm: 6 }} py={5}>
            <VStack align="stretch" spacing={4}>
              {([
                ["currentPassword", "Senha atual", "current-password"],
                ["newPassword", "Nova senha", "new-password"],
                ["confirmPassword", "Confirmar nova senha", "new-password"],
              ] as [PasswordField, string, string][]).map(([field, label, autoComplete]) => (
                <FormControl
                  key={field}
                  isRequired
                  isInvalid={
                    (field === "newPassword" && passwordFields.newPassword.length > 0 && passwordFields.newPassword.length < 8)
                    || (field === "confirmPassword" && passwordFields.confirmPassword.length > 0 && passwordFields.newPassword !== passwordFields.confirmPassword)
                  }
                >
                  <FormLabel color="#B8C9DC" fontSize="sm">{label}</FormLabel>
                  <InputGroup>
                    <Input
                      type={visiblePasswords[field] ? "text" : "password"}
                      value={passwordFields[field]}
                      onChange={(event) => updatePasswordField(field, event.target.value)}
                      autoComplete={autoComplete}
                      minLength={field === "newPassword" || field === "confirmPassword" ? 8 : undefined}
                      bg="#06182F"
                      borderColor="rgba(83, 128, 177, 0.36)"
                      borderRadius="10px"
                      pr="3.25rem"
                      _hover={{ borderColor: "rgba(255, 214, 0, 0.55)" }}
                      _focus={{ borderColor: "#FFD600", boxShadow: "0 0 0 1px #FFD600" }}
                    />
                    <InputRightElement h="full" w="3rem">
                      <IconButton
                        aria-label={visiblePasswords[field] ? "Ocultar senha" : "Mostrar senha"}
                        icon={visiblePasswords[field] ? <FiEyeOff /> : <FiEye />}
                        size="sm"
                        variant="ghost"
                        color="#9BAFC7"
                        onClick={() => togglePasswordVisibility(field)}
                        _hover={{ color: "#FFD600", bg: "transparent" }}
                      />
                    </InputRightElement>
                  </InputGroup>
                </FormControl>
              ))}
              {passwordValidationError && (passwordFields.currentPassword || passwordFields.newPassword || passwordFields.confirmPassword) && (
                <Text color="#FCA5A5" fontSize="xs">{passwordValidationError}</Text>
              )}
              <Text color="#8298B2" fontSize="xs">A alteração de senha está temporariamente indisponível.</Text>
            </VStack>
          </ModalBody>

          <ModalFooter gap={3} px={{ base: 5, sm: 6 }} py={4} borderTop="1px solid rgba(83, 128, 177, 0.22)">
            <Button flex={{ base: 1, sm: "initial" }} minH="44px" variant="ghost" color="#B8C9DC" onClick={closePasswordModal}>
              Cancelar
            </Button>
            <Tooltip label="A alteração de senha está temporariamente indisponível." isDisabled={false}>
              <Button flex={{ base: 1, sm: "initial" }} minH="44px" leftIcon={<FiLock />} color="#06182F" bg="#FFD600" borderRadius="10px" fontWeight="bold" isDisabled>
                Salvar alterações
              </Button>
            </Tooltip>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </SidebarFederacao>
  );
};

export default MeuPerfilFederacao;
