import { apiFetch } from '../../API';
import React, { useEffect, useState } from "react";
import {
  Alert,
  AlertIcon,
  Box,
  Flex,
  Heading,
  HStack,
  Icon,
  Image,
  Spinner,
  Text,
  VStack,
} from "@chakra-ui/react";
import { useParams } from "react-router-dom";
import { FiAward, FiClock, FiRadio } from "react-icons/fi";

const colors = {
  blue: "#0878C2",
  lime: "#E4DD28",
  page: "#07111F",
  panel: "#0B1C2D",
  border: "rgba(110, 176, 218, 0.22)",
  muted: "#9CB7CC",
};

interface Match {
  id: number;
  round_id: number;
  tournament_id: number;
  scheduled_at?: string;
  team1_id: number | null;
  team2_id: number | null;
  score_team1?: number | null;
  score_team2?: number | null;
  status?: string;
  winner_team_id?: number | null;
}

interface Round {
  id: number;
  tournament_id: number;
  order_number: number;
  start_date?: string;
  end_date?: string;
  status?: string;
  name?: string;
  label?: string;
  matches: Match[];
}

interface Team {
  id: number;
  name: string;
  logo?: string | null;
}

interface Registration {
  tournament_id: number;
  team_id: number;
  approved: boolean | string;
}

interface DuelSide {
  team: Team;
  score: number | null;
  isWinner: boolean;
}

const getId = (value: number | string | null | undefined): number | null => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

