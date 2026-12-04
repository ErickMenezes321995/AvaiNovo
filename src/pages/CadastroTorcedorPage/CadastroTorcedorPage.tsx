import { apiFetch } from '../../API';
import React, { useState, ChangeEvent, FormEvent } from 'react';
import {
  Box,
  Button,
  Input,
  InputGroup,
  InputRightElement,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Text,
  Container,
  Flex,
  Image,
  Spinner,
  useBreakpointValue,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useToast
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { ViewIcon, ViewOffIcon } from '@chakra-ui/icons';
import Logo from "../../assets/LogoRealDeal.png";

function validarCPF(cpf: string): boolean {
  cpf = cpf.replace(/[^\d]+/g, '');
  if (cpf.length !== 11) return false;
  if (/^(\d)\1+$/.test(cpf)) return false;

  let soma = 0;
  let resto;

  for (let i = 1; i <= 9; i++) {
    soma += parseInt(cpf.substring(i - 1, i)) * (11 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(cpf.substring(9, 10))) return false;

  soma = 0;
  for (let i = 1; i <= 10; i++) {
    soma += parseInt(cpf.substring(i - 1, i)) * (12 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(cpf.substring(10, 11))) return false;

  return true;
}

type FormDataType = {
  nome: string;
  email: string;
  // cpf: string;
  nascimento: string;
  telefone: string;
  senha: string;
  confirmarSenha: string;
};

export default function CadastroTorcedorPage() {
  const navigate = useNavigate();
  const isMobile = useBreakpointValue({ base: true, sm: true, md: false });

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  // const [cpfError, setCpfError] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const { isOpen: showConfirmModal, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  const [formData, setFormData] = useState<FormDataType>({
    nome: '',
    email: '',
    nascimento: '',
    telefone: '',
    senha: '',
    confirmarSenha: '',
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData((old) => ({ ...old, [e.target.name]: e.target.value }));
  };

  const togglePasswordVisibility = () => {
    setShowPassword((old) => !old);
  };

  const handleCloseModal = () => {
    onClose();
    navigate('/LoginPage');
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // if (!validarCPF(formData.cpf)) {
    //   setCpfError("CPF inválido");
    //   return;
    // }

    if (formData.senha !== formData.confirmarSenha) {
      setErrorMessage("As senhas não coincidem.");
      return;
    }

    setIsLoading(true);

    try {
      const profileResponse = await apiFetch("/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.nome,
          mail: formData.email,
          birthday: formData.nascimento,
          phone: formData.telefone,
          password: formData.senha,
          role: "admin",
        }),
      });

      let profileData = null;
      const contentType = profileResponse.headers.get("content-type");

      if (contentType && contentType.includes("application/json")) {
        profileData = await profileResponse.json();
        console.log("Profile response:", profileData);
      } else {
        console.log("Resposta sem corpo JSON");
      }

      if (!profileResponse.ok) {
        throw new Error(
          typeof profileData?.message === "string"
            ? profileData.message
            : "Erro ao salvar dados do usuário."
        );
      }

      toast({
        title: "Cadastro realizado com sucesso!",
        description: "Seus dados foram salvos com sucesso.",
        status: "success",
        duration: 5000,
        isClosable: true,
        position: "bottom",
      });

      navigate('/login');
    } catch (error: any) {
      console.error("Erro no cadastro:", error);
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fieldStyles = {
    h: "3rem",
    px: 4,
    bg: "rgba(255, 255, 255, 0.055)",
    color: "white",
    border: "1px solid rgba(180, 197, 213, 0.2)",
    borderRadius: "xl",
    _placeholder: { color: "rgba(184, 197, 209, 0.55)" },
    _hover: { borderColor: "rgba(234, 197, 62, 0.48)" },
    _focus: {
      borderColor: "#EAC53E",
      boxShadow: "0 0 0 1px #EAC53E",
      bg: "rgba(255, 255, 255, 0.08)",
    },
    transition: "all 180ms ease",
  };

  const formLabelStyles = {
    mb: 1.5,
    color: "#C5D0DA",
    fontSize: "sm",
    fontWeight: "600",
    _after: { display: "none" },
  };

  return (
    <Box
      as="main"
      minH="100vh"
      w="100%"
      bg="#07111D"
      bgImage="radial-gradient(ellipse at 14% 8%, rgba(8, 120, 194, 0.17), transparent 34%), radial-gradient(ellipse at 88% 80%, rgba(234, 197, 62, 0.09), transparent 30%), linear-gradient(145deg, #07111D 0%, #08182B 55%, #060D18 100%)"
      bgSize="cover"
      bgPosition="center"
      display="flex"
      alignItems="center"
      justifyContent="center"
      sx={{ "@supports (min-height: 100dvh)": { minHeight: "100dvh" } }}
      px={{ base: 3, sm: 5 }}
      py={{ base: 6, sm: 10 }}
    >
      <Container maxW="xl" px={0}>
        <Box
          position="relative"
          overflow="hidden"
          p={{ base: 5, sm: 8 }}
          color="white"
          bg="linear-gradient(150deg, rgba(15, 36, 56, 0.97), rgba(8, 21, 35, 0.97))"
          border="1px solid rgba(234, 197, 62, 0.2)"
          borderRadius={{ base: "2xl", sm: "3xl" }}
          boxShadow="0 24px 80px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.04)"
          backdropFilter="blur(18px)"
        >
          <Box
            position="absolute"
            top={0}
            left="10%"
            right="10%"
            h="1px"
            bgGradient="linear(to-r, transparent, #EAC53E, transparent)"
          />

          <Box textAlign="center" mb={{ base: 6, sm: 7 }}>
            <Flex
              w="5.5rem"
              h="5.5rem"
              mx="auto"
              align="center"
              justify="center"
              bg="rgba(234, 197, 62, 0.07)"
              border="1px solid rgba(234, 197, 62, 0.18)"
              borderRadius="2xl"
            >
              <Image src={Logo} alt="Real Deal Arena E-Sports" boxSize="4.5rem" objectFit="contain" />
            </Flex>
            <Text mt={4} color="#EAC53E" fontSize="xs" fontWeight="800" letterSpacing="0.2em">
              REAL DEAL ARENA
            </Text>
            <Text mt={1.5} color="white" fontSize={{ base: "xl", sm: "2xl" }} fontWeight="800" letterSpacing="-0.02em">
              Cadastro Federação
            </Text>
            <Text mt={2} color="#91A0AE" fontSize="sm">
              Faça parte da comunidade da Arena.
            </Text>
            <Box w="3rem" h="2px" mx="auto" mt={4} bg="#EAC53E" borderRadius="full" />
          </Box>

          <form onSubmit={handleSubmit}>
            <FormControl isRequired mb={4}>
              <FormLabel sx={formLabelStyles}>Nome completo</FormLabel>
              <Input name="nome" value={formData.nome} onChange={handleChange} {...fieldStyles} />
            </FormControl>

            <FormControl isRequired mb={4}>
              <FormLabel sx={formLabelStyles}>E-mail</FormLabel>
              <Input name="email" type="email" value={formData.email} onChange={handleChange} {...fieldStyles} />
            </FormControl>

            <FormControl isRequired mb={4}>
              <FormLabel htmlFor="nascimento" sx={formLabelStyles}>Data de nascimento</FormLabel>
              <Input
                id="nascimento"
                name="nascimento"
                type="date"
                value={formData.nascimento}
                onChange={handleChange}
                colorScheme="yellow"
                sx={{ "&::-webkit-calendar-picker-indicator": { filter: "invert(1)", opacity: 0.75, cursor: "pointer" } }}
                {...fieldStyles}
              />
            </FormControl>

            <FormControl isRequired mb={4}>
              <FormLabel sx={formLabelStyles}>Telefone</FormLabel>
              <Input name="telefone" value={formData.telefone} onChange={handleChange} {...fieldStyles} />
            </FormControl>

            <FormControl isRequired mb={4}>
              <FormLabel sx={formLabelStyles}>Senha</FormLabel>
              <InputGroup>
                <Input
                  name="senha"
                  type={showPassword ? "text" : "password"}
                  value={formData.senha}
                  onChange={handleChange}
                  pr="3.5rem"
                  {...fieldStyles}
                />
                <InputRightElement h="3rem" w="3rem">
                  <Button
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                    h="2.5rem"
                    minW="2.5rem"
                    onClick={togglePasswordVisibility}
                    variant="ghost"
                    color="#EAC53E"
                    _hover={{ bg: "rgba(234, 197, 62, 0.12)" }}
                  >
                    {showPassword ? <ViewOffIcon /> : <ViewIcon />}
                  </Button>
                </InputRightElement>
              </InputGroup>
            </FormControl>

            <FormControl isRequired mb={4}>
              <FormLabel sx={formLabelStyles}>Confirmar senha</FormLabel>
              <Input
                name="confirmarSenha"
                type={showPassword ? "text" : "password"}
                value={formData.confirmarSenha}
                onChange={handleChange}
                {...fieldStyles}
              />
            </FormControl>

            {errorMessage && (
              <Text
                mb={4}
                px={3.5}
                py={3}
                color="#FCA5A5"
                bg="rgba(127, 29, 29, 0.2)"
                border="1px solid rgba(248, 113, 113, 0.25)"
                borderRadius="lg"
                fontSize="sm"
              >
                {errorMessage}
              </Text>
            )}

            <Button
              type="submit"
              w="100%"
              minH="3rem"
              mt={2}
              color="#07111D"
              bg="#EAC53E"
              borderRadius="xl"
              fontWeight="800"
              letterSpacing="0.04em"
              boxShadow="0 8px 24px rgba(234, 197, 62, 0.16)"
              _hover={{ bg: "#F5D75E", boxShadow: "0 10px 30px rgba(234, 197, 62, 0.24)", transform: "translateY(-1px)" }}
              _active={{ transform: "translateY(0)" }}
            >
              CADASTRAR
            </Button>

            <Flex mt={6} align="center" justify="center" wrap="wrap" gap={1.5}>
              <Text color="#91A0AE" fontSize="sm">Já possui conta?</Text>
              <Button
                variant="ghost"
                minH="2.5rem"
                px={3}
                color="#EAC53E"
                fontSize="sm"
                fontWeight="700"
                onClick={() => navigate('/login')}
                _hover={{ bg: "rgba(234, 197, 62, 0.1)" }}
              >
                Ir para login
              </Button>
            </Flex>
          </form>
        </Box>
      </Container>
    </Box>
  );
}
