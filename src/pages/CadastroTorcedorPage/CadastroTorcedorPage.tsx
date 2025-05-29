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
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { ViewIcon, ViewOffIcon } from '@chakra-ui/icons';
import Logo from "../../assets/logo-avai-256.png";
import Fundo from "../../assets/fundo.png";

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
  cpf: string;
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
  const [cpfError, setCpfError] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const { isOpen: showConfirmModal, onOpen, onClose } = useDisclosure();

  const [formData, setFormData] = useState<FormDataType>({
    nome: '',
    email: '',
    cpf: '',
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

    if (!validarCPF(formData.cpf)) {
      setCpfError('CPF inválido');
      return;
    } else {
      setCpfError('');
    }

    if (formData.senha !== formData.confirmarSenha) {
      setErrorMessage('As senhas não coincidem.');
      return;
    } else {
      setErrorMessage('');
    }

    setIsLoading(true);

    try {
      const signupResponse = await fetch(
        'https://yksggzzgvnocuwzmdyda.supabase.co/auth/v1/signup',
        {
          method: 'POST',
          headers: {
            apikey:
              'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: formData.email,
            password: formData.senha,
            options: {
              data: {
                name: formData.nome,
                birthday: formData.nascimento,
                phone: formData.telefone,
              },
            },
          }),
        }
      );

      const signupData = await signupResponse.json();

      if (!signupResponse.ok) {
        const msg =
          signupData.error_description ||
          signupData.error ||
          'Erro ao cadastrar usuário';
        throw new Error(msg);
      }

      if (!signupData.access_token) {
        setIsLoading(true);
        onOpen();
        return;
      }

      const profileResponse = await fetch(
        'https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/users',
        {
          method: 'POST',
          headers: {
            apikey:
              'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q',
            Authorization: `Bearer ${signupData.access_token}`,
            'Content-Type': 'application/json',
            Prefer: 'return=representation',
          },
          body: JSON.stringify({
            name: formData.nome,
            mail: formData.email,
            birthday: formData.nascimento,
            phone: formData.telefone,
            password: formData.senha,
          }),
        }
      );

      if (!profileResponse.ok) {
        throw new Error('Erro ao salvar dados adicionais do usuário.');
      }

      alert('Cadastro realizado com sucesso! Faça login.');
      navigate('/LoginPage');
    } catch (error: any) {
      setErrorMessage(error.message);
    } finally {

    }
  };

  return (
    <Box
      bgImage={`url(${Fundo})`}
      bgSize="cover"
      minH="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      sx={{
        '& label[data-asterisk]': { display: 'none' }, 
      }}
      p={4}
    >
     <Container maxW={{ base: "90%", md: "600px" }} mt="15px" mb="15px">
        <Box
          bg="rgba(0, 0, 0, 0.6)"
          p={6}
          borderRadius="md"
          color="#fff"
          boxShadow="lg"
          marginTop="16px"
        >
          <Box textAlign="center" mb={4}>
            <Image src={Logo} alt="Avaí F.C." boxSize="80px" mx="auto" />
            <Text fontSize="lg" mt={2}>
              CADASTRO DE TORCEDOR
            </Text>
          </Box>
          <form onSubmit={handleSubmit}>
            <FormControl isRequired mb={3}>
              <FormLabel color="#ccc">Nome completo</FormLabel>
              <Input
                name="nome"
                value={formData.nome}
                onChange={handleChange}
                color="#fff"
                focusBorderColor="#0074cc"
                bg="transparent"
              />
            </FormControl>

            <FormControl isRequired mb={3}>
              <FormLabel color="#ccc">E-mail</FormLabel>
              <Input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                color="#fff"
                focusBorderColor="#0074cc"
                bg="transparent"
              />
            </FormControl>

            <FormControl isRequired mb={3} isInvalid={!!cpfError}>
              <FormLabel color="#ccc">CPF</FormLabel>
              <Input
                name="cpf"
                value={formData.cpf}
                onChange={handleChange}
                color="#fff"
                focusBorderColor="#0074cc"
                bg="transparent"
              />
              {cpfError && (
                <FormErrorMessage>{cpfError}</FormErrorMessage>
              )}
            </FormControl>

            <FormControl isRequired mb={3}>
              <FormLabel color="#ccc" htmlFor="nascimento">
                Data de nascimento
              </FormLabel>
              <Input
                id="nascimento"
                name="nascimento"
                type="date"
                value={formData.nascimento}
                onChange={handleChange}
                color="#000"
                bg="transparent"
                focusBorderColor="#0074cc"
                sx={{ filter: 'invert(1)' }}
              />
            </FormControl>

            <FormControl isRequired mb={3}>
              <FormLabel color="#ccc">Telefone</FormLabel>
              <Input
                name="telefone"
                value={formData.telefone}
                onChange={handleChange}
                color="#fff"
                focusBorderColor="#0074cc"
                bg="transparent"
              />
            </FormControl>

            <FormControl isRequired mb={3}>
              <FormLabel color="white">Senha</FormLabel>
              <InputGroup>
                <Input
                  name="senha"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.senha}
                  onChange={handleChange}
                  color="#fff"
                  focusBorderColor="#0074cc"
                  bg="transparent"
                />
                <InputRightElement>
                  <Button
                    size="sm"
                    onClick={togglePasswordVisibility}
                    variant="ghost"
                    color="#fff"
                  >
                    {showPassword ? <ViewOffIcon /> : <ViewIcon />}
                  </Button>
                </InputRightElement>
              </InputGroup>
            </FormControl>

            <FormControl isRequired mb={3}>
              <FormLabel color="#ccc">Confirmar senha</FormLabel>
              <Input
                name="confirmarSenha"
                type={showPassword ? 'text' : 'password'}
                value={formData.confirmarSenha}
                onChange={handleChange}
                color="#fff"
                focusBorderColor="#0074cc"
                bg="transparent"
              />
            </FormControl>

            {errorMessage && (
              <Text color="red.400" mb={3}>
                {errorMessage}
              </Text>
            )}

            <Button
               type="submit"
                colorScheme="blue"
                loadingText="Entrando"
                mt={2}
                _hover={{
                  bg: 'blue.700',
                  boxShadow: '0 4px 14px rgba(66, 153, 225, 0.3)',
                  transform: 'scale(1.03)',
                }}
            >
              CADASTRAR
            </Button>
              <Text mt={4}> Já possui conta?</Text>
            <Button
              variant="outline"
              color="white"
              borderColor="white"
              _hover={{ bg: 'whiteAlpha.300' }}
              onClick={() => navigate('/LoginPage')}
            >
              Ir para login
            </Button>
          </form>
        </Box>
      </Container>

     <Modal isOpen={showConfirmModal} onClose={handleCloseModal} isCentered>
      <ModalOverlay />
      <ModalContent bg="white">
        <ModalHeader>Confirme seu e-mail</ModalHeader>
        <ModalBody>
          <Text>
            Cadastro realizado! Verifique sua caixa de entrada e confirme seu e-mail antes de fazer login.
          </Text>
        </ModalBody>
        <ModalFooter>
          <Button colorScheme="blue" onClick={handleCloseModal}>
            Ir para login
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
    </Box>
  );
}


