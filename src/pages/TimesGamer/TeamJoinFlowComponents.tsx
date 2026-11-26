import {
  Avatar,
  Badge,
  Box,
  Button,
  Flex,
  HStack,
  Image,
  Text,
  VStack,
} from "@chakra-ui/react";
import { FiTrash2 } from "react-icons/fi";

export type JoinRequestStatus = "PENDING" | "ACCEPTED" | "APPROVED" | "REJECTED" | "CANCELLED";

export interface TeamDirectoryItem {
  id: number | string;
  name: string;
  logo?: string | null;
  active?: boolean;
  captain_id?: number | string | null;
  captain_nickname?: string | null;
  member_count?: number | null;
}

export interface JoinRequestViewModel {
  id: string;
  teamId: number | string;
  teamName: string;
  nickname: string;
  avatar?: string | null;
  requestedAt?: string;
  status: JoinRequestStatus;
}

const requestStatusLabel: Record<JoinRequestStatus, string> = {
  PENDING: "Aguardando aprovação",
  ACCEPTED: "Solicitação aprovada",
  APPROVED: "Solicitação aprovada",
  REJECTED: "Solicitação recusada",
  CANCELLED: "Solicitação cancelada",
};

const requestStatusColors: Record<JoinRequestStatus, { color: string; bg: string; border: string }> = {
  PENDING: { color: "#F5D75E", bg: "rgba(234, 197, 62, 0.1)", border: "rgba(234, 197, 62, 0.28)" },
  ACCEPTED: { color: "#91E0B5", bg: "rgba(68, 193, 133, 0.1)", border: "rgba(68, 193, 133, 0.24)" },
  APPROVED: { color: "#91E0B5", bg: "rgba(68, 193, 133, 0.1)", border: "rgba(68, 193, 133, 0.24)" },
  REJECTED: { color: "#FCA5A5", bg: "rgba(248, 113, 113, 0.1)", border: "rgba(248, 113, 113, 0.24)" },
  CANCELLED: { color: "#AAB8C5", bg: "rgba(148, 163, 179, 0.1)", border: "rgba(148, 163, 179, 0.18)" },
};

export const JoinRequestStatusBadge = ({ status }: { status: JoinRequestStatus }) => {
  const colors = requestStatusColors[status];
  return (
    <Badge
      color={colors.color}
      bg={colors.bg}
      border="1px solid"
      borderColor={colors.border}
      borderRadius="full"
      px={2.5}
      py={1}
      whiteSpace="normal"
      textAlign="center"
    >
      {requestStatusLabel[status]}
    </Badge>
  );
};

export const TeamDirectoryCard = ({
  team,
  requestStatus,
  onRequest,
  actionsEnabled = true,
  isLoading = false,
}: {
  team: TeamDirectoryItem;
  requestStatus?: JoinRequestStatus;
  onRequest: () => void;
  actionsEnabled?: boolean;
  isLoading?: boolean;
}) => {
  const memberCount = team.member_count;
  const hasMemberCount = typeof memberCount === "number" && Number.isFinite(memberCount);
  const captainName = team.captain_nickname?.trim();

  return (
    <Box
      as="article"
      minW={0}
      p={{ base: 3, sm: 3.5 }}
      bg="#0C1B2B"
      border="1px solid rgba(148, 163, 179, 0.15)"
      borderRadius="xl"
      transition="border-color 160ms ease, background-color 160ms ease, transform 160ms ease"
      _hover={{ borderColor: "rgba(234, 197, 62, 0.38)", bg: "#102238", transform: "translateY(-1px)" }}
    >
      <Flex align={{ base: "stretch", sm: "center" }} direction={{ base: "column", sm: "row" }} gap={{ base: 3, sm: 4 }} minW={0}>
        <Flex align="center" gap={3} minW={0} flex="1">
          <Flex
            align="center"
            justify="center"
            boxSize={{ base: "3rem", sm: "3.25rem" }}
            flexShrink={0}
            overflow="hidden"
            borderRadius="xl"
            bg="rgba(234, 197, 62, 0.06)"
            border="1px solid rgba(234, 197, 62, 0.18)"
          >
            {team.logo ? (
              <Image src={team.logo} alt={`Logo de ${team.name}`} boxSize="full" p={1.5} objectFit="contain" />
            ) : (
              <Text color="#EAC53E" fontSize="lg" fontWeight="800">
                {team.name.trim().slice(0, 1).toLocaleUpperCase("pt-BR") || "T"}
              </Text>
            )}
          </Flex>
          <Box minW={0} flex="1">
            <Text color="white" fontWeight="700" noOfLines={2}>{team.name}</Text>
            <Text mt={1} color="#AAB8C5" fontSize="xs" noOfLines={1}>
              {hasMemberCount ? `${memberCount} ${memberCount === 1 ? "integrante" : "integrantes"}` : "Integrantes: não informado"}
            </Text>
            <Text color="#8291A1" fontSize="xs" noOfLines={1}>
              {captainName ? `Capitão: ${captainName}` : "Capitão: não informado"}
            </Text>
          {requestStatus === "PENDING" && (
            <HStack mt={1.5}>
              <JoinRequestStatusBadge status="PENDING" />
            </HStack>
          )}
          </Box>
        </Flex>

        <Button
          flexShrink={0}
          w={{ base: "full", sm: "auto" }}
          minW={{ sm: "10.5rem" }}
          size="sm"
          minH="2.75rem"
          color={actionsEnabled ? "#07111D" : "#8291A1"}
          bg={actionsEnabled ? "#EAC53E" : "rgba(148, 163, 179, 0.1)"}
          border="1px solid"
          borderColor={actionsEnabled ? "#EAC53E" : "rgba(148, 163, 179, 0.16)"}
          isLoading={isLoading}
          isDisabled={!actionsEnabled || requestStatus === "PENDING" || requestStatus === "ACCEPTED" || requestStatus === "APPROVED"}
          onClick={onRequest}
          _hover={actionsEnabled ? { bg: "#F5D75E", borderColor: "#F5D75E" } : undefined}
        >
          {!actionsEnabled
            ? "Solicitar entrada"
            : requestStatus === "PENDING"
              ? "Aguardando aprovação"
              : requestStatus === "ACCEPTED" || requestStatus === "APPROVED"
                ? "Solicitação aprovada"
                : requestStatus === "REJECTED"
                  ? "Solicitar novamente"
                  : requestStatus === "CANCELLED"
                    ? "Solicitar entrada novamente"
                    : "Solicitar entrada"}
        </Button>
      </Flex>
    </Box>
  );
};

