import React from "react";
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
  VStack,
  FormControl,
  FormLabel,
  useToast,
} from "@chakra-ui/react";

interface NovaRodadaData {
  order_number: string;
  start_date: string;
  end_date: string;
}

interface Rodada {
  id: number;
  created_at: string;
  tournament_id: number;
  order_number: number;
  start_date: string;
  end_date: string;
  status: string;
}

interface ModalNovaRodadaProps {
  isOpen: boolean;
  onClose: () => void;
  novaRodadaData: NovaRodadaData;
  setNovaRodadaData: React.Dispatch<React.SetStateAction<NovaRodadaData>>;
  onRodadaCriada: (novaRodada: Rodada) => void;
  tournament_id: number; 
}

const ModalNovaRodada: React.FC<ModalNovaRodadaProps> = ({
  isOpen,
  onClose,
  novaRodadaData,
  setNovaRodadaData,
  onRodadaCriada,
  tournament_id,
}) => {
  const toast = useToast();

  const handleSave = async () => {
  const body = {
    tournament_id,
    order_number: Number(novaRodadaData.order_number),
    start_date: new Date(novaRodadaData.start_date).toISOString(),
    end_date: new Date(novaRodadaData.end_date).toISOString(),
    status: "ABERTO",
  };

  try {
    const response = await fetch("https://app-esports-hub-api.onrender.com/api/rounds", {
      method: "Post",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) throw new Error("Erro ao criar rodada.");

    const novaRodadaCriada = await response.json();
    onRodadaCriada(novaRodadaCriada);

    toast({
      title: "Rodada criada com sucesso!",
      status: "success",
      duration: 3000,
      isClosable: true,
    });

    setNovaRodadaData({ order_number: "", start_date: "", end_date: "" });
    onClose();
  } catch (error) {
    console.error(error);
    toast({
      title: "Erro ao criar rodada.",
      description: "Tente novamente mais tarde.",
      status: "error",
      duration: 3000,
      isClosable: true,
    });
  }
};


  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="md">
      <ModalOverlay />
      <ModalContent
        bg="white"
        color="blue.900"
        borderRadius="2xl"
        p={4}
        boxShadow="xl"
      >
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
          Nova Rodada
        </ModalHeader>

        <ModalCloseButton color="blue.700" />

        <ModalBody>
          <VStack spacing={5} pt={2}>
            <FormControl>
              <FormLabel>Ordem</FormLabel>
              <Input
                type="number"
                value={novaRodadaData.order_number}
                onChange={(e) =>
                  setNovaRodadaData({ ...novaRodadaData, order_number: e.target.value })
                }
                bg="gray.100"
              />
            </FormControl>

            <FormControl>
              <FormLabel>Data de Início</FormLabel>
              <Input
                type="date"
                value={novaRodadaData.start_date}
                onChange={(e) =>
                  setNovaRodadaData({ ...novaRodadaData, start_date: e.target.value })
                }
                bg="gray.100"
              />
            </FormControl>

            <FormControl>
              <FormLabel>Data de Término</FormLabel>
              <Input
                type="date"
                value={novaRodadaData.end_date}
                onChange={(e) =>
                  setNovaRodadaData({ ...novaRodadaData, end_date: e.target.value })
                }
                bg="gray.100"
              />
            </FormControl>
          </VStack>
        </ModalBody>

        <ModalFooter mt={4}>
          <Button
            variant="outline"
            mr={3}
            onClick={onClose}
            color="blue.700"
            borderColor="blue.500"
          >
            Cancelar
          </Button>
          <Button colorScheme="blue" onClick={handleSave} px={8}>
            Salvar
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default ModalNovaRodada;
