import React, { useEffect, useState } from "react";
import {
  Box,
  Flex,
  Heading,
  HStack,
  Icon,
  Image,
  Text,
  VStack,
} from "@chakra-ui/react";
import { useParams } from "react-router-dom";
import { FiAward, FiClock, FiRadio } from "react-icons/fi";

const brandBlue = "#006CB5";
const brandLime = "#DDDA10";
const pageBackground = "#07101E";
const cardBackground = "#0C1C2D";

interface Match {
  id: number;
  round_id: number;
  tournament_id: number;
  location?: string;
  scheduled_at: string;
  team1_id: number;
  team2_id: number;
  score_team1: number;
  score_team2: number;
  status: string;
  winner_team_id: number | null;
}

interface Round {
  id: number;
  tournament_id: number;
  order_number: number;
  start_date: string;
  end_date: string;
  status: string;
  matches: Match[];
}

interface Team {
  id: number;
  name: string;
  logo: string;
}

interface Registration {
  tournament_id: number;
  team_id: number;
  approved: boolean;
}

interface MatchCardProps {
  match: {
    team1: string;
    team2: string;
    team1Logo: string;
    team2Logo: string;
    score1: number;
    score2: number;
    team1Won: boolean;
    team2Won: boolean;
    isLive: boolean;
  };
  hasConnectorRight?: boolean;
  hasConnectorLeft?: boolean;
  connectorStep?: number;
  connectorDirection?: "upper" | "lower" | "straight";
}

const Connector = ({
  step,
  direction,
}: {
  step: number;
  direction: "upper" | "lower" | "straight";
}) => {
  const middle = step / 2;

  return (
    <svg
      width="40"
      height={step}
      style={{
        position: "absolute",
        right: "-40px",
        top: "50%",
        transform: "translateY(-50%)",
        overflow: "visible",
        pointerEvents: "none",
      }}
    >
      {direction === "straight" ? (
        <line x1="0" y1={middle} x2="40" y2={middle} stroke="#287FB5" strokeWidth="1.5" />
      ) : (
        <>
          <line x1="0" y1={middle} x2="20" y2={middle} stroke="#287FB5" strokeWidth="1.5" />
          <line
            x1="20"
            y1={middle}
            x2="20"
            y2={direction === "upper" ? step : 0}
            stroke="#287FB5"
            strokeWidth="1.5"
          />
        </>
      )}
    </svg>
  );
};

const TeamRow = ({
  name,
  logo,
  score,
  isLeading,
}: {
  name: string;
  logo: string;
  score: number;
  isLeading: boolean;
}) => (
  <Flex justify="space-between" align="center" minH="36px" gap={2}>
    <Flex align="center" gap={2.5} minW={0} flex={1}>
      <Flex
        align="center"
        justify="center"
        boxSize="30px"
        flexShrink={0}
        borderRadius="full"
        bg="rgba(0,108,181,0.16)"
        border="1px solid"
        borderColor="rgba(91,174,229,0.34)"
        overflow="hidden"
      >
        {logo ? (
          <Image src={logo} alt="" boxSize="100%" objectFit="contain" p="2px" />
        ) : (
          <Text fontSize="xs" fontWeight="bold" color={brandLime}>
            {name.slice(0, 1)}
          </Text>
        )}
      </Flex>
      <Text
        fontSize="sm"
        fontWeight={isLeading ? "bold" : "medium"}
        noOfLines={1}
        color={isLeading ? "white" : "whiteAlpha.800"}
      >
        {name}
      </Text>
    </Flex>
    <Text
      minW="38px"
      textAlign="center"
      fontSize="md"
      fontWeight="extrabold"
      color={isLeading ? "#111820" : "white"}
      bg={isLeading ? brandLime : "rgba(0,108,181,0.18)"}
      border="1px solid"
      borderColor={isLeading ? brandLime : "rgba(91,174,229,0.28)"}
      py={1}
      borderRadius="md"
    >
      {score}
    </Text>
  </Flex>
);

