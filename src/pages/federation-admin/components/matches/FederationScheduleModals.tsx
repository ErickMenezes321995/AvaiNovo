import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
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
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { FiEdit3, FiShield, FiShuffle } from "react-icons/fi";
import { GiCrossedSwords } from "react-icons/gi";
import { api, isAxiosError } from "../../../../API";
import type {
  FederationMatch,
  FederationMatchTeam,
  FederationRound,
  FederationTournament,
  MatchCreatePayload,
} from "../../../DashFederacao/federationMatchesTypes";

const modalContentProps = {
  bg: "#061B38",
  color: "#F5F7FA",
  border: "1px solid rgba(92, 139, 190, 0.34)",
  borderRadius: "16px",
  mx: 3,
};

const controlProps = {
  color: "#F5F7FA",
  bg: "rgba(3, 19, 43, 0.74)",
  borderColor: "rgba(92, 139, 190, 0.35)",
  _placeholder: { color: "#8298B2" },
  _focus: { borderColor: "#FFD700", boxShadow: "0 0 0 1px #FFD700" },
} as const;

const getErrorMessage = (error: unknown, action: string) => {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    const message = (error.response?.data as { message?: string } | undefined)?.message;
    if (status === 401) return "Sua sessão expirou. Entre novamente para continuar.";
    if (status === 403) return "A API não autorizou esta operação para a sessão atual.";
    if (message) return message;
    if (status) return `A API respondeu com erro HTTP ${status} ao ${action}.`;
  }
  return error instanceof Error ? error.message : `Não foi possível ${action}.`;
};

const toDateTimeInput = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
};

interface RoundModalProps {
  isOpen: boolean;
  onClose: () => void;
  tournament: FederationTournament;
  round?: FederationRound | null;
  onSaved: (round: FederationRound) => void;
  onDeleted: (roundId: string) => void;
}

