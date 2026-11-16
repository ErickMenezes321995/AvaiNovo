import React, { useEffect, useState } from "react";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  HStack,
  Icon,
  IconButton,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  SimpleGrid,
  Spinner,
  Text,
  VStack,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import {
  FiAward,
  FiEdit2,
  FiMail,
  FiShield,
  FiUpload,
  FiUser,
  FiUsers,
  FiX,
} from "react-icons/fi";
import Sidebar from "../../components/Sidebar/Sidebar";
import { api, isAxiosError } from "../../API";
import { useAuth } from "../../Context/AuthContext";

interface UserProfile {
  id?: number | string;
  name?: string | null;
  mail?: string | null;
  email?: string | null;
  role?: string | null;
  avatar?: string | null;
}

interface GamerProfile {
  id?: number | string;
  nickname?: string | null;
  role?: string | null;
  position?: string | number | null;
  user_id?: number | string | null;
  team_id?: number | string | null;
  avatar?: string | null;
}

interface PlayerOwnProfileResponse {
  user: Pick<UserProfile, "name" | "mail" | "email">;
  gamer: Pick<GamerProfile, "nickname" | "role" | "position" | "team_id"> | null;
}

interface TeamProfile {
  id: number | string;
  name: string;
  logo?: string | null;
  captain_id?: number | string | null;
}

interface ProfileInfoProps {
  label: string;
  icon: React.ElementType;
  children: React.ReactNode;
}

const ProfileInfo = ({ label, icon, children }: ProfileInfoProps) => (
  <Box
    minW={0}
    p={{ base: 3, md: 4 }}
    bg="rgba(255, 255, 255, 0.045)"
    border="1px solid rgba(255, 255, 255, 0.10)"
    borderRadius="14px"
  >
    <HStack spacing={2} mb={2} color="whiteAlpha.700">
      <Icon as={icon} />
      <Text fontSize="xs" fontWeight="700" letterSpacing="0.08em" textTransform="uppercase">
        {label}
      </Text>
    </HStack>
    <Box minW={0} color="white" fontWeight="600" overflowWrap="anywhere">
      {children}
    </Box>
  </Box>
);

const getApiErrorMessage = (error: unknown, fallback: string) => {
  if (isAxiosError(error)) {
    const responseData = error.response?.data;
    if (
      responseData &&
      typeof responseData === "object" &&
      "message" in responseData &&
      typeof responseData.message === "string"
    ) {
      return responseData.message;
    }
  }

  return fallback;
};

