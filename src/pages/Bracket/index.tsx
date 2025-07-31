import React, { useEffect, useState } from "react";
import {
  Box,
  Text,
  VStack,
  Flex,
  Image,
} from "@chakra-ui/react";
import { useNavigate, useParams } from "react-router-dom";

// Interfaces
interface Match {
  id: number;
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

interface MatchCardProps {
  match: {
    team1: string;
    team2: string;
    team1Logo: string;
    team2Logo: string;
    score1: number;
    score2: number;
    isLive: boolean;
  };
  isEmpty?: boolean;
  hasConnectorRight?: boolean;
  hasConnectorLeft?: boolean;
  isTop?: boolean;
  isBottom?: boolean;
  mb?: number; // margem inferior extra opcional
}

// Componente de Partida
const MatchCard: React.FC<MatchCardProps> = ({ 
  match, 
  isEmpty, 
  hasConnectorRight, 
  hasConnectorLeft,
  isTop,
  isBottom,
  mb = 0,
}) => {
  if (isEmpty) {
    return (
      <Box
        width="240px"
        height="120px"
        bg="gray.700"
        borderRadius="lg"
        display="flex"
        alignItems="center"
        justifyContent="center"
        color="gray.300"
        fontStyle="italic"
        textAlign="center"
        position="relative"
        mb={mb}
      >
        Partida Vazia

        {/* Conectores vazios */}
        {hasConnectorRight && (
          <svg
            width="40"
            height={isTop || isBottom ? 60 : 120}
            style={{
              position: "absolute",
              right: "-40px",
              top: isTop || isBottom ? "50%" : "calc(50% - 60px)",
              transform: "translateY(-50%)",
              overflow: "visible",
            }}
          >
            {isTop || isBottom ? (
              <>
                <line x1="0" y1="30" x2="20" y2="30" stroke="white" strokeWidth="2" />
                <line x1="20" y1="30" x2="20" y2={isTop ? 60 : 0} stroke="white" strokeWidth="2" />
              </>
            ) : (
              <line x1="0" y1="60" x2="40" y2="60" stroke="white" strokeWidth="2" />
            )}
          </svg>
        )}

        {hasConnectorLeft && (
          <Box
            position="absolute"
            left="-20px"
            top="50%"
            width="20px"
            height="2px"
            bg="white"
          />
        )}
      </Box>
    );
  }

  const { team1, team2, team1Logo, team2Logo, score1, score2, isLive } = match;

  return (
    <Box
      bg="blue.800"
      p={4}
      borderRadius="lg"
      boxShadow="lg"
      position="relative"
      width="260px"
      minHeight="100px"
      border="1px solid white"
      color="white"
      mb={mb}
    >
      {isLive && (
        <Box
          position="absolute"
          top="-20px"
          right="10px"
          bg="red"
          color="white"
          px={3}
          py={0.5}
          fontWeight="bold"
          fontSize="0.8rem"
          borderRadius="md"
          whiteSpace="nowrap"
          animation="blinker 1s linear infinite"
          sx={{
            "@keyframes blinker": {
              "50%": { opacity: 0 },
            },
          }}
        >
          AO VIVO 🔴
        </Box>
      )}

      {/* 🔗 Conectores com SVG */}
     {hasConnectorRight && (
        <svg
          width="40"
          height={isTop || isBottom ? 60 : (mb === 10 ? 140 : 120)} // só aumenta se for da coluna 1
          style={{
            position: "absolute",
            right: "-40px",
            top: isTop || isBottom ? "50%" : mb === 10 ? "calc(50% - 70px)" : "calc(50% - 60px)",
            transform: "translateY(-50%)",
            overflow: "visible",
          }}
        >
          {isTop || isBottom ? (
            <>
              <line x1="0" y1="30" x2="20" y2="30" stroke="white" strokeWidth="2" />
              <line
                x1="20"
                y1="30"
                x2="20"
                y2={mb === 10 ? 220 : isTop ? 100 : -140} // só aumenta se for coluna 1
                stroke="white"
                strokeWidth="2"
              />
            </>
          ) : (
            <line
              x1="0"
              y1={mb === 10 ? 140 : 120}
              x2="50"
              y2={mb === 10 ? 140 : 120}
              stroke="white"
              strokeWidth="2"
            />
          )}
        </svg>
      )}

      {hasConnectorLeft && (
       <Box
          position="absolute"
          left="-43px"
          top="50%"
          width="43px"
          height="2px"
          bg="white"
        />
      )}

      <Flex justify="space-between" align="center" mb={3}>
        <Flex align="center" gap={2}>
          <Image
            src={team1Logo}
            alt={team1}
            boxSize="30px"
            borderRadius="full"
            border="2px solid white"
          />
          <Text fontWeight="bold">{team1}</Text>
        </Flex>
        <Text fontWeight="bold" bg="black" padding={3} borderRadius={8}>{score1}</Text>
      </Flex>

      <Flex justify="space-between" align="center">
        <Flex align="center" gap={2}>
          <Image
            src={team2Logo}
            alt={team2}
            boxSize="30px"
            borderRadius="full"
            border="2px solid white"
          />
          <Text fontWeight="bold">{team2}</Text>
        </Flex>
        <Text fontWeight="bold" bg="black" padding={3} borderRadius={8}>{score2}</Text>
      </Flex>
    </Box>
  );
};

// Mapeamento das rodadas
const roundNames = ["Quartas de Final", "Semifinal", "Final", "Campeão"];

const Bracket: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const tournamentId = Number(id);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
     if (isNaN(tournamentId)) return; // Sai se não for número
    const fetchData = async () => {
      const headers = {
        apikey:
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
        "Content-Type": "application/json",
        Prefer: "return=representation",
      };

      try {
        const [roundRes, teamRes] = await Promise.all([
          fetch(`https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/rounds?tournament_id=eq.${tournamentId}&select=*,matches(*)`, { headers }).then((res) => res.json()),
          fetch(`https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/teams`, { headers }).then((res) => res.json()),
        ]);

        setRounds(roundRes.sort((a: Round, b: Round) => a.order_number - b.order_number));
        setTeams(teamRes);
      } catch (error) {
        console.error("Erro ao buscar dados:", error);
      }
    };

