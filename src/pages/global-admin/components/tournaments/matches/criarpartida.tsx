import React, { useState, useEffect } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  Input,
  FormControl,
  FormLabel,
  Select,
  VStack,
  HStack,
  Textarea,
} from "@chakra-ui/react";
import { useDisclosure } from "@chakra-ui/react";
import { api } from '../../../../../API';
import SorteioPartida from "./sorteiopartida";
import { adminGlobalModalCloseButtonProps, adminGlobalModalContentProps, adminGlobalModalFooterProps, adminGlobalModalHeaderProps } from "../../../../../styles/adminGlobalModalStyles";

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
  logo: string;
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

interface CriarPartidaProps {
  isOpen: boolean;
  onClose: () => void;
  teams: Team[];
  onCreated: (createdMatch: Match) => void;
}

const CriarPartida: React.FC<CriarPartidaProps> = ({
  isOpen,
  onClose,
  teams,
  onCreated,
}) => {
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

  const {
    isOpen: isSorteioOpen,
    onOpen: onSorteioOpen,
    onClose: onSorteioClose,
  } = useDisclosure();

  const [rounds, setRounds] = useState<Round[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(false);


  useEffect(() => {
    if (!isOpen) return;

    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const [roundsRes, tournamentsRes] = await Promise.all([
          api.get<Round[]>(`/api/rounds`, {
            headers: {
              "Authorization": `Bearer ${token}`
            }
          }),
          api.get<Tournament[]>(`/api/tournaments`, {
            headers: {
              "Authorization": `Bearer ${token}`
            }
          }),
        ]);
        setRounds(roundsRes.data);
        setTournaments(tournamentsRes.data);
      } catch (error) {
        console.error("Erro ao buscar dados:", error);
      }
    };

    fetchData();
  }, [isOpen]);

  const handleChange = (field: keyof MatchCreateData, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Criar partida via backend
  const handleCreate = async () => {
    setLoading(true);

    const winner_team_id =
      formData.score_team1 > formData.score_team2
        ? formData.team1_id
        : formData.score_team2 > formData.score_team1
        ? formData.team2_id
        : null;

    const matchToSend = { ...formData, winner_team_id };

    try {
      const token = localStorage.getItem("token");
      const response = await api.post(
        `/api/matches`,
        matchToSend,
        {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        }
      );

      onCreated(response.data);
      onClose();
    } catch (error) {
      console.error("Erro ao criar partida:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenSorteio = () =>{
    onSorteioOpen();
    onClose();
  }
  
  return (
    <>
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="md">
      <ModalOverlay />
      <ModalContent p={4} {...adminGlobalModalContentProps}>
        <ModalHeader
          fontSize="2xl"
          fontWeight="bold"
          textAlign="center"
          pb={3}
          borderRadius="20px 20px 0 0"
          {...adminGlobalModalHeaderProps}
        >
          Criar Nova Partida
        </ModalHeader>
        <ModalCloseButton {...adminGlobalModalCloseButtonProps} />
        <ModalBody>
          <VStack spacing={5} pt={2}>
            <FormControl>
              <FormLabel>Rodada</FormLabel>
             <Select
              value={formData.round_id}
              onChange={(e) => handleChange("round_id", Number(e.target.value))}
              bg="gray.100"
              isDisabled={!formData.tournament_id}
            >
              <option value="">Selecione uma rodada</option>
              {rounds
                .filter((round) => round.tournament_id === formData.tournament_id)
                .map((round) => (
                  <option key={round.id} value={round.id}>
                    Rodada {round.order_number}
                  </option>
                ))}
            </Select>

            </FormControl>

            <FormControl>
              <FormLabel>Torneio</FormLabel>
              <Select
                value={formData.tournament_id}
                onChange={(e) => handleChange("tournament_id", Number(e.target.value))}
                bg="gray.100"
              >
                <option value="">Selecione um torneio</option>
                {tournaments.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.description}
                  </option>
                ))}
              </Select>
            </FormControl>

            <FormControl>
              <FormLabel>Time 1</FormLabel>
              <Select
                value={formData.team1_id}
                onChange={(e) => handleChange("team1_id", Number(e.target.value))}
                bg="gray.100"
              >
                <option value="">Selecione o time 1</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </FormControl>

            <FormControl>
              <FormLabel>Time 2</FormLabel>
              <Select
                value={formData.team2_id}
                onChange={(e) => handleChange("team2_id", Number(e.target.value))}
                bg="gray.100"
              >
                <option value="">Selecione o time 2</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </FormControl>

            <FormControl>
              <FormLabel fontSize="sm">Data e Hora</FormLabel>
              <Input
                type="datetime-local"
                value={formData.scheduled_at}
                onChange={(e) => handleChange("scheduled_at", e.target.value)}
                bg="gray.100"
                size="sm"
              />
            </FormControl>

            <FormControl>
              <FormLabel>Local</FormLabel>
              <Textarea
                value={formData.location || ""}
                onChange={(e) => handleChange("location", e.target.value)}
                bg="gray.100"
              />
            </FormControl>

            <HStack spacing={4}>
              <FormControl>
                <FormLabel>Placar Time 1</FormLabel>
                <Input
                  type="number"
                  value={formData.score_team1}
                  onChange={(e) => handleChange("score_team1", Number(e.target.value))}
                  bg="gray.100"
                />
              </FormControl>

              <FormControl>
                <FormLabel>Placar Time 2</FormLabel>
                <Input
                  type="number"
                  value={formData.score_team2}
                  onChange={(e) => handleChange("score_team2", Number(e.target.value))}
                  bg="gray.100"
                />
              </FormControl>
            </HStack>

            <FormControl>
              <FormLabel>Status</FormLabel>
              <Select
                value={formData.status}
                onChange={(e) => handleChange("status", e.target.value)}
                bg="gray.100"
              >
                <option value="AGENDADO">AGENDADO</option>
                <option value="EM_ANDAMENTO">EM_ANDAMENTO</option>
                <option value="FINALIZADO">FINALIZADO</option>
                <option value="CANCELADO">CANCELADO</option>
              </Select>
            </FormControl>
          </VStack>
        </ModalBody>
        <ModalFooter
        sx={{
          display:"flex",
          alignItems:"center",
          justifyContent:"space-between"
        }}
        {...adminGlobalModalFooterProps}
        >
          <Button variant="outline" onClick={onClose} color="#EAC53E" borderColor="#EAC53E" _hover={{ bg: "rgba(234, 197, 62, 0.1)" }}>
            Cancelar
          </Button>
          <Button onClick={handleOpenSorteio} bg="#102B40" color="#F5F7FA" border="1px solid rgba(234, 197, 62, 0.32)" _hover={{ bg: "#173851" }}>
            Sortear 
          </Button>
          <Button bg="#EAC53E" color="#07111D" _hover={{ bg: "#F2D35D" }} onClick={handleCreate} isLoading={loading}>
            Criar
          </Button>
        </ModalFooter>
     </ModalContent>
    </Modal>

     <SorteioPartida
        isOpen={isSorteioOpen}
        onClose={onSorteioClose}
        teams={teams}
        onCreated={(newMatch) =>{
          console.log("Partida criada no Sorteio!", newMatch);
          onCreated(newMatch);
          onSorteioClose();
        }}
        tournamentId={formData.tournament_id}
        />
    </>
  );
};

export default CriarPartida;
// 