export const TeamJoinRequestCard = ({
  request,
  onApprove,
  onReject,
  showDecisions = true,
  isDemo = true,
  isResponding = false,
  allowRejectedDelete = false,
  onDelete,
  isDeleting = false,
}: {
  request: JoinRequestViewModel;
  onApprove: () => void;
  onReject: () => void;
  showDecisions?: boolean;
  isDemo?: boolean;
  isResponding?: boolean;
  allowRejectedDelete?: boolean;
  onDelete?: () => void;
  isDeleting?: boolean;
}) => {
  const requestedAt = request.requestedAt ? new Date(request.requestedAt) : null;
  const formattedDate = !requestedAt || Number.isNaN(requestedAt.getTime())
    ? "Data não informada"
    : new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short" }).format(requestedAt);
  const isPending = request.status === "PENDING";

  return (
    <Flex
      as="article"
      align={{ base: "flex-start", sm: "center" }}
      direction={{ base: "column", sm: "row" }}
      gap={3}
      minW={0}
      p={4}
      bg="rgba(255, 255, 255, 0.025)"
      border="1px solid rgba(148, 163, 179, 0.14)"
      borderRadius="xl"
    >
      <HStack align="center" spacing={3} minW={0} flex="1">
        <Avatar name={request.nickname} src={request.avatar || undefined} size="md" bg="#132A3E" color="#EAC53E" />
        <Box minW={0}>
          <Text color="white" fontWeight="700" noOfLines={1}>{request.nickname}</Text>
          <Text mt={0.5} color="#91A0AE" fontSize="xs" noOfLines={1}>Time: {request.teamName}</Text>
          <Text mt={0.5} color="#AAB8C5" fontSize="xs" noOfLines={1}>{formattedDate}</Text>
          <HStack mt={2} spacing={2} flexWrap="wrap">
            <JoinRequestStatusBadge status={request.status} />
            {isDemo && (
              <Badge color="#8291A1" bg="rgba(148, 163, 179, 0.08)" borderRadius="full" px={2}>
                Demonstração local
              </Badge>
            )}
          </HStack>
        </Box>
      </HStack>
      {showDecisions && (
        <VStack align={{ base: "stretch", sm: "flex-end" }} w={{ base: "full", sm: "auto" }} spacing={2}>
          <HStack w={{ base: "full", sm: "auto" }}>
            <Button
              flex="1"
              size="sm"
              color="#07111D"
              bg="#EAC53E"
              isDisabled={!isPending}
              isLoading={isResponding}
              onClick={onApprove}
              _hover={{ bg: "#F5D75E" }}
            >
              Aprovar
            </Button>
            <Button
              flex="1"
              size="sm"
              variant="outline"
              color="#FCA5A5"
              borderColor="rgba(248, 113, 113, 0.32)"
              isDisabled={!isPending}
              isLoading={isResponding}
              onClick={onReject}
              _hover={{ bg: "rgba(248, 113, 113, 0.08)" }}
            >
              Recusar
            </Button>
          </HStack>
          <Text color="#8291A1" fontSize="xs" textAlign={{ base: "left", sm: "right" }}>
            A decisão é somente local e não cria vínculo.
          </Text>
        </VStack>
      )}
      {allowRejectedDelete && request.status === "REJECTED" && (
        <Button
          size="sm"
          minH="2.75rem"
          w={{ base: "full", sm: "auto" }}
          variant="outline"
          color="#FCA5A5"
          borderColor="rgba(248, 113, 113, 0.32)"
          isLoading={isDeleting}
          onClick={onDelete}
          _hover={{ bg: "rgba(248, 113, 113, 0.08)" }}
        >
          <FiTrash2 />
          <Text as="span" ml={2}>Excluir solicitação</Text>
        </Button>
      )}
    </Flex>
  );
};