    if (!isNaN(tournamentId)) fetchData();
  }, [tournamentId]);

  const getTeamInfo = (id: number): Team => {
    return teams.find((t) => t.id === id) || { id, name: "TBD", logo: "" };
  };

  const roundsData = [0, 1, 2, 3].map((index) => {
    const round = rounds[index];
    const name = roundNames[index];
    const matches = round?.matches ?? [];

    const expectedMatchCount = [4, 2, 1, 1][index];

    const paddedMatches = [...matches];
    while (paddedMatches.length < expectedMatchCount) {
      paddedMatches.push(null as any);
    }

    return { name, matches: paddedMatches };
  });

  return (
    <Box px={6} py={10} bg="blue.400" minH="100vh" overflowX="auto">
      <Text
        fontSize={{ base: "2xl", md: "3xl" }}
        fontWeight="extrabold"
        textAlign="center"
        color="yellow.300"
        bg="blue.700"
        mb={10}
        letterSpacing="wider"
        textTransform="uppercase"
        padding={5}
        marginTop="-20px"
        borderRadius="0 0 20px 20px"
      >
        Chaveamento do Torneio
      </Text>

      <Flex
        direction="row"
        justify="center"
        align="flex-start"
        wrap="nowrap"
        gap={{ base: 6, md: 10 }}
        px={4}
      >
        {roundsData.map((round, colIndex) => (
          <VStack
            key={colIndex}
            spacing={
              colIndex === 0
                ? 10
                : colIndex === 1
                ? 175
                : colIndex === 2
                ? 320
                : colIndex === 3
                ? 330
                : 12
            }
            position="relative"
            minW={{ base: "220px", md: "260px" }}
            maxW={{ base: "240px", md: "280px" }}
            align="center"
            // bgGradient="linear(to-br, #0a1f3c, #112f54)"
            borderRadius="lg"
            p={4}
            pt={colIndex === 1 ? 0 : 4} // tira padding-top só na coluna 1
            // boxShadow="md"
          >
            <Text
              color="white"
              fontWeight="bold"
              fontSize="lg"
              borderBottom="2px solid yellow"
              pb={1}
              w="full"
              textAlign="center"
            >
              {round.name}
            </Text>

            {round.matches.map((match, rowIndex) => {
              if (!match) {
                return (
                  <MatchCard
                    key={`empty-${colIndex}-${rowIndex}`}
                    isEmpty
                    match={{
                      team1: "",
                      team2: "",
                      team1Logo: "",
                      team2Logo: "",
                      score1: 0,
                      score2: 0,
                      isLive: false,
                    }}
                    hasConnectorRight={colIndex < 3}
                    hasConnectorLeft={colIndex > 0}
                    isTop={rowIndex === 0}
                    isBottom={rowIndex === round.matches.length - 1}
                    mb={rowIndex === 0 && colIndex === 1 ? 4 : 0} // margem inferior só no card 0 da coluna 1
                  />
                );
              }

              const team1 = getTeamInfo(match.team1_id);
              const team2 = getTeamInfo(match.team2_id);

              return (
               <Box mt={colIndex === 1 && rowIndex === 0 ? -6 : 0}>
                  <MatchCard
                    key={match.id}
                    match={{
                      team1: team1.name,
                      team2: team2.name,
                      team1Logo: team1.logo,
                      team2Logo: team2.logo,
                      score1: match.score_team1,
                      score2: match.score_team2,
                      isLive: match.status === "EM_ANDAMENTO",
                    }}
                    hasConnectorRight={colIndex < 3}
                    hasConnectorLeft={colIndex > 0}
                    isTop={
                      (colIndex === 0 && (rowIndex === 0 || rowIndex === 2)) ||
                      (colIndex === 1 && rowIndex === 0)
                    }
                    isBottom={
                      (colIndex === 0 && (rowIndex === 1 || rowIndex === 3)) ||
                      (colIndex === 1 && rowIndex === 1)
                    }
                      mb={rowIndex === 0 && colIndex === 1 ? 10 : 0} 
                  />
                </Box>
              );
            })}
          </VStack>
        ))}
      </Flex>
    </Box>
  );
};

export default Bracket;
