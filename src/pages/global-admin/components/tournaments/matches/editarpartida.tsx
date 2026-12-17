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
import { api } from '../../../../../API';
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

interface Team {
  id: number;
  name: string;
  logo: string;
}

interface Round {
  id: number;
  name: string;
}

interface Tournament {
  id: number;
  description: string;
}

interface EditarPartidaProps {
  isOpen: boolean;
  onClose: () => void;
  match: Match | null;
  teams: Team[];
  onUpdated: (updatedMatch: Match) => void;
  onDelete: (matchId: number) => Promise<void>;
}

const EditarPartida: React.FC<EditarPartidaProps> = ({
  isOpen,
  onClose,
  match,
  teams,
  onUpdated,
  onDelete,
}) => {
  const [formData, setFormData] = useState<Match | null>(null);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

   useEffect(() => {
    if (match) setFormData(match);
  }, [match]);

  // Buscar rounds e torneios do backend local
  useEffect(() => {
    if (!isOpen) return;

    const fetchRoundsAndTournaments = async () => {
      try {
        const token = localStorage.getItem("token");
        const [roundsRes, tournamentsRes] = await Promise.all([
          api.get("/api/rounds", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          api.get("/api/tournaments", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

        setRounds(roundsRes.data);
        setTournaments(tournamentsRes.data);
      } catch (error) {
        console.error("Erro ao buscar rounds/tournaments:", error);
      }
    };

    fetchRoundsAndTournaments();
  }, [isOpen]);

  if (!formData) return null;

  const handleChange = (field: keyof Match, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  // Salvar alterações da partida via backend local
  const handleSave = async () => {
    setLoading(true);

    const winner_team_id =
      formData.score_team1 > formData.score_team2
        ? formData.team1_id
        : formData.score_team2 > formData.score_team1
        ? formData.team2_id
        : null;

    const updatedMatch = { ...formData, winner_team_id };

    try {
      const response = await api.put(
        `/api/matches/${formData.id}`,
        updatedMatch,
          {headers: {Authorization: `Bearer ${localStorage.getItem("token")}`}}
      );
      onUpdated(response.data);
      onClose();
    } catch (error) {
      console.error("Erro ao salvar a partida:", error);
    } finally {
      setLoading(false);
    }
  };

  // Excluir partida via backend local
  const handleDelete = async () => {
    setDeleting(true);
    try {
      const token = localStorage.getItem("token");
      await api.delete(`/api/matches/${formData.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      onDelete(formData.id);
      onClose();
    } catch (error) {
      console.error("Erro ao deletar a partida:", error);
    } finally {
      setDeleting(false);
    }
  };

  return (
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
          Editar Partida {formData.id}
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
              >
                {rounds.map((round) => (
                  <option key={round.id} value={round.id}>
                    {round.name}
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
                {tournaments.map((tournament) => (
                  <option key={tournament.id} value={tournament.id}>
                    {tournament.description}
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
                {teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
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
                {teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </Select>
            </FormControl>

            <FormControl>
              <FormLabel>Data e Hora</FormLabel>
              <Input
                type="datetime-local"
                value={formData.scheduled_at}
                onChange={(e) => handleChange("scheduled_at", e.target.value)}
                bg="gray.100"
              />
            </FormControl>

            <FormControl>
              <FormLabel>Local</FormLabel>
              <Textarea
                value={formData.location || ""}
                onChange={(e) => handleChange("location", e.target.value)}
                bg="gray.100"
                placeholder="Informe o local da partida"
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

        <ModalFooter mt={4} {...adminGlobalModalFooterProps}>
          <Button onClick={onClose} mr={3} variant="outline" color="#EAC53E" borderColor="#EAC53E" _hover={{ bg: "rgba(234, 197, 62, 0.1)" }}>
            Cancelar
          </Button>
          <Button
            colorScheme="red"
            mr={3}
            onClick={handleDelete}
            isLoading={deleting}
            loadingText="Excluindo"
          >
            Excluir
          </Button>
          <Button bg="#EAC53E" color="#07111D" _hover={{ bg: "#F2D35D" }} onClick={handleSave} isLoading={loading} px={8}>
            Salvar
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default EditarPartida;
