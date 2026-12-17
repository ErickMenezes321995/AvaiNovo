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
  Image,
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
  FiAlertCircle,
  FiEdit2,
  FiMail,
  FiShield,
  FiUpload,
  FiUser,
  FiX,
} from "react-icons/fi";
import Sidebar from "../../components/Sidebar/Sidebar";
import SidebarGamer from "../gamer/components/layout/SidebarGamer";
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
  teamId?: number | string | null;
  avatar?: string | null;
}

interface PlayerOwnProfileResponse {
  user: Pick<UserProfile, "name" | "mail" | "email" | "avatar">;
  gamer: Pick<GamerProfile, "id" | "nickname" | "role" | "position" | "user_id" | "team_id" | "teamId" | "avatar"> | null;
}

interface TeamProfile {
  id: number | string;
  name: string;
  logo?: string | null;
  captain_id?: number | string | null;
  captainId?: number | string | null;
}

interface TeamMembership {
  player_id?: number | string | null;
  playerId?: number | string | null;
  team_id?: number | string | null;
  teamId?: number | string | null;
  left_at?: string | null;
  leftAt?: string | null;
}

interface ApiListResult<T> {
  data: T[];
  error: unknown | null;
}

interface ProfileInfoProps {
  label: string;
  icon: React.ElementType;
  children: React.ReactNode;
  variant?: "default" | "gamer";
}

const ProfileInfo = ({ label, icon, children, variant = "default" }: ProfileInfoProps) => (
  <Box
    minW={0}
    p={{ base: 3, md: 4 }}
    bg={variant === "gamer" ? "linear-gradient(145deg, rgba(17, 40, 59, 0.72), rgba(9, 25, 40, 0.92))" : "rgba(255, 255, 255, 0.045)"}
    border="1px solid"
    borderColor={variant === "gamer" ? "rgba(148, 163, 179, 0.17)" : "rgba(255, 255, 255, 0.10)"}
    borderRadius={variant === "gamer" ? "16px" : "14px"}
    boxShadow={variant === "gamer" ? "0 12px 28px rgba(0, 0, 0, 0.14)" : "none"}
  >
    <HStack spacing={2} mb={2} color={variant === "gamer" ? "#AAB8C5" : "whiteAlpha.700"}>
      <Icon as={icon} color={variant === "gamer" ? "#EAC53E" : undefined} />
      <Text fontSize="xs" fontWeight="700" letterSpacing="0.08em" textTransform="uppercase">
        {label}
      </Text>
    </HStack>
    <Box minW={0} color="white" fontWeight="600" overflowWrap="anywhere">
      {children}
    </Box>
  </Box>
);