const MatchCard: React.FC<MatchCardProps> = ({
  match,
  hasConnectorRight,
  hasConnectorLeft,
  connectorStep = 144,
  connectorDirection = "straight",
}) => {
  const { team1, team2, team1Logo, team2Logo, score1, score2, isLive } = match;

  return (
    <Box
      bgGradient="linear(145deg, #102943 0%, #0C1C2D 100%)"
      p={3}
      borderRadius="xl"
      position="relative"
      width="260px"
      minHeight="104px"
      border="1px solid"
      borderColor="rgba(91,174,229,0.24)"
      color="white"
      boxShadow="0 10px 28px rgba(0,0,0,0.22)"
      transition="transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease"
      _hover={{
        transform: "translateY(-2px)",
        borderColor: brandBlue,
        boxShadow: "0 14px 34px rgba(0,54,92,0.4)",
      }}
    >
      {isLive && (
        <HStack
          position="absolute"
          top="-11px"
          right={3}
          bg="#6E2030"
          color="red.100"
          px={2.5}
          py={0.5}
          fontWeight="bold"
          fontSize="9px"
          letterSpacing="0.1em"
          borderRadius="full"
          border="1px solid"
          borderColor="rgba(252,129,129,0.5)"
          spacing={1.5}
        >
          <Icon as={FiRadio} />
          AO VIVO
        </HStack>
      )}

      {hasConnectorRight && <Connector step={connectorStep} direction={connectorDirection} />}
      {hasConnectorLeft && (
        <Box
          position="absolute"
          left="-43px"
          top="50%"
          width="43px"
          height="1.5px"
          bg="#287FB5"
        />
      )}

      <VStack align="stretch" spacing={0}>
        <TeamRow name={team1} logo={team1Logo} score={score1} isLeading={match.team1Won} />
        <Box borderTop="1px solid" borderColor="whiteAlpha.100" />
        <TeamRow name={team2} logo={team2Logo} score={score2} isLeading={match.team2Won} />
      </VStack>
    </Box>
  );
};

const MATCH_CARD_HEIGHT = 104;
const INITIAL_MATCH_GAP = 40;

const isX1Format = (format: string) => {
  const normalized = format
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  return /(^|[^a-z0-9])x\s*1([^a-z0-9]|$)/.test(normalized) ||
    /(^|[^a-z0-9])1\s*(?:x|v|vs\.?)\s*1([^a-z0-9]|$)/.test(normalized);
};

const getMatchStatusLabel = (status: string) => {
  const normalized = status.trim().toLocaleUpperCase("pt-BR").replace(/[\s_-]/g, "");
  if (["EMANDAMENTO", "LIVE", "INPROGRESS"].includes(normalized)) return "Em andamento";
  if (["FINALIZADO", "FINALIZADA", "FINISHED", "COMPLETED"].includes(normalized)) return "Finalizada";
  return "Agendada";
};

const getPhaseName = (index: number, totalRounds: number) => {
  const phasesFromFinal = [
    "Final",
    "Semifinal",
    "Quartas de Final",
    "Oitavas de Final",
    "16 avos de Final",
    "32 avos de Final",
  ];
  const roundsUntilFinal = totalRounds - index;
  return phasesFromFinal[roundsUntilFinal - 1] || `Rodada ${index + 1}`;
};

const getRoundPhaseIndex = (round: Round, fallbackIndex: number, zeroBasedOrders: boolean) => {
  const orderNumber = Number(round.order_number);
  if (!Number.isFinite(orderNumber)) return fallbackIndex;
  return Math.max(0, Math.floor(orderNumber) - (zeroBasedOrders ? 0 : 1));
};

