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
import { api } from '../../../../API';
import { adminGlobalModalCloseButtonProps, adminGlobalModalContentProps, adminGlobalModalFooterProps, adminGlobalModalHeaderProps } from "../../../../styles/adminGlobalModalStyles";

interface Player {
  id: number;
  name: string;
  mail?: string;
  birthday?: string;
  phone?: string;
  password?: string;
   role?: 'admin' | 'player';
  access_scope?: string | null;
  federation_id?: number | string | null;
  federationName?: string | null;
  federation_name?: string | null;
  federationAcronym?: string | null;
  federationPhone?: string | null;
  federationState?: string | null;
  federationCity?: string | null;
  federation?: {
    id?: number | string | null;
    name?: string | null;
    acronym?: string | null;
    phone?: string | null;
    state?: string | null;
    city?: string | null;
  } | null;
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
  const [isLoadingFederation, setIsLoadingFederation] = useState(false);
  const toast = useToast();

 useEffect(() => {
  if (!player || !isOpen) return;

  const initialFederationName = player.federationName || player.federation_name || player.federation?.name || "";
  const isFederationAdmin = (player.role as string) === "admin_federation" || (
    player.role === "admin" && (
      player.access_scope?.toUpperCase() === "FEDERATION" ||
      Boolean(initialFederationName) ||
      player.federation_id !== undefined && player.federation_id !== null
    )
  );

  setEditedPlayer({
    ...player,
    password: "",
    federationName: initialFederationName,
    federationAcronym: player.federationAcronym || player.federation?.acronym || "",
    federationPhone: player.federationPhone || player.federation?.phone || "",
    federationState: player.federationState || player.federation?.state || "",
    federationCity: player.federationCity || player.federation?.city || "",
  });
  setShowPassword(false);

  if (!isFederationAdmin) return;

  let cancelled = false;
  setIsLoadingFederation(true);
  const token = localStorage.getItem("token");

  api.get<unknown>(`/users/${player.id}/federation-admin`, {
    headers: { Authorization: `Bearer ${token}` },
  }).then(({ data }) => {
    const result = ((data as any)?.data || data || {}) as Record<string, any>;
    const user = result.user || {};
    const federation = result.federation || user.federation || {};

    if (cancelled) return;
    setEditedPlayer((current) => current?.id === player.id ? {
      ...current,
      federation_id: result.federation_id ?? federation.id ?? current.federation_id,
      federationName: result.federationName ?? result.federation_name ?? federation.name ?? user.federationName ?? current.federationName,
      federationAcronym: result.federationAcronym ?? result.federation_acronym ?? federation.acronym ?? current.federationAcronym,
      federationPhone: result.federationPhone ?? result.federation_phone ?? federation.phone ?? current.federationPhone,
      federationState: result.federationState ?? result.federation_state ?? federation.state ?? current.federationState,
      federationCity: result.federationCity ?? result.federation_city ?? federation.city ?? current.federationCity,
      federation: Object.keys(federation).length
        ? { ...current.federation, ...federation }
        : current.federation,
    } : current);
  }).catch((error) => {
    console.error("Erro ao buscar dados da federação:", error);
    if (!cancelled) {
      toast({
        title: "Erro ao carregar federação",
        description: "Não foi possível buscar os dados completos da federação.",
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    }
  }).finally(() => {
    if (!cancelled) setIsLoadingFederation(false);
  });

  return () => {
    cancelled = true;
  };
}, [player, isOpen, toast]);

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

    const federationName = editedPlayer.federationName || editedPlayer.federation_name || editedPlayer.federation?.name;
    const isFederationAdmin = (editedPlayer.role as string) === "admin_federation" || (
      editedPlayer.role === "admin" && (
        editedPlayer.access_scope?.toUpperCase() === "FEDERATION" ||
        Boolean(federationName) ||
        editedPlayer.federation_id !== undefined && editedPlayer.federation_id !== null
      )
    );

    if (isFederationAdmin && (
      !editedPlayer.federationName?.trim() ||
      !editedPlayer.federationAcronym?.trim() ||
      !editedPlayer.federationPhone?.trim() ||
      !editedPlayer.federationState?.trim() ||
      !editedPlayer.federationCity?.trim()
    )) {
      toast({
        title: "Dados da federação obrigatórios",
        description: "Preencha todos os dados da federação.",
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

  const requestConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };
  const response = isFederationAdmin
    ? await api.put(
        `/users/${editedPlayer.id}/federation-admin`,
        {
          user: {
            name: editedPlayer.name,
            mail: editedPlayer.mail,
            birthday: editedPlayer.birthday,
            phone: phoneNumbersOnly,
            ...(editedPlayer.password && { password: editedPlayer.password }),
          },
          federation: {
            name: editedPlayer.federationName?.trim(),
            acronym: editedPlayer.federationAcronym?.trim().toUpperCase(),
            phone: editedPlayer.federationPhone?.replace(/\D/g, ""),
            state: editedPlayer.federationState?.trim().toUpperCase(),
            city: editedPlayer.federationCity?.trim(),
          },
        },
        requestConfig
      )
    : await api.patch(
        `/users/${editedPlayer.id}`,
        {
          name: editedPlayer.name,
          mail: editedPlayer.mail,
          birthday: editedPlayer.birthday,
          phone: phoneNumbersOnly,
          role: editedPlayer.role,
          ...(editedPlayer.password && { password: editedPlayer.password }),
        },
        requestConfig
      );

      const responseUser = response.data.user || response.data;
      const updatedPlayer = isFederationAdmin
        ? {
            ...editedPlayer,
            ...responseUser,
            federationName: response.data.federationName || editedPlayer.federationName,
            federationAcronym: editedPlayer.federationAcronym,
            federationPhone: editedPlayer.federationPhone,
            federationState: editedPlayer.federationState,
            federationCity: editedPlayer.federationCity,
            federation: response.data.federation || {
              ...editedPlayer.federation,
              name: response.data.federationName || editedPlayer.federationName,
              acronym: editedPlayer.federationAcronym,
              phone: editedPlayer.federationPhone,
              state: editedPlayer.federationState,
              city: editedPlayer.federationCity,
            },
          }
        : {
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

    await api.delete(
      `/users/${editedPlayer.id}`,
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

  const federationName = editedPlayer.federationName || editedPlayer.federation_name || editedPlayer.federation?.name;
  const isFederationAdmin = (editedPlayer.role as string) === "admin_federation" || (
    editedPlayer.role === "admin" && (
      editedPlayer.access_scope?.toUpperCase() === "FEDERATION" ||
      Boolean(federationName) ||
      editedPlayer.federation_id !== undefined && editedPlayer.federation_id !== null
    )
  );

  return (
    <>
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
            Editar Usuário
          </ModalHeader>
          
          <ModalCloseButton
            borderRadius="3px"
            size="sm"
            mt={1}
            mr={1}
            onClick={handleClose}
          {...adminGlobalModalCloseButtonProps}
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
                    value={isFederationAdmin ? "admin_federation" : editedPlayer.role || ""}
                    onChange={(e) => handleInputChange("role", e.target.value)}
                    fontSize="13px"
                    border="1px solid #d0d0d0"
                    borderRadius="3px"
                    height="32px"
                    _focus={{ borderColor: "#a3bde3", boxShadow: "0 0 0 1px #a3bde3" }}
                  >
                    <option value="">Selecione o nível de acesso</option>
                    <option value="admin">Admin</option>
                    <option value="admin_federation">Admin da Federação</option>
                    <option value="player">Player</option>
                  </Select>
                </FormControl>
              </GridItem>

              {isFederationAdmin && (
                <>
                  <GridItem colSpan={2}>
                    <FormControl mb={2}>
                      <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                        Federação
                      </FormLabel>
                      <Input
                        value={editedPlayer.federationName || ""}
                        onChange={(e) => handleInputChange("federationName", e.target.value)}
                        isDisabled={isLoadingFederation}
                        placeholder="Nome da federação"
                        fontSize="13px"
                        border="1px solid #d0d0d0"
                        borderRadius="3px"
                        height="32px"
                      />
                    </FormControl>
                  </GridItem>
                  <GridItem colSpan={1}>
                    <FormControl mb={2}>
                      <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>Sigla</FormLabel>
                      <Input value={editedPlayer.federationAcronym || ""} onChange={(e) => handleInputChange("federationAcronym", e.target.value)} placeholder="Ex.: FES" isDisabled={isLoadingFederation} fontSize="13px" border="1px solid #d0d0d0" borderRadius="3px" height="32px" />
                    </FormControl>
                  </GridItem>
                  <GridItem colSpan={1}>
                    <FormControl mb={2}>
                      <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>Telefone da Federação</FormLabel>
                      <Input value={editedPlayer.federationPhone || ""} onChange={(e) => handleInputChange("federationPhone", formatPhone(e.target.value))} placeholder="(00) 00000-0000" maxLength={15} isDisabled={isLoadingFederation} fontSize="13px" border="1px solid #d0d0d0" borderRadius="3px" height="32px" />
                    </FormControl>
                  </GridItem>
                  <GridItem colSpan={1}>
                    <FormControl mb={2}>
                      <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>Estado (UF)</FormLabel>
                      <Input value={editedPlayer.federationState || ""} onChange={(e) => handleInputChange("federationState", e.target.value)} placeholder="Ex.: SC" maxLength={2} isDisabled={isLoadingFederation} fontSize="13px" border="1px solid #d0d0d0" borderRadius="3px" height="32px" />
                    </FormControl>
                  </GridItem>
                  <GridItem colSpan={1}>
                    <FormControl mb={2}>
                      <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>Cidade</FormLabel>
                      <Input value={editedPlayer.federationCity || ""} onChange={(e) => handleInputChange("federationCity", e.target.value)} placeholder="Cidade" isDisabled={isLoadingFederation} fontSize="13px" border="1px solid #d0d0d0" borderRadius="3px" height="32px" />
                    </FormControl>
                  </GridItem>
                </>
              )}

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
              isLoading={isSaving || isLoadingFederation}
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
        <AlertDialogContent p={0} {...adminGlobalModalContentProps}>
          <AlertDialogHeader
            py={2}
            px={3}
            fontSize="15px"
            fontWeight="600"
            fontFamily="Arial, sans-serif"
            {...adminGlobalModalHeaderProps}
            borderTopRadius="4px"
          >
            Confirmar Exclusão
          </AlertDialogHeader>
          
          <AlertDialogBody py={4} px={4} fontSize="13px" color="#666666">
            Tem certeza que deseja excluir o <strong>({editedPlayer?.role})</strong> <strong>{editedPlayer?.name}</strong>? 
            Esta ação não pode ser desfeita.
          </AlertDialogBody>
          
          <AlertDialogFooter
            py={3}
            px={4}
            borderBottomRadius="4px"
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
