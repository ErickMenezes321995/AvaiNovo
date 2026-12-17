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
} from "@chakra-ui/react";
import { HiEye, HiEyeOff } from "react-icons/hi";
import { api } from '../../../../API';
import { adminGlobalModalCloseButtonProps, adminGlobalModalContentProps, adminGlobalModalFooterProps, adminGlobalModalHeaderProps } from "../../../../styles/adminGlobalModalStyles";

interface AddPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPlayerAdded: (player: any) => void;
  formatPhone: (value: string) => string;
}

interface PlayerFormData {
  name: string;
  mail: string;
  birthday: string;
  phone: string;
  password: string;
  role: string;
  federationName: string;
  federationAcronym: string;
  federationPhone: string;
  federationState: string;
  federationCity: string;
}

const AddPlayerModal: React.FC<AddPlayerModalProps> = ({
  isOpen,
  onClose,
  onPlayerAdded,
  formatPhone,
}) => {
  const [newPlayer, setNewPlayer] = useState<PlayerFormData>({
    name: "",
    mail: "",
    birthday: "",
    phone: "",
    password: "",
    role: "",
    federationName: "",
    federationAcronym: "",
    federationPhone: "",
    federationState: "",
    federationCity: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

    useEffect(() => {
    if (isOpen) {
      resetForm();
    }
  }, [isOpen]);

  const validateEmail = (email: string): boolean => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const toggleShowPassword = () => setShowPassword((show) => !show);

  const handleInputChange = (field: keyof PlayerFormData, value: string) => {
    setNewPlayer((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddSave = async () => {

    if (!newPlayer.name || !newPlayer.mail || !newPlayer.birthday || !newPlayer.phone || !newPlayer.password || !newPlayer.role) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha todos os campos antes de adicionar.",
        status: "warning",
        duration: 4000,
        isClosable: true,
      });
      return;
    }

    if (newPlayer.role === "admin_federation" && (
      !newPlayer.federationName.trim() ||
      !newPlayer.federationAcronym.trim() ||
      !newPlayer.federationPhone.trim() ||
      !newPlayer.federationState.trim() ||
      !newPlayer.federationCity.trim()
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

    if (!validateEmail(newPlayer.mail)) {
      toast({
        title: "Email inválido",
        description: "Por favor, insira um email válido.",
        status: "warning",
        duration: 4000,
        isClosable: true,
      });
      return;
    }

    setIsLoading(true);
    const phoneNumbersOnly = newPlayer.phone.replace(/\D/g, "");

    try {
      const isFederationAdmin = newPlayer.role === "admin_federation";
      const response = isFederationAdmin
        ? await api.post("/users/federation-admin", {
            user: {
              name: newPlayer.name,
              mail: newPlayer.mail,
              birthday: newPlayer.birthday,
              phone: phoneNumbersOnly,
              password: newPlayer.password,
            },
            federation: {
              name: newPlayer.federationName.trim(),
              acronym: newPlayer.federationAcronym.trim().toUpperCase(),
              phone: newPlayer.federationPhone.replace(/\D/g, ""),
              state: newPlayer.federationState.trim().toUpperCase(),
              city: newPlayer.federationCity.trim(),
            },
          })
        : await api.post("/users", {
            name: newPlayer.name,
            mail: newPlayer.mail,
            birthday: newPlayer.birthday,
            phone: phoneNumbersOnly,
            password: newPlayer.password,
            role: newPlayer.role,
          });

      toast({
        title: "Usuário adicionado com sucesso!",
        description: `${newPlayer.name} foi registrado.`,
        status: "success",
        duration: 4000,
        isClosable: true,
      });

      onPlayerAdded(isFederationAdmin
        ? {
            ...(response.data.user || response.data),
            federationName: response.data.federationName,
          }
        : response.data);
      resetForm();
      onClose();
    } catch (error) {
      console.error("Erro ao adicionar jogador:", error);
      toast({
        title: "Erro ao adicionar usuário",
        description: "Verifique sua conexão ou tente novamente.",
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setNewPlayer({
      name: "",
      mail: "",
      birthday: "",
      phone: "",
      password: "",
      role: "",
      federationName: "",
      federationAcronym: "",
      federationPhone: "",
      federationState: "",
      federationCity: "",
    });
  };

  const handlePhoneChange = (value: string) => {
    const formatted = formatPhone(value);
    handleInputChange("phone", formatted);
  };

  const handleClose = () => {
    resetForm();
    onClose();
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
          Novo Usuário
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
                  Nome Completo
                </FormLabel>
                <Input
                  value={newPlayer.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Digite o nome completo"
                  fontSize="13px"
                  border="1px solid rgba(148, 163, 179, 0.28)"
                  borderRadius="3px"
                  height="32px"
                  _focus={{ borderColor: "#EAC53E", boxShadow: "0 0 0 1px #EAC53E" }}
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
                  value={newPlayer.mail}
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
                  value={newPlayer.birthday}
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
                  value={newPlayer.phone}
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
              <FormControl isRequired mb={2}>
                <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>
                  Senha
                </FormLabel>
                <InputGroup>
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={newPlayer.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    placeholder="Digite a senha"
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
                  value={newPlayer.role}
                  onChange={(e) => handleInputChange("role", e.target.value)}
                  bg="#07111D"
                  color="#F5F7FA"
                  fontSize="13px"
                  border="1px solid #d0d0d0"
                  borderRadius="3px"
                  height="32px"
                  _focus={{ borderColor: "#a3bde3", boxShadow: "0 0 0 1px #a3bde3" }}
                >
                  <option value="" style={{ backgroundColor: "#0B1D2D", color: "#F5F7FA" }}>Selecione o nível de acesso</option>
                  <option value="admin" style={{ backgroundColor: "#0B1D2D", color: "#F5F7FA" }}>Admin</option>
                  <option value="admin_federation" style={{ backgroundColor: "#0B1D2D", color: "#F5F7FA" }}>Admin da Federação</option>
                  <option value="player" style={{ backgroundColor: "#0B1D2D", color: "#F5F7FA" }}>Player</option>
                </Select>
              </FormControl>
            </GridItem>

            {newPlayer.role === "admin_federation" && (
              <>
                <GridItem colSpan={2}>
                  <FormControl isRequired mb={2}>
                    <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>Nome da Federação</FormLabel>
                    <Input value={newPlayer.federationName} onChange={(e) => handleInputChange("federationName", e.target.value)} placeholder="Nome da federação" fontSize="13px" border="1px solid #d0d0d0" borderRadius="3px" height="32px" />
                  </FormControl>
                </GridItem>
                <GridItem colSpan={1}>
                  <FormControl isRequired mb={2}>
                    <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>Sigla</FormLabel>
                    <Input value={newPlayer.federationAcronym} onChange={(e) => handleInputChange("federationAcronym", e.target.value)} placeholder="Ex.: FES" fontSize="13px" border="1px solid #d0d0d0" borderRadius="3px" height="32px" />
                  </FormControl>
                </GridItem>
                <GridItem colSpan={1}>
                  <FormControl isRequired mb={2}>
                    <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>Telefone da Federação</FormLabel>
                    <Input value={newPlayer.federationPhone} onChange={(e) => handleInputChange("federationPhone", formatPhone(e.target.value))} placeholder="(00) 00000-0000" maxLength={15} fontSize="13px" border="1px solid #d0d0d0" borderRadius="3px" height="32px" />
                  </FormControl>
                </GridItem>
                <GridItem colSpan={1}>
                  <FormControl isRequired mb={2}>
                    <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>Estado (UF)</FormLabel>
                    <Input value={newPlayer.federationState} onChange={(e) => handleInputChange("federationState", e.target.value)} placeholder="Ex.: SC" maxLength={2} fontSize="13px" border="1px solid #d0d0d0" borderRadius="3px" height="32px" />
                  </FormControl>
                </GridItem>
                <GridItem colSpan={1}>
                  <FormControl isRequired mb={2}>
                    <FormLabel fontSize="12px" fontWeight="600" color="#666666" mb={1}>Cidade</FormLabel>
                    <Input value={newPlayer.federationCity} onChange={(e) => handleInputChange("federationCity", e.target.value)} placeholder="Cidade" fontSize="13px" border="1px solid #d0d0d0" borderRadius="3px" height="32px" />
                  </FormControl>
                </GridItem>
              </>
            )}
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
            onClick={handleAddSave}
            isLoading={isLoading}
            loadingText="Salvando..."
          >
            Salvar
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default AddPlayerModal;
