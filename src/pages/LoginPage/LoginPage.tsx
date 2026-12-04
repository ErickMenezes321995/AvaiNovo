import { apiFetch } from '../../API';
import React, { FormEvent, useContext, useState } from 'react';
import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Icon,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  useToast,
  VStack,
} from '@chakra-ui/react';
import { ViewIcon, ViewOffIcon } from '@chakra-ui/icons';
import { FiInfo, FiLock, FiMail, FiShield, FiUser } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import ArenaLogo from '../../assets/LogoRealDeal.png';
import { AuthContext } from '../../Context/AuthContext';

type AccessRole = 'player' | 'admin';

interface JwtPayload {
  role?: string;
  exp?: number;
  access_scope?: string;
  federation_id?: number | string | null;
}

const hasFederationId = (value: JwtPayload["federation_id"]) =>
  (typeof value === "number" && Number.isFinite(value)) ||
  (typeof value === "string" && value.trim().length > 0);

const readTokenPayload = (token: string): JwtPayload => {
  const tokenPayload = token.split('.')[1];
  if (!tokenPayload) {
    throw new Error('Token não retornado em um formato válido.');
  }

  const base64 = tokenPayload.replace(/-/g, '+').replace(/_/g, '/');
  const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const jsonPayload = decodeURIComponent(
    atob(paddedBase64)
      .split('')
      .map((character) => `%${(`00${character.charCodeAt(0).toString(16)}`).slice(-2)}`)
      .join(''),
  );
  const payload = JSON.parse(jsonPayload) as JwtPayload;

  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
    throw new Error('Sua sessão expirou. Tente entrar novamente.');
  }

  return payload;
};

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [accessRole, setAccessRole] = useState<AccessRole>('player');
  const [accessMessage, setAccessMessage] = useState('');

  const [isResetOpen, setIsResetOpen] = useState(false);
  const [emailReset, setEmailReset] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const toast = useToast();
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;

    setIsLoading(true);
    setAccessMessage('');

    try {
      const response = await apiFetch('/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mail: email,
          password: senha,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.message || 'E-mail ou senha inválidos.');
      }

      const token = data?.token;
      if (!token) {
        throw new Error('O servidor não retornou um token de acesso.');
      }

      const payload = readTokenPayload(token);
      const authenticatedRole = payload.role?.toLowerCase().trim();

      if (authenticatedRole !== 'admin' && authenticatedRole !== 'player') {
        setAccessMessage(
          'Não foi possível identificar o perfil desta conta. Entre em contato com a equipe da Arena para verificar seu acesso.',
        );
        return;
      }

      const isFederationAdmin = authenticatedRole === 'admin'
        && payload.access_scope === 'FEDERATION'
        && hasFederationId(payload.federation_id);

      if (authenticatedRole !== accessRole && !isFederationAdmin) {
        const roleName = authenticatedRole === 'admin' ? 'administrador' : 'jogador';
        const accessName = authenticatedRole === 'admin' ? 'Administrador' : 'Jogador';
        setAccessMessage(
          `Esta conta está cadastrada como ${roleName}. Selecione “${accessName}” para continuar.`,
        );
        return;
      }

      localStorage.setItem('token', token);
      localStorage.setItem('access_token', token);
      localStorage.setItem('role', authenticatedRole);
      login(token);

      const responseMe = await apiFetch('/users/me', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!responseMe.ok) {
        throw new Error('Erro ao buscar usuário.');
      }

      const user = await responseMe.json();

      if (isFederationAdmin) {
        localStorage.setItem('federation_id', String(payload.federation_id));
        if (typeof user?.federationName === 'string' && user.federationName.trim()) {
          localStorage.setItem('federation_name', user.federationName.trim());
        }
      }

      const redirectionPath = isFederationAdmin
        ? '/dashboard-federacao'
        : authenticatedRole === 'admin'
          ? '/usuarios'
          : '/dashboard-gamer';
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
      toast({
        title: 'Erro ao entrar',
        description: error.message || 'Erro inesperado. Tente novamente.',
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
      setResetMessage('Por favor, insira seu e-mail.');
      return;
    }

    setResetLoading(true);
    setResetMessage('');

    try {
      await new Promise((res) => setTimeout(res, 1500));
      setResetMessage('E-mail de recuperação enviado! Verifique sua caixa de entrada.');
    } catch {
      setResetMessage('Erro ao enviar e-mail. Tente novamente.');
    }

    setResetLoading(false);
  };

  const chooseAccessRole = (role: AccessRole) => {
    setAccessRole(role);
    setAccessMessage('');
  };

  return (
    <Box
      as="main"
      w="100%"
      maxW="100vw"
      minW={0}
      bg="#07111D"
      bgImage="radial-gradient(ellipse at 14% 8%, rgba(8, 120, 194, 0.17), transparent 34%), radial-gradient(ellipse at 88% 80%, rgba(234, 197, 62, 0.09), transparent 30%), linear-gradient(145deg, #07111D 0%, #08182B 55%, #060D18 100%)"
      bgSize="cover"
      bgPos="center"
      minH="100vh"
      sx={{
        "@supports (min-height: 100dvh)": {
          minHeight: "100dvh",
        },
      }}
      display="flex"
      alignItems="center"
      justifyContent="center"
      px={{ base: 4, sm: 6 }}
      py={4}
      boxSizing="border-box"
    >
      <Box
        w={{ base: '100%', md: '440px' }}
        minW={0}
        maxW="440px"
        flexShrink={1}
        boxSizing="border-box"
        bg="linear-gradient(145deg, rgba(13, 32, 51, 0.97), rgba(7, 17, 29, 0.97))"
        color="white"
        border="1px solid rgba(234, 197, 62, 0.28)"
        borderRadius="2xl"
        p={{ base: 5, sm: 6, md: 6 }}
        boxShadow="0 24px 70px rgba(0, 0, 0, 0.44), 0 0 32px rgba(234, 197, 62, 0.05)"
        backdropFilter="blur(12px)"
        textAlign="center"
      >
        <Image
          src={ArenaLogo}
          alt="Real Deal Arena E-Sports"
          mx="auto"
          w={{ base: "11rem", sm: "12rem" }}
          h="4rem"
          maxW="75%"
          objectFit="contain"
          filter="drop-shadow(0 5px 14px rgba(234, 197, 62, 0.12))"
        />

        <Text mt={3} color="#F4F7FA" fontSize="2xl" lineHeight="1.15" fontWeight="800" letterSpacing="-0.025em">
          Acesse sua conta
        </Text>
        <Text mt={2} color="#EAC53E" fontSize="sm" fontWeight="semibold" letterSpacing="0.12em">
          REAL DEAL ARENA E-SPORTS
        </Text>
        <Text mt={1} color="whiteAlpha.700" fontSize="sm">
          Plataforma de competições de jogos
        </Text>

        <Box mt={4} textAlign="left">
          <Text
            as="p"
            mb={2}
            color="#D7E0E9"
            fontSize="xs"
            fontWeight="700"
            letterSpacing="0.09em"
            textTransform="uppercase"
          >
            Tipo de acesso
          </Text>
          <Flex
            role="group"
            aria-label="Selecionar tipo de acesso"
            alignItems="stretch"
            justifyContent="center"
            flexWrap="nowrap"
            gap={0}
            h="46px"
            minH="46px"
            maxH="46px"
            p={1}
            bg="rgba(7, 17, 29, 0.78)"
            border="1px solid rgba(234, 197, 62, 0.18)"
            borderRadius="13px"
            boxSizing="border-box"
          >
            <Button
              type="button"
              aria-pressed={accessRole === 'player'}
              onClick={() => chooseAccessRole('player')}
              minW={0}
              h="100%"
              minH={0}
              px={{ base: 1, sm: 3 }}
              borderRadius="9px"
              bg={accessRole === 'player' ? '#EAC53E' : 'transparent'}
              color={accessRole === 'player' ? '#07111D' : 'whiteAlpha.800'}
              fontSize={{ base: 'xs', sm: 'md' }}
              fontWeight="700"
              lineHeight="normal"
              boxSizing="border-box"
              _focusVisible={{ outline: '2px solid #FEE460', outlineOffset: '2px' }}
              _hover={{
                bg: accessRole === 'player' ? '#FEE460' : 'whiteAlpha.150',
                color: accessRole === 'player' ? '#07111D' : 'white',
              }}
              _active={{ transform: 'scale(0.99)' }}
              transition="all 180ms ease"
              style={{
                display: 'flex',
                flex: '1 1 50%',
                width: '50%',
                minWidth: 0,
                height: '100%',
                minHeight: 0,
                padding: '0 4px',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: 'normal',
                whiteSpace: 'nowrap',
                boxSizing: 'border-box',
              }}
            >
              <Flex as="span" align="center" justify="center" gap={{ base: 1, sm: 2 }} lineHeight="normal" whiteSpace="nowrap">
                <Icon
                  as={FiUser}
                  boxSize={{ base: 3.5, sm: 4 }}
                  flexShrink={0}
                  aria-hidden="true"
                />
                <Text as="span" lineHeight="normal" whiteSpace="nowrap">
                  Jogador
                </Text>
              </Flex>
            </Button>
            <Button
              type="button"
              aria-pressed={accessRole === 'admin'}
              onClick={() => chooseAccessRole('admin')}
              minW={0}
              h="100%"
              minH={0}
              px={{ base: 1, sm: 3 }}
              borderRadius="9px"
              bg={accessRole === 'admin' ? '#EAC53E' : 'transparent'}
              color={accessRole === 'admin' ? '#07111D' : 'whiteAlpha.800'}
              fontSize={{ base: 'xs', sm: 'md' }}
              fontWeight="700"
              lineHeight="normal"
              boxSizing="border-box"
              _focusVisible={{ outline: '2px solid #FEE460', outlineOffset: '2px' }}
              _hover={{
                bg: accessRole === 'admin' ? '#FEE460' : 'whiteAlpha.150',
                color: accessRole === 'admin' ? '#07111D' : 'white',
              }}
              _active={{ transform: 'scale(0.99)' }}
              transition="all 180ms ease"
              style={{
                display: 'flex',
                flex: '1 1 50%',
                width: '50%',
                minWidth: 0,
                height: '100%',
                minHeight: 0,
                padding: '0 4px',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: 'normal',
                whiteSpace: 'nowrap',
                boxSizing: 'border-box',
              }}
            >
              <Flex as="span" align="center" justify="center" gap={{ base: 1, sm: 2 }} lineHeight="normal" whiteSpace="nowrap">
                <Icon
                  as={FiShield}
                  boxSize={{ base: 3.5, sm: 4 }}
                  flexShrink={0}
                  aria-hidden="true"
                />
                <Text as="span" lineHeight="normal" whiteSpace="nowrap">
                  Administrador
                </Text>
              </Flex>
            </Button>
          </Flex>

          {accessMessage && (
            <Flex
              role="alert"
              align="flex-start"
              gap={2}
              mt={3}
              p={3}
              bg="rgba(255, 216, 77, 0.10)"
              border="1px solid rgba(255, 216, 77, 0.30)"
              borderRadius="10px"
              color="#FFE58A"
            >
              <Icon as={FiInfo} mt="2px" flexShrink={0} />
              <Text fontSize="sm" lineHeight="1.45">
                {accessMessage}
              </Text>
            </Flex>
          )}
        </Box>

        <Box as="form" onSubmit={handleLogin} mt={4} textAlign="left">
          <VStack spacing={3} align="stretch">
            <FormControl isRequired>
              <FormLabel htmlFor="login-email" mb={1} color="whiteAlpha.800" fontSize="sm">
                E-mail
              </FormLabel>
              <InputGroup>
                <InputLeftElement
                  pointerEvents="none"
                  h="48px"
                  w="48px"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Icon as={FiMail} color="whiteAlpha.600" />
                </InputLeftElement>
                <Input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="seu@email.com"
                  autoComplete="username"
                  h="48px"
                  minH="48px"
                  w="100%"
                  mb={0}
                  pl="48px"
                  border="1px solid rgba(255, 255, 255, 0.17) !important"
                  borderRadius="11px"
                  bg="rgba(255, 255, 255, 0.07)"
                  color="white"
                  lineHeight="normal"
                  boxSizing="border-box"
                  _placeholder={{ color: 'whiteAlpha.500' }}
                  _hover={{ borderColor: 'rgba(255, 255, 255, 0.30) !important' }}
                  _focus={{
                    borderColor: '#EAC53E !important',
                    boxShadow: '0 0 0 1px #EAC53E',
                    bg: 'rgba(255, 255, 255, 0.09)',
                  }}
                  transition="all 180ms ease"
                  style={{
                    width: '100%',
                    height: '48px',
                    minHeight: '48px',
                    marginBottom: 0,
                    padding: '0 16px 0 48px',
                    lineHeight: 'normal',
                    boxSizing: 'border-box',
                  }}
                />
              </InputGroup>
            </FormControl>

            <FormControl isRequired>
              <FormLabel htmlFor="login-password" mb={1} color="whiteAlpha.800" fontSize="sm">
                Senha
              </FormLabel>
              <InputGroup>
                <InputLeftElement
                  pointerEvents="none"
                  h="48px"
                  w="48px"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Icon as={FiLock} color="whiteAlpha.600" />
                </InputLeftElement>
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={senha}
                  onChange={(event) => setSenha(event.target.value)}
                  placeholder="Digite sua senha"
                  autoComplete="current-password"
                  h="48px"
                  minH="48px"
                  w="100%"
                  mb={0}
                  pl="48px"
                  pr="48px"
                  border="1px solid rgba(255, 255, 255, 0.17) !important"
                  borderRadius="11px"
                  bg="rgba(255, 255, 255, 0.07)"
                  color="white"
                  lineHeight="normal"
                  boxSizing="border-box"
                  _placeholder={{ color: 'whiteAlpha.500' }}
                  _hover={{ borderColor: 'rgba(255, 255, 255, 0.30) !important' }}
                  _focus={{
                    borderColor: '#EAC53E !important',
                    boxShadow: '0 0 0 1px #EAC53E',
                    bg: 'rgba(255, 255, 255, 0.09)',
                  }}
                  transition="all 180ms ease"
                  style={{
                    width: '100%',
                    height: '48px',
                    minHeight: '48px',
                    marginBottom: 0,
                    padding: '0 48px 0 48px',
                    lineHeight: 'normal',
                    boxSizing: 'border-box',
                  }}
                />
                <InputRightElement
                  h="48px"
                  w="48px"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Button
                    type="button"
                    variant="ghost"
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    color="whiteAlpha.900"
                    h="40px"
                    minH="40px"
                    w="40px"
                    minW="40px"
                    p={0}
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    lineHeight="normal"
                    flexShrink={0}
                    _hover={{ bg: 'whiteAlpha.100', color: '#FEE460' }}
                    _active={{ bg: 'whiteAlpha.200' }}
                    onClick={() => setShowPassword(!showPassword)}
                    size="sm"
                  >
                    {showPassword ? <ViewOffIcon /> : <ViewIcon />}
                  </Button>
                </InputRightElement>
              </InputGroup>
            </FormControl>

            <Button
              type="submit"
              isLoading={isLoading}
              loadingText="Entrando"
              h={12}
              borderRadius="11px"
              bg="#EAC53E"
              color="#07111D"
              fontWeight="800"
              letterSpacing="0.01em"
              boxShadow="0 8px 20px rgba(234, 197, 62, 0.16)"
              _hover={{
                bg: '#FEE460',
                boxShadow: '0 10px 24px rgba(234, 197, 62, 0.23)',
                transform: 'translateY(-1px)',
              }}
              _active={{ transform: 'translateY(0)' }}
              transition="all 180ms ease"
            >
              Entrar como {accessRole === 'player' ? 'jogador' : 'administrador'}
            </Button>

            <Button
              type="button"
              variant="link"
              alignSelf="center"
              h={8}
              color="whiteAlpha.800"
              fontWeight="500"
              fontSize="sm"
              _hover={{ color: '#FEE460', textDecoration: 'underline' }}
              onClick={handleOpenReset}
            >
              Esqueceu sua senha?
            </Button>

            <Box pt={1} textAlign="center">
              <Text color="whiteAlpha.700" fontSize="sm" mb={2}>
                Ainda não possui conta?
              </Text>
              <Button
                type="button"
                variant="outline"
                w="100%"
                h="46px"
                minH="46px"
                maxH="46px"
                px={4}
                py={2}
                flexShrink={0}
                display="flex"
                alignItems="center"
                justifyContent="center"
                lineHeight="normal"
                boxSizing="border-box"
                border="1px solid rgba(234, 197, 62, 0.38)"
                borderRadius="11px"
                color="white"
                fontWeight="700"
                letterSpacing="0.035em"
                _focusVisible={{ outline: '2px solid #FEE460', outlineOffset: '2px' }}
                _hover={{
                  bg: 'rgba(234, 197, 62, 0.08)',
                  borderColor: '#EAC53E',
                  color: '#FEE460',
                }}
                transition="all 180ms ease"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '46px',
                  minHeight: '46px',
                  maxHeight: '46px',
                  padding: '8px 16px',
                  lineHeight: 'normal',
                  boxSizing: 'border-box',
                  flexShrink: 0,
                  border: '1px solid rgba(234, 197, 62, 0.38)',
                  whiteSpace: 'nowrap',
                }}
                onClick={() => navigate('/cadastroGamer')}
              >
                Criar minha conta
              </Button>
            </Box>
          </VStack>
        </Box>
      </Box>

      <Modal isOpen={isResetOpen} onClose={handleCloseReset} isCentered>
        <ModalOverlay bg="rgba(3, 10, 18, 0.78)" backdropFilter="blur(6px)" />
        <ModalContent
          bg="#0B1A2A"
          color="#F4F7FA"
          border="1px solid rgba(234, 197, 62, 0.3)"
          borderRadius="2xl"
          boxShadow="0 24px 70px rgba(0, 0, 0, 0.45)"
          maxW="400px"
          mx={4}
        >
          <ModalHeader
            color="#FEE460"
            textAlign="center"
            fontWeight="extrabold"
            fontSize="2xl"
            borderBottom="1px solid"
            borderColor="rgba(234, 197, 62, 0.18)"
            pb={4}
          >
            Recuperar senha
          </ModalHeader>
          <ModalCloseButton
            color="whiteAlpha.800"
            _hover={{ color: "#FEE460", bg: "whiteAlpha.100" }}
            _focus={{ boxShadow: "0 0 0 2px #EAC53E" }}
          />

          <ModalBody pt={6} pb={8}>
            <Input
              placeholder="Digite seu e-mail"
              value={emailReset}
              onChange={(event) => setEmailReset(event.target.value)}
              autoFocus
              bg="rgba(7, 17, 29, 0.84)"
              color="white"
              border="1px solid rgba(255, 255, 255, 0.16)"
              borderRadius="xl"
              _placeholder={{ color: "whiteAlpha.500" }}
              _hover={{ borderColor: "rgba(234, 197, 62, 0.5)" }}
              _focus={{ borderColor: "#EAC53E", boxShadow: "0 0 0 1px #EAC53E" }}
            />

            {resetMessage && (
              <Text
                mt={4}
                color={resetMessage.toLowerCase().includes('erro') ? '#F87171' : '#EAC53E'}
                textAlign="center"
                fontWeight="medium"
                fontSize="md"
              >
                {resetMessage}
              </Text>
            )}
          </ModalBody>

          <ModalFooter display="flex" justifyContent="space-between" gap={3} flexWrap="wrap" pt={0} pb={6}>
            <Button
              onClick={handleResetPassword}
              isLoading={resetLoading}
              flex="1"
              borderRadius="xl"
              bg="#EAC53E"
              color="#07111D"
              fontWeight="bold"
              boxShadow="0 8px 20px rgba(234, 197, 62, 0.14)"
              _hover={{ bg: "#FEE460" }}
              transition="all 180ms ease"
            >
              Enviar
            </Button>
            <Button
              onClick={handleCloseReset}
              flex="1"
              variant="outline"
              borderRadius="xl"
              borderColor="rgba(234, 197, 62, 0.42)"
              color="#F4F7FA"
              _hover={{ bg: "rgba(234, 197, 62, 0.08)", color: "#FEE460" }}
              transition="all 180ms ease"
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
