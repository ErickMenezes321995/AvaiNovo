import { useState, type ReactNode } from "react";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  Flex,
  Heading,
  HStack,
  Icon,
  Stack,
  Text,
} from "@chakra-ui/react";
import { FiAward, FiCalendar, FiUsers } from "react-icons/fi";
import type {
  FederationPlayerView,
  FederationRegistration,
  FederationRosterPlayer,
  FederationTeamView,
} from "../../../DashFederacao/federationParticipantsTypes";

interface FederationParticipantsDetailsProps {
  registration?: FederationRegistration | null;
  team?: FederationTeamView | null;
  player?: FederationPlayerView | null;
  rosterLoading: boolean;
  actions?: ReactNode;
}

type RegistrationStatus = "PENDING" | "APPROVED" | "REJECTED";

const getStatus = (registration: FederationRegistration): RegistrationStatus => {
  const status = registration.status?.trim().toLocaleUpperCase("pt-BR");
  if (status === "PENDING" || status === "APPROVED" || status === "REJECTED") return status;
  return registration.approved ? "APPROVED" : "PENDING";
};

const statusAppearance: Record<RegistrationStatus, { label: string; color: string; bg: string; border: string }> = {
  PENDING: { label: "Pendente", color: "#F6D365", bg: "rgba(255, 193, 7, 0.12)", border: "rgba(255, 193, 7, 0.3)" },
  APPROVED: { label: "Aprovada", color: "#6EE7B7", bg: "rgba(49, 196, 141, 0.12)", border: "rgba(49, 196, 141, 0.3)" },
  REJECTED: { label: "Recusada", color: "#FCA5A5", bg: "rgba(220, 38, 38, 0.12)", border: "rgba(220, 38, 38, 0.32)" },
};

const formatDate = (value?: string | null) => {
  if (!value) return "Não informada";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Não informada";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short" }).format(date);
};

const detailBox = {
  p: 3,
  bg: "rgba(3, 19, 43, 0.48)",
  border: "1px solid rgba(92, 139, 190, 0.2)",
  borderRadius: "11px",
} as const;

const MemberRow = ({ member }: { member: FederationRosterPlayer }) => (
  <HStack key={String(member.id)} spacing={3} minW={0}>
    <Avatar size="sm" name={member.name || member.nickname || `Jogador ${member.id}`} src={member.avatar || undefined} bg="#0A2B59" color="#A9CEFF" />
    <Box minW={0} flex={1}>
      <Text color="#F5F7FA" fontSize="sm" fontWeight="semibold" noOfLines={1}>
        {member.name || member.nickname || `Jogador ${member.id}`}
      </Text>
      <Text color="#8298B2" fontSize="xs" noOfLines={1}>{member.nickname ? `Nickname · ${member.nickname}` : `ID ${member.id}`}</Text>
    </Box>
    {member.isCaptain && <Badge color="#FFD700" bg="rgba(255, 215, 0, 0.1)" border="1px solid rgba(255, 215, 0, 0.28)" borderRadius="full" px={2} textTransform="none">Capitão</Badge>}
  </HStack>
);