export const RoundManagementModal = ({ isOpen, onClose, tournament, round, onSaved, onDeleted }: RoundModalProps) => {
  const toast = useToast();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const { isOpen: isDeleteOpen, onOpen: openDelete, onClose: closeDelete } = useDisclosure();
  const [orderNumber, setOrderNumber] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState("ABERTO");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setOrderNumber(round ? String(round.order_number) : "");
    setStartDate(toDateTimeInput(round?.start_date));
    setEndDate(toDateTimeInput(round?.end_date));
    setStatus(round?.status || "ABERTO");
  }, [isOpen, round]);

  const saveRound = async () => {
    const order = Number(orderNumber);
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (!Number.isInteger(order) || order < 1 || !startDate || !endDate || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      toast({ title: "Confira os dados da rodada", description: "Informe uma ordem positiva e datas válidas, com término após o início.", status: "warning", duration: 4000, isClosable: true });
      return;
    }

    const payload = {
      tournament_id: tournament.id,
      order_number: order,
      start_date: start.toISOString(),
      end_date: end.toISOString(),
      status: round ? status : "ABERTO",
    };
    setSaving(true);
    try {
      const response = round
        ? await api.put<FederationRound>(`/api/rounds/${round.id}`, payload)
        : await api.post<FederationRound>("/api/rounds", payload);
      onSaved(response.data);
      toast({ title: round ? "Rodada atualizada" : "Rodada criada", status: "success", duration: 3000, isClosable: true });
      onClose();
    } catch (error) {
      toast({ title: "Não foi possível salvar a rodada", description: getErrorMessage(error, "salvar a rodada"), status: "error", duration: 5000, isClosable: true });
    } finally {
      setSaving(false);
    }
  };

  const deleteRound = async () => {
    if (!round) return;
    setDeleting(true);
    try {
      await api.delete(`/api/rounds/${round.id}`);
      onDeleted(String(round.id));
      closeDelete();
      onClose();
      toast({ title: "Rodada excluída", status: "success", duration: 3000, isClosable: true });
    } catch (error) {
      toast({ title: "Não foi possível excluir a rodada", description: getErrorMessage(error, "excluir a rodada"), status: "error", duration: 5000, isClosable: true });
    } finally {
      setDeleting(false);
    }
  };

  return <>
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="md">
      <ModalOverlay bg="rgba(0, 8, 19, 0.72)" />
      <ModalContent {...modalContentProps} p={0}>
        <ModalHeader>{round ? `Editar rodada ${round.order_number}` : "Nova rodada"}</ModalHeader>
        <ModalCloseButton color="#B5C4D8" />
        <ModalBody>
          <Stack spacing={4}>
            <FormControl>
              <FormLabel color="#B5C4D8">Torneio</FormLabel>
              <Input value={tournament.description || `Torneio ${tournament.id}`} isReadOnly {...controlProps} />
            </FormControl>
            <FormControl isRequired>
              <FormLabel color="#B5C4D8">Número da rodada</FormLabel>
              <Input type="number" min={1} step={1} value={orderNumber} onChange={(event) => setOrderNumber(event.target.value)} {...controlProps} bg={controlProps.bg} />
            </FormControl>
            <Grid w="100%" minW={0} templateColumns={{ base: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))" }} gap={3}>
              <FormControl isRequired minW={0}>
                <FormLabel color="#B5C4D8">Data de início</FormLabel>
                <Input minW={0} type="datetime-local" value={startDate} onChange={(event) => setStartDate(event.target.value)} {...controlProps} />
              </FormControl>
              <FormControl isRequired minW={0}>
                <FormLabel color="#B5C4D8">Data de término</FormLabel>
                <Input minW={0} type="datetime-local" value={endDate} onChange={(event) => setEndDate(event.target.value)} {...controlProps} />
              </FormControl>
            </Grid>
            {round && <FormControl>
              <FormLabel color="#B5C4D8">Status</FormLabel>
              <Select value={status} onChange={(event) => setStatus(event.target.value)} {...controlProps}>
                {["ABERTO", "EM_ANDAMENTO", "FINALIZADO", "CANCELADO"].map((value) => <option key={value} value={value} style={{ color: "#03132B" }}>{value.replace("_", " ")}</option>)}
              </Select>
            </FormControl>}
            <Text color="#8298B2" fontSize="xs">A API de rodadas recebe torneio, ordem, datas e status. O contrato atual não inclui um campo de fase.</Text>
          </Stack>
        </ModalBody>
        <ModalFooter gap={3} flexWrap="wrap" justifyContent="flex-end">
          {round && <Button minW={0} whiteSpace="normal" mr="auto" color="#FCA5A5" variant="outline" borderColor="rgba(220,38,38,.45)" onClick={openDelete} isDisabled={saving || deleting}>Excluir</Button>}
          <Button minW={0} whiteSpace="normal" variant="outline" color="#DCE5EC" borderColor="rgba(92,139,190,.35)" onClick={onClose} isDisabled={saving || deleting}>Cancelar</Button>
          <Button minW={0} whiteSpace="normal" color="#03132B" bg="#FFD700" _hover={{ bg: "#FFE45E" }} onClick={() => void saveRound()} isLoading={saving} loadingText="Salvando">{round ? "Salvar alterações" : "Criar rodada"}</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
    <AlertDialog isOpen={isDeleteOpen} leastDestructiveRef={cancelRef} onClose={closeDelete} isCentered>
      <AlertDialogOverlay bg="rgba(0,8,19,.72)"><AlertDialogContent {...modalContentProps}>
        <AlertDialogHeader>Excluir rodada</AlertDialogHeader>
        <AlertDialogBody color="#B5C4D8">Confirma a exclusão da rodada {round?.order_number}? A API pode impedir a operação se houver partidas vinculadas.</AlertDialogBody>
        <AlertDialogFooter gap={3}><Button ref={cancelRef} variant="outline" color="#DCE5EC" borderColor="rgba(92,139,190,.35)" onClick={closeDelete} isDisabled={deleting}>Cancelar</Button><Button color="#FFF1F2" bg="#9F2632" _hover={{ bg: "#B42332" }} onClick={() => void deleteRound()} isLoading={deleting}>Excluir rodada</Button></AlertDialogFooter>
      </AlertDialogContent></AlertDialogOverlay>
    </AlertDialog>
  </>;
};

