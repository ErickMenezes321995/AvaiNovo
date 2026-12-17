import { useMemo } from "react";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  Avatar,
  Badge,
  Box,
  Flex,
  Grid,
  HStack,
  Icon,
  Image,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Skeleton,
  Stack,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TabPanels,
  Table,
  TableContainer,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
} from "@chakra-ui/react";
import { FiAward, FiCalendar, FiClock, FiFlag, FiInfo, FiUsers } from "react-icons/fi";
import { calculateBracketGeometry, getPhaseNames } from "../../../Bracket/bracketLayout";
import { calculateTournamentStandings } from "../../../../utils/tournamentStandings";
import type { FederationRegistration } from "../../../DashFederacao/federationParticipantsTypes";
import { getMatchStatusDisplay } from "./FederationMatchDetails";
import { getRoundPhase } from "../../../DashFederacao/federationRoundPhases";
import type { FederationMatch, FederationMatchTeam, FederationRound, FederationTournament } from "../../../DashFederacao/federationMatchesTypes";

const gold = "#FFD700";
const border = "rgba(23, 103, 184, 0.42)";

const hasId = (value: unknown): value is string | number =>
  (typeof value === "number" && Number.isFinite(value)) ||
  (typeof value === "string" && value.trim().length > 0);

const sameId = (first: unknown, second: unknown) =>
  hasId(first) && hasId(second) && String(first) === String(second);

const registrationIsApproved = (registration: FederationRegistration) => {
  const status = registration.status?.trim().toLocaleUpperCase("pt-BR");
  if (status === "APPROVED") return true;
  if (status === "REJECTED" || status === "PENDING") return false;
  return registration.approved === true || String(registration.approved).toLocaleLowerCase("pt-BR") === "true";
};

const formatDate = (value?: string | null) => {
  if (!value) return "Data não informada";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Data não informada" : new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(date);
};

const formatTime = (value?: string | null) => {
  if (!value) return "Horário não informado";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Horário não informado" : new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(date);
};

const TeamCrest = ({ team, size = 34 }: { team?: FederationMatchTeam | null; size?: number }) => (
  <Flex align="center" justify="center" boxSize={`${size}px`} flexShrink={0} overflow="hidden" bg="#0B2545" border="1px solid rgba(92,139,190,.28)" borderRadius="10px">
    {team?.logo
      ? <Image src={team.logo} alt={`Escudo de ${team.name || "time"}`} boxSize="full" p="3px" objectFit="contain" />
      : <Icon as={FiFlag} boxSize={size > 40 ? 7 : 4} color="#8298B2" />}
  </Flex>
);

interface FederationBracketModalProps {
  isOpen: boolean;
  onClose: () => void;
  tournament: FederationTournament;
  rounds: FederationRound[];
  matches: FederationMatch[];
  teams: FederationMatchTeam[];
  registrations: FederationRegistration[];
  loading: boolean;
  error: string | null;
}

const BracketTeamRow = ({
  team,
  fallback,
  winner,
  score,
  showScore,
}: {
  team?: FederationMatchTeam;
  fallback: string;
  winner: boolean;
  score?: number | null;
  showScore: boolean;
}) => (
  <Flex
    align="center"
    gap={2}
    h="32px"
    minW={0}
    px={2}
    bg={winner ? "rgba(255,215,0,.075)" : "transparent"}
    borderLeft="2px solid"
    borderLeftColor={winner ? gold : "transparent"}
    borderRadius="8px"
  >
    <Box opacity={team ? 1 : 0.62}><TeamCrest team={team} size={25} /></Box>
    <Text
      flex="1"
      minW={0}
      color={winner ? gold : team ? "#F5F7FA" : "#8298B2"}
      fontSize="xs"
      fontWeight={winner ? "bold" : "semibold"}
      noOfLines={1}
      title={team?.name || fallback}
    >
      {team?.name || fallback}
    </Text>
    {winner && <Badge flexShrink={0} color={gold} bg="rgba(255,215,0,.1)" borderRadius="full" fontSize="8px">AVANÇOU</Badge>}
    {showScore && <Text minW="26px" color={winner ? gold : "#F5F7FA"} fontSize="sm" fontWeight="extrabold" textAlign="right" sx={{ fontVariantNumeric: "tabular-nums" }}>{score ?? 0}</Text>}
  </Flex>
);