const ChampionCard = ({ team }: { team?: Team }) => (
  <Box
    width="260px"
    minHeight="104px"
    p={3}
    bgGradient="linear(145deg, #102943 0%, #0C1C2D 100%)"
    position="relative"
    border="1px solid"
    borderColor="rgba(91,174,229,0.24)"
    borderRadius="xl"
    color="white"
    boxShadow="0 10px 28px rgba(0,0,0,0.22)"
    transition="transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease"
    _hover={{
      transform: "translateY(-2px)",
      borderColor: brandBlue,
      boxShadow: "0 14px 34px rgba(0,54,92,0.4)",
    }}
  >
    <HStack minH="74px" spacing={2.5}>
      <Flex align="center" justify="center" boxSize="30px" flexShrink={0} bg={brandLime} color="#101722" borderRadius="full">
        <Icon as={FiAward} boxSize={4} />
      </Flex>
      {team?.logo ? (
        <Image src={team.logo} alt={team.name} boxSize="30px" objectFit="contain" />
      ) : null}
      <Box minW={0}>
        <Text color="#DDDA10" fontSize="xs" fontWeight="bold" letterSpacing="0.14em" textTransform="uppercase">
          Campeão do torneio
        </Text>
        <Text mt={1} color="white" fontSize="sm" fontWeight="extrabold" noOfLines={1}>
          {team?.name || "Aguardando resultado"}
        </Text>
      </Box>
    </HStack>
  </Box>
);