const PerfilSimples: React.FC = () => {
  const { user: authUser } = useAuth();
  const toast = useToast();
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose,
  } = useDisclosure();

  const [usuario, setUsuario] = useState<UserProfile | null>(null);
  const [gamer, setGamer] = useState<GamerProfile | null>(null);
  const [team, setTeam] = useState<TeamProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [gamerLoadError, setGamerLoadError] = useState(false);
  const [teamLoadError, setTeamLoadError] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [nicknameDraft, setNicknameDraft] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const authRole = String(authUser?.role ?? "").trim().toLowerCase();
  const authEmailClaim = [authUser?.email, authUser?.mail, authUser?.sub].find(
    (value) => typeof value === "string" && value.includes("@")
  );
  const authEmail = typeof authEmailClaim === "string" ? authEmailClaim.trim() : "";
  const isPlayer = authRole === "player";
  const isAdmin = authRole === "admin";

  useEffect(() => {
    let isActive = true;

    const loadProfile = async () => {
      setLoading(true);
      setError("");
      setUsuario(null);
      setGamer(null);
      setTeam(null);
      setGamerLoadError(false);
      setTeamLoadError(false);

      if ((!isPlayer && !isAdmin) || (isAdmin && !authEmail)) {
        setError("N\u00e3o foi poss\u00edvel identificar a conta autenticada.");
        setLoading(false);
        return;
      }

      try {
        if (isPlayer) {
          const { data: profile } = await api.get<PlayerOwnProfileResponse>("/api/me/profile");
          if (!isActive) return;

          setUsuario(profile.user);
          setGamer(profile.gamer);

          if (profile.gamer?.team_id !== undefined && profile.gamer.team_id !== null) {
            try {
              const { data: teams } = await api.get<TeamProfile[]>("/api/team");
              if (!isActive) return;

              setTeam(
                teams.find(
                  (item) => String(item.id) === String(profile.gamer?.team_id)
                ) ?? null
              );
            } catch (teamError) {
              console.error("Erro ao carregar o time do jogador:", teamError);
              if (isActive) setTeamLoadError(true);
            }
          }
          return;
        }

        const { data: users } = await api.get<UserProfile[]>("/users");
        const currentUser = users.find((item) => {
          const email = item.mail ?? item.email ?? "";
          return email.trim().toLowerCase() === authEmail.toLowerCase();
        });

        if (!isActive) return;

        if (!currentUser) {
          setError("N\u00e3o foi poss\u00edvel localizar os dados desta conta.");
          return;
        }

        setUsuario(currentUser);
      } catch (loadError) {
        console.error("Erro ao carregar perfil:", loadError);
        if (isActive) {
          setError("Não foi possível carregar seu perfil. Tente novamente mais tarde.");
        }
      } finally {
        if (isActive) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      isActive = false;
    };
  }, [authEmail, isAdmin, isPlayer]);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview(null);
      return;
    }

    const previewUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [avatarFile]);

  const openEditor = () => {
    if (!usuario) return;
    setNameDraft(usuario.name ?? "");
    setNicknameDraft(gamer?.nickname ?? "");
    setAvatarFile(null);
    setIsEditing(true);
  };

  const closeEditor = () => {
    setIsEditing(false);
    setAvatarFile(null);
  };

  const handleAvatarSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({
        title: "Arquivo inválido",
        description: "Selecione um arquivo de imagem.",
        status: "warning",
        duration: 4000,
        isClosable: true,
      });
      event.currentTarget.value = "";
      return;
    }

    setAvatarFile(file);
  };

  const saveProfile = async () => {
    if (!usuario) return;

    const nextName = nameDraft.trim();
    const nextNickname = nicknameDraft.trim();
    if (!nextName) {
      toast({
        title: "Nome obrigatório",
        description: "Informe seu nome completo.",
        status: "warning",
        duration: 4000,
        isClosable: true,
      });
      return;
    }

    if (gamer && !nextNickname) {
      toast({
        title: "Nickname obrigatório",
        description: "Informe o nickname do perfil Gamer.",
        status: "warning",
        duration: 4000,
        isClosable: true,
      });
      return;
    }

    const nameChanged = nextName !== (usuario.name ?? "").trim();
    const nicknameChanged = Boolean(
      gamer && nextNickname !== (gamer.nickname ?? "").trim()
    );
    const photoSelected = avatarFile !== null;

    if (!nameChanged && !nicknameChanged) {
      if (photoSelected) {
        toast({
          title: "Prévia local da foto",
          description:
            "A API atual não oferece upload de avatar. A imagem selecionada não será armazenada.",
          status: "warning",
          duration: 5000,
          isClosable: true,
        });
      } else {
        toast({
          title: "Nenhuma alteração",
          description: "Não há dados novos para salvar.",
          status: "info",
          duration: 3000,
          isClosable: true,
        });
      }
      return;
    }

    if (
      !isPlayer &&
      gamer &&
      nicknameChanged &&
      (!gamer.role || gamer.position === null || gamer.position === undefined || gamer.position === "")
    ) {
      toast({
        title: "Perfil Gamer incompleto",
        description:
          "A API exige os dados atuais de função e posição para atualizar o nickname. Nenhuma alteração foi enviada.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    setIsSaving(true);
    let nameWasSaved = false;

    try {
      if (isPlayer) {
        const updatePayload: {
          user?: { name: string };
          gamer?: { nickname: string };
        } = {};
        if (nameChanged) updatePayload.user = { name: nextName };
        if (nicknameChanged) updatePayload.gamer = { nickname: nextNickname };

        const { data } = await api.patch<PlayerOwnProfileResponse>(
          "/api/me/profile",
          updatePayload
        );
        setUsuario({ ...usuario, ...(data.user ?? {}) });
        if (gamer && data.gamer) {
          setGamer({ ...gamer, ...data.gamer });
        }
        nameWasSaved = nameChanged;
      } else {
        if (nameChanged) {
          const { data } = await api.patch<UserProfile>(
            "/users/" + usuario.id,
            { name: nextName }
          );
          const updatedUser = { ...usuario, ...(data ?? {}), name: nextName };
          setUsuario(updatedUser);
          nameWasSaved = true;
        }

        if (gamer && nicknameChanged) {
          const updatePayload = {
            nickname: nextNickname,
            role: gamer.role,
            position: gamer.position,
            user_id: gamer.user_id ?? null,
            team_id: gamer.team_id ?? null,
          };
          const { data } = await api.put<GamerProfile>(
            "/api/gamer/" + gamer.id,
            updatePayload
          );
          setGamer({ ...gamer, ...(data ?? {}), nickname: nextNickname });
        }
      }

      closeEditor();
      toast({
        title: photoSelected ? "Dados salvos" : "Perfil atualizado",
        description: photoSelected
          ? "Nome e nickname foram salvos. A foto ficou apenas na prévia porque a API atual não oferece upload."
          : "Suas informações foram atualizadas com sucesso.",
        status: photoSelected ? "warning" : "success",
        duration: 5000,
        isClosable: true,
      });
    } catch (saveError) {
      console.error("Erro ao salvar perfil:", saveError);
      toast({
        title: nameWasSaved
          ? "Nome salvo; nickname não atualizado"
          : "Erro ao salvar perfil",
        description: getApiErrorMessage(
          saveError,
          nameWasSaved
            ? "O nome foi atualizado, mas não foi possível salvar o nickname. Tente novamente."
            : "Não foi possível salvar as alterações. Tente novamente."
        ),
        status: nameWasSaved ? "warning" : "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const deleteAccount = async () => {
    if (!usuario?.id || !isAdmin) return;

    setIsDeleting(true);
    try {
      await api.delete("/users/" + usuario.id);
      toast({
        title: "Conta excluída",
        description: "Sua conta foi removida.",
        status: "success",
        duration: 4000,
        isClosable: true,
      });
      localStorage.removeItem("token");
      window.location.href = "/";
    } catch (deleteError) {
      console.error("Erro ao excluir conta:", deleteError);
      toast({
        title: "Erro ao excluir conta",
        description: getApiErrorMessage(
          deleteError,
          "Não foi possível excluir sua conta. Tente novamente."
        ),
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsDeleting(false);
      onDeleteClose();
    }
  };

  if (loading) {
    return (
      <Sidebar>
        <Flex
          minH={{ base: "calc(100vh - 76px)", md: "calc(100vh - 92px)" }}
          sx={{
            "@supports (min-height: 100dvh)": {
              minHeight: {
                base: "calc(100dvh - 76px)",
                md: "calc(100dvh - 92px)",
              },
            },
          }}
          align="center"
          justify="center"
          bg="#071A31"
          borderRadius="18px"
        >
          <VStack spacing={4}>
            <Spinner size="xl" color="#FFD84D" thickness="3px" />
            <Text color="whiteAlpha.800">Carregando perfil...</Text>
          </VStack>
        </Flex>
      </Sidebar>
    );
  }

  if (error || !usuario) {
    return (
      <Sidebar>
        <Flex
          minH={{ base: "calc(100vh - 76px)", md: "calc(100vh - 92px)" }}
          sx={{
            "@supports (min-height: 100dvh)": {
              minHeight: {
                base: "calc(100dvh - 76px)",
                md: "calc(100dvh - 92px)",
              },
            },
          }}
          align="center"
          justify="center"
          px={4}
          bg="#071A31"
          borderRadius="18px"
        >
          <Box
            w="100%"
            maxW="520px"
            p={{ base: 6, md: 8 }}
            textAlign="center"
            bg="#0B203B"
            border="1px solid rgba(255,255,255,0.12)"
            borderRadius="18px"
          >
            <Icon as={FiUser} boxSize={8} color="#FFD84D" mb={4} />
            <Heading size="md" color="white" mb={2}>
              Perfil indisponível
            </Heading>
            <Text color="whiteAlpha.700">
              {error || "Não foi possível localizar os dados da conta autenticada."}
            </Text>
          </Box>
        </Flex>
      </Sidebar>
    );
  }

  const roleLabel = isAdmin ? "Administrador" : isPlayer ? "Jogador" : "";
  const avatarSrc = usuario.avatar || (isPlayer ? gamer?.avatar : null) || undefined;
  const hasTeamId = gamer?.team_id !== undefined && gamer?.team_id !== null;
  const captainIdentityId = gamer?.user_id ?? usuario.id;
  const isCaptain = Boolean(
    isPlayer &&
      team &&
      team.captain_id !== undefined &&
      team.captain_id !== null &&
      String(team.captain_id) === String(captainIdentityId)
  );
  const teamName = gamerLoadError
    ? "Não foi possível carregar o perfil Gamer"
    : teamLoadError
      ? "Não foi possível carregar o time"
      : !hasTeamId
        ? "Sem time"
        : team?.name || "Time vinculado não encontrado";

  return (
    <Sidebar>
      <Box
        px={{ base: 0, md: 2 }}
        pt={{ base: 5, md: 4 }}
        pb={{ base: 2, md: 4 }}
      >
        <Box maxW="920px" w="100%" mx="auto">
          <Flex
            align={{ base: "flex-start", sm: "center" }}
            justify="space-between"
            direction={{ base: "column", sm: "row" }}
            gap={4}
            mb={{ base: 5, md: 6 }}
          >
            <Box>
              <Text
                color="#FFD84D"
                fontSize="xs"
                fontWeight="800"
                letterSpacing="0.13em"
                textTransform="uppercase"
                mb={1}
              >
                Área pessoal
              </Text>
              <Heading color="white" size={{ base: "lg", md: "xl" }}>
                Meu perfil
              </Heading>
            </Box>
            <Button
              leftIcon={<Icon as={FiEdit2} />}
              bg="#FFD84D"
              color="#10233F"
              borderRadius="11px"
              fontWeight="800"
              h="46px"
              px={5}
              w={{ base: "100%", sm: "auto" }}
              _hover={{ bg: "#FFE277", transform: "translateY(-1px)" }}
              _focusVisible={{ outline: "2px solid #FFE277", outlineOffset: "2px" }}
              transition="all 180ms ease"
              onClick={openEditor}
            >
              Editar perfil
            </Button>
          </Flex>

          <Box
            w="100%"
            maxW="920px"
            mx="auto"
            bg="rgba(4, 20, 45, 0.94)"
            border="1px solid rgba(255, 255, 255, 0.14)"
            borderRadius="20px"
            boxShadow="0 20px 55px rgba(0, 8, 24, 0.32)"
            overflow="hidden"
          >
            <Box
              h={{ base: "4px", md: "5px" }}
              bg="#FFD84D"
              opacity={0.9}
            />
            <Box p={{ base: 4, sm: 5, md: 6 }}>
              <Flex
                direction={{ base: "column", sm: "row" }}
                align={{ base: "center", sm: "center" }}
                textAlign={{ base: "center", sm: "left" }}
                gap={{ base: 4, md: 5 }}
              >
                <Avatar
                  size="2xl"
                  name={usuario.name || undefined}
                  src={avatarSrc}
                  icon={<Icon as={FiUser} boxSize={8} />}
                  bg="#0B3459"
                  color="#FFD84D"
                  border="3px solid rgba(255, 216, 77, 0.75)"
                  flexShrink={0}
                />
                <Box flex="1" minW={0} w="100%">
                  <Flex
                    align="center"
                    justify={{ base: "center", sm: "flex-start" }}
                    gap={2}
                    flexWrap="wrap"
                    mb={2}
                  >
                    <Heading
                      color="white"
                      fontSize={{ base: "2xl", md: "3xl" }}
                      lineHeight="1.15"
                      overflowWrap="anywhere"
                    >
                      {usuario.name?.trim() || "Nome não informado"}
                    </Heading>
                    <Badge
                      display="inline-flex"
                      alignItems="center"
                      px={3}
                      py={1.5}
                      borderRadius="full"
                      bg={isAdmin ? "rgba(255, 216, 77, 0.16)" : "rgba(67, 160, 255, 0.16)"}
                      color={isAdmin ? "#FFE277" : "#9BCBFF"}
                      border="1px solid"
                      borderColor={isAdmin ? "rgba(255, 216, 77, 0.36)" : "rgba(107, 180, 255, 0.32)"}
                    >
                      <Icon as={isAdmin ? FiShield : FiUser} mr={1.5} />
                      {roleLabel}
                    </Badge>
                    {isCaptain && (
                      <Badge
                        display="inline-flex"
                        alignItems="center"
                        px={3}
                        py={1.5}
                        borderRadius="full"
                        bg="rgba(255, 216, 77, 0.12)"
                        color="#FFE277"
                        border="1px solid rgba(255, 216, 77, 0.34)"
                      >
                        <Icon as={FiAward} mr={1.5} />
                        Capitão
                      </Badge>
                    )}
                  </Flex>

                  {isPlayer && gamer?.nickname && (
                    <Text
                      color="#FFE277"
                      fontSize={{ base: "md", md: "lg" }}
                      fontWeight="700"
                      mb={2}
                      overflowWrap="anywhere"
                    >
                      {gamer.nickname}
                    </Text>
                  )}

                  <HStack
                    align="flex-start"
                    justify={{ base: "center", sm: "flex-start" }}
                    spacing={2}
                    color="whiteAlpha.800"
                    minW={0}
                  >
                    <Icon as={FiMail} mt="3px" flexShrink={0} />
                    <Text minW={0} overflowWrap="anywhere" textAlign={{ base: "center", sm: "left" }}>
                      {usuario.mail || usuario.email || "E-mail não informado"}
                    </Text>
                  </HStack>
                </Box>
              </Flex>

              <Divider my={{ base: 4, md: 5 }} borderColor="whiteAlpha.200" />

              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3}>
                <ProfileInfo label="Nome completo" icon={FiUser}>
                  {usuario.name?.trim() || "Nome não informado"}
                </ProfileInfo>
                <ProfileInfo label="E-mail" icon={FiMail}>
                  {usuario.mail || usuario.email || "E-mail não informado"}
                </ProfileInfo>

                {isPlayer && (
                  <>
                    {gamer && (
                      <ProfileInfo label="Nickname" icon={FiUsers}>
                        {gamer.nickname?.trim() || "Nickname não informado"}
                      </ProfileInfo>
                    )}
                    <ProfileInfo label="Time atual" icon={FiAward}>
                      <Flex align="center" justify="space-between" gap={3} flexWrap="wrap">
                        <Text>{teamName}</Text>
                        {team && (
                          <Badge
                            color={isCaptain ? "#FFE277" : "#B8D7F0"}
                            bg={isCaptain ? "rgba(255, 216, 77, 0.12)" : "rgba(107, 180, 255, 0.10)"}
                            border="1px solid"
                            borderColor={isCaptain ? "rgba(255, 216, 77, 0.30)" : "rgba(107, 180, 255, 0.24)"}
                            borderRadius="full"
                            px={2.5}
                            py={1}
                          >
                            <Icon as={isCaptain ? FiAward : FiUsers} mr={1} />
                            {isCaptain ? "Capitão" : "Integrante"}
                          </Badge>
                        )}
                      </Flex>
                    </ProfileInfo>
                  </>
                )}
              </SimpleGrid>

              {isPlayer && !gamerLoadError && !gamer && (
                <Box
                  mt={4}
                  p={4}
                  bg="rgba(107, 180, 255, 0.07)"
                  border="1px solid rgba(107, 180, 255, 0.16)"
                  borderRadius="12px"
                >
                  <Text color="whiteAlpha.800" fontSize="sm">
                    O perfil Gamer ainda não está vinculado a esta conta.
                  </Text>
                </Box>
              )}

              {isPlayer && gamerLoadError && (
                <Box
                  mt={4}
                  p={4}
                  bg="rgba(255, 255, 255, 0.04)"
                  border="1px solid rgba(255, 255, 255, 0.12)"
                  borderRadius="12px"
                >
                  <Text color="whiteAlpha.800" fontSize="sm">
                    Não foi possível carregar os dados do perfil Gamer.
                  </Text>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Box>

      <Modal isOpen={isEditing} onClose={closeEditor} isCentered size="lg" scrollBehavior="inside">
        <ModalOverlay bg="blackAlpha.700" backdropFilter="blur(5px)" />
        <ModalContent
          mx={3}
          bg="#0B203B"
          color="white"
          border="1px solid rgba(255,255,255,0.14)"
          borderRadius="18px"
        >
          <ModalHeader borderBottom="1px solid rgba(255,255,255,0.10)">
            Editar perfil
          </ModalHeader>
          <ModalCloseButton
            color="whiteAlpha.800"
            _hover={{ bg: "whiteAlpha.100" }}
            _focusVisible={{ outline: "2px solid #FFE277" }}
          />
          <ModalBody py={5}>
            <VStack align="stretch" spacing={4}>
              <FormControl isRequired>
                <FormLabel htmlFor="profile-name" color="whiteAlpha.800" mb={1}>
                  Nome completo
                </FormLabel>
                <Input
                  id="profile-name"
                  value={nameDraft}
                  onChange={(event) => setNameDraft(event.target.value)}
                  autoComplete="name"
                  h="46px"
                  bg="rgba(255,255,255,0.06)"
                  borderColor="rgba(255,255,255,0.18)"
                  _hover={{ borderColor: "rgba(255,255,255,0.32)" }}
                  _focus={{ borderColor: "#FFD84D", boxShadow: "0 0 0 1px #FFD84D" }}
                />
              </FormControl>

              <FormControl>
                <FormLabel htmlFor="profile-email" color="whiteAlpha.800" mb={1}>
                  E-mail
                </FormLabel>
                <Input
                  id="profile-email"
                  value={usuario.mail || usuario.email || ""}
                  isReadOnly
                  h="46px"
                  bg="rgba(255,255,255,0.035)"
                  color="whiteAlpha.700"
                  borderColor="rgba(255,255,255,0.12)"
                  cursor="not-allowed"
                />
              </FormControl>

              {isPlayer && gamer && (
                <FormControl isRequired>
                  <FormLabel htmlFor="profile-nickname" color="whiteAlpha.800" mb={1}>
                    Nickname
                  </FormLabel>
                  <Input
                    id="profile-nickname"
                    value={nicknameDraft}
                    onChange={(event) => setNicknameDraft(event.target.value)}
                    h="46px"
                    bg="rgba(255,255,255,0.06)"
                    borderColor="rgba(255,255,255,0.18)"
                    _hover={{ borderColor: "rgba(255,255,255,0.32)" }}
                    _focus={{ borderColor: "#FFD84D", boxShadow: "0 0 0 1px #FFD84D" }}
                  />
                </FormControl>
              )}

              <Box>
                <FormLabel color="whiteAlpha.800" mb={1}>
                  Foto de perfil
                </FormLabel>
                <Input
                  id="profile-avatar-file"
                  type="file"
                  accept="image/*"
                  display="none"
                  onChange={handleAvatarSelection}
                />
                <Flex align="center" gap={3} flexWrap="wrap">
                  <Button
                    as="label"
                    htmlFor="profile-avatar-file"
                    leftIcon={<Icon as={FiUpload} />}
                    variant="outline"
                    borderColor="rgba(255,255,255,0.32)"
                    color="white"
                    borderRadius="10px"
                    cursor="pointer"
                    _hover={{ borderColor: "#FFD84D", color: "#FFE277", bg: "whiteAlpha.100" }}
                    _focusVisible={{ outline: "2px solid #FFE277", outlineOffset: "2px" }}
                  >
                    Selecionar imagem
                  </Button>
                  {avatarFile && (
                    <IconButton
                      aria-label="Remover imagem selecionada"
                      icon={<Icon as={FiX} />}
                      variant="ghost"
                      color="whiteAlpha.800"
                      onClick={() => setAvatarFile(null)}
                    />
                  )}
                </Flex>

                {avatarPreview && (
                  <Flex
                    mt={3}
                    p={3}
                    align="center"
                    gap={3}
                    bg="rgba(255,255,255,0.04)"
                    border="1px solid rgba(255,255,255,0.10)"
                    borderRadius="12px"
                  >
                    <Avatar
                      size="lg"
                      name={nameDraft || undefined}
                      src={avatarPreview}
                      bg="#0B3459"
                      color="#FFD84D"
                    />
                    <Box minW={0}>
                      <Text color="white" fontWeight="600" noOfLines={1}>
                        {avatarFile?.name}
                      </Text>
                      <Text color="whiteAlpha.600" fontSize="xs">
                        Prévia local
                      </Text>
                    </Box>
                  </Flex>
                )}

                <Text mt={2} color="whiteAlpha.600" fontSize="xs" lineHeight="1.5">
                  A foto selecionada aparece apenas nesta prévia. A API atual não possui
                  um endpoint de upload, então a imagem não será armazenada.
                </Text>
              </Box>
            </VStack>
          </ModalBody>

          <ModalFooter
            borderTop="1px solid rgba(255,255,255,0.10)"
            gap={2}
            flexWrap="wrap"
            justifyContent="space-between"
          >
            {isAdmin && (
              <Button
                variant="ghost"
                color="#FCA5A5"
                _hover={{ bg: "rgba(248,113,113,0.10)" }}
                onClick={onDeleteOpen}
                isDisabled={isSaving}
              >
                Excluir conta
              </Button>
            )}
            <Flex gap={2} ml="auto">
              <Button
                variant="outline"
                borderColor="rgba(255,255,255,0.28)"
                color="whiteAlpha.900"
                onClick={closeEditor}
                isDisabled={isSaving}
              >
                Cancelar
              </Button>
              <Button
                bg="#FFD84D"
                color="#10233F"
                fontWeight="800"
                _hover={{ bg: "#FFE277" }}
                _focusVisible={{ outline: "2px solid #FFE277", outlineOffset: "2px" }}
                onClick={saveProfile}
                isLoading={isSaving}
                loadingText="Salvando"
              >
                Salvar alterações
              </Button>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={isDeleteOpen} onClose={onDeleteClose} isCentered>
        <ModalOverlay bg="blackAlpha.700" backdropFilter="blur(4px)" />
        <ModalContent mx={3} bg="#0B203B" color="white" borderRadius="16px">
          <ModalHeader>Excluir conta?</ModalHeader>
          <ModalCloseButton />
          <ModalBody color="whiteAlpha.800">
            Esta ação é irreversível. Os dados da conta serão removidos.
          </ModalBody>
          <ModalFooter gap={3}>
            <Button variant="ghost" onClick={onDeleteClose} isDisabled={isDeleting}>
              Cancelar
            </Button>
            <Button
              colorScheme="red"
              onClick={deleteAccount}
              isLoading={isDeleting}
              loadingText="Excluindo"
            >
              Excluir conta
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Sidebar>
  );
};

export default PerfilSimples;
