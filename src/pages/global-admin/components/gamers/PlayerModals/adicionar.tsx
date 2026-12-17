import React, { useState, useEffect } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  FormControl,
  FormLabel,
  Input,
  Button,
  useToast,
  Grid,
  GridItem,
  Select,
} from "@chakra-ui/react";
import { adminGlobalModalCloseButtonProps, adminGlobalModalContentProps, adminGlobalModalFooterProps, adminGlobalModalHeaderProps } from "../../../../../styles/adminGlobalModalStyles";


  interface Player {
    id: string | number;
    created_at?: string;
    nickname?: string;
    role?: string;
    position?: string | number;
    user_id?: string | number | null;
    team_id?: string | number | null;
    }


type PlayerFormData = Omit<Player, "id" | "created_at">;

interface AddPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  newPlayer: Omit<Player, "id" | "created_at">; 
  setNewPlayer: (player: Omit<Player, "id" | "created_at">) => void; 
  handleAddSave: () => Promise<void>;
  positions?: string[];
  users: { id: string | number; name: string; mail?: string; email?: string }[];
}

export function AddPlayerModal({
  isOpen,
  onClose,
  newPlayer,
  setNewPlayer,
  handleAddSave,
  positions = ["Atacante", "Meio-campista", "Defensor", "Goleiro"],
  users,
}: AddPlayerModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (isOpen) {
      setNewPlayer({
        nickname: "",
        role: "",
        position: "",
        user_id: null,
        team_id: null,
      });
    }
  }, [isOpen, setNewPlayer]);

  const handleInputChange = (field: keyof PlayerFormData, value: string) => {
    let processedValue: any = value;
    
   
    if (field === "user_id" || field === "team_id") {
      if (value === "" || value === null || value === undefined) {
        processedValue = null;
      } else {
        const numValue = Number(value);
        processedValue = isNaN(numValue) ? value : numValue;
      }
    }
    
    setNewPlayer({ ...newPlayer, [field]: processedValue });
  };

  const handleAddSaveClick = async () => {
    if (!newPlayer.nickname || !newPlayer.role) {
      toast({
        title: "Campos obrigatórios",
        description: "Nickname e Role são obrigatórios.",
        status: "warning",
        duration: 4000,
        isClosable: true,
      });
      return;
    }

    setIsLoading(true);
    try {
      await handleAddSave();
      toast({
        title: "Jogador adicionado com sucesso!",
        description: `${newPlayer.nickname} foi registrado.`,
        status: "success",
        duration: 4000,
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: "Erro ao adicionar jogador",
        description: "Verifique sua conexão ou tente novamente.",
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    onClose();
  };

  const getInputValue = (value: string | number | null | undefined): string => {
    if (value === null || value === undefined) return "";
    return value.toString();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="xl">
      <ModalOverlay />
      <ModalContent p={0} {...adminGlobalModalContentProps}>
        <ModalHeader
          py={2}
          px={3}
          fontSize="15px"
          fontWeight="600"
          fontFamily="Arial, sans-serif"
          {...adminGlobalModalHeaderProps}
        >
          Adicionar Jogador
        </ModalHeader>
        
        <ModalCloseButton
          borderRadius="3px"
          size="sm"
          {...adminGlobalModalCloseButtonProps}
          mt={1}
          mr={1}
          onClick={handleClose}
        />
        
        <ModalBody pb={4} px={4} pt={4} maxH="70vh" overflowY="auto">
          <Grid templateColumns="repeat(2, 1fr)" gap={2}>
            <GridItem colSpan={2}>
              <FormControl isRequired mb={2}>
                <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                  Nickname
                </FormLabel>
                <Input
                  value={newPlayer.nickname}
                  onChange={(e) => handleInputChange("nickname", e.target.value)}
                  placeholder="Digite o nickname"
                  fontSize="13px"
                  border="1px solid #d0d0d0"
                  borderRadius="3px"
                  height="32px"
                  _focus={{ borderColor: "#a3bde3", boxShadow: "0 0 0 1px #a3bde3" }}
                />
              </FormControl>
            </GridItem>

            <GridItem colSpan={1}>
              <FormControl isRequired mb={2}>
                <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                  Função (Role)
                </FormLabel>
                <Select
                  value={newPlayer.role}
                  onChange={(e) => handleInputChange("role", e.target.value)}
                  fontSize="13px"
                  border="1px solid #d0d0d0"
                  borderRadius="3px"
                  height="32px"
                  _focus={{ borderColor: "#a3bde3", boxShadow: "0 0 0 1px #a3bde3" }}
                >
                  <option value="">Selecione a função</option>
                  <option value="admin">Administrador</option>
                  <option value="player">Jogador</option>
                  <option value="captain">Capitão</option>
                  <option value="coach">Treinador</option>
                </Select>
              </FormControl>
            </GridItem>

            <GridItem colSpan={1}>
              <FormControl mb={2}>
                <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                  Posição
                </FormLabel>
                <Select
                  value={newPlayer.position || ""}
                  onChange={(e) => handleInputChange("position", e.target.value)}
                  fontSize="13px"
                  border="1px solid #d0d0d0"
                  borderRadius="3px"
                  height="32px"
                  _focus={{ borderColor: "#a3bde3", boxShadow: "0 0 0 1px #a3bde3" }}
                >
                  <option value="">Selecione uma posicao</option>
                  {positions.map((pos) => (
                    <option key={pos} value={pos}>
                      {pos}
                    </option>
                  ))}
                </Select>
              </FormControl>
            </GridItem>

            <GridItem colSpan={1}>
              <FormControl mb={2}>
                <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                  Usuario
                </FormLabel>
                <Select
                  value={getInputValue(newPlayer.user_id)}
                  onChange={(e) => handleInputChange("user_id", e.target.value)}
                  fontSize="13px"
                  border="1px solid #d0d0d0"
                  borderRadius="3px"
                  height="32px"
                  _focus={{ borderColor: "#a3bde3", boxShadow: "0 0 0 1px #a3bde3" }}
                >
                  <option value="">Selecione um usuario</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </Select>
              </FormControl>
            </GridItem>

            <GridItem colSpan={1}>
              <FormControl mb={2}>
                <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                  ID do Time
                </FormLabel>
                <Input
                  type="number"
                  value={getInputValue(newPlayer.team_id)}
                  onChange={(e) => handleInputChange("team_id", e.target.value)}
                  placeholder="Pode ser vazio"
                  fontSize="13px"
                  border="1px solid #d0d0d0"
                  borderRadius="3px"
                  height="32px"
                  _focus={{ borderColor: "#a3bde3", boxShadow: "0 0 0 1px #a3bde3" }}
                />
              </FormControl>
            </GridItem>
          </Grid>
        </ModalBody>

        <ModalFooter
          py={3}
          px={4}
          borderRadius="0 0 4px 4px"
          {...adminGlobalModalFooterProps}
        >
          <Button
            bg="#f0f0f0"
            color="#666666"
            border="1px solid #d0d0d0"
            borderRadius="3px"
            fontWeight="normal"
            _hover={{ bg: "#e5e5e5" }}
            fontSize="13px"
            height="28px"
            px={4}
            mr={2}
            onClick={handleClose}
            isDisabled={isLoading}
          >
            Cancelar
          </Button>
          
          <Button
            bg="yellow"
            color="#2a6b2a"
            border="1px solid #9ecf9e"
            borderRadius="3px"
            fontWeight="normal"
            _hover={{ bg: "#d3ee3a" }}
            fontSize="13px"
            height="28px"
            px={4}
            _disabled={{
              bg: "#f0f0f0",
              color: "#999999",
              borderColor: "#d0d0d0",
              cursor: "not-allowed",
            }}
            onClick={handleAddSaveClick}
            isLoading={isLoading}
            loadingText="Salvando..."
          >
            Adicionar
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
