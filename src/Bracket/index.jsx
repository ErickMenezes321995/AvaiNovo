import React, { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";

const initialTeams = [
  "Flamengo",
  "Palmeiras",
  "Atlético Mineiro",
  "Grêmio",
  "São Paulo",
  "Corinthians",
  "Internacional",
  "Fluminense",
];

const teamLogos = {
  Flamengo: "https://logodetimes.com/times/flamengo/logo-flamengo-256.png",
  Palmeiras: "https://logodetimes.com/times/palmeiras/logo-palmeiras-256.png",
  "Atlético Mineiro":
    "https://logodetimes.com/times/atletico-mineiro/logo-atletico-mineiro-256.png",
  Grêmio: "https://logodetimes.com/times/gremio/logo-gremio-256.png",
  "São Paulo": "https://logodetimes.com/times/sao-paulo/logo-sao-paulo-256.png",
  Corinthians:
    "https://logodetimes.com/times/corinthians/logo-corinthians-256.png",
  Internacional:
    "https://logodetimes.com/times/internacional/logo-internacional-256.png",
  Fluminense: "https://logodetimes.com/times/fluminense/logo-fluminense-256.png",
};
//const [bracketData, setBracketData] = useState([]); = buscar da API real



function generateBracket(teams) {
  if ((teams.length & (teams.length - 1)) !== 0) {
    throw new Error("Número de times deve ser potência de 2");
  }

  const rounds = [];
  let currentTeams = teams.map((team) => ({ team }));

  while (currentTeams.length > 1) {
    const matches = [];
    for (let i = 0; i < currentTeams.length; i += 2) {
      const score1 = Math.floor(Math.random() * 4);
      let score2 = Math.floor(Math.random() * 4);
      if (score1 === score2) {
        score2 = (score2 + 1) % 4;
      }

      matches.push({
        id: Math.random().toString(36).slice(2, 9),
        team1: currentTeams[i].team,
        team2: currentTeams[i + 1].team,
        score1,
        score2,
        isLive: false,
      });
    }

    const roundName =
      currentTeams.length === 2
        ? "Final"
        : currentTeams.length === 4
        ? "Semifinal"
        : currentTeams.length === 8
        ? "Quartas de Final"
        : `Rodada com ${currentTeams.length} times`;

    rounds.push({ round: roundName, matches });

    currentTeams = matches.map((match) => {
      const winner = match.score1 > match.score2 ? match.team1 : match.team2;
      return { team: winner };
    });
  }

  return rounds;
}


//-------Buscar da API Real-------/
/*useEffect(() => {
  const fetchBracketData = async () => {
    try {
      const res = await fetch("https://api-do-bracket/partidas");
      const data = await res.json();
      setBracketData(data);
    } catch (error) {
      console.error("Erro ao buscar dados do bracket:", error);
    }
  };

  // busca inicial
  fetchBracketData();

  // busca a cada 5 segundos
  const interval = setInterval(fetchBracketData, 5000);

  return () => clearInterval(interval); // limpa intervalo ao desmontar
}, []);*/


function mockLiveMatches(bracket) {
  return bracket.map((round) => ({
    ...round,
    matches: round.matches.map((match) => ({
      ...match,
      isLive: Math.random() < 0.3,
    })),
  }));
}

const MatchCard = ({ match, roundName }) => {
  const { team1, team2, score1, score2, isLive } = match;
  const isSemiOrFinal = roundName === "Semifinal" || roundName === "Final";
  const cardWidth = isSemiOrFinal ? 320 : 240;

  return (
    <Paper
      elevation={6}
      sx={{
        width: cardWidth,
        p: 1.5,
        borderRadius: 3,
        bgcolor: "#f8f8f8",
        color: "#333",
        boxShadow: "0 6px 12px rgb(0 0 0 / 0.4)",
        userSelect: "none",
        position: "relative",
      }}
    >
      {isLive && (
        <Box
          sx={{
            position: "absolute",
            top: -22,
            right: 10,
            bgcolor: "red",
            color: "white",
            px: 1.3,
            py: 0.2,
            fontWeight: "bold",
            fontSize: "0.8rem",
            borderRadius: 1,
            userSelect: "none",
            boxShadow: "0 0 5px rgba(255,0,0,0.8)",
            pointerEvents: "none",
            whiteSpace: "nowrap",
            animation: "blinker 1s linear infinite",
            "@keyframes blinker": {
              "50%": {
                opacity: 0,
              },
            },
          }}
        >
          AO VIVO 🔴
        </Box>
      )}

      {[{ team: team1, score: score1 }, { team: team2, score: score2 }].map(
        ({ team, score }, index) => {
          const opponentScore = index === 0 ? score2 : score1;

          return (
            <Box
              key={index}
              sx={{
                display: "flex",
                justifyContent: "space-between",
                mb: index === 0 ? 1 : 0,
                alignItems: "center",
                gap: 2,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  flex: 1,
                  minWidth: 0,
                  overflow: "hidden",
                }}
              >
                {teamLogos[team] && (
                  <Box
                    component="img"
                    src={teamLogos[team]}
                    alt={team}
                    sx={{
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      flexShrink: 0,
                    }}
                  />
                )}
                <Typography
                  sx={{
                    fontWeight: score > opponentScore ? "bold" : "normal",
                    whiteSpace: "nowrap",
                    textOverflow: "ellipsis",
                    overflow: "hidden",
                    fontSize: isSemiOrFinal ? "1.1rem" : "1rem",
                  }}
                  variant="subtitle1"
                  title={team}
                >
                  {team}
                </Typography>
              </Box>
              <Typography
                sx={{
                  width: 55,
                  bgcolor: "#333",
                  color: "#eee",
                  textAlign: "center",
                  borderRadius: 1,
                  py: 0.5,
                  fontWeight: "bold",
                }}
              >
                {score}
              </Typography>
            </Box>
          );
        }
      )}
    </Paper>
  );
};

const Bracket = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [bracketData, setBracketData] = useState(() =>
    mockLiveMatches(generateBracket(initialTeams))
  );
  const navigate = useNavigate();

  // Vai para a página ao vivo da partida se estiver AO VIVO
  const handleMatchClick = (clickedMatch) => {
    if (!clickedMatch.isLive) return;
    navigate(`/live-match/${clickedMatch.id}`, { state: { match: clickedMatch } });
  };

  const cardHeight = 130;
  const cardMargin = 40;

  return (
    <>
      <Typography
        variant="h4"
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 1000,
          backgroundColor: "#3c096c",
          textAlign: "center",
          width: "100%",
          py: { xs: 1.5, sm: 2 },
          fontWeight: "bold",
          color: "white",
          textShadow: "0 0 5px black",
          fontSize: { xs: "1.5rem", sm: "2.125rem" },
        }}
      >
        Copa Gamer 2025! 🏆🎮
      </Typography>

      <Box
        sx={{
          display: { xs: "flex", sm: "grid" },
          flexDirection: { xs: "column" },
          gridTemplateColumns: { sm: `repeat(${bracketData.length}, 1fr)` },
          justifyItems: "center",
          alignItems: { xs: "center", sm: "flex-start" },
          mt: 0,
          px: 2,
          overflowX: "auto",
          background: "#5a189a",
          minHeight: 600,
          borderRadius: 1,
          py: 2,
          gap: 2,
          width: "100%",
          maxWidth: "100vw",
          boxSizing: "border-box",
        }}
      >
        {bracketData.map((round) => (
          <Box
            key={round.round}
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent:
                round.round === "Semifinal" || round.round === "Final"
                  ? "center"
                  : "flex-start",
              width: { xs: "100%", sm: "100%" },
              maxWidth:
                round.round === "Semifinal" || round.round === "Final"
                  ? 245
                  : 240,
              position: "relative",
              gap: {
                xs:
                  round.round === "Semifinal" || round.round === "Final"
                    ? 2
                    : `${cardMargin}px`,
                sm: `${cardMargin}px`,
              },
              height: {
                xs:
                  round.round === "Semifinal" || round.round === "Final"
                    ? 340
                    : "auto",
                sm:
                  round.round === "Semifinal" || round.round === "Final"
                    ? 700
                    : "auto",
              },
            }}
          >

            <Typography
              variant="h5"
              sx={{
                mb: 2,
                color: "white",
                fontWeight: "bold",
                textShadow: "0 0 8px black",
                textAlign: "center",
                width: "100%",
              }}
            >
              {round.round}
            </Typography>

            {round.matches.map((match) => (
              <Box
                key={match.id}
                sx={{
                  position: "relative",
                  height: cardHeight,
                  width: "100%",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  cursor: match.isLive ? "pointer" : "default",
                }}
                onClick={() => handleMatchClick(match)}
              >
                <MatchCard match={match} roundName={round.round} />
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    </>
  );
};

export default Bracket;