const ProfileShell = ({ isPlayer, children }: { isPlayer: boolean; children: React.ReactNode }) => (
  isPlayer ? <SidebarGamer>{children}</SidebarGamer> : <Sidebar>{children}</Sidebar>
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

const sameId = (first?: number | string | null, second?: number | string | null) =>
  first !== undefined && first !== null && second !== undefined && second !== null && String(first) === String(second);

const uniqueIds = (ids: Array<number | string>) =>
  Array.from(new Map(ids.map((id) => [String(id), id])).values());

const loadApiList = async <T,>(path: string): Promise<ApiListResult<T>> => {
  try {
    const { data } = await api.get<T[]>(path);
    if (!Array.isArray(data)) return { data: [], error: new Error("A API retornou uma lista em formato inválido.") };
    return { data, error: null };
  } catch (error) {
    return { data: [], error };
  }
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
  const [teamLoadError, setTeamLoadError] = useState("");
  const [teamLoadWarning, setTeamLoadWarning] = useState("");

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
      setTeamLoadError("");
      setTeamLoadWarning("");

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

          const gamerProfile = profile.gamer;
          if (!gamerProfile) return;

          const gamerId = gamerProfile.id;
          const profileTeamId = gamerProfile.team_id ?? gamerProfile.teamId;
          const membershipsPath = profileTeamId !== undefined && profileTeamId !== null
            ? `/api/team_memberships?team_id=${encodeURIComponent(String(profileTeamId))}`
            : "/api/team_memberships";

          const [teamListResult, membershipResult] = await Promise.all([
            loadApiList<TeamProfile>("/api/team"),
            gamerId !== undefined && gamerId !== null
              ? loadApiList<TeamMembership>(membershipsPath)
              : Promise.resolve<ApiListResult<TeamMembership>>({ data: [], error: null }),
          ]);
          if (!isActive) return;

          const membershipError = membershipResult.error &&
            !(isAxiosError(membershipResult.error) && membershipResult.error.response?.status === 404)
            ? membershipResult.error
            : null;
          const activeMembershipTeamIds = membershipResult.data
            .filter((membership) => {
              const membershipTeamId = membership.team_id ?? membership.teamId;
              const membershipPlayerId = membership.player_id ?? membership.playerId;
              return sameId(membershipPlayerId, gamerId) &&
                !(membership.left_at ?? membership.leftAt) &&
                (profileTeamId === undefined || profileTeamId === null || sameId(membershipTeamId, profileTeamId));
            })
            .map((membership) => membership.team_id ?? membership.teamId)
            .filter((teamId): teamId is number | string => teamId !== undefined && teamId !== null);
          const captainTeam = gamerId === undefined || gamerId === null
            ? undefined
            : teamListResult.data.find((candidate) =>
                sameId(candidate.captain_id ?? candidate.captainId, gamerId)
              );
          const candidateTeamIds = uniqueIds([
            ...(profileTeamId !== undefined && profileTeamId !== null ? [profileTeamId] : []),
            ...activeMembershipTeamIds,
            ...(captainTeam ? [captainTeam.id] : []),
          ]);

          const directTeamResults = await Promise.all(candidateTeamIds.map(async (teamId) => {
            try {
              const { data } = await api.get<TeamProfile>(`/api/team/${encodeURIComponent(String(teamId))}`);
              if (!sameId(data?.id, teamId)) {
                return { team: null, error: new Error("A API não retornou o time do vínculo informado.") };
              }
              return { team: data, error: null };
            } catch (teamError) {
              return { team: null, error: teamError };
            }
          }));
          if (!isActive) return;

          const teamsById = new Map<string, TeamProfile>(
            teamListResult.data.map((candidate): [string, TeamProfile] => [String(candidate.id), candidate])
          );
          const resolvedTeams = candidateTeamIds.map((teamId, index) =>
            directTeamResults[index].team ?? teamsById.get(String(teamId)) ?? null
          );
          const ownTeam = resolvedTeams.find((candidate): candidate is TeamProfile => candidate !== null);

          if (ownTeam) {
            setTeam(ownTeam);
            setTeamLoadError("");
            const lookupWarnings = [
              teamListResult.error,
              membershipError,
              ...directTeamResults.map((result) => result.error),
            ].filter((lookupError): lookupError is unknown => lookupError !== null);
            if (lookupWarnings.length) {
              console.warn("Algumas consultas auxiliares do time do jogador falharam:", lookupWarnings);
              setTeamLoadWarning(getApiErrorMessage(
                lookupWarnings[0],
                "O time foi localizado, mas uma consulta auxiliar não pôde ser concluída."
              ));
            }
          } else if (candidateTeamIds.length > 0) {
            const lookupError = directTeamResults.find((result) => result.error)?.error ??
              teamListResult.error ?? membershipError;
            const message = lookupError
              ? getApiErrorMessage(lookupError, "O vínculo ativo foi encontrado, mas os dados do time não foram retornados pela API.")
              : "O vínculo ativo foi encontrado, mas os dados do time não foram retornados pela API.";
            console.error("Não foi possível resolver o time vinculado ao jogador:", lookupError || message);
            setTeamLoadError(message);
          } else if (teamListResult.error || membershipError) {
            const lookupError = teamListResult.error ?? membershipError;
            const message = getApiErrorMessage(lookupError, "Não foi possível confirmar se há um time vinculado ao jogador.");
            console.error("Não foi possível confirmar os vínculos do jogador:", lookupError);
            setTeamLoadError(message);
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
      <ProfileShell isPlayer={isPlayer}>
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
      </ProfileShell>
    );
  }

  if (error || !usuario) {
    return (
      <ProfileShell isPlayer={isPlayer}>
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
      </ProfileShell>
    );
  }

  const roleLabel = isAdmin ? "Administrador" : isPlayer ? "JOGADOR" : "";
  const avatarSrc = usuario.avatar || (isPlayer ? gamer?.avatar : null) || undefined;
  const linkedProfileTeamId = gamer?.team_id ?? gamer?.teamId;
  const hasTeamId = linkedProfileTeamId !== undefined && linkedProfileTeamId !== null;
  const captainIdentityId = gamer?.id;
  const teamCaptainId = team?.captain_id ?? team?.captainId;
  const isCaptain = Boolean(
    isPlayer &&
      team &&
      teamCaptainId !== undefined &&
      teamCaptainId !== null &&
      sameId(teamCaptainId, captainIdentityId)
  );
  const teamName = gamerLoadError
    ? "Não foi possível carregar o perfil Gamer"
    : team
      ? team.name
      : teamLoadError
        ? "Dados do time indisponíveis"
        : !hasTeamId
          ? "Sem time"
          : "Time vinculado não encontrado";
  const profileAccent = isPlayer ? "#EAC53E" : "#FFD84D";
  const profileAccentHover = isPlayer ? "#F5D75E" : "#FFE277";
  const profileSurface = isPlayer ? "#0B1D2D" : "#0B203B";

  return (
    <ProfileShell isPlayer={isPlayer}>
      <Box
        px={{ base: 0, md: 2 }}
        pt={{ base: 5, md: 4 }}
        pb={{ base: 2, md: 4 }}
      >
        <Box maxW={isPlayer ? "1120px" : "920px"} w="100%" mx="auto">
          <Flex
            align={{ base: "flex-start", sm: "center" }}
            justify="space-between"
            direction={{ base: "column", sm: "row" }}
            gap={4}
            mb={{ base: 5, md: 6 }}
          >
            <Box>
              <Text
                color={isPlayer ? "#EAC53E" : "#FFD84D"}
                fontSize="xs"
                fontWeight="800"
                letterSpacing="0.13em"
                textTransform="uppercase"
                mb={1}
              >
                {isPlayer ? "ÁREA DO JOGADOR" : "Área pessoal"}
              </Text>
              <Heading color="white" size={{ base: "lg", md: "xl" }}>
                Meu perfil
              </Heading>
              {isPlayer && (
                <Text mt={2} color="#AAB8C5" fontSize={{ base: "sm", md: "md" }} lineHeight="1.55">
                  Suas informações e identidade competitiva em um só lugar.
                </Text>
              )}
            </Box>
            <Button
              leftIcon={<Icon as={FiEdit2} />}
              bg={isPlayer ? "#EAC53E" : "#FFD84D"}
              color={isPlayer ? "#07111D" : "#10233F"}
              borderRadius={isPlayer ? "xl" : "11px"}
              fontWeight="800"
              h="46px"
              px={5}
              w={{ base: "100%", sm: "auto" }}
              _hover={{ bg: isPlayer ? "#F5D75E" : "#FFE277", transform: "translateY(-1px)" }}
              _focusVisible={{ outline: `2px solid ${isPlayer ? "#EAC53E" : "#FFE277"}`, outlineOffset: "2px" }}
              transition="all 180ms ease"
              onClick={openEditor}
            >
              Editar perfil
            </Button>
          </Flex>

          <Box
            w="100%"
            maxW={isPlayer ? "1120px" : "920px"}
            mx="auto"
            bg={isPlayer
              ? "radial-gradient(circle at 92% 0%, rgba(234,197,62,0.10), transparent 32%), linear-gradient(145deg, rgba(13,31,48,0.98), rgba(7,17,29,0.98))"
              : "rgba(4, 20, 45, 0.94)"}
            border="1px solid"
            borderColor={isPlayer ? "rgba(234,197,62,0.2)" : "rgba(255, 255, 255, 0.14)"}
            borderRadius={isPlayer ? { base: "18px", md: "22px" } : "20px"}
            boxShadow={isPlayer ? "0 22px 60px rgba(0, 0, 0, 0.32)" : "0 20px 55px rgba(0, 8, 24, 0.32)"}
            overflow="hidden"
          >
            <Box
              h={{ base: "4px", md: "5px" }}
              bg={isPlayer ? "linear-gradient(90deg, #EAC53E, #F5D75E, rgba(234,197,62,0.28))" : "#FFD84D"}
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
                  name={(isPlayer ? gamer?.nickname : usuario.name) || undefined}
                  src={avatarSrc}
                  icon={<Icon as={FiUser} boxSize={8} />}
                  bg={isPlayer ? "#102B40" : "#0B3459"}
                  color={isPlayer ? "#EAC53E" : "#FFD84D"}
                  border={isPlayer ? "3px solid rgba(234,197,62,0.78)" : "3px solid rgba(255, 216, 77, 0.75)"}
                  boxShadow={isPlayer ? "0 0 0 6px rgba(234,197,62,0.08), 0 14px 32px rgba(0,0,0,0.28)" : undefined}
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
                      {isPlayer
                        ? gamer?.nickname?.trim() || "Jogador"
                        : usuario.name?.trim() || "Nome não informado"}
                    </Heading>
                    <Badge
                      display="inline-flex"
                      alignItems="center"
                      px={3}
                      py={1.5}
                      borderRadius="full"
                      bg={isPlayer ? "rgba(234,197,62,0.12)" : isAdmin ? "rgba(255, 216, 77, 0.16)" : "rgba(67, 160, 255, 0.16)"}
                      color={isPlayer ? "#EAC53E" : isAdmin ? "#FFE277" : "#9BCBFF"}
                      border="1px solid"
                      borderColor={isPlayer ? "rgba(234,197,62,0.3)" : isAdmin ? "rgba(255, 216, 77, 0.36)" : "rgba(107, 180, 255, 0.32)"}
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
                        bg="rgba(234,197,62,0.12)"
                        color="#EAC53E"
                        border="1px solid rgba(234,197,62,0.34)"
                      >
                        <Icon as={FiAward} mr={1.5} />
                        Capitão
                      </Badge>
                    )}
                  </Flex>

                  {!isPlayer && (
                    <HStack align="flex-start" spacing={2} color="whiteAlpha.800" minW={0}>
                      <Icon as={FiMail} mt="3px" flexShrink={0} />
                      <Text minW={0} overflowWrap="anywhere">
                        {usuario.mail || usuario.email || "E-mail não informado"}
                      </Text>
                    </HStack>
                  )}

                  {isPlayer && (
                    <Flex
                      align="center"
                      justify={{ base: "center", sm: "flex-start" }}
                      gap={3}
                      mt={4}
                      p={3}
                      bg="rgba(7,17,29,0.62)"
                      border="1px solid rgba(234,197,62,0.16)"
                      borderRadius="xl"
                    >
                      <Flex
                        flexShrink={0}
                        boxSize="2.6rem"
                        align="center"
                        justify="center"
                        overflow="hidden"
                        color="#EAC53E"
                        bg="rgba(234,197,62,0.09)"
                        border="1px solid rgba(234,197,62,0.18)"
                        borderRadius="lg"
                      >
                        {team?.logo ? (
                          <Image src={team.logo} alt={`Logo de ${team.name}`} boxSize="full" p={1} objectFit="contain" />
                        ) : (
                          <Icon as={FiShield} boxSize="1.2rem" />
                        )}
                      </Flex>
                      <Box minW={0} flex="1" textAlign={{ base: "center", sm: "left" }}>
                        <Text color="#91A0AE" fontSize="2xs" fontWeight="800" letterSpacing="0.1em">
                          TIME ATUAL
                        </Text>
                        <Text mt={0.5} color={team ? "white" : "#AAB8C5"} fontSize="sm" fontWeight="700" noOfLines={2}>
                          {teamName}
                        </Text>
                        <Text mt={0.5} color="#91A0AE" fontSize="xs">
                          {team ? isCaptain ? "Capitão da equipe" : "Integrante do elenco" : "Nenhum vínculo ativo"}
                        </Text>
                      </Box>
                      {team && (
                        <Badge
                          flexShrink={0}
                          color="#EAC53E"
                          bg="rgba(234,197,62,0.1)"
                          border="1px solid rgba(234,197,62,0.22)"
                          borderRadius="full"
                          px={2.5}
                          py={1}
                        >
                          {isCaptain ? "CAPITÃO" : "INTEGRANTE"}
                        </Badge>
                      )}
                    </Flex>
                  )}
                  {isPlayer && (teamLoadError || teamLoadWarning) && (
                    <Flex
                      align="flex-start"
                      justify={{ base: "center", sm: "flex-start" }}
                      gap={2}
                      mt={2}
                      color={teamLoadError ? "#FCA5A5" : "#E8D68D"}
                    >
                      <Icon as={FiAlertCircle} flexShrink={0} mt="2px" />
                      <Text fontSize="xs" lineHeight="1.5" textAlign={{ base: "center", sm: "left" }}>
                        {teamLoadError || teamLoadWarning}
                      </Text>
                    </Flex>
                  )}
                </Box>
              </Flex>

              <Divider my={{ base: 4, md: 5 }} borderColor={isPlayer ? "rgba(148,163,179,0.16)" : "whiteAlpha.200"} />

              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3}>
                <ProfileInfo label="Nome completo" icon={FiUser} variant={isPlayer ? "gamer" : "default"}>
                  {usuario.name?.trim() || "Nome não informado"}
                </ProfileInfo>
                <ProfileInfo label="E-mail" icon={FiMail} variant={isPlayer ? "gamer" : "default"}>
                  {usuario.mail || usuario.email || "E-mail não informado"}
                </ProfileInfo>
              </SimpleGrid>

              {isPlayer && !gamerLoadError && !gamer && (
                <Box
                  mt={4}
                  p={4}
                  bg="rgba(234,197,62,0.06)"
                  border="1px solid rgba(234,197,62,0.15)"
                  borderRadius="xl"
                >
                  <Text color="#C4CFD8" fontSize="sm">
                    O perfil Gamer ainda não está vinculado a esta conta.
                  </Text>
                </Box>
              )}

              {isPlayer && gamerLoadError && (
                <Box
                  mt={4}
                  p={4}
                  bg="rgba(248,113,113,0.06)"
                  border="1px solid rgba(248,113,113,0.15)"
                  borderRadius="xl"
                >
                  <Text color="#E8B5B5" fontSize="sm">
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
          p={0}
          sx={{ padding: "0 !important" }}
          mx={3}
          bg={profileSurface}
          color="white"
          border="1px solid"
          borderColor={isPlayer ? "rgba(234,197,62,0.2)" : "rgba(255,255,255,0.14)"}
          borderRadius={isPlayer ? "2xl" : "18px"}
        >
          <ModalHeader borderBottom="1px solid" borderColor={isPlayer ? "rgba(148,163,179,0.15)" : "rgba(255,255,255,0.10)"}>
            Editar perfil
          </ModalHeader>
          <ModalCloseButton
            color="whiteAlpha.800"
            _hover={{ bg: "whiteAlpha.100" }}
            _focusVisible={{ outline: `2px solid ${profileAccentHover}` }}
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
                  color="white"
                  bg="rgba(255,255,255,0.06)"
                  borderColor="rgba(255,255,255,0.18)"
                  _hover={{ borderColor: "rgba(255,255,255,0.32)" }}
                  _focus={{ borderColor: profileAccent, boxShadow: `0 0 0 1px ${profileAccent}` }}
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
                    color="white"
                    bg="rgba(255,255,255,0.06)"
                    borderColor="rgba(255,255,255,0.18)"
                    _hover={{ borderColor: "rgba(255,255,255,0.32)" }}
                    _focus={{ borderColor: profileAccent, boxShadow: `0 0 0 1px ${profileAccent}` }}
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
                    _hover={{ borderColor: profileAccent, color: profileAccentHover, bg: "whiteAlpha.100" }}
                    _focusVisible={{ outline: `2px solid ${profileAccentHover}`, outlineOffset: "2px" }}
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
                      bg={isPlayer ? "#102B40" : "#0B3459"}
                      color={profileAccent}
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
                bg={profileAccent}
                color={isPlayer ? "#07111D" : "#10233F"}
                fontWeight="800"
                _hover={{ bg: profileAccentHover }}
                _focusVisible={{ outline: `2px solid ${profileAccentHover}`, outlineOffset: "2px" }}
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
        <ModalContent mx={3} bg={profileSurface} color="white" borderRadius="16px">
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
    </ProfileShell>
  );
};

export default PerfilSimples;
