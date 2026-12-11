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
import { api } from '../../API';
import { adminGlobalModalCloseButtonProps, adminGlobalModalContentProps, adminGlobalModalFooterProps, adminGlobalModalHeaderProps } from "../../styles/adminGlobalModalStyles";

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

 

  useEffect(() => {
  if (!isOpen) return;

  const token = localStorage.getItem("token");
  const fetchAvailableTeams = async () => {
    try {
      // Pega todos os times do backend
      const teamsRes = await api.get(`/api/team`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      const allTeams = teamsRes.data;

      // Pega todas as inscrições do torneio
      const registrationsRes = await api.get(
        `/api/tournament_registrations?tournament_id=${tournamentId}`,
        {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        }
      );
      const registeredTeamIds = registrationsRes.data.map((reg: any) => reg.team_id);

      // Filtra apenas os times que ainda não estão registrados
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
    const token = localStorage.getItem("token");
    const now = new Date().toISOString();

    await api.post("/api/tournament_registrations",
      {
      team_id: Number(formData.team_id),
      tournament_id: tournamentId,
      group_label: formData.group_label,
      approved: formData.approved === "true",
      registered_at: now,
      created_at: now,
    }, {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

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
      <ModalContent p={4} {...adminGlobalModalContentProps}>
        <ModalHeader
          fontSize="2xl"
          fontWeight="bold"
          textAlign="center"
          pb={2}
          {...adminGlobalModalHeaderProps}
        >
          Inscrever Time no Torneio
        </ModalHeader>

        <ModalCloseButton {...adminGlobalModalCloseButtonProps} />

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

        <ModalFooter mt={4} {...adminGlobalModalFooterProps}>
          <Button onClick={onClose} mr={3} variant="outline" color="#EAC53E" borderColor="rgba(234, 197, 62, 0.5)">
            Cancelar
          </Button>
          <Button bg="#EAC53E" color="#07111D" _hover={{ bg: "#F5D75E" }} onClick={handleRegister} isLoading={loading} px={8}>
            Inscrever
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};
