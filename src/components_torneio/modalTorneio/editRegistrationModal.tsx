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
  Input,
  Select,
  useToast,
  VStack,
  Flex,
} from "@chakra-ui/react";
import { FC, useEffect, useState } from "react";
import axios from "axios";

interface EditRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  registration: {
    id: number;
    team_id: number;
    tournament_id: number;
    registered_at: string;
    created_at: string;
    approved: boolean;
    group_label: string;
  };
  onSuccess: () => void;
}

export const EditRegistrationModal: FC<EditRegistrationModalProps> = ({
  isOpen,
  onClose,
  registration,
  onSuccess,
}) => {
  const toast = useToast();

  const [formData, setFormData] = useState({
    group_label: registration.group_label,
    approved: registration.approved ? "true" : "false",
  });

  const [loading, setLoading] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const headers = {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
            apikey:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
    "Content-Type": "application/json",
  };

  useEffect(() => {
    if (registration.team_id) {
      axios
        .get(
          `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/teams?id=eq.${registration.team_id}`,
          { headers }
        )
        .then((res) => {
          const team = res.data[0];
          if (team) {
            setTeamName(team.name);
          }
        })
        .catch((err) =>
          console.error("Erro ao buscar nome do time:", err)
        );
    }
  }, [registration.team_id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

const handleUpdate = async () => {
  setLoading(true);
  try {
    const token = localStorage.getItem("token");
    await axios.patch(
      `http://localhost:8080/api/tournament_registrations/${registration.id}`,
      {
        team_id: registration.team_id,
        registered_at: registration.registered_at,
        created_at: registration.created_at,
        approved: formData.approved === "true",
        group_label: formData.group_label,
        tournament_id: registration.tournament_id,
      },
      { headers:{Authporization: `Bearer ${token}`}}
    );

    toast({
      title: "Inscrição atualizada com sucesso!",
      status: "success",
      duration: 3000,
      isClosable: true,
    });

    onSuccess();
    onClose();
  } catch (err) {
    console.error(err);
    toast({
      title: "Erro ao atualizar inscrição",
      description: "Verifique os dados e tente novamente.",
      status: "error",
      isClosable: true,
    });
  } finally {
    setLoading(false);
  }
};



  const handleDelete = async () => {
  setLoading(true);
  try {
    const token = localStorage.getItem("token");
    await axios.delete(
      `http://localhost:8080/api/tournament_registrations/${registration.id}`,
      {headers: {Authorization: `Bearer ${token}`}}
    );

    toast({
      title: "Inscrição excluída com sucesso!",
      status: "success",
      duration: 3000,
      isClosable: true,
    });

    onSuccess();
    onClose();
  } catch (err) {
    console.error(err);
    toast({
      title: "Erro ao excluir inscrição",
      description: "Tente novamente mais tarde.",
      status: "error",
      isClosable: true,
    });
  } finally {
    setLoading(false);
    setShowConfirmDelete(false);
  }
};

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="xl">
      <ModalOverlay />
      <ModalContent bg="white" color="blue.900" borderRadius="2xl" p={4}>
        <ModalHeader
          fontSize="2xl"
          fontWeight="bold"
          textAlign="center"
          color="blue.700"
        >
          Editar Inscrição
        </ModalHeader>
        <ModalCloseButton color="blue.700" />
        <ModalBody>
          <VStack spacing={5} pt={2}>
            <FormControl isRequired>
              <FormLabel>Nome do Time</FormLabel>
              <Input
                value={teamName}
                isReadOnly
                bg="gray.100"
                _readOnly={{ color: "gray.700" }}
              />
            </FormControl>

            <FormControl>
              <FormLabel>Grupo do Time</FormLabel>
              <Input
                name="group_label"
                value={formData.group_label}
                onChange={handleChange}
                placeholder="Ex: A, B, C..."
                bg="gray.100"
              />
            </FormControl>

            <FormControl>
              <FormLabel>Aprovado?</FormLabel>
              <Select
                name="approved"
                value={formData.approved}
                onChange={handleChange}
                bg="gray.100"
              >
                <option value="false">Não</option>
                <option value="true">Sim</option>
              </Select>
            </FormControl>
          </VStack>

          {showConfirmDelete && (
            <Flex
              direction="column"
              bg="red.600"
              color="white"
              p={4}
              borderRadius="lg"
              mt={6}
              animation="slideIn 0.3s ease-in-out"
            >
              <strong>Tem certeza que deseja excluir esta inscrição?</strong>
              <Flex mt={3} justify="flex-end" gap={3}>
                <Button
                  size="sm"
                  colorScheme="blue"
                  onClick={handleDelete}
                  isLoading={loading}
                >
                  Sim, excluir
                </Button>
                <Button
                  size="sm"
                  bg="yellow.400"
                  color="black"
                  _hover={{ bg: "yellow.500" }}
                  onClick={() => setShowConfirmDelete(false)}
                >
                  Cancelar
                </Button>
              </Flex>
            </Flex>
          )}
        </ModalBody>

        <ModalFooter>
          <Button 
          onClick={onClose} 
          mr={3}  
          bg="yellow.500"
         color="black"
         _hover={{ bg: "yellow.600" }}>
            Cancelar
          </Button>
         <Button 
        bg="red.500"
        color="white"
        mr={3}
        onClick={() => setShowConfirmDelete(true)}
        isLoading={loading}
        _hover={{ bg: "red.600" }}
        >
        Excluir
        </Button>

          <Button
           bg="yellow.500"
            onClick={handleUpdate}
            isLoading={loading}
            px={8}
            _hover={{ bg: "yellow.600" }}
          >
            Salvar Alterações
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};
