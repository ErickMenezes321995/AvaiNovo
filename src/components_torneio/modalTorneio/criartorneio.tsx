import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Button,
  FormControl,
  FormLabel,
  Select,
  Input,
  useToast,
  VStack,
} from "@chakra-ui/react";
import { FC, useEffect, useState } from "react";
import axios from "axios";

interface RegisterTeamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  tournamentId: number;
}

export const RegisterTeamModal: FC<RegisterTeamModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  tournamentId,
}) => {
  const toast = useToast();

  const [formData, setFormData] = useState({
    team_id: "",
    group_label: "A",
    approved: "false",
  });

  const [loading, setLoading] = useState(false);
  const [availableTeams, setAvailableTeams] = useState<{ id: number; name: string }[]>([]);

  const headers = {
    apikey:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };

  useEffect(() => {
    if (!isOpen) return;

    const fetchAvailableTeams = async () => {
      try {
        const teamsRes = await axios.get(
          "https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/teams",
          { headers }
        );
        const allTeams = teamsRes.data;

        const registrationsRes = await axios.get(
          `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/tournament_registrations?tournament_id=eq.${tournamentId}`,
          { headers }
        );
        const registeredTeamIds = registrationsRes.data.map((reg: any) => reg.team_id);

        const filtered = allTeams.filter(
          (team: any) => !registeredTeamIds.includes(team.id)
        );

        setAvailableTeams(filtered);
      } catch (err) {
        console.error("Erro ao buscar times disponíveis", err);
        setAvailableTeams([]);
      }
    };

    fetchAvailableTeams();
  }, [isOpen, tournamentId]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async () => {
    if (!formData.team_id) {
      toast({
        title: "Selecione um time",
        status: "error",
        duration: 4000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);

    try {
      const now = new Date().toISOString();

      await axios.post(
        "https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/tournament_registrations",
        {
          team_id: Number(formData.team_id),
          tournament_id: tournamentId,
          group_label: formData.group_label,
          approved: formData.approved === "true",
          registered_at: now,
          created_at: now,
        },
        { headers }
      );

      toast({
        title: "Time inscrito com sucesso!",
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      onSuccess();
      onClose();

      setFormData({
        team_id: "",
        group_label: "A",
        approved: "false",
      });
    } catch (err) {
      console.error(err);
      toast({
        title: "Erro ao inscrever o time",
        description: "Verifique os dados e tente novamente.",
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="md">
      <ModalOverlay />
      <ModalContent bg="white" color="blue.900" borderRadius="2xl" p={4} boxShadow="xl">
        <ModalHeader
          fontSize="2xl"
          fontWeight="bold"
          textAlign="center"
          color="blue.700"
          borderBottom="1px solid #E2E8F0"
          pb={2}
        >
          Inscrever Time no Torneio
        </ModalHeader>

        <ModalCloseButton color="blue.700" />

        <ModalBody>
          <VStack spacing={5} pt={2}>
            <FormControl isRequired>
              <FormLabel>Selecione o Time</FormLabel>
              <Select
                name="team_id"
                value={formData.team_id}
                onChange={handleChange}
                placeholder="Selecione um time disponível"
                bg="gray.100"
                _focus={{ borderColor: "blue.500" }}
              >
                {availableTeams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </Select>
            </FormControl>

            <FormControl>
              <FormLabel>Grupo do Time</FormLabel>
              <Input
                name="group_label"
                value={formData.group_label}
                onChange={handleChange}
                placeholder="Ex: A, B, C..."
                bg="gray.100"
                _placeholder={{ color: "gray.500" }}
                _focus={{ borderColor: "blue.500" }}
              />
            </FormControl>

            <FormControl>
              <FormLabel>Aprovado?</FormLabel>
              <Select
                name="approved"
                value={formData.approved}
                onChange={handleChange}
                bg="gray.100"
                _focus={{ borderColor: "blue.500" }}
              >
                <option value="false"> Não</option>
                <option value="true"> Sim</option>
              </Select>
            </FormControl>
          </VStack>
        </ModalBody>

        <ModalFooter mt={4}>
          <Button onClick={onClose} mr={3} variant="outline" color="blue.700" borderColor="blue.500">
            Cancelar
          </Button>
          <Button colorScheme="blue" onClick={handleRegister} isLoading={loading} px={8}>
            Inscrever
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};
