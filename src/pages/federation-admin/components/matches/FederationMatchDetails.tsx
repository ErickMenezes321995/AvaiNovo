import { useEffect, useState } from "react";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Flex,
  HStack,
  Icon,
  Input,
  Stack,
  Text,
} from "@chakra-ui/react";
import { FiCalendar, FiClock, FiEdit2, FiFlag, FiMapPin } from "react-icons/fi";
import type { FederationMatch, FederationMatchTeam, FederationRound, FederationTournament } from "../../../DashFederacao/federationMatchesTypes";

const panelStyles = {
  bg: "linear-gradient(150deg, #06234D 0%, #04172E 100%)",
  border: "1px solid rgba(23, 103, 184, 0.46)",
  borderRadius: "16px",
  boxShadow: "0 14px 36px rgba(0, 0, 0, 0.14)",
} as const;

const tokenForStatus = (status = "") => status.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[\s_-]/g, "");

export const getMatchStatusDisplay = (status = "") => {
  const token = tokenForStatus(status);
  if (["FINALIZADO", "FINALIZADA", "FINISHED", "COMPLETED", "ENCERRADO", "ENCERRADA"].includes(token)) {
    return { label: "Finalizada", color: "#6EE7B7", bg: "rgba(49,196,141,.12)", border: "rgba(49,196,141,.3)", finished: true, cancelled: false };
  }
  if (["LIVE", "EMANDAMENTO", "INPROGRESS", "ANDAMENTO"].includes(token)) {
    return { label: "Em andamento", color: "#F6D365", bg: "rgba(255,193,7,.12)", border: "rgba(255,193,7,.3)", finished: false, cancelled: false };
  }
  if (["CANCELADO", "CANCELADA", "CANCELED", "CANCELLED"].includes(token)) {
    return { label: "Cancelada", color: "#AAB7C4", bg: "rgba(148,163,179,.1)", border: "rgba(148,163,179,.24)", finished: false, cancelled: true };
  }
  if (["PENDING", "PENDENTE"].includes(token)) {
    return { label: "Pendente", color: "#B5C4D8", bg: "rgba(148,163,179,.1)", border: "rgba(148,163,179,.24)", finished: false, cancelled: false };
  }
  return { label: "Agendada", color: "#75CFFF", bg: "rgba(28,168,255,.12)", border: "rgba(28,168,255,.3)", finished: false, cancelled: false };
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "Data não informada";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Data não informada";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short" }).format(date);
};

interface Props {
  match: FederationMatch | null;
  tournament: FederationTournament | null;
  round: FederationRound | null;
  teams: FederationMatchTeam[];
  groupLabel?: string | null;
  savingResult: boolean;
  onSaveResult: (score1: number, score2: number) => void;
  onEdit: () => void;
}

const TeamBlock = ({ team, align = "left" }: { team?: FederationMatchTeam; align?: "left" | "right" }) => (
  <Stack align="center" spacing={2} flex="1" minW={0} textAlign="center">
    <Avatar name={team?.name || "Time"} src={team?.logo || undefined} size="lg" bg="#0A2B59" color="#FFD700" border="1px solid rgba(92,139,190,.35)" />
    <Text w="full" color="#F5F7FA" fontSize="sm" fontWeight="bold" noOfLines={2} textAlign={align === "left" ? "center" : "center"}>{team?.name || "Time indisponível"}</Text>
  </Stack>
);