const BracketMatchCard = ({
  match,
  team1,
  team2,
  isFinal,
}: {
  match: FederationMatch;
  team1?: FederationMatchTeam;
  team2?: FederationMatchTeam;
  isFinal: boolean;
}) => {
  const status = getMatchStatusDisplay(match.status);
  const winnerIsConfirmed = status.finished && hasId(match.winner_team_id);
  const team1Won = winnerIsConfirmed && sameId(match.winner_team_id, match.team1_id);
  const team2Won = winnerIsConfirmed && sameId(match.winner_team_id, match.team2_id);
  const hasScore = (status.finished || status.label === "Em andamento") &&
    match.score_team1 !== null && match.score_team1 !== undefined &&
    match.score_team2 !== null && match.score_team2 !== undefined &&
    Number.isFinite(Number(match.score_team1)) && Number.isFinite(Number(match.score_team2));

  return (
    <Box
      position="relative"
      zIndex={1}
      w="100%"
      h="100%"
      p={2.5}
      bg={isFinal ? "linear-gradient(145deg, rgba(65,53,5,.74), #0A1E37 72%)" : "linear-gradient(145deg, #102943, #0B1C2D)"}
      border="1px solid"
      borderColor={isFinal ? "rgba(255,215,0,.55)" : border}
      borderRadius="12px"
      boxShadow={isFinal ? "0 8px 28px rgba(255,215,0,.08)" : "0 8px 24px rgba(0,0,0,.18)"}
    >
      <Flex align="center" justify="space-between" gap={2}>
        <HStack minW={0} spacing={1.5} color="#B5C4D8">
          <Icon as={FiCalendar} flexShrink={0} color={gold} boxSize="3.5" />
          <Text fontSize="10px" fontWeight="medium" noOfLines={1}>{formatDate(match.scheduled_at)}</Text>
          <Icon as={FiClock} ml={1} flexShrink={0} color="#8298B2" boxSize="3.5" />
          <Text fontSize="10px" fontWeight="medium" noOfLines={1}>{formatTime(match.scheduled_at)}</Text>
        </HStack>
        <Badge
          flexShrink={0}
          px={2}
          py="3px"
          color={status.color}
          bg={status.bg}
          border="1px solid"
          borderColor={status.border}
          borderRadius="full"
          textTransform="none"
          fontSize="9px"
        >
          {status.label}
        </Badge>
      </Flex>
      <Box mt={2} borderTop="1px solid rgba(92,139,190,.22)" />
      <Stack mt={1.5} spacing={1}>
        <BracketTeamRow team={team1} fallback="A definir" winner={team1Won} score={match.score_team1} showScore={hasScore} />
        <BracketTeamRow team={team2} fallback="A definir" winner={team2Won} score={match.score_team2} showScore={hasScore} />
      </Stack>
    </Box>
  );
};

