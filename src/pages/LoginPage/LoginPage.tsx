import React, { useState, ChangeEvent, useContext } from 'react';
import {
  Box,
  Button,
  Input,
  InputGroup,
  InputRightElement,
  Text,
  Image,
  useBreakpointValue,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  VStack,
} from '@chakra-ui/react';
import { ViewIcon, ViewOffIcon } from '@chakra-ui/icons';
import { useNavigate } from 'react-router-dom';
import AvaiLogo from '../../assets/logo-avai-256.png';
import fundo from '../../assets/fundo.png';
import { AuthContext } from '../../Context/AuthContext';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState<string>('');
  const [senha, setSenha] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [isResetOpen, setIsResetOpen] = useState<boolean>(false);
  const [emailReset, setEmailReset] = useState<string>('');
  const [resetMessage, setResetMessage] = useState<string>('');
  const [resetLoading, setResetLoading] = useState<boolean>(false);

  const toast = useToast();
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const isMobile = useBreakpointValue({ base: true, md: false });

const handleLogin = async () => {
  setIsLoading(true);
  setResetMessage('');
  try {
    

    const response = await fetch('https://amazonhelp.app.n8n.cloud/webhook/hub/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Basic ZXNwb3J0cy1odWI6UGFzc3dvcmRAMTIz',
      },
      body: JSON.stringify({
        email,
        password: senha,
      }),
    });

    

    const data = await response.json();
    

    if (!response.ok) {
      console.error('Erro na resposta:', data);

      if (response.status === 500 && data?.message?.toLowerCase().includes('error in workflow')) {
        throw new Error('Erro interno ao tentar fazer login. Verifique suas credenciais ou tente novamente mais tarde.');
      }

      if (
        response.status === 401 ||
        data?.error?.toLowerCase().includes('unauthorized') ||
        data?.message?.toLowerCase().includes('invalid') ||
        data?.message?.toLowerCase().includes('incorrect')
      ) {
        throw new Error('Login ou senha inválido.');
      }

      throw new Error(data?.error || data?.message || 'Erro no login');
    }

    const token = data.token || data.access_token;
    

    if (!token) {
      throw new Error('Token não retornado');
    }

    const payload = JSON.parse(atob(token.split('.')[1]));
    

    // Normaliza o role para garantir comparação correta
   const rawRole = payload.role;
  const role = rawRole?.toLowerCase().trim();
 
  


    localStorage.setItem('token', token);
    localStorage.setItem('access_token', token);
    localStorage.setItem('role', role);

    

     login(token);

    const redirectionPath = role?.toLowerCase() === 'admin' ? '/usuarios' : '/painel-noticias';
   
   navigate(redirectionPath);

    toast({
      title: 'Login realizado com sucesso',
      description: 'Você será redirecionado...',
      status: 'success',
      duration: 3000,
      isClosable: true,
      position: 'top',
    });

   
   

  } catch (err) {
    const error = err as Error;
    const message = error.message || 'Erro inesperado. Tente novamente.';

    console.error('Erro no try/catch do login:', error);

    toast({
      title: 'Erro ao entrar',
      description: message,
      status: 'error',
      duration: 4000,
      isClosable: true,
      position: 'top',
    });
  } finally {
    
    setIsLoading(false);
  }
};


  const handleOpenReset = () => {
    setEmailReset('');
    setResetMessage('');
    setIsResetOpen(true);
  };

  const handleCloseReset = () => setIsResetOpen(false);

  const handleResetPassword = async () => {
    if (!emailReset) {
      setResetMessage('Por favor, insira seu email.');
      return;
    }

    setResetLoading(true);
    setResetMessage('');

    try {
      await new Promise((res) => setTimeout(res, 1500));
      setResetMessage('Email de recuperação enviado! Verifique sua caixa de entrada.');
    } catch {
      setResetMessage('Erro ao enviar email. Tente novamente.');
    }

    setResetLoading(false);
  };

  return (
    <Box
      bgImage={`url(${fundo})`}
      bgSize="cover"
      bgPos="center"
      minH="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      p={4}
      marginTop="24px"
    >
      <Box
        w={isMobile ? '100%' : 400}
        bg="rgba(0, 0, 0, 0.7)"
        color="white"
        borderRadius="md"
        p={6}
        boxShadow="lg"
        textAlign="center"
      >
        <Image src={AvaiLogo} alt="Avaí SC" mx="auto" w={20} />
        <Text fontSize="xl" fontWeight="bold" mt={4} mb={6}>
          LOGIN AVAÍ
        </Text>

        <VStack spacing={4} align="stretch">
          <Input
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
            bg="rgba(255, 255, 255, 0.1)"
            color="white"
            _placeholder={{ color: 'gray.300' }}
             _hover={{
                bg: 'blue.800',  
                color: 'grey.200', 
              }}
            autoComplete="username"
          />

          <InputGroup>
            <Input
              placeholder="Senha"
              type={showPassword ? 'text' : 'password'}
              value={senha}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setSenha(e.target.value)}
              bg="rgba(255, 255, 255, 0.1)"
              color="white"
              _placeholder={{ color: 'gray.300' }}
               _hover={{
                bg: 'blue.800',  
                color: 'grey.200', 
              }}
              autoComplete="current-password"
            />
            <InputRightElement>
              <Button
                variant="ghost"
                color="white"
                _hover={{ bg: 'transparent' }}
                onClick={() => setShowPassword(!showPassword)}
                size="sm"
              >
                {showPassword ? <ViewOffIcon /> : <ViewIcon />}
              </Button>
            </InputRightElement>
          </InputGroup>

          <Button
             backgroundColor="#FFD700"
            loadingText="Entrando"
            onClick={handleLogin}
             mt={2}
            _hover={{
              backgroundColor: '#e6c200',         
              boxShadow: '0 4px 14px rgb(236, 234, 88)', 
              transform: 'scale(1.03)', 
            }}
            >
            ENTRAR
          </Button>

          <Text
            mt={4}
            color="gray.300"
            cursor="pointer"
            textDecoration="underline"
            userSelect="none"
            onClick={handleOpenReset}
          >
            Esqueceu sua senha?
          </Text>

          <Text mt={4}>Ainda não possui conta?</Text>

          <Button
            variant="outline"
            color="white"
            borderColor="white"
            _hover={{ bg: 'whiteAlpha.300' }}
            onClick={() => navigate('/cadastro-torcedor')}
          >
            CRIAR MINHA CONTA
          </Button>
        </VStack>
      </Box>

     <Modal isOpen={isResetOpen} onClose={handleCloseReset} isCentered>
      <ModalOverlay
        bg="blackAlpha.600"           
        backdropFilter="blur(5px)"   
      />
      <ModalContent
        bg="gray.50"                 
        borderRadius="lg"            
        boxShadow="xl"               
        maxW="400px"                 
      >
        <ModalHeader
          color="blue.600"
          textAlign="center"
          fontWeight="extrabold"
          fontSize="2xl"
          borderBottom="2px solid"
          borderColor="blue.300"
          pb={4}
        >
          Recuperar Senha
        </ModalHeader>
        <ModalCloseButton _focus={{ boxShadow: 'none' }} />

        <ModalBody pt={6} pb={8}>
          <Input
            placeholder="Digite seu email"
            value={emailReset}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setEmailReset(e.target.value)}
            autoFocus
            bg="white"
            boxShadow="sm"
            _hover={{ boxShadow: 'md' }}
            _focus={{ boxShadow: 'outline', bg: 'white' }}
            borderRadius="md"
          />

          {resetMessage && (
            <Text
              mt={4}
              color={resetMessage.toLowerCase().includes('erro') ? 'red.500' : 'green.500'}
              textAlign="center"
              fontWeight="medium"
              fontSize="md"
            >
              {resetMessage}
            </Text>
          )}
        </ModalBody>

        <ModalFooter
          display="flex"
          justifyContent="space-between"
          gap={3}
          flexWrap="wrap"
          pt={0}
          pb={6}
        >
          <Button
            colorScheme="blue"
            onClick={handleResetPassword}
            isLoading={resetLoading}
            flex="1"
            borderRadius="md"
            boxShadow="md"
            _hover={{ boxShadow: 'lg', bg: 'blue.700' }}
            transition="all 0.3s ease"
          >
            Enviar
          </Button>
          <Button
            onClick={handleCloseReset}
            flex="1"
            variant="outline"
            borderRadius="md"
            boxShadow="sm"
            _hover={{ bg: 'gray.100' }}
            transition="all 0.3s ease"
          >
            Cancelar
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
    </Box>
  );
};

export default LoginPage;
