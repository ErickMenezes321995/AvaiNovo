import React, { useEffect, useState } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  FormControl,
  FormLabel,
  Input,
  Select,
  VStack,
  HStack,
  useToast,
} from "@chakra-ui/react";
import axios from "axios";

interface Rodada {
  id: number;
  order_number: number;
  start_date: string;
  end_date: string;
  status: string;
}

interface ModalEditarRodadaProps {
  isOpen: boolean;
  onClose: () => void;
  rodada: Rodada | null;
  onUpdate: (updatedRodada: Rodada) => void;
  onDelete: (id: number) => void;
}

const ModalEditarRodada: React.FC<ModalEditarRodadaProps> = ({
  isOpen,
  onClose,
  rodada,
  onUpdate,
  onDelete,
}) => {
  const [orderNumber, setOrderNumber] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  const apiKey =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q";

  useEffect(() => {
    if (rodada) {
      setOrderNumber(String(rodada.order_number));
      setStartDate(new Date(rodada.start_date).toISOString().slice(0, 16));
      setEndDate(new Date(rodada.end_date).toISOString().slice(0, 16));
      setStatus(rodada.status);
    }
  }, [rodada]);

  const handleSave = async () => {
    if (!rodada) return;
    setLoading(true);
    try {
      const response = await axios.patch(
        `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/rounds?id=eq.${rodada.id}`,
        {
          order_number: Number(orderNumber),
          start_date: new Date(startDate).toISOString(),
          end_date: new Date(endDate).toISOString(),
          status,
        },
        {
          headers: {
            apikey: apiKey,
            "Content-Type": "application/json",
            Prefer: "return=representation",
          },
        }
      );

      if (response.data.length > 0) {
        toast({
          title: "Rodada atualizada com sucesso!",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
        onUpdate(response.data[0]);
        onClose();
      }
    } catch (error) {
      console.error("Erro ao atualizar rodada:", error);
      toast({
        title: "Erro ao atualizar rodada",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!rodada) return;
    setDeleting(true);
    try {
      await axios.delete(
        `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/rounds?id=eq.${rodada.id}`,
        {
          headers: {
            apikey: apiKey,
            "Content-Type": "application/json",
            Prefer: "return=representation",
          },
        }
      );

      toast({
        title: "Rodada deletada com sucesso!",
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      onDelete(rodada.id);
      onClose();
    } catch (error) {
      console.error("Erro ao deletar rodada:", error);
      toast({
        title: "Erro ao deletar rodada",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setDeleting(false);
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
          color="white"
          bg="blue"
          borderBottom="1px solid #E2E8F0"
          pb={3}
          borderRadius="20px 20px 0 0"
        >
          Editar Rodada {rodada?.id}
        </ModalHeader>

        <ModalCloseButton color="blue.700" />

        <ModalBody>
          <VStack spacing={5} pt={2}>
            <FormControl>
              <FormLabel>Número da Rodada</FormLabel>
              <Input
                type="number"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                bg="gray.100"
              />
            </FormControl>

            <FormControl>
              <FormLabel>Data de Início</FormLabel>
              <Input
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                bg="gray.100"
              />
            </FormControl>

            <FormControl>
              <FormLabel>Data de Término</FormLabel>
              <Input
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                bg="gray.100"
              />
            </FormControl>

            <FormControl>
              <FormLabel>Status</FormLabel>
              <Select value={status} onChange={(e) => setStatus(e.target.value)} bg="gray.100">
                <option value="ABERTO">ABERTO</option>
                <option value="EM_ANDAMENTO">EM_ANDAMENTO</option>
                <option value="FINALIZADO">FINALIZADO</option>
                <option value="CANCELADO">CANCELADO</option>
              </Select>
            </FormControl>
          </VStack>
        </ModalBody>

        <ModalFooter mt={4}>
          <Button onClick={onClose} mr={3} variant="outline" color="blue.700" borderColor="blue.500">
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
          <Button colorScheme="blue" onClick={handleSave} isLoading={loading} px={8}>
            Salvar
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default ModalEditarRodada;
