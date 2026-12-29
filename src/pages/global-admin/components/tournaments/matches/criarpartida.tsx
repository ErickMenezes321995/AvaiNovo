import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Avatar,
  Badge,
  Box,
  Button,
  FormControl,
  FormLabel,
  Grid,
  HStack,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  Stack,
  Text,
  Textarea,
} from "@chakra-ui/react";
import { useParams } from "react-router-dom";
import { FiCheckCircle, FiEdit3, FiShield, FiShuffle } from "react-icons/fi";
import { GiCrossedSwords } from "react-icons/gi";
import { api } from "../../../../../API";

interface Match {
  id: number;
  round_id: number;
  tournament_id: number;
  team1_id: number;
  team2_id: number;
  scheduled_at: string;
  location: string | null;
  score_team1: number;
  score_team2: number;
  status: string;
  winner_team_id: number | null;
}

interface MatchCreateData {
  round_id: number;
  tournament_id: number;
  team1_id: number;
  team2_id: number;
  scheduled_at: string;
  location: string | null;
  score_team1: number;
  score_team2: number;
  status: string;
  winner_team_id: number | null;
}

interface Team {
  id: number;
  name: string;
  logo?: string | null;
}

interface Round {
  id: number;
  order_number: number;
  tournament_id: number;
}

interface Tournament {
  id: number;
  description: string;
}

interface Registration {
  tournament_id: number | string;
  team_id: number | string;
  approved?: boolean;
  status?: string | null;
}

interface Pair {
  team1Id: string;
  team2Id: string;
}

interface CriarPartidaProps {
  isOpen: boolean;
  onClose: () => void;
  teams: Team[];
  onCreated: (createdMatch: Match) => void;
}

const modalContentProps = {
  bg: "#061B38",
  color: "#F5F7FA",
  border: "1px solid rgba(92, 139, 190, 0.34)",
  borderRadius: "18px",
  mx: 3,
};