const Bracket: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const tournamentId = Number(id);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [tournamentType, setTournamentType] = useState("");
  const [registrations, setRegistrations] = useState<Registration[] | null>(null);

  useEffect(() => {
    if (isNaN(tournamentId)) return;

    const fetchData = async () => {
      setTournamentType("");
      setRegistrations(null);
      
      const fetchJson = async (url: string) => {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Falha ao consultar ${url}`);
        return response.json();
      };

      try {
        const [roundRes, teamRes, tournamentRes, registrationRes, matchRes] = await Promise.all([
          fetchJson("https://app-esports-hub-api.onrender.com/api/rounds/active"),
          fetchJson("https://app-esports-hub-api.onrender.com/api/team/active"),
          fetchJson("https://app-esports-hub-api.onrender.com/api/tournaments/active"),
          fetchJson("https://app-esports-hub-api.onrender.com/api/tournament_registrations/active"),
          fetchJson("https://app-esports-hub-api.onrender.com/api/matches/active"),
        ]);

        const activeRounds: Round[] = Array.isArray(roundRes) ? roundRes : [];
        const activeMatches: Match[] = Array.isArray(matchRes) ? matchRes : [];
        const tournamentRounds = activeRounds.filter(
          (round) => Number(round.tournament_id) === tournamentId
        );
        const tournamentMatches = activeMatches.filter(
          (match) => Number(match.tournament_id) === tournamentId
        );
        const matchesByRoundId = new Map<number, Match[]>();
        tournamentMatches.forEach((match) => {
          const roundId = Number(match.round_id);
          const roundMatches = matchesByRoundId.get(roundId) || [];
          roundMatches.push(match);
          matchesByRoundId.set(roundId, roundMatches);
        });

        setRounds(
          tournamentRounds
            .map((round) => ({
              ...round,
              matches: matchesByRoundId.get(Number(round.id)) || [],
            }))
            .sort((a, b) => a.order_number - b.order_number)
        );
        setTeams(Array.isArray(teamRes) ? teamRes : []);
        const tournament = Array.isArray(tournamentRes)
          ? tournamentRes.find((item) => Number(item.id) === tournamentId)
          : null;
        setTournamentType(tournament?.type || "");
        setRegistrations(
          Array.isArray(registrationRes)
            ? registrationRes.filter(
                (registration) => Number(registration.tournament_id) === tournamentId
              )
            : null
        );
      } catch (error) {
        console.error("Erro ao buscar dados:", error);
      }
    };

    fetchData();
  }, [tournamentId]);

  const getTeamInfo = (teamId: number): Team =>
    teams.find((team) => team.id === teamId) || { id: teamId, name: "TBD", logo: "" };

  const orderedRounds = [...rounds].sort((a, b) => a.order_number - b.order_number);
  const allMatches = orderedRounds.flatMap((round) => round.matches);
  const matchedParticipantIds = new Set<number>();
  allMatches.forEach((match) => {
    [match.team1_id, match.team2_id].forEach((teamId) => {
      const normalizedTeamId = Number(teamId);
      if (Number.isFinite(normalizedTeamId) && normalizedTeamId > 0) {
        matchedParticipantIds.add(normalizedTeamId);
      }
    });
  });
  const registeredParticipantIds = new Set<number>(
    (registrations || [])
      .filter((registration) => registration.approved)
      .map((registration) => Number(registration.team_id))
      .filter((teamId) => Number.isFinite(teamId) && teamId > 0)
  );
  const participantIds = new Set<number>();
  matchedParticipantIds.forEach((teamId) => participantIds.add(teamId));
  registeredParticipantIds.forEach((teamId) => participantIds.add(teamId));
  const participantCount = participantIds.size;
  const expectedRoundCount = participantCount > 1
    ? Math.ceil(Math.log2(participantCount))
    : orderedRounds.length;
  const zeroBasedRoundOrders = orderedRounds.some((round) => Number(round.order_number) === 0);
  const decisiveMatchParticipants = allMatches.length === 1
    ? new Set([Number(allMatches[0].team1_id), Number(allMatches[0].team2_id)].filter((teamId) => Number.isFinite(teamId) && teamId > 0))
    : new Set<number>();
  const isX1Mode =
    isX1Format(tournamentType) &&
    participantCount === 2 &&
    allMatches.length === 1 &&
    decisiveMatchParticipants.size === 2;
  const x1Match = isX1Mode ? allMatches[0] : null;

  let matchGap = INITIAL_MATCH_GAP;
  let topOffset = 0;
  const roundsToRender = expectedRoundCount > 0
    ? orderedRounds.filter((round, index) =>
        getRoundPhaseIndex(round, index, zeroBasedRoundOrders) < expectedRoundCount
      )
    : orderedRounds;
  const stageCount = expectedRoundCount || roundsToRender.length;
  let previousPhaseIndex = -1;
  const roundsData = roundsToRender.map((round, index) => {
    const phaseIndex = getRoundPhaseIndex(round, index, zeroBasedRoundOrders);
    const firstTransition = previousPhaseIndex < 0 ? 0 : previousPhaseIndex;
    for (let transition = firstTransition; transition < phaseIndex; transition += 1) {
      topOffset += (MATCH_CARD_HEIGHT + matchGap) / 2;
      matchGap = MATCH_CARD_HEIGHT + matchGap * 2;
    }
    previousPhaseIndex = phaseIndex;

    return {
      ...round,
      phaseIndex,
      name: getPhaseName(phaseIndex, stageCount),
      matchGap,
      topOffset,
      connectorStep: MATCH_CARD_HEIGHT + matchGap,
    };
  });

  const finalRound = roundsData.find((round) => round.name === "Final");
  const finalMatch = finalRound?.matches[finalRound.matches.length - 1];
  const finalWinnerId = finalMatch?.winner_team_id == null ? null : Number(finalMatch.winner_team_id);
  const finalWinner = finalMatch && finalWinnerId !== null &&
    [Number(finalMatch.team1_id), Number(finalMatch.team2_id)].includes(finalWinnerId)
    ? getTeamInfo(finalWinnerId)
    : null;
  const x1WinnerId = x1Match?.winner_team_id == null ? null : Number(x1Match.winner_team_id);
  const x1Winner = x1Match && x1WinnerId !== null &&
    [Number(x1Match.team1_id), Number(x1Match.team2_id)].includes(x1WinnerId)
    ? getTeamInfo(x1WinnerId)
    : null;

  return (
    <Box
      minH="100vh"
      position="relative"
      overflow="hidden"
      bg={pageBackground}
      color="white"
      px={{ base: 4, md: 8, xl: 12 }}
      py={{ base: 7, md: 10 }}
    >
      <Box
        position="absolute"
        top="-180px"
        left="50%"
        transform="translateX(-50%)"
        w="min(1000px, 100vw)"
        h="420px"
        bg="rgba(0,108,181,0.24)"
        filter="blur(100px)"
        pointerEvents="none"
      />
      <Box maxW="1600px" mx="auto" position="relative">
        <Box
          as="header"
          position="relative"
          overflow="hidden"
          mb={{ base: 6, md: 8 }}
          p={{ base: 5, md: 8, xl: 10 }}
          bgGradient="linear(120deg, #071A2C 0%, #0B3154 52%, #064B7A 100%)"
          border="1px solid"
          borderColor="rgba(91,174,229,0.35)"
          borderRadius="2xl"
          boxShadow="0 24px 60px rgba(0,0,0,0.25)"
          _after={{
            content: '""',
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "3px",
            background: `linear-gradient(90deg, ${brandBlue}, ${brandLime})`,
          }}
        >
          <Box
            position="absolute"
            right={{ base: "-80px", md: "8%" }}
            top="-100px"
            w="280px"
            h="280px"
            borderRadius="full"
            bg="rgba(221,218,16,0.08)"
            filter="blur(55px)"
            pointerEvents="none"
          />
        <Flex
          justify="space-between"
          align={{ base: "flex-start", md: "center" }}
          direction={{ base: "column", md: "row" }}
          gap={6}
          position="relative"
        >
          <Box>
            <HStack
              color="#E9E66B"
              spacing={2}
              mb={4}
              px={3.5}
              py={2}
              bg="rgba(221,218,16,0.1)"
              border="1px solid"
              borderColor="rgba(221,218,16,0.32)"
              borderRadius="full"
              w="fit-content"
            >
              <Icon as={FiAward} boxSize={3.5} />
              <Text fontSize="xs" fontWeight="bold" letterSpacing="0.12em" textTransform="uppercase">
                Chaveamento oficial
              </Text>
            </HStack>
            <Heading
              fontSize={{ base: "2xl", md: "4xl" }}
              fontWeight="800"
              letterSpacing="-0.045em"
              lineHeight="1.02"
            >
              Chaveamento do torneio
            </Heading>
            <Box mt={5} w={{ base: "54px", md: "68px" }} h="3px" borderRadius="full" bg={brandLime} />
            <Text mt={4} color="whiteAlpha.800" fontSize={{ base: "sm", md: "md" }} lineHeight="1.8">
              Acompanhe cada confronto até a decisão do título.
            </Text>
          </Box>

          <HStack
            border="1px solid"
            borderColor="rgba(134,203,245,0.34)"
            borderRadius="xl"
            bg="rgba(0,108,181,0.18)"
            px={5}
            py={4}
            spacing={3}
          >
            <Flex align="center" justify="center" boxSize="42px" borderRadius="lg" bg={brandLime} color="#101722">
              <Icon as={FiAward} boxSize={5} />
            </Flex>
            <Box>
              <Text fontSize="10px" color="#A7C9E3" fontWeight="bold" letterSpacing="0.12em">
                FORMATO
              </Text>
              <Text fontSize="sm" fontWeight="semibold">
                {tournamentType || "Eliminação direta"}
              </Text>
            </Box>
          </HStack>
        </Flex>
        </Box>

        <Box
          bg={cardBackground}
          border="1px solid"
          borderColor="rgba(91,174,229,0.24)"
          borderRadius={{ base: "xl", md: "2xl" }}
          borderTop="3px solid"
          borderTopColor={brandBlue}
          boxShadow="0 24px 70px rgba(0,0,0,0.32)"
          overflow="hidden"
        >
          <Flex
            justify="space-between"
            align="center"
            gap={4}
            px={{ base: 5, md: 7 }}
            py={4}
            borderBottom="1px solid"
            borderColor="rgba(91,174,229,0.16)"
          >
            <Box>
              <Text fontSize="xs" color={brandLime} fontWeight="bold" letterSpacing="0.12em" textTransform="uppercase">
                {isX1Mode ? "Confronto decisivo" : "Fases eliminatórias"}
              </Text>
              <Text mt={1} fontSize="sm" color="#A7C9E3">
                {isX1Mode
                  ? "Final X1 em partida única"
                  : `${participantCount > 0 ? `${participantCount} participantes` : "Formato eliminatório"} · ${roundsData.length} fases`}
              </Text>
            </Box>
            {!isX1Mode && (
              <HStack spacing={2} color="#D7EAF6" display={{ base: "none", sm: "flex" }}>
                <Box w="7px" h="7px" borderRadius="full" bg="red.400" boxShadow="0 0 12px rgba(245,101,101,0.7)" />
                <Text fontSize="xs" fontWeight="medium">Partida ao vivo</Text>
              </HStack>
            )}
          </Flex>

          {isX1Mode && x1Match ? (
            <VStack w="full" py={{ base: 7, md: 10 }} px={{ base: 4, md: 8 }} spacing={5}>
              <VStack spacing={2} textAlign="center">
                <Text color={brandLime} fontSize="xs" fontWeight="bold" letterSpacing="0.16em" textTransform="uppercase">
                  X1 · partida decisiva
                </Text>
                <Heading fontSize={{ base: "xl", md: "2xl" }} letterSpacing="-0.03em">
                  Disputa pelo título
                </Heading>
              </VStack>

              <HStack
                w="fit-content"
                mx="auto"
                px={4}
                py={2}
                bg="rgba(0,108,181,0.16)"
                border="1px solid"
                borderColor="rgba(91,174,229,0.28)"
                borderRadius="full"
                color="#D7EAF6"
                spacing={2}
              >
                <Box
                  w="8px"
                  h="8px"
                  borderRadius="full"
                  bg={getMatchStatusLabel(x1Match.status) === "Em andamento" ? "red.400" : getMatchStatusLabel(x1Match.status) === "Finalizada" ? brandLime : brandBlue}
                />
                <Text fontSize="sm" fontWeight="semibold">
                  {getMatchStatusLabel(x1Match.status)}
                </Text>
              </HStack>

              <Flex
                w="full"
                justify="center"
                align="center"
                direction={{ base: "column", lg: "row" }}
                gap={4}
              >
                <MatchCard
                  match={{
                    team1: getTeamInfo(x1Match.team1_id).name,
                    team2: getTeamInfo(x1Match.team2_id).name,
                    team1Logo: getTeamInfo(x1Match.team1_id).logo,
                    team2Logo: getTeamInfo(x1Match.team2_id).logo,
                    score1: x1Match.score_team1,
                    score2: x1Match.score_team2,
                    team1Won: x1Match.winner_team_id != null && Number(x1Match.winner_team_id) === Number(x1Match.team1_id),
                    team2Won: x1Match.winner_team_id != null && Number(x1Match.winner_team_id) === Number(x1Match.team2_id),
                    isLive: false,
                  }}
                />
                <ChampionCard team={x1Winner || undefined} />
              </Flex>

            </VStack>
          ) : (
          <Box
            overflowX="auto"
            overflowY="hidden"
            py={{ base: 5, md: 8 }}
            sx={{
              scrollbarColor: `${brandBlue} transparent`,
              scrollbarWidth: "thin",
              "&::-webkit-scrollbar": { height: "8px" },
              "&::-webkit-scrollbar-thumb": { background: brandBlue, borderRadius: "8px" },
              "&::-webkit-scrollbar-track": { background: "transparent" },
            }}
          >
            <Flex
              direction="row"
              justify="center"
              align="flex-start"
              wrap="nowrap"
              gap={{ base: 8, xl: 12 }}
              px={{ base: 5, md: 8 }}
              minW="max-content"
            >
              {roundsData.length === 0 ? (
                <VStack minW="260px" py={8} color="#A7C9E3" spacing={3}>
                  <Icon as={FiClock} color={brandLime} boxSize={5} />
                  <Text fontSize="sm">As fases do torneio ainda não foram cadastradas.</Text>
                </VStack>
              ) : (
                roundsData.map((round, colIndex) => {
                  const previousRoundHasMatches =
                    colIndex > 0 &&
                    roundsData[colIndex - 1].phaseIndex === round.phaseIndex - 1 &&
                    roundsData[colIndex - 1].matches.length > 0;
                  const nextRoundHasMatches =
                    colIndex < roundsData.length - 1 &&
                    roundsData[colIndex + 1].phaseIndex === round.phaseIndex + 1 &&
                    roundsData[colIndex + 1].matches.length > 0;

                  return (
                    <VStack
                      key={round.id}
                      spacing={0}
                      position="relative"
                      minW="260px"
                      align="center"
                      bg="rgba(0,108,181,0.055)"
                      border="1px solid"
                      borderColor="rgba(91,174,229,0.16)"
                      borderRadius="xl"
                      p={4}
                    >
                      <HStack w="full" minH="34px" spacing={3} mb={1}>
                        <Flex
                          align="center"
                          justify="center"
                          boxSize="28px"
                          borderRadius="lg"
                          bg={brandLime}
                          border="1px solid"
                          borderColor={brandLime}
                          color="#101722"
                          fontSize="xs"
                          fontWeight="bold"
                        >
                          {String(round.order_number).padStart(2, "0")}
                        </Flex>
                        <Text color="#EAF2FA" fontWeight="bold" fontSize="sm" letterSpacing="0.02em" textTransform="uppercase">
                          {round.name}
                        </Text>
                      </HStack>

                      {round.matches.length === 0 ? (
                        <Box
                          mt={round.topOffset}
                          w="260px"
                          minH="104px"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                          p={4}
                          border="1px dashed"
                          borderColor="rgba(91,174,229,0.28)"
                          borderRadius="xl"
                          color="#A7C9E3"
                          textAlign="center"
                          fontSize="sm"
                        >
                          Aguardando confrontos desta fase
                        </Box>
                      ) : (
                        <VStack
                          align="stretch"
                          spacing={`${round.matchGap}px`}
                          mt={`${round.topOffset}px`}
                          w="260px"
                        >
                          {round.matches.map((match, rowIndex) => {
                            const team1 = getTeamInfo(match.team1_id);
                            const team2 = getTeamInfo(match.team2_id);
                            const isPairedMatch = rowIndex % 2 === 0
                              ? rowIndex + 1 < round.matches.length
                              : rowIndex > 0;
                            const connectorDirection = !isPairedMatch
                              ? "straight"
                              : rowIndex % 2 === 0
                                ? "upper"
                                : "lower";

                            return (
                              <MatchCard
                                key={match.id}
                                match={{
                                  team1: team1.name,
                                  team2: team2.name,
                                  team1Logo: team1.logo,
                                  team2Logo: team2.logo,
                                  score1: match.score_team1,
                                  score2: match.score_team2,
                                  team1Won: match.winner_team_id != null && Number(match.winner_team_id) === Number(team1.id),
                                  team2Won: match.winner_team_id != null && Number(match.winner_team_id) === Number(team2.id),
                                  isLive: match.status === "EM_ANDAMENTO",
                                }}
                                hasConnectorRight={nextRoundHasMatches}
                                hasConnectorLeft={previousRoundHasMatches}
                                connectorStep={round.connectorStep}
                                connectorDirection={connectorDirection}
                              />
                            );
                          })}
                        </VStack>
                      )}
                    </VStack>
                  );
                })
              )}
              {!isX1Mode && allMatches.length > 0 && finalRound && (
                <VStack
                  key="champion-column"
                  spacing={0}
                  position="relative"
                  minW="260px"
                  align="center"
                  bg="rgba(0,108,181,0.055)"
                  border="1px solid"
                  borderColor="rgba(91,174,229,0.16)"
                  borderRadius="xl"
                  p={4}
                >
                  <HStack w="full" minH="34px" spacing={3} mb={1}>
                    <Flex
                      align="center"
                      justify="center"
                      boxSize="28px"
                      borderRadius="lg"
                      bg={brandLime}
                      color="#101722"
                    >
                      <Icon as={FiAward} boxSize={4} />
                    </Flex>
                    <Text color="#EAF2FA" fontWeight="bold" fontSize="sm" letterSpacing="0.02em" textTransform="uppercase">
                      Campeão
                    </Text>
                  </HStack>
                  <Box mt={`${finalRound.topOffset}px`}>
                    <ChampionCard team={finalWinner || undefined} />
                  </Box>
                </VStack>
              )}
            </Flex>
          </Box>
          )}
        </Box>

        <Text mt={5} px={1} fontSize="xs" color="#A7C9E3">
          Confrontos sem equipes definidas aparecem como aguardando confronto.
        </Text>
      </Box>
    </Box>
  );
};

export default Bracket;