const FederationMatchDetails = ({ match, tournament, round, teams, groupLabel, savingResult, onSaveResult, onEdit }: Props) => {
  const [score1, setScore1] = useState("0");
  const [score2, setScore2] = useState("0");
  const status = getMatchStatusDisplay(match?.status);
  const team1 = teams.find((team) => String(team.id) === String(match?.team1_id));
  const team2 = teams.find((team) => String(team.id) === String(match?.team2_id));

  useEffect(() => {
    setScore1(String(match?.score_team1 ?? 0));
    setScore2(String(match?.score_team2 ?? 0));
  }, [match?.id, match?.score_team1, match?.score_team2]);

  const submitResult = () => {
    const first = Number(score1);
    const second = Number(score2);
    if (!Number.isInteger(first) || !Number.isInteger(second) || first < 0 || second < 0) return;
    onSaveResult(first, second);
  };

  return <Box minW={0} p={{ base: 4, md: 5 }} {...panelStyles}>
    <Flex align="center" justify="space-between" gap={3} mb={5}>
      <Text color="#F5F7FA" fontSize="md" fontWeight="bold">Detalhes da partida</Text>
      {match && <Badge px={2.5} py={1} color={status.color} bg={status.bg} border="1px solid" borderColor={status.border} borderRadius="full" textTransform="none">{status.label}</Badge>}
    </Flex>

    {!match ? <Flex minH="280px" align="center" justify="center" direction="column" textAlign="center" gap={3}>
      <Icon as={FiFlag} boxSize="2rem" color="#5B7798" />
      <Text color="#DCE5EC" fontWeight="semibold">Selecione uma partida</Text>
      <Text maxW="260px" color="#8298B2" fontSize="sm">Os confrontos e o resultado serão exibidos aqui.</Text>
    </Flex> : <Stack spacing={5}>
      <Flex align="center" gap={2} p={{ base: 3, md: 4 }} bg="rgba(3,19,43,.45)" border="1px solid rgba(92,139,190,.2)" borderRadius="14px">
        <TeamBlock team={team1} />
        <Flex align="center" justify="center" minW={{ base: "76px", md: "94px" }} px={2} py={2} bg="rgba(255,215,0,.1)" border="1px solid rgba(255,215,0,.24)" borderRadius="12px">
          <Text color="#FFD700" fontSize={{ base: "xl", md: "2xl" }} fontWeight="extrabold">{match.score_team1 ?? 0}<Text as="span" mx={1.5} color="#8298B2" fontSize="md">x</Text>{match.score_team2 ?? 0}</Text>
        </Flex>
        <TeamBlock team={team2} />
      </Flex>

      <Stack spacing={3}>
        <HStack spacing={3} align="start"><Icon as={FiFlag} mt="2px" color="#FFD700" /><Box><Text color="#8298B2" fontSize="xs">Rodada</Text><Text color="#E5EDF6" fontSize="sm" fontWeight="medium">{round ? `Rodada ${round.order_number}` : "Rodada não disponível"}</Text></Box></HStack>
        {groupLabel && <HStack spacing={3} align="start"><Icon as={FiFlag} mt="2px" color="#FFD700" /><Box><Text color="#8298B2" fontSize="xs">Grupo</Text><Text color="#E5EDF6" fontSize="sm" fontWeight="medium">{groupLabel}</Text></Box></HStack>}
        <HStack spacing={3} align="start"><Icon as={FiCalendar} mt="2px" color="#FFD700" /><Box><Text color="#8298B2" fontSize="xs">Torneio</Text><Text color="#E5EDF6" fontSize="sm" fontWeight="medium">{tournament?.description || `Torneio ${match.tournament_id}`}</Text></Box></HStack>
        <HStack spacing={3} align="start"><Icon as={FiClock} mt="2px" color="#FFD700" /><Box><Text color="#8298B2" fontSize="xs">Data e horário</Text><Text color="#E5EDF6" fontSize="sm" fontWeight="medium">{formatDateTime(match.scheduled_at)}</Text></Box></HStack>
        {match.location && <HStack spacing={3} align="start"><Icon as={FiMapPin} mt="2px" color="#FFD700" /><Box><Text color="#8298B2" fontSize="xs">Local</Text><Text color="#E5EDF6" fontSize="sm" fontWeight="medium">{match.location}</Text></Box></HStack>}
      </Stack>

      <Box borderTop="1px solid rgba(92,139,190,.2)" pt={4}>
        <Text mb={3} color="#F5F7FA" fontSize="sm" fontWeight="bold">Resultado</Text>
        <HStack spacing={3}>
          <Box flex="1" minW={0}><Text mb={1.5} color="#8298B2" fontSize="xs" noOfLines={1}>{team1?.name || "Mandante"}</Text><Input aria-label="Gols do time mandante" type="number" min={0} step={1} value={score1} onChange={(event) => setScore1(event.target.value)} color="#F5F7FA" bg="rgba(3,19,43,.74)" borderColor="rgba(92,139,190,.32)" _focus={{ borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }} /></Box>
          <Text pt={6} color="#8298B2" fontWeight="bold">x</Text>
          <Box flex="1" minW={0}><Text mb={1.5} color="#8298B2" fontSize="xs" noOfLines={1}>{team2?.name || "Visitante"}</Text><Input aria-label="Gols do time visitante" type="number" min={0} step={1} value={score2} onChange={(event) => setScore2(event.target.value)} color="#F5F7FA" bg="rgba(3,19,43,.74)" borderColor="rgba(92,139,190,.32)" _focus={{ borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" }} /></Box>
        </HStack>
        <Stack mt={4} spacing={2}>
          <Button w="full" color="#03132B" bg="#FFD700" _hover={{ bg: "#FFE45E" }} onClick={submitResult} isLoading={savingResult} loadingText="Registrando">{status.finished ? "Editar resultado" : "Registrar resultado"}</Button>
          <Button w="full" variant="outline" color="#DCE5EC" borderColor="rgba(92,139,190,.35)" leftIcon={<FiEdit2 />} onClick={onEdit}>Editar partida</Button>
        </Stack>
      </Box>
    </Stack>}
  </Box>;
};

export default FederationMatchDetails;