const ClassificationPanel = ({
  registrations,
  teams,
  matches,
}: {
  registrations: FederationRegistration[];
  teams: FederationMatchTeam[];
  matches: FederationMatch[];
}) => {
  const teamById = new Map(teams.map((team) => [String(team.id), team]));
  const approved = registrations.filter(registrationIsApproved);
  const approvedTeamIds = Array.from(new Set(approved.map((registration) => String(registration.team_id))));
  const approvedTeams = approvedTeamIds
    .map((teamId) => teamById.get(teamId))
    .filter((team): team is FederationMatchTeam => Boolean(team));
  const finishedMatches = matches.filter((match) => getMatchStatusDisplay(match.status).finished);
  const groups = new Map<string, FederationRegistration[]>();
  approved.forEach((registration) => {
    const label = registration.group_label?.trim() || "Classificação geral";
    groups.set(label, [...(groups.get(label) || []), registration]);
  });

  if (!approvedTeams.length) {
    return <Flex minH="260px" align="center" justify="center" direction="column" gap={3} textAlign="center">
      <Icon as={FiUsers} boxSize="2rem" color="#8298B2" />
      <Text color="#E5EDF6" fontWeight="semibold">Não há times aprovados para classificar</Text>
      <Text color="#8298B2" fontSize="sm">A classificação usa os times e resultados reais deste torneio.</Text>
    </Flex>;
  }

  return <Stack spacing={5}>
    <Alert status="info" bg="rgba(27,72,117,.22)" border="1px solid rgba(73,133,195,.23)" borderRadius="12px" color="#C8D7E8">
      <AlertIcon color="#75B7F0" />
      <AlertDescription fontSize="sm">Tabela calculada com resultados finalizados, seguindo o mesmo critério da classificação existente: 3 pontos por vitória e 1 por empate. Não há critério oficial de desempate adicional no contrato disponível.</AlertDescription>
    </Alert>
    {Array.from(groups.entries()).map(([groupName, groupRegistrations]) => {
      const groupTeamIds = new Set(groupRegistrations.map((registration) => String(registration.team_id)));
      const groupTeams = approvedTeams
        .filter((team) => groupTeamIds.has(String(team.id)))
        .map((team) => ({ ...team, name: team.name?.trim() || "Time não identificado" }));
      const groupMatches = finishedMatches.filter((match) => groupTeamIds.has(String(match.team1_id)) && groupTeamIds.has(String(match.team2_id)));
      const standings = calculateTournamentStandings(groupTeams, groupMatches)
        .sort((first, second) => second.points - first.points);

      return <Box key={groupName} overflow="hidden" border="1px solid rgba(92,139,190,.24)" borderRadius="12px" bg="rgba(3,19,43,.44)">
        <Flex align="center" justify="space-between" gap={3} px={4} py={3} borderBottom="1px solid rgba(92,139,190,.2)">
          <Text color="#F5F7FA" fontSize="sm" fontWeight="bold">{groupName}</Text>
          <Badge color="#B5C4D8" bg="rgba(145,168,194,.12)" borderRadius="full">{groupTeams.length} equipes</Badge>
        </Flex>
        <TableContainer overflowX="auto">
          <Table size="sm" variant="simple">
            <Thead><Tr>
              {["#", "Time", "V", "E", "D", "GP", "GC", "Pts"].map((heading) => <Th key={heading} px={3} py={3} color="#8298B2" borderColor="rgba(92,139,190,.18)" fontSize="10px" textAlign={heading === "Time" ? "left" : "center"}>{heading}</Th>)}
            </Tr></Thead>
            <Tbody>{standings.map((standing, index) => <Tr key={String(standing.id)}>
              <Td px={3} color="#8298B2" borderColor="rgba(92,139,190,.12)" textAlign="center">{index + 1}</Td>
              <Td px={3} borderColor="rgba(92,139,190,.12)"><HStack minW="130px" spacing={2}><Avatar name={standing.name || "Time"} src={standing.logo || undefined} size="xs" bg="#0B2545" color={gold} /><Text color="#E5EDF6" fontSize="sm" fontWeight="semibold" noOfLines={1}>{standing.name || "Time não identificado"}</Text></HStack></Td>
              {[standing.wins, standing.draws, standing.losses, standing.goals_for, standing.goals_against].map((value, valueIndex) => <Td key={valueIndex} px={3} color="#B5C4D8" borderColor="rgba(92,139,190,.12)" textAlign="center">{value}</Td>)}
              <Td px={3} color={gold} borderColor="rgba(92,139,190,.12)" textAlign="center" fontWeight="bold">{standing.points}</Td>
            </Tr>)}</Tbody>
          </Table>
        </TableContainer>
      </Box>;
    })}
  </Stack>;
};