const getStatusToken = (status?: string) =>
  (status || "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[\s_-]/g, "");

const isFinished = (status?: string) =>
  ["FINALIZADO", "FINALIZADA", "FINISHED", "COMPLETED", "ENCERRADO", "ENCERRADA"].includes(
    getStatusToken(status)
  );

const getStatusInfo = (status?: string, hasMatch = true) => {
  if (!hasMatch) {
    return { label: "Aguardando confronto", color: "#89A3B7", live: false };
  }

  const token = getStatusToken(status);
  if (["EMANDAMENTO", "LIVE", "INPROGRESS"].includes(token)) {
    return { label: "Em andamento", color: "#FF6878", live: true };
  }
  if (isFinished(status)) {
    return { label: "Finalizada", color: colors.lime, live: false };
  }
  if (["CANCELADO", "CANCELADA", "CANCELED", "CANCELLED"].includes(token)) {
    return { label: "Cancelada", color: "#94A3B8", live: false };
  }
  if (["AGENDADO", "AGENDADA", "SCHEDULED"].includes(token)) {
    return { label: "Agendada", color: colors.blue, live: false };
  }

  return { label: status?.trim() || "Aguardando", color: colors.blue, live: false };
};

const getMatchWinnerId = (match?: Match): number | null => {
  if (!match) return null;

  const winnerId = getId(match.winner_team_id);
  const team1Id = getId(match.team1_id);
  const team2Id = getId(match.team2_id);

  return winnerId && (winnerId === team1Id || winnerId === team2Id) ? winnerId : null;
};

const getConfirmedWinnerId = (match?: Match): number | null =>
  match && isFinished(match.status) ? getMatchWinnerId(match) : null;

const getScoreLabel = (score?: number | null) =>
  score != null && Number.isFinite(Number(score)) ? String(score) : "—";

const getTeamInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase() || "?";

type TeamMarkSize = number | { base: number; md: number };

const TeamMark = ({ team, size }: { team: Team; size: TeamMarkSize }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const hasLogo = Boolean(team.logo && !imageFailed);
  const desktopSize = typeof size === "number" ? size : size.md;
  const responsiveSize =
    typeof size === "number"
      ? size
      : { base: size.base + "px", md: size.md + "px" };

  return (
    <Flex
      align="center"
      justify="center"
      boxSize={responsiveSize}
      flexShrink={0}
      p="3px"
      borderRadius="full"
      bgGradient="linear(145deg, rgba(126,202,244,0.92), rgba(8,120,194,0.54) 48%, rgba(228,221,40,0.7))"
      boxShadow="0 0 30px rgba(8,120,194,0.22), 0 12px 32px rgba(0,0,0,0.36)"
    >
      <Flex
        align="center"
        justify="center"
        boxSize="full"
        borderRadius="full"
        bgGradient="linear(145deg, #102A43, #071421)"
        border="1px solid rgba(7,18,31,0.9)"
        overflow="hidden"
      >
        {hasLogo ? (
          <Image
            src={team.logo || undefined}
            alt={"Escudo de " + team.name}
            boxSize="100%"
            objectFit="contain"
            p={desktopSize > 50 ? { base: 1, md: 2 } : 1}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <Text
            color={colors.lime}
            fontSize={desktopSize > 50 ? { base: "lg", md: "2xl" } : "xs"}
            fontWeight="extrabold"
          >
            {getTeamInitials(team.name)}
          </Text>
        )}
      </Flex>
    </Flex>
  );
};
const StatusPill = ({ status, hasMatch = true }: { status?: string; hasMatch?: boolean }) => {
  const info = getStatusInfo(status, hasMatch);
  const emphasisColor = info.live ? "#FF6878" : info.color;

  return (
    <HStack
      spacing={2}
      px={3.5}
      py={2}
      bg={
        info.live
          ? "linear-gradient(110deg, rgba(255,104,120,0.18), rgba(123,37,57,0.16))"
          : "linear-gradient(110deg, rgba(255,255,255,0.065), rgba(8,120,194,0.08))"
      }
      border="1px solid"
      borderColor={info.live ? "rgba(255,104,120,0.42)" : "rgba(154,190,216,0.22)"}
      borderRadius="full"
      color="#EAF3FA"
      w="fit-content"
      boxShadow={info.live ? "0 0 22px rgba(255,104,120,0.1)" : "inset 0 1px 0 rgba(255,255,255,0.05)"}
      backdropFilter="blur(12px)"
    >
      <Flex
        position="relative"
        align="center"
        justify="center"
        boxSize="9px"
        borderRadius="full"
        bg={emphasisColor}
        boxShadow={"0 0 12px " + emphasisColor}
      >
        {info.live && (
          <Box
            position="absolute"
            inset="-4px"
            border="1px solid rgba(255,104,120,0.48)"
            borderRadius="full"
          />
        )}
      </Flex>
      {info.live && <Icon as={FiRadio} color={emphasisColor} boxSize={3.5} />}
      <Text color={info.live ? "#FFE5E8" : "#E5EFF7"} fontSize="10px" fontWeight="bold" letterSpacing="0.1em">
        {info.label.toLocaleUpperCase("pt-BR")}
      </Text>
    </HStack>
  );
};
const MatchTeamRow = ({
  team,
  score,
  isWinner,
}: {
  team: Team;
  score?: number | null;
  isWinner: boolean;
}) => (
  <Flex
    align="center"
    justify="space-between"
    gap={2}
    minH="43px"
    px={2}
    borderRadius="lg"
    bg={isWinner ? "rgba(228, 221, 40, 0.09)" : "transparent"}
    borderLeft="2px solid"
    borderLeftColor={isWinner ? colors.lime : "transparent"}
  >
    <HStack spacing={2.5} minW={0} flex={1}>
      <TeamMark team={team} size={30} />
      <Box minW={0}>
        <Text
          color={isWinner ? "white" : "#DCE8F1"}
          fontSize="sm"
          fontWeight={isWinner ? "bold" : "medium"}
          noOfLines={1}
          title={team.name}
        >
          {team.name}
        </Text>
        {isWinner && (
          <Text color={colors.lime} fontSize="9px" fontWeight="bold" letterSpacing="0.12em">
            VENCEDOR
          </Text>
        )}
      </Box>
    </HStack>
    <Text
      minW="38px"
      textAlign="center"
      py={1}
      borderRadius="md"
      bg={isWinner ? colors.lime : "rgba(8, 120, 194, 0.18)"}
      border="1px solid"
      borderColor={isWinner ? colors.lime : "rgba(123, 192, 232, 0.2)"}
      color={isWinner ? "#111820" : "white"}
      fontSize="md"
      fontWeight="extrabold"
    >
      {getScoreLabel(score)}
    </Text>
  </Flex>
);

const MatchCard = ({
  match,
  team1,
  team2,
  isFinal,
}: {
  match: Match;
  team1: Team;
  team2: Team;
  isFinal: boolean;
}) => {
  const winnerId = getMatchWinnerId(match);
  const team1Won = winnerId != null && winnerId === getId(match.team1_id);
  const team2Won = winnerId != null && winnerId === getId(match.team2_id);
  const statusInfo = getStatusInfo(match.status);

  return (
    <Box
      position="relative"
      zIndex={1}
      w="264px"
      h="142px"
      p={2.5}
      bgGradient={
        isFinal
          ? "linear(145deg, rgba(59,54,17,0.72), #10263B 70%)"
          : "linear(145deg, #102943, #0B1C2D)"
      }
      border="1px solid"
      borderColor={isFinal ? "rgba(228,221,40,0.52)" : colors.border}
      borderRadius="xl"
      color="white"
      boxShadow={isFinal ? "0 10px 30px rgba(228,221,40,0.08)" : "0 8px 26px rgba(0,0,0,0.2)"}
      transition="transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease"
      _hover={{
        transform: "translateY(-2px)",
        borderColor: isFinal ? colors.lime : colors.blue,
        boxShadow: "0 14px 34px rgba(0,54,92,0.34)",
      }}
    >
      <VStack align="stretch" spacing={0}>
        <MatchTeamRow team={team1} score={match.score_team1} isWinner={team1Won} />
        <Box mx={2} borderTop="1px solid rgba(255,255,255,0.08)" />
        <MatchTeamRow team={team2} score={match.score_team2} isWinner={team2Won} />
        <Flex align="center" justify="space-between" pt={1.5} px={2}>
          <HStack spacing={1.5}>
            <Box
              boxSize="6px"
              borderRadius="full"
              bg={statusInfo.color}
              boxShadow={statusInfo.live ? "0 0 10px " + statusInfo.color : "none"}
            />
            {statusInfo.live && <Icon as={FiRadio} color={statusInfo.color} boxSize={3} />}
            <Text color="#B8CBD9" fontSize="10px" fontWeight="semibold">
              {statusInfo.label}
            </Text>
          </HStack>
          {isFinal && (
            <HStack spacing={1} color={colors.lime}>
              <Icon as={FiAward} boxSize={3} />
              <Text fontSize="9px" fontWeight="bold" letterSpacing="0.1em">
                FINAL
              </Text>
            </HStack>
          )}
        </Flex>
      </VStack>
    </Box>
  );
};

const ChampionBanner = ({ team }: { team: Team }) => (
  <Flex
    align="center"
    justify="center"
    gap={4}
    mt={6}
    p={{ base: 4, md: 5 }}
    bgGradient="linear(105deg, rgba(228,221,40,0.14), rgba(8,120,194,0.12))"
    border="1px solid rgba(228,221,40,0.36)"
    borderRadius="2xl"
    boxShadow="0 12px 36px rgba(0,0,0,0.18)"
  >
    <Flex
      align="center"
      justify="center"
      boxSize={{ base: "42px", md: "50px" }}
      flexShrink={0}
      borderRadius="xl"
      bg={colors.lime}
      color="#111820"
    >
      <Icon as={FiAward} boxSize={{ base: 5, md: 6 }} />
    </Flex>
    {team.logo ? <TeamMark team={team} size={42} /> : null}
    <Box minW={0}>
      <Text color={colors.lime} fontSize="10px" fontWeight="bold" letterSpacing="0.16em">
        CAMPEÃO DO TORNEIO
      </Text>
      <Text mt={1} color="white" fontSize={{ base: "md", md: "lg" }} fontWeight="extrabold" noOfLines={1}>
        {team.name}
      </Text>
    </Box>
  </Flex>
);

const DuelSidePanel = ({ side }: { side: DuelSide }) => (
  <VStack
    flex={1}
    minW={0}
    spacing={{ base: 2, md: 4 }}
    py={{ base: 3, md: 6 }}
    px={{ base: 1, md: 5 }}
    textAlign="center"
    backgroundImage={
      side.isWinner
        ? "radial-gradient(ellipse at 50% 0%, rgba(228,221,40,0.18), transparent 60%), linear-gradient(145deg, rgba(34,44,37,0.62), rgba(8,20,34,0.72))"
        : "radial-gradient(ellipse at 50% 0%, rgba(8,120,194,0.22), transparent 62%), linear-gradient(145deg, rgba(25,57,82,0.48), rgba(8,20,34,0.76))"
    }
    border="1px solid"
    borderColor={side.isWinner ? "rgba(228,221,40,0.32)" : "rgba(110,176,218,0.15)"}
    borderRadius="2xl"
    boxShadow={side.isWinner ? "0 18px 46px rgba(0,0,0,0.3), 0 0 34px rgba(228,221,40,0.08), inset 0 1px 0 rgba(255,255,255,0.07)" : "0 18px 46px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.07)"}
    backdropFilter="blur(14px)"
    transition="transform 220ms ease, border-color 220ms ease, box-shadow 220ms ease"
    _hover={{
      transform: "translateY(-3px)",
      borderColor: side.isWinner ? "rgba(228,221,40,0.58)" : "rgba(111,179,222,0.4)",
      boxShadow: "0 24px 50px rgba(0,0,0,0.38), 0 0 28px rgba(8,120,194,0.12)",
    }}
  >
    <TeamMark team={side.team} size={{ base: 70, md: 120 }} />
    <Box minW={0} w="full">
      <Text
        color={side.isWinner ? colors.lime : "white"}
        fontSize={{ base: "xs", sm: "sm", md: "xl" }}
        fontWeight="bold"
        noOfLines={2}
        title={side.team.name}
        minH={{ base: "36px", md: "56px" }}
        display="flex"
        alignItems="center"
        justifyContent="center"
        overflowWrap="anywhere"
      >
        {side.team.name}
      </Text>
    </Box>
    {side.isWinner && (
      <HStack color={colors.lime} spacing={1.5}>
        <Icon as={FiAward} boxSize={3.5} />
        <Text fontSize="10px" fontWeight="bold" letterSpacing="0.14em">
          VENCEDOR
        </Text>
      </HStack>
    )}
  </VStack>
);

const X1Duel = ({
  sides,
  match,
  champion,
}: {
  sides: [DuelSide, DuelSide];
  match: Match | null;
  champion: Team | null;
}) => (
  <Box
    p={{ base: 2, sm: 4, md: 8, xl: 10 }}
    backgroundImage="radial-gradient(ellipse at 50% 0%, rgba(8,120,194,0.19), transparent 48%), linear-gradient(145deg, rgba(13,34,55,0.96) 0%, rgba(7,19,33,0.98) 56%, rgba(11,32,51,0.96) 100%)"
    border="1px solid"
    borderColor="rgba(118,188,232,0.34)"
    borderTop="3px solid"
    borderTopColor={colors.lime}
    borderRadius={{ base: "xl", md: "2xl" }}
    boxShadow="0 32px 90px rgba(0,0,0,0.44), 0 0 54px rgba(8,120,194,0.09), inset 0 1px 0 rgba(255,255,255,0.065)"
    backdropFilter="blur(18px)"
    position="relative"
    overflow="hidden"
  >
    <Box
      position="absolute"
      inset={0}
      bg="radial-gradient(ellipse at 50% 0%, rgba(8,120,194,0.17), transparent 52%), radial-gradient(ellipse at 100% 100%, rgba(228,221,40,0.045), transparent 30%)"
      pointerEvents="none"
    />
    <Flex
      position="relative"
      align={{ base: "flex-start", sm: "center" }}
      justify="space-between"
      direction={{ base: "column", sm: "row" }}
      gap={4}
      pb={5}
      borderBottom="1px solid rgba(154,190,216,0.12)"
    >
      <Box>
        <Text color={colors.lime} fontSize="xs" fontWeight="bold" letterSpacing="0.16em">
          CONFRONTO PRINCIPAL
        </Text>
        <Heading mt={1} color="white" fontSize={{ base: "lg", md: "xl" }} letterSpacing="-0.03em">
          Disputa em X1
        </Heading>
      </Box>
      <StatusPill status={match?.status} hasMatch={Boolean(match)} />
    </Flex>

    <Flex
      position="relative"
      align="center"
      justify="center"
      gap={{ base: 1, md: 5, xl: 8 }}
      py={{ base: 5, md: 8 }}
    >
      <DuelSidePanel side={sides[0]} />
      <VStack
        flexShrink={0}
        w={{ base: "88px", sm: "112px", md: "190px" }}
        minH={{ base: "84px", md: "132px" }}
        justify="center"
        spacing={{ base: 1, md: 2 }}
        px={{ base: 1, md: 4 }}
        backgroundImage="radial-gradient(ellipse at 50% 0%, rgba(8,120,194,0.24), transparent 65%), linear-gradient(145deg, rgba(6,16,28,0.98), rgba(14,38,58,0.96))"
        border="1px solid rgba(228,221,40,0.4)"
        borderRadius={{ base: "xl", md: "2xl" }}
        boxShadow="0 14px 36px rgba(0,0,0,0.34), inset 0 1px 0 rgba(255,255,255,0.06)"
      >
        <HStack w="full" spacing={2}>
          <Box flex={1} h="1px" bgGradient="linear(to-r, transparent, rgba(110,176,218,0.48))" />
          <Text color={colors.lime} fontSize="9px" fontWeight="bold" letterSpacing="0.2em">
            PLACAR
          </Text>
          <Box flex={1} h="1px" bgGradient="linear(to-l, transparent, rgba(110,176,218,0.48))" />
        </HStack>
        <HStack justify="center" spacing={{ base: 1, md: 3 }} w="full">
          <Text
            color={sides[0].isWinner ? colors.lime : "white"}
            fontSize={{ base: "2xl", sm: "3xl", md: "5xl" }}
            fontWeight="black"
            lineHeight={1}
            sx={{ fontVariantNumeric: "tabular-nums" }}
          >
            {getScoreLabel(sides[0].score)}
          </Text>
          <Text color={colors.lime}
            fontSize={{ base: "lg", md: "3xl" }}
            fontWeight="light"
            textShadow="0 0 18px rgba(228,221,40,0.25)"
          >
            :
          </Text>
          <Text
            color={sides[1].isWinner ? colors.lime : "white"}
            fontSize={{ base: "2xl", sm: "3xl", md: "5xl" }}
            fontWeight="black"
            lineHeight={1}
            sx={{ fontVariantNumeric: "tabular-nums" }}
          >
            {getScoreLabel(sides[1].score)}
          </Text>
        </HStack>
      </VStack>
      <DuelSidePanel side={sides[1]} />
    </Flex>
    {!match && (
      <Text position="relative" color={colors.muted} textAlign="center" fontSize="sm">
        O duelo ainda não foi cadastrado. Os participantes já confirmados estão acima.
      </Text>
    )}
    {champion && <ChampionBanner team={champion} />}
  </Box>
);

const phaseNameForRoundCount = (roundsUntilFinal: number) => {
  const names: Record<number, string> = {
    1: "Final",
    2: "Semifinal",
    3: "Quartas de final",
    4: "Oitavas de final",
    5: "16 avos de final",
    6: "32 avos de final",
    7: "64 avos de final",
  };
  return names[roundsUntilFinal] || "Fase eliminatória";
};

const getPhaseNames = (participantCount: number, stageCount: number) => {
  const isPowerOfTwo =
    participantCount > 0 && Number.isInteger(Math.log2(participantCount));
  const hasPreliminaryStage = participantCount > 2 && !isPowerOfTwo;
  const names: string[] = [];

  if (hasPreliminaryStage && stageCount > 0) {
    names.push("Fase inicial");
  }

  const eliminatoryStages = stageCount - names.length;
  for (let index = 0; index < eliminatoryStages; index += 1) {
    names.push(phaseNameForRoundCount(eliminatoryStages - index));
  }

  return names;
};

const BracketBoard = ({
  rounds,
  participantCount,
  champion,
  getTeamInfo,
}: {
  rounds: Round[];
  participantCount: number;
  champion: Team | null;
  getTeamInfo: (teamId: number | null) => Team;
}) => {
  const expectedStages =
    participantCount > 1 ? Math.ceil(Math.log2(participantCount)) : rounds.length;
  const phaseNames = getPhaseNames(participantCount, Math.max(expectedStages, rounds.length));
  const cardWidth = 264;
  const cardHeight = 142;
  const columnGap = 64;
  const boardPadding = 20;
  const contentTop = 68;
  const rowGap = 30;
  const rowStride = cardHeight + rowGap;
  const stageCount = Math.max(1, rounds.length);

  const boardSlots = Math.max(
    Math.pow(2, stageCount - 1),
    ...rounds.map((round, roundIndex) => round.matches.length * Math.pow(2, roundIndex)),
    1
  );
  const boardHeight = contentTop + cardHeight + (boardSlots - 1) * rowStride + 28;
  const boardWidth =
    boardPadding * 2 + rounds.length * cardWidth + Math.max(0, rounds.length - 1) * columnGap;

  const columnLeft = (index: number) => boardPadding + index * (cardWidth + columnGap);
  const matchCenter = (roundIndex: number, matchIndex: number) =>
    contentTop +
    cardHeight / 2 +
    ((Math.pow(2, roundIndex) - 1) * rowStride) / 2 +
    matchIndex * rowStride * Math.pow(2, roundIndex);

  const connectorPaths: string[] = [];
  rounds.slice(1).forEach((round, nextRoundOffset) => {
    const nextRoundIndex = nextRoundOffset + 1;
    const previousRound = rounds[nextRoundIndex - 1];

    round.matches.forEach((_match, nextMatchIndex) => {
      const firstSourceIndex = nextMatchIndex * 2;
      const sourceIndexes = [firstSourceIndex, firstSourceIndex + 1].filter(
        (sourceIndex) => sourceIndex < previousRound.matches.length
      );
      if (sourceIndexes.length === 0) return;

      const startX = columnLeft(nextRoundIndex - 1) + cardWidth;
      const branchX = startX + columnGap / 2;
      const endX = columnLeft(nextRoundIndex);
      const targetY = matchCenter(nextRoundIndex, nextMatchIndex);
      const sourceCenters = sourceIndexes.map((sourceIndex) =>
        matchCenter(nextRoundIndex - 1, sourceIndex)
      );
      const pathParts = sourceCenters.map(
        (sourceY) => "M " + startX + " " + sourceY + " H " + branchX
      );
      if (sourceCenters.length === 2) {
        pathParts.push("M " + branchX + " " + sourceCenters[0] + " V " + sourceCenters[1]);
      }
      pathParts.push("M " + branchX + " " + targetY + " H " + endX);
      connectorPaths.push(pathParts.join(" "));
    });
  });

  if (rounds.length === 0) {
    return (
      <Flex
        direction="column"
        align="center"
        justify="center"
        minH="220px"
        px={5}
        textAlign="center"
      >
        <Icon as={FiClock} color={colors.lime} boxSize={6} />
        <Text mt={3} color="white" fontWeight="semibold">
          As fases do torneio ainda não foram cadastradas.
        </Text>
        <Text mt={1} color={colors.muted} fontSize="sm">
          O chaveamento será exibido assim que as rodadas forem criadas.
        </Text>
      </Flex>
    );
  }

  return (
    <Box
      overflowX="auto"
      overflowY="hidden"
      py={3}
      sx={{
        scrollbarColor: colors.blue + " transparent",
        scrollbarWidth: "thin",
        "&::-webkit-scrollbar": { height: "8px" },
        "&::-webkit-scrollbar-thumb": { background: colors.blue, borderRadius: "8px" },
        "&::-webkit-scrollbar-track": { background: "transparent" },
      }}
    >
      <Box position="relative" minW={boardWidth + "px"} h={boardHeight + "px"}>
        <svg
          aria-hidden="true"
          width={boardWidth}
          height={boardHeight}
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 0,
            overflow: "visible",
            pointerEvents: "none",
          }}
        >
          {connectorPaths.map((path, index) => (
            <path
              key={index}
              d={path}
              fill="none"
              stroke="rgba(68, 145, 195, 0.58)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>

        {rounds.map((round, roundIndex) => {
          const providedName = round.name?.trim() || round.label?.trim();
          const phaseName = providedName || phaseNames[roundIndex] || "Rodada " + (roundIndex + 1);

          return (
            <Box
              key={round.id}
              position="absolute"
              top={0}
              left={columnLeft(roundIndex) + "px"}
              w={cardWidth + "px"}
              h="full"
            >
              <HStack
                position="absolute"
                top="10px"
                left={0}
                right={0}
                h="42px"
                px={3}
                bg="rgba(10, 30, 48, 0.92)"
                border="1px solid rgba(110,176,218,0.16)"
                borderRadius="lg"
                spacing={3}
              >
                <Flex
                  align="center"
                  justify="center"
                  boxSize="27px"
                  flexShrink={0}
                  bg={roundIndex === rounds.length - 1 ? colors.lime : "rgba(8,120,194,0.2)"}
                  color={roundIndex === rounds.length - 1 ? "#111820" : "#CFE6F5"}
                  borderRadius="md"
                  fontSize="10px"
                  fontWeight="bold"
                >
                  {String(round.order_number).padStart(2, "0")}
                </Flex>
                <Text
                  color={roundIndex === rounds.length - 1 ? colors.lime : "#EAF2FA"}
                  fontSize="xs"
                  fontWeight="bold"
                  letterSpacing="0.045em"
                  textTransform="uppercase"
                  noOfLines={1}
                >
                  {phaseName}
                </Text>
              </HStack>

              {round.matches.length > 0 ? (
                round.matches.map((match, matchIndex) => (
                  <Box
                    key={match.id}
                    position="absolute"
                    left={0}
                    top={matchCenter(roundIndex, matchIndex) - cardHeight / 2 + "px"}
                  >
                    <MatchCard
                      match={match}
                      team1={getTeamInfo(match.team1_id)}
                      team2={getTeamInfo(match.team2_id)}
                      isFinal={roundIndex === rounds.length - 1}
                    />
                  </Box>
                ))
              ) : (
                <Flex
                  position="absolute"
                  left={0}
                  top={matchCenter(roundIndex, 0) - cardHeight / 2 + "px"}
                  align="center"
                  justify="center"
                  w={cardWidth + "px"}
                  h={cardHeight + "px"}
                  p={4}
                  border="1px dashed rgba(110,176,218,0.3)"
                  borderRadius="xl"
                  color={colors.muted}
                  textAlign="center"
                  fontSize="sm"
                >
                  Partidas ainda não cadastradas nesta fase
                </Flex>
              )}
            </Box>
          );
        })}
      </Box>

      {champion && (
        <Box maxW="620px" mx="auto" px={{ base: 4, md: 6 }}>
          <ChampionBanner team={champion} />
        </Box>
      )}
    </Box>
  );
};

const Bracket: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const tournamentId = Number(id);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchJson = async (url: string): Promise<unknown> => {
      const response = await apiFetch(url);
      if (!response.ok) throw new Error("Falha ao consultar " + url);
      return response.json();
    };

    const fetchData = async () => {
      if (!Number.isFinite(tournamentId)) {
        setLoadError("O identificador do torneio é inválido.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError("");

      try {
        const apiRoot = "/api/";
        const [
          roundResponse,
          teamResponse,
          registrationResponse,
          matchResponse,
        ] = await Promise.all([
          fetchJson(apiRoot + "rounds/active"),
          fetchJson(apiRoot + "team/active"),
          fetchJson(apiRoot + "tournament_registrations/active"),
          fetchJson(apiRoot + "matches/active"),
        ]);

        if (cancelled) return;

        const activeRounds = Array.isArray(roundResponse) ? (roundResponse as Round[]) : [];
        const activeMatches = Array.isArray(matchResponse) ? (matchResponse as Match[]) : [];
        const activeTeams = Array.isArray(teamResponse) ? (teamResponse as Team[]) : [];
        const activeRegistrations = Array.isArray(registrationResponse)
          ? (registrationResponse as Registration[])
          : [];

        const tournamentRounds = activeRounds.filter(
          (round) => Number(round.tournament_id) === tournamentId
        );
        const tournamentMatches = activeMatches.filter(
          (match) => Number(match.tournament_id) === tournamentId
        );
        const matchesByRoundId = new Map<number, Match[]>();

        tournamentMatches.forEach((match) => {
          const roundId = Number(match.round_id);
          const matchesForRound = matchesByRoundId.get(roundId) || [];
          matchesForRound.push(match);
          matchesByRoundId.set(roundId, matchesForRound);
        });

        const roundsWithMatches = tournamentRounds
          .map((round) => ({
            ...round,
            matches: matchesByRoundId.get(Number(round.id)) || [],
          }))
          .sort((first, second) => Number(first.order_number) - Number(second.order_number));

        setRounds(roundsWithMatches);
        setTeams(activeTeams);
        setRegistrations(
          activeRegistrations.filter(
            (registration) => Number(registration.tournament_id) === tournamentId
          )
        );
      } catch (error) {
        console.error("Erro ao buscar dados do chaveamento:", error);
        if (!cancelled) {
          setLoadError("Não foi possível carregar os dados do torneio. Tente novamente mais tarde.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [tournamentId]);

  const getTeamInfo = (teamId: number | null): Team => {
    const validId = getId(teamId);
    if (validId == null) {
      return { id: 0, name: "A definir", logo: "" };
    }
    const team = teams.find((candidate) => Number(candidate.id) === validId);
    return team
      ? { ...team, id: validId, name: team.name?.trim() || "A definir" }
      : { id: validId, name: "A definir", logo: "" };
  };

  const orderedRounds = [...rounds].sort(
    (first, second) => Number(first.order_number) - Number(second.order_number)
  );
  const allMatches = orderedRounds.flatMap((round) => round.matches);
  const participantIds = new Set<number>();

  allMatches.forEach((match) => {
    const team1Id = getId(match.team1_id);
    const team2Id = getId(match.team2_id);
    if (team1Id != null) participantIds.add(team1Id);
    if (team2Id != null) participantIds.add(team2Id);
  });

  registrations.forEach((registration) => {
    const approved =
      registration.approved === true ||
      String(registration.approved).toLocaleLowerCase("pt-BR") === "true";
    const teamId = getId(registration.team_id);
    if (approved && teamId != null) participantIds.add(teamId);
  });

  const participantCount = participantIds.size;
  const isX1Mode = participantCount === 2;
  const x1Match = isX1Mode ? allMatches[allMatches.length - 1] || null : null;
  const approvedTeamIds = registrations
    .filter(
      (registration) =>
        registration.approved === true ||
        String(registration.approved).toLocaleLowerCase("pt-BR") === "true"
    )
    .map((registration) => getId(registration.team_id))
    .filter((teamId): teamId is number => teamId != null);
  const x1TeamIds: number[] = [];

  const addX1TeamId = (teamId: number | null) => {
    if (teamId != null && !x1TeamIds.includes(teamId)) x1TeamIds.push(teamId);
  };

  if (x1Match) {
    addX1TeamId(getId(x1Match.team1_id));
    addX1TeamId(getId(x1Match.team2_id));
  }
  approvedTeamIds.forEach(addX1TeamId);
  participantIds.forEach(addX1TeamId);

  const x1WinnerId = getConfirmedWinnerId(x1Match || undefined);
  const x1Sides: [DuelSide, DuelSide] = [
    {
      team: getTeamInfo(x1TeamIds[0] ?? null),
      score:
        x1Match && getId(x1Match.team1_id) === x1TeamIds[0]
          ? x1Match.score_team1 ?? null
          : x1Match && getId(x1Match.team2_id) === x1TeamIds[0]
          ? x1Match.score_team2 ?? null
          : null,
      isWinner: x1WinnerId != null && x1WinnerId === x1TeamIds[0],
    },
    {
      team: getTeamInfo(x1TeamIds[1] ?? null),
      score:
        x1Match && getId(x1Match.team1_id) === x1TeamIds[1]
          ? x1Match.score_team1 ?? null
          : x1Match && getId(x1Match.team2_id) === x1TeamIds[1]
          ? x1Match.score_team2 ?? null
          : null,
      isWinner: x1WinnerId != null && x1WinnerId === x1TeamIds[1],
    },
  ];

  const finalRound = orderedRounds[orderedRounds.length - 1];
  const finalMatch = finalRound?.matches[finalRound.matches.length - 1];
  const finalWinnerId = getConfirmedWinnerId(finalMatch);
  const finalWinner = finalWinnerId != null ? getTeamInfo(finalWinnerId) : null;

  return (
    <Box
      minH={{ base: "calc(100vh - 230px)", md: "calc(100vh - 270px)", lg: "calc(100vh - 340px)" }}
      display="flex"
      alignItems="center"
      position="relative"
      overflow="hidden"
      bg={colors.page}
      backgroundImage="radial-gradient(ellipse at 50% 26%, rgba(8,120,194,0.22) 0%, transparent 37%), radial-gradient(ellipse at 0% 100%, rgba(0,69,146,0.16) 0%, transparent 38%), linear-gradient(135deg, #050B16 0%, #08182B 52%, #060D18 100%)"
      color="white"
      px={{ base: 4, md: 7, xl: 10 }}
      pt={{ base: 12, md: 16 }}
      pb={{ base: 5, md: 7 }}
      _before={{
        content: '""',
        position: "absolute",
        top: "4%",
        left: "50%",
        transform: "translateX(-50%)",
        w: "min(900px, 100vw)",
        h: "620px",
        bg: "rgba(0,108,181,0.12)",
        filter: "blur(130px)",
        pointerEvents: "none",
      }}
    >
      <Box maxW="1500px" w="full" mx="auto" position="relative">
        {loading ? (
          <Flex
            align="center"
            justify="center"
            minH="280px"
            bg={colors.panel}
            border="1px solid"
            borderColor={colors.border}
            borderRadius="2xl"
          >
            <VStack spacing={3}>
              <Spinner color={colors.lime} thickness="3px" size="lg" />
              <Text color={colors.muted} fontSize="sm">
                Carregando chaveamento…
              </Text>
            </VStack>
          </Flex>
        ) : loadError ? (
          <Alert status="error" borderRadius="xl" bg="rgba(130,38,50,0.24)" color="white">
            <AlertIcon />
            {loadError}
          </Alert>
        ) : isX1Mode ? (
          <Box w="full" maxW={{ base: "full", xl: "1280px" }} mx="auto">
            <X1Duel
              sides={x1Sides}
              match={x1Match}
              champion={x1WinnerId != null ? getTeamInfo(x1WinnerId) : null}
            />
          </Box>
        ) : (
          <Box
            bg={colors.panel}
            border="1px solid"
            borderColor={colors.border}
            borderTop="3px solid"
            borderTopColor={colors.blue}
            borderRadius={{ base: "xl", md: "2xl" }}
            boxShadow="0 22px 64px rgba(0,0,0,0.3)"
            overflow="hidden"
          >
            <Flex
              align="center"
              justify="space-between"
              gap={4}
              px={{ base: 4, md: 6 }}
              py={4}
              borderBottom="1px solid rgba(110,176,218,0.13)"
            >
              <Box>
                <Text color={colors.lime} fontSize="xs" fontWeight="bold" letterSpacing="0.13em">
                  FASES ELIMINATÓRIAS
                </Text>
                <Text mt={1} color={colors.muted} fontSize="sm">
                  {participantCount > 0 ? participantCount + " participantes" : "Chaveamento oficial"}
                  {orderedRounds.length > 0
                    ? " · " +
                      orderedRounds.length +
                      (orderedRounds.length === 1 ? " fase cadastrada" : " fases cadastradas")
                    : ""}
                </Text>
              </Box>
              <HStack display={{ base: "none", sm: "flex" }} spacing={2} color="#D7EAF6">
                <Box
                  boxSize="7px"
                  borderRadius="full"
                  bg="#FF6878"
                  boxShadow="0 0 12px rgba(255,104,120,0.65)"
                />
                <Text fontSize="xs" fontWeight="medium">
                  Partida ao vivo
                </Text>
              </HStack>
            </Flex>

            <BracketBoard
              rounds={orderedRounds}
              participantCount={participantCount}
              champion={finalWinner}
              getTeamInfo={getTeamInfo}
            />
          </Box>
        )}

        {!loading && !loadError && !isX1Mode && (
          <Text mt={4} px={1} color={colors.muted} fontSize="xs">
            Avanços automáticos seguem a estrutura real das rodadas. Confrontos ainda não definidos aparecem como A definir.
          </Text>
        )}
      </Box>
    </Box>
  );
};

export default Bracket;
