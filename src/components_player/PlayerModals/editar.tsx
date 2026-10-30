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
  Text,
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
} from "@chakra-ui/react";

  interface Player {
    id: string | number;
    created_at?: string;
    nickname?: string;
    role?: string;
    position?: string | number;
    user_id?: string | number | null;
    team_id?: string | number | null;
    }

interface EditPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPlayer: Player | null;
  setSelectedPlayer: (player: Player | null) => void;
  handleSave: () => Promise<void>;
  onDeleteAlertOpen: () => void;
  positions?: string[];
  users: { id: string | number; name: string; mail?: string; email?: string }[];
}

export function EditPlayerModal({
  isOpen,
  onClose,
  selectedPlayer,
  setSelectedPlayer,
  handleSave,
  onDeleteAlertOpen,
  positions = ["Atacante", "Meio-campista", "Defensor", "Goleiro"],
  users,
}: EditPlayerModalProps) {
  const [isSaving, setIsSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (isOpen && selectedPlayer) {
      // Garante que os dados estão carregados
    }
  }, [isOpen, selectedPlayer]);

  const handleInputChange = (field: keyof Player, value: string) => {
    if (!selectedPlayer) return;
    
    let processedValue: any = value;
    if (field === "user_id" || field === "team_id") {
      processedValue = value === "" ? null : field === "user_id" ? Number(value) : value;
    }
    
    setSelectedPlayer({ ...selectedPlayer, [field]: processedValue });
  };

  const handleSaveClick = async () => {
    if (!selectedPlayer?.nickname || !selectedPlayer?.role) {
      toast({
        title: "Campos obrigatórios",
        description: "Nickname e Role são obrigatórios.",
        status: "warning",
        duration: 4000,
        isClosable: true,
      });
      return;
    }

    setIsSaving(true);
    try {
      await handleSave();
      toast({
        title: "Jogador atualizado",
        description: "As informações foram salvas com sucesso.",
        status: "success",
        duration: 4000,
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível atualizar o jogador.",
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    setSelectedPlayer(null);
    onClose();
  };

  if (!selectedPlayer) return null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="xl">
      <ModalOverlay />
      <ModalContent p={0} borderRadius="4px" border="1px solid #a3bde3" boxShadow="0 2px 8px rgba(0,0,0,0.15)">
        <ModalHeader
          bg="rgba(7, 111, 214, 0.7)"
          borderBottom="1px solid #a3bde3"
          py={2}
          px={3}
          fontSize="15px"
          fontWeight="600"
          color="white"
          fontFamily="Arial, sans-serif"
        >
          Editar Jogador
        </ModalHeader>
        
        <ModalCloseButton
          color="#666666"
          _hover={{ color: "#15457b", bg: "#c5d5e6" }}
          borderRadius="3px"
          size="sm"
          mt={1}
          mr={1}
          onClick={handleClose}
        />
        
        <ModalBody pb={4} px={4} pt={4} maxH="70vh" overflowY="auto">
          <Grid templateColumns="repeat(2, 1fr)" gap={2}>
            {/* ID (se existir) */}
            {selectedPlayer.id && (
              <GridItem colSpan={2}>
                <FormControl mb={2}>
                  <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                    ID
                  </FormLabel>
                  <Input
                    value={selectedPlayer.id}
                    isReadOnly
                    fontSize="13px"
                    border="1px solid #d0d0d0"
                    borderRadius="3px"
                    height="32px"
                    bg="#f5f5f5"
                    color="#666666"
                  />
                </FormControl>
              </GridItem>
            )}

            {/* Nickname */}
            <GridItem colSpan={2}>
              <FormControl isRequired mb={2}>
                <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                  Nickname
                </FormLabel>
                <Input
                  value={selectedPlayer.nickname}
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

            {/* Role */}
            <GridItem colSpan={1}>
              <FormControl isRequired mb={2}>
                <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                  Função (Role)
                </FormLabel>
                <Select
                  value={selectedPlayer.role}
                  onChange={(e) => handleInputChange("role", e.target.value)}
                  fontSize="13px"
                  border="1px solid #d0d0d0"
                  borderRadius="3px"
                  height="32px"
                  _focus={{ borderColor: "#a3bde3", boxShadow: "0 0 0 1px #a3bde3" }}
                >
                  <option value="">{selectedPlayer.role}</option>
                  {/* <option value="admin">Administrador</option>
                  <option value="player">Jogador</option>
                  <option value="captain">Capitão</option>
                  <option value="coach">Treinador</option> */}
                </Select>
              </FormControl>
            </GridItem>

            {/* Position */}
            <GridItem colSpan={1}>
              <FormControl mb={2}>
                <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                  Posição
                </FormLabel>
                <Select
                  value={selectedPlayer.position || ""}
                  onChange={(e) => handleInputChange("position", e.target.value)}
                  fontSize="13px"
                  border="1px solid #d0d0d0"
                  borderRadius="3px"
                  height="32px"
                  _focus={{ borderColor: "#a3bde3", boxShadow: "0 0 0 1px #a3bde3" }}
                >
                  <option value="">Selecione a posição</option>
                  {positions.map((pos) => (
                    <option key={pos} value={pos}>
                      {pos}
                    </option>
                  ))}
                </Select>
              </FormControl>
            </GridItem>

            {/* User ID */}
            <GridItem colSpan={1}>
              <FormControl mb={2}>
                <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                  Usuario
                </FormLabel>
                <Select
                  value={selectedPlayer.user_id ?? ""}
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

            {/* Team ID */}
            <GridItem colSpan={1}>
              <FormControl mb={2}>
                <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                  ID do Time
                </FormLabel>
                <Input
                  type="number"
                  value={selectedPlayer.team_id || ""}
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
          bg="rgba(7, 111, 214, 0.7)"
          borderTop="1px solid #e0e0e0"
          py={3}
          px={4}
          borderRadius="0 0 4px 4px"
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
            isDisabled={isSaving}
          >
            Cancelar
          </Button>
          
          <Button
            bg="#ffcccc"
            color="#8b0000"
            border="1px solid #ff9999"
            borderRadius="3px"
            fontWeight="normal"
            _hover={{ bg: "#ffb3b3" }}
            fontSize="13px"
            height="28px"
            px={4}
            mr={2}
            onClick={onDeleteAlertOpen}
            isDisabled={isSaving}
          >
            Deletar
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
            onClick={handleSaveClick}
            isLoading={isSaving}
            loadingText="Salvando..."
          >
            Salvar
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

interface DeletePlayerAlertProps {
  isOpen: boolean;
  onClose: () => void;
  cancelRef: React.RefObject<HTMLButtonElement>;
  handleDelete: () => Promise<void>;
  playerName?: string;
}

export function DeletePlayerAlert({
  isOpen,
  onClose,
  cancelRef,
  handleDelete,
  playerName = "este jogador",
}: DeletePlayerAlertProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteClick = async () => {
    setIsDeleting(true);
    try {
      await handleDelete();
    } finally {
      setIsDeleting(false);
      onClose();
    }
  };

  return (
<AlertDialog
  isOpen={isOpen}
  leastDestructiveRef={cancelRef}
  onClose={onClose}
  isCentered
>
  <AlertDialogOverlay
    bg="rgba(0, 0, 0, 0.35)"
  />

  <AlertDialogContent
    width="380px"
    maxWidth="calc(100% - 32px)"
    margin="0"
    padding="0"
    borderRadius="4px"
    border="1px solid #a3bde3"
    boxShadow="0 4px 12px rgba(0, 0, 0, 0.18)"
    overflow="hidden"
  >
    <AlertDialogHeader
      margin="0"
      padding="8px 12px"
      bg="rgba(7, 111, 214, 0.7)"
      borderBottom="1px solid #a3bde3"
      fontSize="15px"
      fontWeight="600"
      color="white"
      fontFamily="Arial, sans-serif"
    >
      Confirmar Exclusão
    </AlertDialogHeader>

    <AlertDialogBody
      margin="0"
      padding="16px"
      fontSize="13px"
      color="#555"
      lineHeight="1.5"
    >
      <Text>
        Tem certeza que deseja excluir <strong>{playerName}</strong>?
      </Text>

      <Text
        marginTop="4px"
        color="#777"
      >
        Esta ação não pode ser desfeita.
      </Text>
    </AlertDialogBody>

    <AlertDialogFooter
      margin="0"
      padding="8px 12px"
      bg="#f5f5f5"
      borderTop="1px solid #e0e0e0"
      justifyContent="flex-end"
    >
      <Button
        bg="#f0f0f0"
        color="#666"
        border="1px solid #d0d0d0"
        borderRadius="3px"
        fontWeight="normal"
        _hover={{ bg: "#e5e5e5" }}
        fontSize="13px"
        height="30px"
        px={4}
        mr={2}
        ref={cancelRef}
        onClick={onClose}
        isDisabled={isDeleting}
      >
        Cancelar
      </Button>

      <Button
        bg="#ffcccc"
        color="#8b0000"
        border="1px solid #ff9999"
        borderRadius="3px"
        fontWeight="normal"
        _hover={{ bg: "#ffb3b3" }}
        fontSize="13px"
        height="30px"
        px={4}
        onClick={handleDeleteClick}
        isLoading={isDeleting}
        loadingText="Deletando..."
      >
        Deletar
      </Button>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>

  );
}