const FederationParticipantsDetails = ({ registration, team, player, rosterLoading, actions }: FederationParticipantsDetailsProps) => {
  const [showAllMembers, setShowAllMembers] = useState(false);
  const selectedTeam = team;

  if (!registration && !selectedTeam && !player) {
    return (
      <Flex minH="360px" h="full" direction="column" align="center" justify="center" textAlign="center" {...detailBox} p={7}>
        <Flex w="52px" h="52px" align="center" justify="center" borderRadius="16px" bg="rgba(255, 215, 0, 0.08)" color="#FFD700">
          <Icon as={FiUsers} boxSize="1.4rem" />
        </Flex>
        <Heading mt={4} size="sm" color="#F5F7FA">Detalhes do participante</Heading>
        <Text mt={2} maxW="270px" color="#8298B2" fontSize="sm" lineHeight="1.6">Selecione uma inscrição, time ou jogador para consultar os dados nesta área.</Text>
      </Flex>
    );
  }

  const currentTeam = selectedTeam || (registration ? {
    teamId: registration.team_id,
    name: registration.team_name,
    logo: registration.team_logo,
    captainId: undefined,
    captainNickname: registration.captain_nickname,
    registrations: [registration],
    roster: [] as FederationRosterPlayer[],
    rosterUnavailable: false,
  } : null);
  const captainName = currentTeam?.captainNickname || registration?.captain_nickname || "Não informado";
  const roster = currentTeam?.roster || [];
  const visibleRoster = showAllMembers ? roster : roster.slice(0, 4);
  const currentStatus = registration ? getStatus(registration) : null;
  const currentStatusStyle = currentStatus ? statusAppearance[currentStatus] : null;
  const title = registration ? "Detalhes da inscrição" : player ? "Detalhes do jogador" : "Detalhes do time";

  return (
    <Stack spacing={4} {...detailBox} p={{ base: 4, md: 5 }}>
      <Flex align="center" justify="space-between" gap={3}>
        <Box>
          <Text color="#8298B2" fontSize="xs" fontWeight="semibold" letterSpacing="0.08em" textTransform="uppercase">Central da federação</Text>
          <Heading mt={1} size="sm" color="#F5F7FA">{title}</Heading>
        </Box>
        {registration && currentStatusStyle && (
          <Badge flexShrink={0} px={2.5} py={1} color={currentStatusStyle.color} bg={currentStatusStyle.bg} border="1px solid" borderColor={currentStatusStyle.border} borderRadius="full" textTransform="none">
            {currentStatusStyle.label}
          </Badge>
        )}
      </Flex>

      {player && !registration && !selectedTeam ? (
        <>
          <HStack spacing={3} minW={0}>
            <Avatar size="lg" name={player.nickname || `Jogador ${player.id}`} src={player.avatar || undefined} bg="#0A2B59" color="#A9CEFF" />
            <Box minW={0}>
              <Text color="#F5F7FA" fontSize="lg" fontWeight="bold" noOfLines={1}>{player.nickname || `Jogador ${player.id}`}</Text>
              <Text color="#91A8C2" fontSize="sm">{player.nickname ? `@${player.nickname}` : `ID ${player.id}`}</Text>
              {player.isCaptain && <Badge mt={1} color="#FFD700" bg="rgba(255, 215, 0, 0.1)" borderRadius="full" textTransform="none">Capitão</Badge>}
            </Box>
          </HStack>
          <Divider borderColor="rgba(92, 139, 190, 0.2)" />
          <Stack spacing={2}>
            <Text color="#8298B2" fontSize="xs" fontWeight="bold" textTransform="uppercase">Times</Text>
            {player.teamNames.map((name) => <Text key={name} color="#DCE5EC" fontSize="sm">{name}</Text>)}
            {!player.teamNames.length && <Text color="#8298B2" fontSize="sm">Nenhum time aprovado encontrado.</Text>}
          </Stack>
          <Stack spacing={2}>
            <Text color="#8298B2" fontSize="xs" fontWeight="bold" textTransform="uppercase">Torneios</Text>
            {player.tournamentNames.map((name) => <HStack key={name} spacing={2}><Icon as={FiAward} color="#FFD700" /><Text color="#DCE5EC" fontSize="sm">{name}</Text></HStack>)}
            {!player.tournamentNames.length && <Text color="#8298B2" fontSize="sm">Nenhuma competição encontrada.</Text>}
          </Stack>
        </>
      ) : currentTeam ? (
        <>
          <HStack spacing={3} minW={0}>
            <Avatar size="lg" name={currentTeam.name} src={currentTeam.logo || undefined} bg="rgba(255, 215, 0, 0.1)" color="#FFD700" />
            <Box minW={0} flex={1}>
              <Text color="#F5F7FA" fontSize="lg" fontWeight="bold" noOfLines={2}>{currentTeam.name}</Text>
              <Text color="#91A8C2" fontSize="sm">Time · ID {currentTeam.teamId}</Text>
            </Box>
          </HStack>

          <Box display="grid" gridTemplateColumns="repeat(2, minmax(0, 1fr))" gap={2}>
            <Box {...detailBox}><Text color="#8298B2" fontSize="xs">Capitão</Text><Text mt={1} color="#E5EDF6" fontSize="sm" fontWeight="medium" noOfLines={2}>{captainName}</Text></Box>
            <Box {...detailBox}><Text color="#8298B2" fontSize="xs">Jogadores</Text><Text mt={1} color="#E5EDF6" fontSize="sm" fontWeight="medium">{rosterLoading ? "…" : roster.length}</Text></Box>
          </Box>

          {registration && (
            <Box {...detailBox}>
              <HStack spacing={2} color="#91A8C2"><Icon as={FiAward} color="#FFD700" /><Text fontSize="xs">Torneio</Text></HStack>
              <Text mt={1} color="#E5EDF6" fontSize="sm" fontWeight="semibold">{registration.tournament_name}</Text>
              <HStack mt={3} spacing={2} color="#91A8C2"><Icon as={FiCalendar} color="#FFD700" /><Text fontSize="xs">Data da inscrição</Text></HStack>
              <Text mt={1} color="#E5EDF6" fontSize="sm">{formatDate(registration.requested_at)}</Text>
            </Box>
          )}

          {!registration && (
            <Box {...detailBox}>
              <HStack spacing={2} color="#91A8C2"><Icon as={FiAward} color="#FFD700" /><Text fontSize="xs">Competições</Text></HStack>
              <Stack mt={2} spacing={1.5}>
                {currentTeam.registrations.map((item) => <Text key={String(item.id)} color="#E5EDF6" fontSize="sm">{item.tournament_name}</Text>)}
              </Stack>
            </Box>
          )}

          {currentStatus === "REJECTED" && (
            <Box p={3} bg="rgba(127, 29, 29, 0.16)" border="1px solid rgba(220, 38, 38, 0.28)" borderRadius="11px">
              <Text color="#FCA5A5" fontSize="xs">Motivo da recusa</Text>
              <Text mt={1} color="#FEE2E2" fontSize="sm">{registration?.rejection_reason || "A API não retornou o motivo informado para esta recusa."}</Text>
            </Box>
          )}

          <Divider borderColor="rgba(92, 139, 190, 0.2)" />
          <Flex align="center" justify="space-between" gap={2}>
            <Text color="#F5F7FA" fontSize="sm" fontWeight="semibold">Prévia do elenco</Text>
            <Text color="#8298B2" fontSize="xs">{rosterLoading ? "Carregando…" : `${roster.length} jogador${roster.length === 1 ? "" : "es"}`}</Text>
          </Flex>
          {rosterLoading ? <Text color="#8298B2" fontSize="sm">Carregando os vínculos do time…</Text>
            : currentTeam.rosterUnavailable ? <Text color="#F6D365" fontSize="sm">Não foi possível carregar este elenco. Consulte o alerta de erro e tente novamente.</Text>
            : roster.length ? <Stack spacing={3}>{visibleRoster.map((member) => <MemberRow key={String(member.id)} member={member} />)}</Stack>
              : <Text color="#8298B2" fontSize="sm">Nenhum vínculo ativo de jogador foi encontrado para este time.</Text>}
          {roster.length > 4 && <Button variant="link" alignSelf="flex-start" color="#FFD700" fontSize="sm" onClick={() => setShowAllMembers((current) => !current)}>{showAllMembers ? "Mostrar menos" : "Ver elenco completo"}</Button>}
          {actions}
        </>
      ) : null}
    </Stack>
  );
};

export default FederationParticipantsDetails;
