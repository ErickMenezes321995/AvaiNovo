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
import { api } from '../../../../../API';
import { adminGlobalModalCloseButtonProps, adminGlobalModalContentProps, adminGlobalModalFooterProps, adminGlobalModalHeaderProps } from "../../../../../styles/adminGlobalModalStyles";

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
    const response = await api.put(
      `/api/rounds/${rodada.id}`,
      {
        tournament_id: rodada.id,
        order_number: Number(orderNumber),
        start_date: new Date(startDate).toISOString(),
        end_date: new Date(endDate).toISOString(),
        status,
      },
      {
        headers: {Authorization: `Bearer ${localStorage.getItem("token")}`}
      }
    );

    if (response.data) {
      toast({
        title: "Rodada atualizada com sucesso!",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      onUpdate(response.data); 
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
    await api.delete(`/api/rounds/${rodada.id}`,
      {
        headers: {Authorization: `Bearer ${localStorage.getItem("token")}`}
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
      <ModalContent p={4} {...adminGlobalModalContentProps}>
        <ModalHeader
          fontSize="2xl"
          fontWeight="bold"
          textAlign="center"
          pb={3}
          borderRadius="20px 20px 0 0"
          {...adminGlobalModalHeaderProps}
        >
          Editar Rodada {rodada?.id}
        </ModalHeader>

        <ModalCloseButton {...adminGlobalModalCloseButtonProps} />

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

export default ModalEditarRodada;
