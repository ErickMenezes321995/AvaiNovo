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
      const response = await fetch(
        "https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/rounds",
        {
          method: "POST",
          headers: {
            apikey:
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q",
            "Content-Type": "application/json",
            Prefer: "return=representation",
          },
          body: JSON.stringify(body),
        }
      );

      if (!response.ok) throw new Error("Erro ao criar rodada.");

      const novaRodadaCriada = await response.json();
      onRodadaCriada(novaRodadaCriada[0]);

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