interface MatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  tournament: FederationTournament;
  rounds: FederationRound[];
  selectedRound: FederationRound | null;
  teams: FederationMatchTeam[];
  matches: FederationMatch[];
  match?: FederationMatch | null;
  onSaved: (match: FederationMatch) => void;
  onDeleted: (matchId: string) => void;
}

export const MatchManagementModal = ({ isOpen, onClose, tournament, rounds, selectedRound, teams, matches, match, onSaved, onDeleted }: MatchModalProps) => {
  const toast = useToast();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const drawTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { isOpen: isDeleteOpen, onOpen: openDelete, onClose: closeDelete } = useDisclosure();
  const [roundId, setRoundId] = useState("");
  const [team1Id, setTeam1Id] = useState("");
  const [team2Id, setTeam2Id] = useState("");
  const [creationMode, setCreationMode] = useState<"manual" | "automatic">("manual");
  const [drawnMatch, setDrawnMatch] = useState<{ team1Id: string; team2Id: string } | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [scheduledAt, setScheduledAt] = useState("");
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState("AGENDADO");
  const [score1, setScore1] = useState("0");
  const [score2, setScore2] = useState("0");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (drawTimerRef.current) {
      clearTimeout(drawTimerRef.current);
      drawTimerRef.current = null;
    }
    setIsDrawing(false);
    if (!isOpen) return;
    setRoundId(String(match?.round_id ?? selectedRound?.id ?? ""));
    setTeam1Id(String(match?.team1_id ?? ""));
    setTeam2Id(String(match?.team2_id ?? ""));
    setCreationMode("manual");
    setDrawnMatch(null);
    setScheduledAt(toDateTimeInput(match?.scheduled_at));
    setLocation(match?.location || "");
    setStatus(match?.status || "AGENDADO");
    setScore1(String(match?.score_team1 ?? 0));
    setScore2(String(match?.score_team2 ?? 0));
  }, [isOpen, match, selectedRound]);

  useEffect(() => () => {
    if (drawTimerRef.current) clearTimeout(drawTimerRef.current);
  }, []);

  const sortedRounds = useMemo(() => [...rounds].sort((a, b) => a.order_number - b.order_number), [rounds]);
  const eligibleTeams = useMemo(() => {
    if (!roundId) return [];
    const occupiedTeamIds = new Set<string>();
    const seenTeamIds = new Set<string>();
    matches.forEach((existing) => {
      if (String(existing.tournament_id) !== String(tournament.id) || String(existing.round_id) !== roundId) return;
      occupiedTeamIds.add(String(existing.team1_id));
      occupiedTeamIds.add(String(existing.team2_id));
    });
    return teams.filter((team) => {
      const id = String(team.id);
      if (seenTeamIds.has(id) || occupiedTeamIds.has(id)) return false;
      seenTeamIds.add(id);
      return true;
    });
  }, [matches, roundId, teams, tournament.id]);

  const drawMatch = () => {
    if (eligibleTeams.length < 2 || isDrawing) return;
    const pairs: Array<{ team1Id: string; team2Id: string }> = [];
    for (let first = 0; first < eligibleTeams.length; first += 1) {
      for (let second = first + 1; second < eligibleTeams.length; second += 1) {
        const firstId = String(eligibleTeams[first].id);
        const secondId = String(eligibleTeams[second].id);
        const isPreviousPair = drawnMatch && (
          (drawnMatch.team1Id === firstId && drawnMatch.team2Id === secondId) ||
          (drawnMatch.team1Id === secondId && drawnMatch.team2Id === firstId)
        );
        if (!isPreviousPair) pairs.push({ team1Id: firstId, team2Id: secondId });
      }
    }
    const choices = pairs.length ? pairs : [{ team1Id: String(eligibleTeams[0].id), team2Id: String(eligibleTeams[1].id) }];
    const pickedPair = choices[Math.floor(Math.random() * choices.length)];
    const selectedPair = Math.random() < 0.5
      ? pickedPair
      : { team1Id: pickedPair.team2Id, team2Id: pickedPair.team1Id };
    setIsDrawing(true);
    setDrawnMatch(selectedPair);
    setTeam1Id(selectedPair.team1Id);
    setTeam2Id(selectedPair.team2Id);
    drawTimerRef.current = setTimeout(() => {
      setIsDrawing(false);
      drawTimerRef.current = null;
    }, 180);
  };

  const changeRound = (value: string) => {
    setRoundId(value);
    setTeam1Id("");
    setTeam2Id("");
    setDrawnMatch(null);
  };

  const saveMatch = async () => {
    const homeScore = Number(score1);
    const awayScore = Number(score2);
    const matchRound = rounds.find((item) => String(item.id) === roundId);
    const finalTeam1Id = !match && creationMode === "automatic" ? drawnMatch?.team1Id ?? "" : team1Id;
    const finalTeam2Id = !match && creationMode === "automatic" ? drawnMatch?.team2Id ?? "" : team2Id;
    if (!match && creationMode === "automatic" && (!drawnMatch || !eligibleTeams.some((team) => String(team.id) === finalTeam1Id) || !eligibleTeams.some((team) => String(team.id) === finalTeam2Id))) {
      toast({ title: "Sorteie um novo confronto", description: "Os times do sorteio não estão mais disponíveis nesta rodada.", status: "warning", duration: 4000, isClosable: true });
      setDrawnMatch(null);
      return;
    }
    if (!matchRound || !finalTeam1Id || !finalTeam2Id || !scheduledAt || Number.isNaN(new Date(scheduledAt).getTime()) || finalTeam1Id === finalTeam2Id) {
      toast({ title: "Confira os dados da partida", description: "Selecione rodada, dois times diferentes e uma data/horário válidos.", status: "warning", duration: 4000, isClosable: true });
      return;
    }
    if (!Number.isInteger(homeScore) || !Number.isInteger(awayScore) || homeScore < 0 || awayScore < 0) {
      toast({ title: "Placar inválido", description: "Os gols precisam ser números inteiros iguais ou maiores que zero.", status: "warning", duration: 4000, isClosable: true });
      return;
    }
    const duplicate = matches.some((existing) =>
      String(existing.id) !== String(match?.id) &&
      String(existing.tournament_id) === String(tournament.id) &&
      String(existing.round_id) === roundId &&
      String(existing.team1_id) === finalTeam1Id && String(existing.team2_id) === finalTeam2Id
    );
    if (duplicate) {
      toast({ title: "Confronto já cadastrado", description: "Este par de times já possui uma partida nesta rodada.", status: "warning", duration: 4000, isClosable: true });
      return;
    }
    const payload: MatchCreatePayload = {
      round_id: matchRound.id,
      tournament_id: tournament.id,
      team1_id: finalTeam1Id,
      team2_id: finalTeam2Id,
      scheduled_at: new Date(scheduledAt).toISOString(),
      location: location.trim() || null,
      score_team1: homeScore,
      score_team2: awayScore,
      status,
      winner_team_id: homeScore > awayScore ? finalTeam1Id : awayScore > homeScore ? finalTeam2Id : null,
    };

    setSaving(true);
    try {
      const response = match
        ? await api.put<FederationMatch>(`/api/matches/${match.id}`, { ...payload, id: match.id })
        : await api.post<FederationMatch>("/api/matches", payload);
      onSaved(response.data);
      toast({ title: match ? "Partida atualizada" : "Partida criada", status: "success", duration: 3000, isClosable: true });
      onClose();
    } catch (error) {
      toast({ title: "Não foi possível salvar a partida", description: getErrorMessage(error, "salvar a partida"), status: "error", duration: 5000, isClosable: true });
    } finally {
      setSaving(false);
    }
  };

  const deleteMatch = async () => {
    if (!match) return;
    setDeleting(true);
    try {
      await api.delete(`/api/matches/${match.id}`);
      onDeleted(String(match.id));
      closeDelete();
      onClose();
      toast({ title: "Partida excluída", status: "success", duration: 3000, isClosable: true });
    } catch (error) {
      toast({ title: "Não foi possível excluir a partida", description: getErrorMessage(error, "excluir a partida"), status: "error", duration: 5000, isClosable: true });
    } finally {
      setDeleting(false);
    }
  };

  const selectedHomeTeam = teams.find((team) => String(team.id) === (drawnMatch?.team1Id ?? ""));
  const selectedAwayTeam = teams.find((team) => String(team.id) === (drawnMatch?.team2Id ?? ""));

  return <>
    <Modal isOpen={isOpen} onClose={onClose} isCentered size={match ? "lg" : "xl"}>
      <ModalOverlay bg="rgba(0, 8, 19, 0.72)" />
      <ModalContent {...modalContentProps} p={0} w={match ? undefined : "calc(100vw - 24px)"} maxW={match ? undefined : "760px"} h={match ? undefined : "auto"} borderRadius={match ? "16px" : "18px"}>
        <ModalHeader px={match ? undefined : "24px"} pt={match ? undefined : "24px"} pb={match ? undefined : "16px"} pr={match ? 12 : "24px"}>
          {match ? "Editar partida" : <HStack align="start" spacing={3}>
            <Box color="#FFD700" fontSize="24px" mt="1px"><GiCrossedSwords /></Box>
            <Stack spacing={1}>
              <Text color="white" fontSize="xl" lineHeight="1.2">Nova partida</Text>
              <Text color="#91A4BD" fontSize="sm" fontWeight="normal">Defina o confronto da rodada.</Text>
            </Stack>
          </HStack>}
        </ModalHeader>
        <ModalCloseButton color="#B5C4D8" />
        <ModalBody px={match ? undefined : "24px"} pt={match ? undefined : 0} pb={match ? undefined : "16px"}>
          <Stack w="100%" p={0} m={0} spacing={4}>
            {!match && <HStack p="4px" bg="rgba(3,19,43,.7)" border="1px solid rgba(92,139,190,.25)" borderRadius="12px" spacing={2}>
              {(["manual", "automatic"] as const).map((mode) => {
                const active = creationMode === mode;
                return <Button key={mode} flex="1" h="42px" borderRadius="9px" border="1px solid" borderColor={active ? "#FFD700" : "transparent"} bg={active ? "rgba(255,215,0,.11)" : "transparent"} color={active ? "#FFD700" : "#91A4BD"} _hover={{ bg: active ? "rgba(255,215,0,.15)" : "rgba(92,139,190,.1)" }} aria-pressed={active} onClick={() => { if (mode === "manual") setDrawnMatch(null); setCreationMode(mode); }} leftIcon={mode === "manual" ? <FiEdit3 /> : <FiShuffle />}>
                  {mode === "manual" ? "Seleção manual" : "Sorteio automático"}
                </Button>;
              })}
            </HStack>}

            {match ? <>
              <FormControl><FormLabel color="#B5C4D8">Torneio</FormLabel><Input value={tournament.description || `Torneio ${tournament.id}`} isReadOnly {...controlProps} /></FormControl>
              <FormControl isRequired><FormLabel color="#B5C4D8">Rodada</FormLabel><Select value={roundId} onChange={(event) => setRoundId(event.target.value)} {...controlProps}><option value="" style={{ color: "#03132B" }}>Selecione uma rodada</option>{sortedRounds.map((item) => <option key={String(item.id)} value={String(item.id)} style={{ color: "#03132B" }}>Rodada {item.order_number}</option>)}</Select></FormControl>
            </> : <Grid templateColumns={{ base: "1fr", sm: "repeat(2, minmax(0, 1fr))" }} gap={4}>
              <FormControl><FormLabel color="#B5C4D8">Torneio</FormLabel><Input value={tournament.description || `Torneio ${tournament.id}`} isReadOnly {...controlProps} /></FormControl>
              <FormControl isRequired><FormLabel color="#B5C4D8">Rodada</FormLabel><Select value={roundId} onChange={(event) => changeRound(event.target.value)} {...controlProps}><option value="" style={{ color: "#03132B" }}>Selecione uma rodada</option>{sortedRounds.map((item) => <option key={String(item.id)} value={String(item.id)} style={{ color: "#03132B" }}>Rodada {item.order_number}</option>)}</Select></FormControl>
            </Grid>}

            {!match && creationMode === "automatic" ? <Stack spacing={4}>
              <Box w="100%" p={0} m={0} bg="#081F3E" border="1px solid rgba(92,139,190,.3)" borderRadius="14px">
                <HStack justify="space-between" mb={5} spacing={3}>
                  <Text fontWeight="semibold" color="white">Sortear confronto</Text>
                  <Badge color="#9DE6B0" bg="rgba(34,197,94,.12)" border="1px solid rgba(34,197,94,.28)" borderRadius="full" px={3} py={1} whiteSpace="nowrap">{eligibleTeams.length} {eligibleTeams.length === 1 ? "time elegível" : "times elegíveis"}</Badge>
                </HStack>
                <Grid templateColumns="minmax(0, 1fr) auto minmax(0, 1fr)" alignItems="center" gap={{ base: 2, sm: 5 }} opacity={isDrawing ? 0.68 : 1} transform={isDrawing ? "scale(.985)" : "scale(1)"} transition="opacity 180ms ease, transform 180ms ease">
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
                <Button mt={5} w="full" variant="outline" leftIcon={<FiShuffle />} color="#FFD700" borderColor="rgba(255,215,0,.55)" _hover={{ bg: "rgba(255,215,0,.1)", borderColor: "#FFD700" }} onClick={drawMatch} isDisabled={eligibleTeams.length < 2 || !roundId || isDrawing}>
                  {drawnMatch ? "Sortear novamente" : "Sortear confronto"}
                </Button>
                <Text mt={3} textAlign="center" color="#8298B2" fontSize="xs">Apenas times aprovados e disponíveis nesta rodada.</Text>
                {roundId && eligibleTeams.length < 2 && <Text mt={2} textAlign="center" color="#F6C453" fontSize="xs">Não há dois times elegíveis para esta rodada.</Text>}
              </Box>
              <Grid templateColumns={{ base: "1fr", sm: "repeat(2, minmax(0, 1fr))" }} gap={4}>
                <FormControl isRequired><FormLabel color="#B5C4D8">Data e horário</FormLabel><Input type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} {...controlProps} /></FormControl>
                <FormControl><FormLabel color="#B5C4D8">Local</FormLabel><Input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Opcional" {...controlProps} /></FormControl>
              </Grid>
            </Stack> : <>
              {(match || creationMode === "manual") && (match ? <HStack align="start" spacing={3}>
                <FormControl isRequired><FormLabel color="#B5C4D8">Time mandante</FormLabel><Select value={team1Id} onChange={(event) => setTeam1Id(event.target.value)} {...controlProps}><option value="" style={{ color: "#03132B" }}>Selecione</option>{teams.map((team) => <option key={String(team.id)} value={String(team.id)} style={{ color: "#03132B" }}>{team.name || `Time ${team.id}`}</option>)}</Select></FormControl>
                <FormControl isRequired><FormLabel color="#B5C4D8">Time visitante</FormLabel><Select value={team2Id} onChange={(event) => setTeam2Id(event.target.value)} {...controlProps}><option value="" style={{ color: "#03132B" }}>Selecione</option>{teams.map((team) => <option key={String(team.id)} value={String(team.id)} style={{ color: "#03132B" }}>{team.name || `Time ${team.id}`}</option>)}</Select></FormControl>
              </HStack> : <Grid templateColumns={{ base: "1fr", sm: "repeat(2, minmax(0, 1fr))" }} gap={4}>
                <FormControl isRequired><FormLabel color="#B5C4D8">Time mandante</FormLabel><Select value={team1Id} onChange={(event) => setTeam1Id(event.target.value)} {...controlProps}><option value="" style={{ color: "#03132B" }}>Selecione</option>{teams.map((team) => <option key={String(team.id)} value={String(team.id)} disabled={String(team.id) === team2Id} style={{ color: "#03132B" }}>{team.name || `Time ${team.id}`}</option>)}</Select></FormControl>
                <FormControl isRequired><FormLabel color="#B5C4D8">Time visitante</FormLabel><Select value={team2Id} onChange={(event) => setTeam2Id(event.target.value)} {...controlProps}><option value="" style={{ color: "#03132B" }}>Selecione</option>{teams.map((team) => <option key={String(team.id)} value={String(team.id)} disabled={String(team.id) === team1Id} style={{ color: "#03132B" }}>{team.name || `Time ${team.id}`}</option>)}</Select></FormControl>
              </Grid>)}
              {match ? <HStack align="start" spacing={3}>
                <FormControl isRequired><FormLabel color="#B5C4D8">Data e horário</FormLabel><Input type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} {...controlProps} /></FormControl>
                <FormControl><FormLabel color="#B5C4D8">Local</FormLabel><Input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Opcional" {...controlProps} /></FormControl>
              </HStack> : <Grid templateColumns={{ base: "1fr", sm: "repeat(2, minmax(0, 1fr))" }} gap={4}>
                <FormControl isRequired><FormLabel color="#B5C4D8">Data e horário</FormLabel><Input type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} {...controlProps} /></FormControl>
                <FormControl><FormLabel color="#B5C4D8">Local</FormLabel><Input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Opcional" {...controlProps} /></FormControl>
              </Grid>}
            </>}
            {match && <>
              <HStack align="start" spacing={3}>
                <FormControl><FormLabel color="#B5C4D8">Gols do mandante</FormLabel><Input type="number" min={0} step={1} value={score1} onChange={(event) => setScore1(event.target.value)} {...controlProps} /></FormControl>
                <FormControl><FormLabel color="#B5C4D8">Gols do visitante</FormLabel><Input type="number" min={0} step={1} value={score2} onChange={(event) => setScore2(event.target.value)} {...controlProps} /></FormControl>
              </HStack>
              <FormControl><FormLabel color="#B5C4D8">Status</FormLabel><Select value={status} onChange={(event) => setStatus(event.target.value)} {...controlProps}>{["AGENDADO", "EM_ANDAMENTO", "FINALIZADO", "CANCELADO"].map((value) => <option key={value} value={value} style={{ color: "#03132B" }}>{value.replace("_", " ")}</option>)}</Select></FormControl>
            </>}
          </Stack>
        </ModalBody>
        <ModalFooter gap={3} borderTop={match ? undefined : "1px solid rgba(92,139,190,.24)"} px={match ? undefined : "24px"} pt={match ? undefined : "12px"} pb={match ? undefined : "20px"}>
          {match && <Button mr="auto" color="#FCA5A5" variant="outline" borderColor="rgba(220,38,38,.45)" onClick={openDelete} isDisabled={saving || deleting}>Excluir</Button>}
          <Button variant="outline" color="#DCE5EC" borderColor="rgba(92,139,190,.35)" onClick={onClose} isDisabled={saving || deleting}>Cancelar</Button>
          <Button color="#03132B" bg="#FFD700" _hover={{ bg: "#FFE45E" }} onClick={() => void saveMatch()} isLoading={saving} loadingText="Salvando" isDisabled={!match && creationMode === "automatic" && !drawnMatch}>{match ? "Salvar alterações" : "Criar partida"}</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
    <AlertDialog isOpen={isDeleteOpen} leastDestructiveRef={cancelRef} onClose={closeDelete} isCentered>
      <AlertDialogOverlay bg="rgba(0,8,19,.72)"><AlertDialogContent {...modalContentProps}>
        <AlertDialogHeader>Excluir partida</AlertDialogHeader>
        <AlertDialogBody color="#B5C4D8">Confirma a exclusão desta partida? Essa operação não pode ser desfeita.</AlertDialogBody>
        <AlertDialogFooter gap={3}><Button ref={cancelRef} variant="outline" color="#DCE5EC" borderColor="rgba(92,139,190,.35)" onClick={closeDelete} isDisabled={deleting}>Cancelar</Button><Button color="#FFF1F2" bg="#9F2632" _hover={{ bg: "#B42332" }} onClick={() => void deleteMatch()} isLoading={deleting}>Excluir partida</Button></AlertDialogFooter>
      </AlertDialogContent></AlertDialogOverlay>
    </AlertDialog>
  </>;
};