const FederationBracketModal = ({
  isOpen,
  onClose,
  tournament,
  rounds,
  matches,
  teams,
  registrations,
  loading,
  error,
}: FederationBracketModalProps) => {
  const approvedRegistrations = useMemo(
    () => registrations.filter((registration) => registrationIsApproved(registration) && sameId(registration.tournament_id, tournament.id)),
    [registrations, tournament.id]
  );
  const approvedTeamIds = useMemo(() => new Set(approvedRegistrations.map((registration) => String(registration.team_id))), [approvedRegistrations]);
  const tournamentTeams = useMemo(
    () => teams.filter((team) => approvedTeamIds.has(String(team.id))),
    [approvedTeamIds, teams]
  );
  const tournamentRounds = useMemo(
    () => rounds.filter((round) => sameId(round.tournament_id, tournament.id)).sort((first, second) => first.order_number - second.order_number),
    [rounds, tournament.id]
  );
  const tournamentMatches = useMemo(
    () => matches.filter((match) => sameId(match.tournament_id, tournament.id)),
    [matches, tournament.id]
  );
  const bracketRounds = tournamentRounds.filter((round) => getRoundPhase(round) !== "groups")
    .map((round) => ({
      round,
      matches: tournamentMatches.filter((match) => sameId(match.round_id, round.id))
        .sort((first, second) => new Date(first.scheduled_at).getTime() - new Date(second.scheduled_at).getTime()),
    }));

  const participants = new Set<string>(approvedRegistrations.map((registration) => String(registration.team_id)));
  tournamentMatches.forEach((match) => {
    if (hasId(match.team1_id)) participants.add(String(match.team1_id));
    if (hasId(match.team2_id)) participants.add(String(match.team2_id));
  });
  const participantCount = participants.size;
  const expectedStages = participantCount > 1 ? Math.ceil(Math.log2(participantCount)) : bracketRounds.length;
  const inferredNames = getPhaseNames(participantCount, Math.max(expectedStages, bracketRounds.length));
  const layout = calculateBracketGeometry(
    bracketRounds.map((round) => round.matches.length),
    { cardWidth: 340, cardHeight: 142, columnGap: 76, boardPadding: 24, contentTop: 76, rowGap: 34, extraTailWidth: 316 }
  );
  const teamById = new Map(tournamentTeams.map((team) => [String(team.id), team]));
  const finalRound = bracketRounds[bracketRounds.length - 1];
  const finalMatch = finalRound?.matches.length === 1 ? finalRound.matches[0] : null;
  const finalStatus = getMatchStatusDisplay(finalMatch?.status);
  const finalWinnerId = finalMatch && finalStatus.finished && hasId(finalMatch.winner_team_id) &&
    (sameId(finalMatch.winner_team_id, finalMatch.team1_id) || sameId(finalMatch.winner_team_id, finalMatch.team2_id))
    ? String(finalMatch.winner_team_id)
    : null;
  const champion = finalWinnerId ? teamById.get(finalWinnerId) || null : null;
  const classificationMatches = tournamentMatches.filter((match) => getMatchStatusDisplay(match.status).finished);
  const completedCount = tournamentMatches.filter((match) => getMatchStatusDisplay(match.status).finished).length;
  const finalMatchCenter = finalRound && finalRound.matches.length === 1
    ? layout.matchCenter(bracketRounds.length - 1, 0)
    : layout.boardHeight / 2;
  const championPanelTop = Math.max(0, finalMatchCenter - 109);
  const bracketBoardHeight = Math.max(layout.boardHeight, championPanelTop + 238);
  const championPanelLeft = layout.boardPadding + bracketRounds.length * (layout.cardWidth + layout.columnGap);
  const championConnectorPath = finalMatch
    ? `M ${layout.columnLeft(bracketRounds.length - 1) + layout.cardWidth} ${finalMatchCenter} H ${championPanelLeft}`
    : null;
  const visualConnectorPaths: string[] = [];
  bracketRounds.slice(1).forEach((nextRound, nextRoundOffset) => {
    const nextRoundIndex = nextRoundOffset + 1;
    const previousRound = bracketRounds[nextRoundIndex - 1];
    nextRound.matches.forEach((_match, nextMatchIndex) => {
      const firstSourceIndex = nextMatchIndex * 2;
      const sourceIndexes = [firstSourceIndex, firstSourceIndex + 1].filter((sourceIndex) => sourceIndex < previousRound.matches.length);
      if (!sourceIndexes.length) return;

      const startX = layout.columnLeft(nextRoundIndex - 1) + layout.cardWidth;
      const branchX = startX + layout.columnGap / 2;
      const endX = layout.columnLeft(nextRoundIndex);
      const targetY = layout.matchCenter(nextRoundIndex, nextMatchIndex);
      const sourceCenters = sourceIndexes.map((sourceIndex) => layout.matchCenter(nextRoundIndex - 1, sourceIndex));

      if (sourceCenters.length === 1) {
        visualConnectorPaths.push(`M ${startX} ${sourceCenters[0]} H ${branchX} V ${targetY} H ${endX}`);
        return;
      }

      const mergeY = (sourceCenters[0] + sourceCenters[1]) / 2;
      visualConnectorPaths.push(`M ${startX} ${sourceCenters[0]} H ${branchX} V ${sourceCenters[1]}`);
      visualConnectorPaths.push(`M ${startX} ${sourceCenters[1]} H ${branchX}`);
      visualConnectorPaths.push(`M ${branchX} ${mergeY} V ${targetY} H ${endX}`);
    });
  });

  const renderBracket = () => {
    if (loading) return <Stack p={5} spacing={4}>
      <Skeleton h="48px" w="300px" startColor="#0B315E" endColor="#1767B8" borderRadius="12px" />
      <HStack align="start" spacing={12} overflow="hidden">
        {[0, 1, 2].map((column) => <Stack key={column} spacing={5}>
          {[0, 1].map((card) => <Skeleton key={card} w="340px" h="142px" startColor="#0B315E" endColor="#1767B8" borderRadius="12px" />)}
        </Stack>)}
      </HStack>
    </Stack>;

    if (error) return <Alert mx={5} my={4} status="error" borderRadius="12px" bg="rgba(127,29,29,.22)" color="#FDE2E2"><AlertIcon /><AlertDescription>{error}</AlertDescription></Alert>;

    if (!bracketRounds.length) return <Flex minH="280px" p={6} align="center" justify="center" direction="column" gap={3} textAlign="center">
      <Icon as={FiFlag} boxSize="2rem" color="#8298B2" />
      <Text color="#E5EDF6" fontWeight="semibold">Não há rodadas eliminatórias cadastradas</Text>
      <Text maxW="480px" color="#8298B2" fontSize="sm">As fases chamadas de grupos são mantidas fora do chaveamento. As rodadas com nome ou ordem disponíveis aparecem aqui quando cadastradas.</Text>
    </Flex>;

    return <Box w="full" overflow="auto" maxH="calc(94vh - 245px)" py={2} sx={{ scrollbarColor: "#1767B8 transparent", scrollbarWidth: "thin", "&::-webkit-scrollbar": { width: "8px", height: "8px" }, "&::-webkit-scrollbar-thumb": { background: "#1767B8", borderRadius: "8px" } }}>
      <Box position="relative" minW={`${layout.boardWidth}px`} h={`${bracketBoardHeight}px`}>
        <svg aria-hidden="true" width={layout.boardWidth} height={bracketBoardHeight} style={{ position: "absolute", inset: 0, zIndex: 0, overflow: "visible", pointerEvents: "none" }}>
          {visualConnectorPaths.map((path, index) => <g key={index}>
            <path d={path} fill="none" stroke="rgba(255,215,0,.14)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <path d={path} fill="none" stroke="rgba(255,215,0,.88)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>)}
          {championConnectorPath && <g>
            <path d={championConnectorPath} fill="none" stroke="rgba(255,215,0,.14)" strokeWidth="7" strokeLinecap="round" />
            <path d={championConnectorPath} fill="none" stroke="rgba(255,215,0,.92)" strokeWidth="2.4" strokeLinecap="round" />
          </g>}
        </svg>

        {bracketRounds.map(({ round, matches: roundMatches }, roundIndex) => {
          const suppliedName = round.name?.trim() || round.label?.trim();
          const hasGenericRoundName = Boolean(suppliedName && /^(rodada|round|fase)\s*\d+$/i.test(suppliedName));
          const phaseName = hasGenericRoundName
            ? inferredNames[roundIndex] || suppliedName || `Rodada ${round.order_number}`
            : suppliedName || inferredNames[roundIndex] || `Rodada ${round.order_number}`;
          const phaseTeamCount = new Set(roundMatches.flatMap((match) => [match.team1_id, match.team2_id]).filter(hasId).map(String)).size;
          const titleLeft = layout.columnLeft(roundIndex);
          return <Box key={String(round.id)} position="absolute" top={0} left={`${titleLeft}px`} w={`${layout.cardWidth}px`} h="full">
            <HStack position="absolute" top="10px" left={0} right={0} h="48px" px={3} spacing={3} bg="rgba(10,30,48,.94)" border="1px solid rgba(92,139,190,.24)" borderRadius="11px">
              <Flex align="center" justify="center" boxSize="30px" flexShrink={0} color="#071524" bg={roundIndex === bracketRounds.length - 1 ? gold : "rgba(255,215,0,.12)"} border="1px solid rgba(255,215,0,.3)" borderRadius="9px" fontSize="xs" fontWeight="extrabold">{String(round.order_number).padStart(2, "0")}</Flex>
              <Box minW={0}><Text color={roundIndex === bracketRounds.length - 1 ? gold : "#EAF2FA"} fontSize="sm" fontWeight="bold" noOfLines={1}>{phaseName}</Text><Text color="#8298B2" fontSize="10px">{phaseTeamCount} equipes · {roundMatches.length} partidas</Text></Box>
            </HStack>
            {roundMatches.length ? roundMatches.map((match, matchIndex) => {
              const team1 = hasId(match.team1_id) ? teamById.get(String(match.team1_id)) : undefined;
              const team2 = hasId(match.team2_id) ? teamById.get(String(match.team2_id)) : undefined;
              return <Box key={String(match.id)} position="absolute" left={0} top={`${layout.matchCenter(roundIndex, matchIndex) - layout.cardHeight / 2}px`} w={`${layout.cardWidth}px`} h={`${layout.cardHeight}px`}>
                <BracketMatchCard match={match} team1={team1} team2={team2} isFinal={roundIndex === bracketRounds.length - 1} />
              </Box>;
            }) : <Flex position="absolute" left={0} top={`${layout.matchCenter(roundIndex, 0) - layout.cardHeight / 2}px`} align="center" justify="center" w={`${layout.cardWidth}px`} h={`${layout.cardHeight}px`} p={4} color="#8298B2" border="1px dashed rgba(92,139,190,.34)" borderRadius="12px" textAlign="center" fontSize="sm">Partidas ainda não cadastradas nesta fase</Flex>}
          </Box>;
        })}

        <Flex
          position="absolute"
          left={`${championPanelLeft}px`}
          top={`${championPanelTop}px`}
          w="220px"
          minH="218px"
          p={4}
          direction="column"
          align="center"
          justify="center"
          gap={3}
          bg={champion ? "linear-gradient(145deg, rgba(75,61,4,.62), #071B32)" : "rgba(5,22,42,.82)"}
          border="1px solid"
          borderColor={champion ? "rgba(255,215,0,.52)" : "rgba(92,139,190,.3)"}
          borderRadius="16px"
          boxShadow={champion ? "0 0 34px rgba(255,215,0,.1)" : "none"}
        >
          <Flex align="center" justify="center" boxSize="48px" color="#071524" bg={gold} borderRadius="14px" boxShadow="0 0 24px rgba(255,215,0,.22)"><Icon as={FiAward} boxSize="6" /></Flex>
          <Text color={gold} fontSize="xs" fontWeight="extrabold" letterSpacing=".14em" textTransform="uppercase">Campeão</Text>
          {champion ? <>
            <TeamCrest team={champion} size={64} />
            <Text color="white" fontSize="sm" fontWeight="bold" textAlign="center" noOfLines={2}>{champion.name || "Time campeão"}</Text>
            <Badge color="#071524" bg={gold} borderRadius="full">TORNEIO FINALIZADO</Badge>
          </> : <>
            <Text color="#DCE5EC" fontSize="sm" fontWeight="semibold" textAlign="center">Aguardando campeão</Text>
            <Text color="#8298B2" fontSize="xs" textAlign="center">O campeão será exibido após a final ser concluída.</Text>
          </>}
        </Flex>
      </Box>
    </Box>;
  };

  return <Modal isOpen={isOpen} onClose={onClose} size="full" scrollBehavior="inside">
    <ModalOverlay bg="rgba(0,8,19,.82)" backdropFilter="blur(5px)" />
    <ModalContent
      p={0}
      sx={{ padding: "0 !important" }}
      w="96vw"
      maxW="1500px"
      h="92vh"
      maxH="94vh"
      display="flex"
      flexDirection="column"
      overflow="hidden"
      bg="#061B38"
      color="#F5F7FA"
      border="1px solid rgba(92,139,190,.36)"
      borderRadius={{ base: "14px", md: "18px" }}
      boxShadow="0 30px 90px rgba(0,0,0,.55)"
      mx="auto"
    >
      <ModalHeader px={{ base: 4, md: 7 }} pt={{ base: 5, md: 6 }} pb={4} borderBottom="1px solid rgba(92,139,190,.2)">
        <HStack align="flex-start" spacing={4} pr={9}>
          <Flex align="center" justify="center" boxSize="46px" flexShrink={0} color={gold} bg="rgba(255,215,0,.11)" border="1px solid rgba(255,215,0,.2)" borderRadius="13px"><Icon as={FiAward} boxSize="5" /></Flex>
          <Box minW={0}>
            <Text color="white" fontSize={{ base: "lg", md: "xl" }} fontWeight="bold">Chaves do torneio</Text>
            <Text mt={1} color="#91A8C2" fontSize="sm" noOfLines={2}>
              {tournament.description || `Torneio ${tournament.id}`} · {tournament.type || "Formato não informado"} · {loading ? "Carregando equipes…" : `${participantCount} equipes`}
            </Text>
          </Box>
        </HStack>
      </ModalHeader>
      <ModalCloseButton top={4} right={4} color="#B5C4D8" borderRadius="9px" _hover={{ color: gold, bg: "rgba(255,215,0,.1)" }} />

      <Tabs h="full" minH={0} display="flex" flexDirection="column" variant="unstyled" isLazy>
        <TabList
        display="flex"
        gap={{ base: 4, md: 7 }}
        flexShrink={0}
        px={{ base: 4, md: 7 }}
        borderBottom="1px solid rgba(92,139,190,.2)"
        overflowX="auto"
        sx={{ scrollbarWidth: "thin" }}
      >
        {["Chaves", "Classificação", "Detalhes"].map((label, index) => <Tab
          key={label}
          flexShrink={0}
          px={1}
          py={4}
          color="#91A8C2"
          borderBottom="2px solid transparent"
          fontSize="sm"
          fontWeight="semibold"
          _selected={{ color: gold, borderColor: gold }}
          _focusVisible={{ boxShadow: "0 0 0 2px #FFD700" }}
        >
          {label}{index === 0 && <Badge ml={2} px={2} color={gold} bg="rgba(255,215,0,.1)" borderRadius="full" fontSize="10px">{bracketRounds.length}</Badge>}
        </Tab>)}
        </TabList>

        <ModalBody p={0} flex="1" minH={0} overflow="hidden">
        <TabPanels h="full">
          <TabPanel h="full" p={{ base: 3, md: 5 }} overflow="hidden">
            {renderBracket()}
          </TabPanel>
          <TabPanel h="full" p={{ base: 4, md: 6 }} overflowY="auto">
            {error ? <Alert status="error" mb={4} borderRadius="12px" bg="rgba(127,29,29,.22)" color="#FDE2E2"><AlertIcon /><AlertDescription>{error}</AlertDescription></Alert> : null}
            <ClassificationPanel registrations={approvedRegistrations} teams={tournamentTeams} matches={classificationMatches} />
          </TabPanel>
          <TabPanel h="full" p={{ base: 4, md: 6 }} overflowY="auto">
            <Stack spacing={5}>
              <Box><Text color="white" fontSize="lg" fontWeight="bold">Detalhes do torneio</Text><Text mt={1} color="#8298B2" fontSize="sm">Informações recebidas nos contratos atuais.</Text></Box>
              {error && <Alert status="error" borderRadius="12px" bg="rgba(127,29,29,.22)" color="#FDE2E2"><AlertIcon /><AlertDescription>{error}</AlertDescription></Alert>}
              <Grid templateColumns={{ base: "1fr", md: "repeat(2, minmax(0, 1fr))" }} gap={4}>
                {[
                  ["Torneio", tournament.description || `Torneio ${tournament.id}`],
                  ["Formato cadastrado", tournament.type || "Não informado pela API"],
                  ["Status", tournament.status || "Não informado pela API"],
                  ["Início", formatDate(tournament.start_date)],
                  ["Encerramento", formatDate(tournament.end_date)],
                  ["Equipes participantes", String(participantCount)],
                  ["Fases eliminatórias", String(bracketRounds.length)],
                  ["Partidas finalizadas", String(completedCount)],
                ].map(([label, value]) => <HStack key={label} align="flex-start" spacing={3} p={4} bg="rgba(3,19,43,.48)" border="1px solid rgba(92,139,190,.23)" borderRadius="12px">
                  <Icon as={FiInfo} mt="2px" color={gold} />
                  <Box><Text color="#8298B2" fontSize="xs">{label}</Text><Text mt={1} color="#E5EDF6" fontSize="sm" fontWeight="semibold">{value}</Text></Box>
                </HStack>)}
              </Grid>
              <Alert status="info" bg="rgba(27,72,117,.22)" border="1px solid rgba(73,133,195,.23)" borderRadius="12px" color="#C8D7E8">
                <AlertIcon color="#75B7F0" />
                <AlertDescription fontSize="sm">O backend atual não fornece um vínculo explícito entre uma partida e a vaga que seu vencedor ocupa na fase seguinte. Os conectores seguem a ordem das partidas dentro de cada rodada, como na visualização pública existente.</AlertDescription>
              </Alert>
            </Stack>
          </TabPanel>
        </TabPanels>
        </ModalBody>
      </Tabs>
    </ModalContent>
  </Modal>;
};

export default FederationBracketModal;