const controlProps = {
  color: "#F5F7FA",
  bg: "rgba(3, 19, 43, 0.74)",
  borderColor: "rgba(92, 139, 190, 0.35)",
  _placeholder: { color: "#8298B2" },
  _focus: { borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" },
} as const;

const idKey = (value?: number | string | null) => String(value ?? "").trim();
const normalize = (value?: string | null) => (value || "").trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const registrationIsApproved = (registration: Registration) => {
  const status = normalize(registration.status);
  if (["rejected", "reject", "recusado", "recusada", "rejeitado", "rejeitada"].includes(status)) return false;
  if (["approved", "aprovado", "aprovada"].includes(status)) return true;
  if (["pending", "pendente"].includes(status)) return false;
  return registration.approved === true || String(registration.approved).toLowerCase() === "true";
};

const CriarPartida: React.FC<CriarPartidaProps> = ({ isOpen, onClose, teams, onCreated }) => {
  const { id: routeTournamentId } = useParams<{ id: string }>();
  const routeTournamentIdNumber = Number(routeTournamentId);
  const hasRouteTournament = Number.isFinite(routeTournamentIdNumber) && routeTournamentIdNumber > 0;

  const [formData, setFormData] = useState<MatchCreateData>({
    round_id: 0,
    tournament_id: 0,
    team1_id: 0,
    team2_id: 0,
    scheduled_at: "",
    location: "",
    score_team1: 0,
    score_team2: 0,
    status: "AGENDADO",
    winner_team_id: null,
  });
  const [rounds, setRounds] = useState<Round[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [tournamentMatches, setTournamentMatches] = useState<Match[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [eligibilityLoading, setEligibilityLoading] = useState(false);
  const [eligibilityAvailable, setEligibilityAvailable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [creationMode, setCreationMode] = useState<"manual" | "automatic">("manual");
  const [drawnMatch, setDrawnMatch] = useState<Pair | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const drawIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearDrawAnimation = useCallback(() => {
    if (drawIntervalRef.current) {
      clearInterval(drawIntervalRef.current);
      drawIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    clearDrawAnimation();
    setIsDrawing(false);
    setCreationMode("manual");
    setDrawnMatch(null);
    setFormData({
      round_id: 0,
      tournament_id: hasRouteTournament ? routeTournamentIdNumber : 0,
      team1_id: 0,
      team2_id: 0,
      scheduled_at: "",
      location: "",
      score_team1: 0,
      score_team2: 0,
      status: "AGENDADO",
      winner_team_id: null,
    });
    setOptionsLoading(true);

    const fetchOptions = async () => {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [roundsResult, tournamentsResult] = await Promise.allSettled([
        api.get<Round[]>("/api/rounds", config),
        api.get<Tournament[]>("/api/tournaments", config),
      ]);
      if (!active) return;
      if (roundsResult.status === "fulfilled" && Array.isArray(roundsResult.value.data)) setRounds(roundsResult.value.data);
      else setRounds([]);
      if (tournamentsResult.status === "fulfilled" && Array.isArray(tournamentsResult.value.data)) setTournaments(tournamentsResult.value.data);
      else setTournaments([]);
      setOptionsLoading(false);
    };

    void fetchOptions();
    return () => {
      active = false;
      clearDrawAnimation();
    };
  }, [clearDrawAnimation, hasRouteTournament, isOpen, routeTournamentIdNumber]);

  useEffect(() => {
    if (!isOpen || !formData.tournament_id) {
      setRegistrations([]);
      setTournamentMatches([]);
      setEligibilityAvailable(false);
      setEligibilityLoading(false);
      return;
    }

    let active = true;
    const tournamentId = formData.tournament_id;
    setRegistrations([]);
    setTournamentMatches([]);
    setEligibilityAvailable(false);
    setEligibilityLoading(true);

    const fetchEligibilityData = async () => {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [registrationsResult, matchesResult] = await Promise.allSettled([
        api.get<Registration[]>(`/api/tournament_registrations?tournament_id=${tournamentId}`, config),
        api.get<Match[]>(`/api/matches?tournament_id=${tournamentId}`, config),
      ]);
      if (!active) return;

      const registrationsOk = registrationsResult.status === "fulfilled" && Array.isArray(registrationsResult.value.data);
      const matchesOk = matchesResult.status === "fulfilled" && Array.isArray(matchesResult.value.data);
      setRegistrations(registrationsOk ? registrationsResult.value.data : []);
      setTournamentMatches(matchesOk ? matchesResult.value.data : []);
      setEligibilityAvailable(registrationsOk && matchesOk);
      setEligibilityLoading(false);
    };

    void fetchEligibilityData();
    return () => { active = false; };
  }, [formData.tournament_id, isOpen]);

  useEffect(() => () => clearDrawAnimation(), [clearDrawAnimation]);

  const selectedRounds = useMemo(
    () => rounds.filter((round) => idKey(round.tournament_id) === idKey(formData.tournament_id)).sort((first, second) => first.order_number - second.order_number),
    [formData.tournament_id, rounds]
  );

  const eligibleTeams = useMemo(() => {
    if (!formData.tournament_id || !formData.round_id || !eligibilityAvailable) return [];
    const approvedTeamIds = new Set(
      registrations
        .filter((registration) => registrationIsApproved(registration) && idKey(registration.tournament_id) === idKey(formData.tournament_id))
        .map((registration) => idKey(registration.team_id))
    );
    const occupiedTeamIds = new Set<string>();
    tournamentMatches.forEach((match) => {
      if (idKey(match.tournament_id) !== idKey(formData.tournament_id) || idKey(match.round_id) !== idKey(formData.round_id)) return;
      occupiedTeamIds.add(idKey(match.team1_id));
      occupiedTeamIds.add(idKey(match.team2_id));
    });

    const seenTeamIds = new Set<string>();
    return teams.filter((team) => {
      const teamId = idKey(team.id);
      if (!approvedTeamIds.has(teamId) || occupiedTeamIds.has(teamId) || seenTeamIds.has(teamId)) return false;
      seenTeamIds.add(teamId);
      return true;
    });
  }, [eligibilityAvailable, formData.round_id, formData.tournament_id, registrations, teams, tournamentMatches]);

  const selectedHomeTeam = eligibleTeams.find((team) => idKey(team.id) === drawnMatch?.team1Id);
  const selectedAwayTeam = eligibleTeams.find((team) => idKey(team.id) === drawnMatch?.team2Id);

  const changeTournament = (value: string) => {
    clearDrawAnimation();
    setIsDrawing(false);
    setDrawnMatch(null);
    setFormData((previous) => ({ ...previous, tournament_id: Number(value), round_id: 0, team1_id: 0, team2_id: 0 }));
  };

  const changeRound = (value: string) => {
    clearDrawAnimation();
    setIsDrawing(false);
    setDrawnMatch(null);
    setFormData((previous) => ({ ...previous, round_id: Number(value), team1_id: 0, team2_id: 0 }));
  };

  const choosePair = (pairs: Pair[], previousPair?: Pair | null): Pair | null => {
    if (!pairs.length) return null;
    const previousKey = previousPair ? [previousPair.team1Id, previousPair.team2Id].sort().join(":") : "";
    const alternatives = previousKey ? pairs.filter((pair) => [pair.team1Id, pair.team2Id].sort().join(":") !== previousKey) : pairs;
    const options = alternatives.length > 0 ? alternatives : pairs;
    const picked = options[Math.floor(Math.random() * options.length)];
    return Math.random() < 0.5 ? picked : { team1Id: picked.team2Id, team2Id: picked.team1Id };
  };

  const drawMatch = () => {
    if (eligibleTeams.length < 2 || isDrawing || eligibilityLoading) return;
    clearDrawAnimation();
    const pairs: Pair[] = [];
    for (let first = 0; first < eligibleTeams.length; first += 1) {
      for (let second = first + 1; second < eligibleTeams.length; second += 1) {
        pairs.push({ team1Id: idKey(eligibleTeams[first].id), team2Id: idKey(eligibleTeams[second].id) });
      }
    }

    const finalPair = choosePair(pairs, drawnMatch);
    if (!finalPair) return;
    const startedAt = Date.now();
    setDrawnMatch(null);
    setIsDrawing(true);
    drawIntervalRef.current = setInterval(() => {
      const previewPair = choosePair(pairs);
      if (previewPair) setDrawnMatch(previewPair);
      if (Date.now() - startedAt >= 720) {
        clearDrawAnimation();
        setDrawnMatch(finalPair);
        setFormData((previous) => ({ ...previous, team1_id: Number(finalPair.team1Id), team2_id: Number(finalPair.team2Id) }));
        setIsDrawing(false);
      }
    }, 90);
  };

  const chosenTeam1Id = creationMode === "automatic" ? Number(drawnMatch?.team1Id || 0) : formData.team1_id;
  const chosenTeam2Id = creationMode === "automatic" ? Number(drawnMatch?.team2Id || 0) : formData.team2_id;
  const chosenTeamsAreEligible = eligibleTeams.some((team) => team.id === chosenTeam1Id) && eligibleTeams.some((team) => team.id === chosenTeam2Id);
  const validSchedule = Boolean(formData.scheduled_at) && !Number.isNaN(new Date(formData.scheduled_at).getTime());
  const canCreate = Boolean(
    !loading && !isDrawing && !optionsLoading && !eligibilityLoading && eligibilityAvailable &&
    formData.tournament_id && selectedRounds.some((round) => round.id === formData.round_id) &&
    chosenTeam1Id && chosenTeam2Id && chosenTeam1Id !== chosenTeam2Id && chosenTeamsAreEligible &&
    validSchedule && (creationMode === "manual" || drawnMatch)
  );

  const handleChange = <K extends keyof MatchCreateData,>(field: K, value: MatchCreateData[K]) => {
    setFormData((previous) => ({ ...previous, [field]: value }));
  };

  const handleClose = () => {
    clearDrawAnimation();
    setIsDrawing(false);
    onClose();
  };

  const handleCreate = async () => {
    if (!canCreate || loading) return;
    setLoading(true);
    const matchToSend: MatchCreateData = {
      ...formData,
      team1_id: chosenTeam1Id,
      team2_id: chosenTeam2Id,
      score_team1: 0,
      score_team2: 0,
      status: "AGENDADO",
      winner_team_id: null,
    };
    try {
      const token = localStorage.getItem("token");
      const response = await api.post<Match>("/api/matches", matchToSend, {
        headers: { Authorization: `Bearer ${token}` },
      });
      onCreated(response.data);
      handleClose();
    } catch (error) {
      console.error("Erro ao criar partida:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} isCentered size="xl">
      <ModalOverlay bg="rgba(0, 8, 19, 0.72)" backdropFilter="blur(2px)" />
      <ModalContent {...modalContentProps} p={0} w="calc(100vw - 24px)" maxW="760px" maxH="calc(100dvh - 32px)" overflow="hidden">
        <ModalHeader px="24px" pt="24px" pb="16px" pr="56px">
          <HStack align="start" spacing={3}>
            <Box color="#FFD700" fontSize="24px" mt="1px"><GiCrossedSwords /></Box>
            <Stack spacing={1}>
              <Text color="white" fontSize="xl" lineHeight="1.2">Nova Partida</Text>
              <Text color="#91A4BD" fontSize="sm" fontWeight="normal">Defina o confronto da rodada.</Text>
            </Stack>
          </HStack>
        </ModalHeader>
        <ModalCloseButton color="#B5C4D8" />
        <ModalBody px="24px" pt={0} pb="16px" overflowY="auto">
          <Stack w="100%" spacing={4}>
            <HStack p="4px" bg="rgba(3,19,43,.7)" border="1px solid rgba(92,139,190,.25)" borderRadius="12px" spacing={2}>
              {(["manual", "automatic"] as const).map((mode) => {
                const active = creationMode === mode;
                return <Button
                  key={mode}
                  flex="1"
                  h="42px"
                  borderRadius="9px"
                  border="1px solid"
                  borderColor={active ? "#FFD700" : "transparent"}
                  bg={active ? "rgba(255,215,0,.11)" : "transparent"}
                  color={active ? "#FFD700" : "#91A4BD"}
                  _hover={{ bg: active ? "rgba(255,215,0,.15)" : "rgba(92,139,190,.1)" }}
                  aria-pressed={active}
                  isDisabled={loading}
                  onClick={() => {
                    clearDrawAnimation();
                    setIsDrawing(false);
                    setDrawnMatch(null);
                    setCreationMode(mode);
                  }}
                  leftIcon={mode === "manual" ? <FiEdit3 /> : <FiShuffle />}
                >{mode === "manual" ? "Seleção manual" : "Sorteio automático"}</Button>;
              })}
            </HStack>

            <Grid templateColumns={{ base: "1fr", sm: "repeat(2, minmax(0, 1fr))" }} gap={4}>
              <FormControl>
                <FormLabel color="#B5C4D8">Torneio</FormLabel>
                <Select value={formData.tournament_id || ""} onChange={(event) => changeTournament(event.target.value)} isDisabled={optionsLoading || loading} {...controlProps}>
                  <option value="" style={{ color: "#03132B" }}>{optionsLoading ? "Carregando torneios..." : "Selecione um torneio"}</option>
                  {tournaments.map((tournament) => <option key={tournament.id} value={tournament.id} style={{ color: "#03132B" }}>{tournament.description}</option>)}
                </Select>
              </FormControl>
              <FormControl>
                <FormLabel color="#B5C4D8">Rodada</FormLabel>
                <Select value={formData.round_id || ""} onChange={(event) => changeRound(event.target.value)} isDisabled={!formData.tournament_id || optionsLoading || loading} {...controlProps}>
                  <option value="" style={{ color: "#03132B" }}>Selecione uma rodada</option>
                  {selectedRounds.map((round) => <option key={round.id} value={round.id} style={{ color: "#03132B" }}>Rodada {round.order_number}</option>)}
                </Select>
              </FormControl>
            </Grid>

            {creationMode === "automatic" ? <Stack spacing={4}>
              <Box w="100%" p={4} bg="#081F3E" border="1px solid rgba(92,139,190,.3)" borderRadius="14px">
                <HStack justify="space-between" mb={5} spacing={3}>
                  <Text fontWeight="semibold" color="white">Sortear confronto</Text>
                  <Badge color="#9DE6B0" bg="rgba(34,197,94,.12)" border="1px solid rgba(34,197,94,.28)" borderRadius="full" px={3} py={1} whiteSpace="nowrap">
                    {eligibilityLoading ? "Carregando..." : `${eligibleTeams.length} ${eligibleTeams.length === 1 ? "time elegível" : "times elegíveis"}`}
                  </Badge>
                </HStack>
                <Grid templateColumns="minmax(0, 1fr) auto minmax(0, 1fr)" alignItems="center" gap={{ base: 2, sm: 5 }} opacity={isDrawing ? 0.7 : 1} transform={isDrawing ? "scale(.985)" : "scale(1)"} transition="opacity 100ms ease, transform 100ms ease">
                  <Stack minW={0} align="center" spacing={2}>
                    <Avatar src={selectedHomeTeam?.logo || undefined} name={selectedHomeTeam?.name || undefined} icon={<FiShield />} size="2xl" w={{ base: "64px", sm: "80px" }} h={{ base: "64px", sm: "80px" }} bg="#102B4D" color="#FFD700" border="1px solid rgba(92,139,190,.35)" />
                    <Text w="full" color={selectedHomeTeam ? "white" : "#8298B2"} fontSize={{ base: "sm", sm: "md" }} fontWeight="semibold" textAlign="center" noOfLines={1}>{selectedHomeTeam?.name || "Mandante"}</Text>
                    <Badge color="#FFD700" bg="rgba(255,215,0,.1)" border="1px solid rgba(255,215,0,.2)" borderRadius="full" px={2.5}>MANDANTE</Badge>
                  </Stack>
                  <Text fontSize={{ base: "sm", sm: "md" }} color="#FFD700" fontWeight="bold" letterSpacing=".12em">VS</Text>
                  <Stack minW={0} align="center" spacing={2}>
                    <Avatar src={selectedAwayTeam?.logo || undefined} name={selectedAwayTeam?.name || undefined} icon={<FiShield />} size="2xl" w={{ base: "64px", sm: "80px" }} h={{ base: "64px", sm: "80px" }} bg="#102B4D" color="#FFD700" border="1px solid rgba(92,139,190,.35)" />
                    <Text w="full" color={selectedAwayTeam ? "white" : "#8298B2"} fontSize={{ base: "sm", sm: "md" }} fontWeight="semibold" textAlign="center" noOfLines={1}>{selectedAwayTeam?.name || "Visitante"}</Text>
                    <Badge color="#FFD700" bg="rgba(255,215,0,.1)" border="1px solid rgba(255,215,0,.2)" borderRadius="full" px={2.5}>VISITANTE</Badge>
                  </Stack>
                </Grid>
                <Button mt={5} w="full" variant="outline" leftIcon={<FiShuffle />} color="#FFD700" borderColor="rgba(255,215,0,.55)" _hover={{ bg: "rgba(255,215,0,.1)", borderColor: "#FFD700" }} onClick={drawMatch} isDisabled={eligibilityLoading || !eligibilityAvailable || eligibleTeams.length < 2 || isDrawing || loading}>
                  {isDrawing ? "Sorteando confronto..." : drawnMatch ? "Sortear novamente" : "Sortear confronto"}
                </Button>
                <Text mt={3} textAlign="center" color="#8298B2" fontSize="xs">Apenas times aprovados e disponíveis nesta rodada.</Text>
                {eligibilityAvailable && formData.round_id > 0 && eligibleTeams.length < 2 && <Text mt={2} textAlign="center" color="#F6C453" fontSize="xs">Não há dois times elegíveis para esta rodada.</Text>}
                {!eligibilityAvailable && !eligibilityLoading && formData.tournament_id > 0 && <Text mt={2} textAlign="center" color="#F6C453" fontSize="xs">Não foi possível carregar as inscrições e partidas desta rodada.</Text>}
              </Box>
            </Stack> : <Grid templateColumns={{ base: "1fr", sm: "repeat(2, minmax(0, 1fr))" }} gap={4}>
              <FormControl>
                <FormLabel color="#B5C4D8">Time mandante</FormLabel>
                <Select value={formData.team1_id || ""} onChange={(event) => handleChange("team1_id", Number(event.target.value))} isDisabled={!formData.round_id || eligibilityLoading || !eligibilityAvailable || loading} {...controlProps}>
                  <option value="" style={{ color: "#03132B" }}>Selecione</option>
                  {eligibleTeams.map((team) => <option key={team.id} value={team.id} disabled={team.id === formData.team2_id} style={{ color: "#03132B" }}>{team.name}</option>)}
                </Select>
              </FormControl>
              <FormControl>
                <FormLabel color="#B5C4D8">Time visitante</FormLabel>
                <Select value={formData.team2_id || ""} onChange={(event) => handleChange("team2_id", Number(event.target.value))} isDisabled={!formData.round_id || eligibilityLoading || !eligibilityAvailable || loading} {...controlProps}>
                  <option value="" style={{ color: "#03132B" }}>Selecione</option>
                  {eligibleTeams.map((team) => <option key={team.id} value={team.id} disabled={team.id === formData.team1_id} style={{ color: "#03132B" }}>{team.name}</option>)}
                </Select>
              </FormControl>
              {eligibilityAvailable && formData.round_id > 0 && eligibleTeams.length < 2 && <Text gridColumn="1 / -1" color="#F6C453" fontSize="xs">Não há dois times aprovados e disponíveis para esta rodada.</Text>}
              {!eligibilityAvailable && !eligibilityLoading && formData.tournament_id > 0 && <Text gridColumn="1 / -1" color="#F6C453" fontSize="xs">Não foi possível carregar as inscrições e partidas desta rodada.</Text>}
            </Grid>}

            {creationMode === "manual" && <Grid templateColumns={{ base: "1fr", sm: "repeat(2, minmax(0, 1fr))" }} gap={4}>
              <FormControl>
                <FormLabel color="#B5C4D8">Data e horário</FormLabel>
                <Input type="datetime-local" value={formData.scheduled_at} onChange={(event) => handleChange("scheduled_at", event.target.value)} isDisabled={loading} {...controlProps} />
              </FormControl>
              <FormControl>
                <FormLabel color="#B5C4D8">Local</FormLabel>
                <Textarea minH="40px" h="40px" value={formData.location || ""} onChange={(event) => handleChange("location", event.target.value)} placeholder="Opcional" resize="none" isDisabled={loading} {...controlProps} />
              </FormControl>
            </Grid>}

            {creationMode === "automatic" && <Grid templateColumns={{ base: "1fr", sm: "repeat(2, minmax(0, 1fr))" }} gap={4}>
              <FormControl>
                <FormLabel color="#B5C4D8">Data e horário</FormLabel>
                <Input type="datetime-local" value={formData.scheduled_at} onChange={(event) => handleChange("scheduled_at", event.target.value)} isDisabled={loading} {...controlProps} />
              </FormControl>
              <FormControl>
                <FormLabel color="#B5C4D8">Local</FormLabel>
                <Textarea minH="40px" h="40px" value={formData.location || ""} onChange={(event) => handleChange("location", event.target.value)} placeholder="Opcional" resize="none" isDisabled={loading} {...controlProps} />
              </FormControl>
            </Grid>}
          </Stack>
        </ModalBody>
        <ModalFooter gap={3} flexWrap="wrap" justifyContent="flex-end" borderTop="1px solid rgba(92,139,190,.24)" px="24px" pt="12px" pb="20px">
          <Button minW={0} whiteSpace="normal" variant="outline" color="#DCE5EC" borderColor="rgba(92,139,190,.35)" onClick={handleClose} isDisabled={loading}>Cancelar</Button>
          <Button minW={0} whiteSpace="normal" leftIcon={<FiCheckCircle />} color="#03132B" bg="#FFD700" _hover={{ bg: "#FFE45E" }} onClick={() => void handleCreate()} isLoading={loading} loadingText="Criando" isDisabled={!canCreate}>Criar partida</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default CriarPartida;
