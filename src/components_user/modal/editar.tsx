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
  InputGroup,
  InputRightElement,
  IconButton,
  useToast,
  Grid,
  GridItem,
  Select,
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
} from "@chakra-ui/react";
import { HiEye, HiEyeOff } from "react-icons/hi";
import axios from "axios";

interface Player {
  id: number;
  name: string;
  mail?: string;
  birthday?: string;
  phone?: string;
  password?: string;
   role?: 'admin' | 'player';
  created_at?: string;
}

interface EditPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDeleteAlertOpen: boolean;
  onDeleteAlertOpen: () => void;
  onDeleteAlertClose: () => void;
  cancelRef: React.RefObject<HTMLButtonElement>;
  player: Player | null;
  onPlayerUpdated: (updatedPlayer: Player) => void;
  onPlayerDeleted: (playerId: number) => void;
  formatPhone: (value: string) => string;
  validateEmail: (email: string) => boolean;
}

const EditPlayerModal: React.FC<EditPlayerModalProps> = ({
  isOpen,
  onClose,
  isDeleteAlertOpen,
  onDeleteAlertOpen,
  onDeleteAlertClose,
  cancelRef,
  player,
  onPlayerUpdated,
  onPlayerDeleted,
  formatPhone,
  validateEmail,
}) => {
  const [editedPlayer, setEditedPlayer] = useState<Player | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const toast = useToast();

 useEffect(() => {
  if (player && isOpen) {
    setEditedPlayer({
      ...player,
      password: "",
    });

    setShowPassword(false);
  }
}, [player, isOpen]);

  const toggleShowPassword = () => setShowPassword((show) => !show);

  const handleInputChange = (field: keyof Player, value: string) => {
    if (!editedPlayer) return;
    setEditedPlayer({ ...editedPlayer, [field]: value });
  };

  const handleSave = async () => {
    if (!editedPlayer) return;

    // Validação de campos obrigatórios
    if (!editedPlayer.name || !editedPlayer.mail || !editedPlayer.birthday || !editedPlayer.phone) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha todos os campos obrigatórios.",
        status: "warning",
        duration: 4000,
        isClosable: true,
      });
      return;
    }

    // Validação do email
    if (!editedPlayer.mail || !validateEmail(editedPlayer.mail)) {
      toast({
        title: "Email inválido",
        description: "Por favor, insira um email válido.",
        status: "warning",
        duration: 4000,
        isClosable: true,
      });
      return;
    }

    setIsSaving(true);
    const phoneNumbersOnly = (editedPlayer.phone ?? "").replace(/\D/g, "");


     try {
  const token = localStorage.getItem("token");

  const response = await axios.patch(
    `https://app-esports-hub-api.onrender.com/users/${editedPlayer.id}`,
    {
      name: editedPlayer.name,
      mail: editedPlayer.mail,
      birthday: editedPlayer.birthday,
      phone: phoneNumbersOnly,
      role: editedPlayer.role,
      ...(editedPlayer.password && {
        password: editedPlayer.password,
      }),
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

      const updatedPlayer = {
        ...editedPlayer,
        ...response.data,
      };

      onPlayerUpdated(updatedPlayer);
      
      toast({
        title: "Usuário atualizado",
        description: "As informações foram salvas com sucesso.",
        status: "success",
        duration: 4000,
        isClosable: true,
      });
      
      handleClose();
    } catch (error) {
      console.error("Erro ao salvar jogador:", error);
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

  const handleDelete = async () => {
  if (!editedPlayer) return;

  setIsDeleting(true);

  try {
    const token = localStorage.getItem("token");

    await axios.delete(
      `https://app-esports-hub-api.onrender.com/users/${editedPlayer.id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    onPlayerDeleted(editedPlayer.id);

    toast({
      title: "Usuário deletado",
      description: "O usuário foi removido com sucesso.",
      status: "success",
      duration: 4000,
      isClosable: true,
    });

    onDeleteAlertClose();
    handleClose();

  } catch (error) {
    console.error("Erro ao deletar jogador:", error);

    toast({
      title: "Erro ao deletar",
      description: "Ocorreu um problema ao remover o usuário.",
      status: "error",
      duration: 4000,
      isClosable: true,
    });

  } finally {
    setIsDeleting(false);
  }
};

  const handlePhoneChange = (value: string) => {
    const formatted = formatPhone(value);
    handleInputChange("phone", formatted);
  };

  const resetForm = () => {
    setEditedPlayer(null);
    setShowPassword(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!editedPlayer) return null;

  return (
    <>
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
            Editar Usuário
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
              {/* ID do Usuário (apenas leitura) */}
              {/* <GridItem colSpan={2}>
                <FormControl mb={2}>
                  <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                    ID do Usuário
                  </FormLabel>
                  <Input
                    value={editedPlayer.id}
                    isReadOnly
                    fontSize="13px"
                    border="1px solid #d0d0d0"
                    borderRadius="3px"
                    height="32px"
                    bg="#f5f5f5"
                    color="#666666"
                  />
                </FormControl>
              </GridItem> */}

              <GridItem colSpan={2}>
                <FormControl isRequired mb={2}>
                  <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                    Nome Completo
                  </FormLabel>
                  <Input
                    value={editedPlayer.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="Digite o nome completo"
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
                    E-mail
                  </FormLabel>
                  <Input
                    type="email"
                    value={editedPlayer.mail || ""}
                    onChange={(e) => handleInputChange("mail", e.target.value)}
                    placeholder="exemplo@email.com"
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
                    Data de Nascimento
                  </FormLabel>
                  <Input
                    type="date"
                    value={editedPlayer.birthday || ""}
                    onChange={(e) => handleInputChange("birthday", e.target.value)}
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
                    Telefone
                  </FormLabel>
                  <Input
                    type="text"
                    value={editedPlayer.phone ?? ""}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    placeholder="(00) 00000-0000"
                    maxLength={15}
                    fontSize="13px"
                    border="1px solid #d0d0d0"
                    borderRadius="3px"
                    height="32px"
                    _focus={{ borderColor: "#a3bde3", boxShadow: "0 0 0 1px #a3bde3" }}
                  />
                </FormControl>
              </GridItem>

              <GridItem colSpan={1}>
                <FormControl mb={2}>
                  <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                    Senha (manter a atual)
                  </FormLabel>
                  <InputGroup>
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={editedPlayer.password || ""}
                      onChange={(e) => handleInputChange("password", e.target.value)}
                      placeholder="Nova senha (opcional)"
                      fontSize="13px"
                      border="1px solid #d0d0d0"
                      borderRadius="3px"
                      height="32px"
                      _focus={{ borderColor: "#a3bde3", boxShadow: "0 0 0 1px #a3bde3" }}
                    />
                    <InputRightElement>
                      <IconButton
                        aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                        icon={showPassword ? <HiEyeOff /> : <HiEye />}
                        onClick={toggleShowPassword}
                        size="sm"
                        variant="ghost"
                        height="20px"
                        mr={1}
                        mb={2}
                      />
                    </InputRightElement>
                  </InputGroup>
                </FormControl>
              </GridItem>

              <GridItem colSpan={2}>
                <FormControl mb={2}>
                  <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                    Tipo de Usuário
                  </FormLabel>
                  <Select
                    value={editedPlayer.role || ""}
                    onChange={(e) => handleInputChange("role", e.target.value)}
                    fontSize="13px"
                    border="1px solid #d0d0d0"
                    borderRadius="3px"
                    height="32px"
                    _focus={{ borderColor: "#a3bde3", boxShadow: "0 0 0 1px #a3bde3" }}
                  >
                    <option value="">Selecione o nível de acesso</option>
                    <option value="admin">Admin</option>
                    <option value="player">Player</option>
                  </Select>
                </FormControl>
              </GridItem>

              <GridItem colSpan={2}>
                <FormControl mb={2}>
                  <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                    Criado em
                  </FormLabel>
                  <Input
                    value={editedPlayer.created_at ? editedPlayer.created_at.slice(0, 16).replace("T", " ") : "Não informado"}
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
              isDisabled={isSaving || isDeleting}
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
              isDisabled={isSaving || isDeleting}
            >
              Deletar
            </Button>
            
            <Button
              bg="yellow"
              color="blue"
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
              onClick={handleSave}
              isLoading={isSaving}
              loadingText="Salvando..."
            >
              Salvar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>


      <AlertDialog
        isOpen={isDeleteAlertOpen}
        leastDestructiveRef={cancelRef}
        onClose={onDeleteAlertClose}
      >
        <AlertDialogOverlay />
        <AlertDialogContent p={0} borderRadius="4px" border="1px solid #a3bde3" boxShadow="0 2px 8px rgba(0,0,0,0.15)">
          <AlertDialogHeader
            bg="rgba(7, 111, 214, 0.7)"
            borderBottom="1px solid #a3bde3"
            py={2}
            px={3}
            fontSize="15px"
            fontWeight="600"
            color="white"
            fontFamily="Arial, sans-serif"
            borderTopRadius="4px"
          >
            Confirmar Exclusão
          </AlertDialogHeader>
          
          <AlertDialogBody py={4} px={4} fontSize="13px" color="#666666">
            Tem certeza que deseja excluir o <strong>({editedPlayer?.role})</strong> <strong>{editedPlayer?.name}</strong>? 
            Esta ação não pode ser desfeita.
          </AlertDialogBody>
          
          <AlertDialogFooter
            bg="rgba(7, 111, 214, 0.7)"
            borderTop="1px solid #e0e0e0"
            py={3}
            px={4}
            borderBottomRadius="4px"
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
              ref={cancelRef}
              onClick={onDeleteAlertClose}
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
              height="28px"
              px={4}
              onClick={handleDelete}
              isLoading={isDeleting}
              loadingText="Deletando..."
            >
              Deletar
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default EditPlayerModal;