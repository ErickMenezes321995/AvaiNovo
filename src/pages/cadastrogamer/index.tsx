import { apiFetch } from '../../API';
import React, { useState } from 'react';
import {
  Box,
  Button,
  Container,
  FormControl,
  FormLabel,
  Radio,
  RadioGroup,
  VStack,
  Input,
  Text,
  Image,
  useToast,
  Flex,
  IconButton,
  Grid,
  Icon
} from '@chakra-ui/react';
import { DeleteIcon } from '@chakra-ui/icons';
import { motion } from 'framer-motion';
import { FiUpload } from "react-icons/fi";
import { useNavigate } from 'react-router-dom';
import Logo from '../../assets/LogoRealDeal.png';

const aplicarMascaraCelular = (valor: string) => {
  const digitos = valor.replace(/\D/g, '').slice(0, 11);

  if (digitos.length <= 2) {
    return digitos ? `(${digitos}` : '';
  }

  const ddd = digitos.slice(0, 2);
  const numero = digitos.slice(2);
  const tamanhoPrefixo = digitos.length > 10 ? 5 : 4;
  const prefixo = numero.slice(0, tamanhoPrefixo);
  const sufixo = numero.slice(tamanhoPrefixo);

  return `(${ddd}) ${prefixo}${sufixo ? `-${sufixo}` : ''}`;
};

export default function CadastroPage() {
  const toast = useToast();
  const navigate = useNavigate();

  const [primeiroNome, setPrimeiroNome] = useState('');
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacaoSenha, setConfirmacaoSenha] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [celular, setCelular] = useState('');
  const [criarTime, setCriarTime] = useState(true);
  const [nomeTime, setNomeTime] = useState('');
  const [logoTimeFile, setLogoTimeFile] = useState<File | null>(null);
  const [logoTimePreview, setLogoTimePreview] = useState<string | null>(null);

  const navy = '#07111D';
  const accent = '#EAC53E';
  const inputStyles = {
    h: '48px',
    minH: '48px',
    px: 4,
    bg: 'rgba(255, 255, 255, 0.07)',
    color: 'white',
    border: '1px solid rgba(255, 255, 255, 0.17)',
    borderRadius: '11px',
    lineHeight: 'normal',
    _placeholder: { color: 'whiteAlpha.500' },
    _hover: { borderColor: 'rgba(255, 255, 255, 0.30)' },
    _focus: {
      borderColor: accent,
      boxShadow: '0 0 0 1px #EAC53E',
      bg: 'rgba(255, 255, 255, 0.09)',
    },
    transition: 'all 180ms ease',
  };

  const handleEnviar = async () => {
    const camposObrigatorios = [
      primeiroNome,
      nickname,
      email,
      senha,
      confirmacaoSenha,
      dataNascimento,
      celular,
    ];

    if (camposObrigatorios.some((campo) => !campo.trim())) {
      toast({
        title: 'Preencha todos os campos obrigatórios.',
        status: 'warning',
        duration: 4000,
        isClosable: true,
      });
      return;
    }

    if (criarTime && !nomeTime.trim()) {
      toast({
        title: 'Informe o nome do time.',
        status: 'warning',
        duration: 4000,
        isClosable: true,
      });
      return;
    }

    if (senha !== confirmacaoSenha) {
      toast({
        title: 'As senhas não conferem.',
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
      return;
    }

    
try {
  const payload = {
    user: {
      name: primeiroNome.trim(),
      mail: email.trim(),
      password: senha,
      birthday: dataNascimento,
      phone: celular,
    },
    gamer: {
      nickname: nickname.trim(),
    },
    team: criarTime
      ? {
          name: nomeTime.trim(),
        }
      : null,
  };

  const formData = new FormData();

  // Dados do cadastro em JSON
  formData.append(
    'data',
    new Blob([JSON.stringify(payload)], {
      type: 'application/json',
    })
  );

  // Arquivo enviado ao backend
  if (criarTime && logoTimeFile) {
    formData.append('logo', logoTimeFile);
  }

  const response = await apiFetch('/api/cadastro-gamer', {
    method: 'POST',
    body: formData,
  });

  if (response.ok) {
    navigate('/login');

    toast({
      title: 'Inscrição enviada com sucesso!',
      status: 'success',
      duration: 5000,
      isClosable: true,
    });

    setPrimeiroNome('');
    setNickname('');
    setEmail('');
    setSenha('');
    setConfirmacaoSenha('');
    setDataNascimento('');
    setCelular('');
    setCriarTime(true);
    setNomeTime('');
    setLogoTimeFile(null);
    setLogoTimePreview(null);

  } else {
    const errorData = await response.json().catch(() => null);

    toast({
      title:
        typeof errorData?.message === 'string'
          ? errorData.message
          : 'Erro ao enviar inscrição.',
      status: 'error',
      duration: 5000,
      isClosable: true,
    });
  }

} catch (error) {
  console.error('Erro:', error);

  toast({
    title: 'Erro ao enviar inscrição.',
    status: 'error',
    duration: 5000,
    isClosable: true,
  });
}


  };

  const containerVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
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
      sx={{
        "@supports (min-height: 100dvh)": {
          minHeight: "100dvh",
        },
      }}
      display="flex"
      alignItems="center"
      justifyContent="center"
      px={{ base: 4, sm: 6 }}
      py={{ base: 5, md: 6 }}
      boxSizing="border-box"
    >
      <Container
        maxW="container.md"
        minH="100vh"
        py={{ base: 5, md: 6 }}
        px={0}
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          style={{ width: '100%', minWidth: 0 }}
        >
          <Box
            w="100%"
            minW={0}
            maxW="680px"
            mx="auto"
            boxSizing="border-box"
            bg="linear-gradient(145deg, rgba(13, 32, 51, 0.97), rgba(7, 17, 29, 0.97))"
            color="white"
            border="1px solid rgba(234, 197, 62, 0.28)"
            borderRadius="2xl"
            p={{ base: 5, sm: 6, md: 8 }}
            boxShadow="0 24px 70px rgba(0, 0, 0, 0.44), 0 0 32px rgba(234, 197, 62, 0.05)"
            backdropFilter="blur(12px)"
          >
            <Box mb={{ base: 5, md: 6 }} textAlign="center">
              <Image
                src={Logo}
                alt="Real Deal Arena E-Sports"
                w={{ base: '11rem', sm: '12rem' }}
                h="4rem"
                maxW="75%"
                objectFit="contain"
                mx="auto"
                mb={3}
                filter="drop-shadow(0 5px 14px rgba(234, 197, 62, 0.12))"
              />
              <Text
                as="h1"
                fontSize={{ base: '2xl', sm: '3xl' }}
                lineHeight="1.15"
                fontWeight="800"
                letterSpacing="-0.025em"
              >
                Cadastro para Campeonato Gamer
              </Text>
              <Text mt={2} color="whiteAlpha.700" fontSize="sm">
                Crie sua conta para participar das competições
              </Text>
            </Box>

            <VStack align="stretch" spacing={{ base: 4, md: 5 }}>
              <Grid
                templateColumns={{ base: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }}
                gap={{ base: 3, sm: 4 }}
              >
                <FormControl isRequired>
                  <FormLabel htmlFor="cadastro-primeiro-nome" mb={1} color="whiteAlpha.800" fontSize="sm">
                    Primeiro Nome
                  </FormLabel>
                  <Input
                    id="cadastro-primeiro-nome"
                    placeholder="Seu primeiro nome"
                    required
                    value={primeiroNome}
                    onChange={(e) => setPrimeiroNome(e.target.value)}
                    {...inputStyles}
                  />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel htmlFor="cadastro-nickname" mb={1} color="whiteAlpha.800" fontSize="sm">
                    Nickname
                  </FormLabel>
                  <Input
                    id="cadastro-nickname"
                    placeholder="Seu nickname"
                    required
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    {...inputStyles}
                  />
                </FormControl>
              </Grid>

              <FormControl isRequired>
                <FormLabel htmlFor="cadastro-email" mb={1} color="whiteAlpha.800" fontSize="sm">
                  E-mail
                </FormLabel>
                <Input
                  id="cadastro-email"
                  placeholder="seu@email.com"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  {...inputStyles}
                />
              </FormControl>

              <Grid
                templateColumns={{ base: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }}
                gap={{ base: 3, sm: 4 }}
              >
                <FormControl isRequired>
                  <FormLabel htmlFor="cadastro-celular" mb={1} color="whiteAlpha.800" fontSize="sm">
                    Número de celular
                  </FormLabel>
                  <Input
                    id="cadastro-celular"
                    placeholder="(00) 00000-0000"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={celular}
                    onChange={(e) => setCelular(aplicarMascaraCelular(e.target.value))}
                    {...inputStyles}
                  />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel htmlFor="cadastro-data-nascimento" mb={1} color="whiteAlpha.800" fontSize="sm">
                    Data de nascimento
                  </FormLabel>
                  <Input
                    id="cadastro-data-nascimento"
                    type="date"
                    required
                    autoComplete="bday"
                    value={dataNascimento}
                    onChange={(e) => setDataNascimento(e.target.value)}
                    {...inputStyles}
                  />
                </FormControl>
              </Grid>

              <FormControl>
                <FormLabel color="whiteAlpha.800" fontSize="sm" fontWeight="700" mb={2}>
                  Deseja criar um time?
                </FormLabel>
                <RadioGroup
                  value={criarTime ? 'sim' : 'nao'}
                  sx={{
                    '.chakra-radio__control[data-checked]': {
                      backgroundColor: accent,
                      borderColor: accent,
                    },
                    '.chakra-radio__control[data-checked]:hover': {
                      backgroundColor: '#FEE460',
                      borderColor: '#FEE460',
                    },
                    '.chakra-radio__control[data-focus]': {
                      boxShadow: `0 0 0 2px ${accent}`,
                    },
                  }}
                  onChange={(value) => {
                    const shouldCreateTeam = value === 'sim';
                    setCriarTime(shouldCreateTeam);
                    if (!shouldCreateTeam) {
                      setNomeTime('');
                      setLogoTimeFile(null);
                      setLogoTimePreview(null);
                    }
                  }}
                >
                  <Flex gap={{ base: 4, sm: 6 }} flexWrap="wrap">
                    <Radio value="sim" colorScheme="yellow">Sim</Radio>
                    <Radio value="nao" colorScheme="yellow">Não</Radio>
                  </Flex>
                </RadioGroup>
              </FormControl>

              {criarTime && (
                <Grid
                  templateColumns={{ base: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }}
                  gap={{ base: 3, sm: 4 }}
                  alignItems="start"
                >
                  <FormControl isRequired order={{ base: 1, sm: 2 }}>
                    <FormLabel htmlFor="cadastro-nome-time" mb={1} color="whiteAlpha.800" fontSize="sm">
                      Nome do Time
                    </FormLabel>
                    <Input
                      id="cadastro-nome-time"
                      placeholder="Nome do seu time"
                      required
                      value={nomeTime}
                      onChange={(e) => setNomeTime(e.target.value)}
                      {...inputStyles}
                    />
                  </FormControl>

                  <Box order={{ base: 2, sm: 1 }}>
                    <FormLabel mb={1} color="whiteAlpha.800" fontSize="sm" fontWeight="700">
                      Logo do Time (opcional)
                    </FormLabel>
                    <Text mb={3} color="whiteAlpha.600" fontSize="sm">
                      Selecione uma imagem para identificar a equipe.
                    </Text>
                    <Input
                      type="file"
                      accept="image/*"
                      id="upload-logo-time"
                      display="none"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setLogoTimeFile(file);
                          setLogoTimePreview(URL.createObjectURL(file));
                        }
                      }}
                    />
                    <Button
                      as="label"
                      htmlFor="upload-logo-time"
                      leftIcon={<Icon as={FiUpload} />}
                      variant="outline"
                      h="46px"
                      px={4}
                      borderRadius="11px"
                      borderColor="rgba(255, 255, 255, 0.35)"
                      color="white"
                      fontWeight="700"
                      cursor="pointer"
                      _hover={{
                        bg: 'whiteAlpha.100',
                        borderColor: accent,
                        color: '#FEE460',
                      }}
                      _focusVisible={{ outline: '2px solid #FEE460', outlineOffset: '2px' }}
                      transition="all 180ms ease"
                    >
                      Escolher logo
                    </Button>

                    {logoTimeFile && (
                      <Text mt={2} color="whiteAlpha.700" fontSize="sm" noOfLines={1}>
                        Arquivo: {logoTimeFile.name}
                      </Text>
                    )}

                    {logoTimePreview && (
                      <Flex
                        mt={3}
                        p={3}
                        align="center"
                        gap={3}
                        flexWrap="wrap"
                        bg="rgba(255, 255, 255, 0.04)"
                        border="1px solid rgba(255, 255, 255, 0.10)"
                        borderRadius="12px"
                      >
                        <Image
                          src={logoTimePreview}
                          alt="Pré-visualização da logo do time"
                          boxSize="72px"
                          borderRadius="12px"
                          objectFit="cover"
                          border="1px solid rgba(255, 255, 255, 0.18)"
                        />
                        <IconButton
                          aria-label="Remover logo do time"
                          icon={<DeleteIcon />}
                          size="sm"
                          variant="ghost"
                          color="#FCA5A5"
                          _hover={{ bg: 'rgba(248, 113, 113, 0.12)' }}
                          onClick={() => {
                            setLogoTimeFile(null);
                            setLogoTimePreview(null);
                          }}
                        />
                      </Flex>
                    )}
                  </Box>
                </Grid>
              )}
              <FormControl isRequired>
                <FormLabel htmlFor="cadastro-senha" mb={1} color="whiteAlpha.800" fontSize="sm">
                  Senha
                </FormLabel>
                <Input
                  id="cadastro-senha"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  {...inputStyles}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel htmlFor="cadastro-confirmacao-senha" mb={1} color="whiteAlpha.800" fontSize="sm">
                  Confirmar senha
                </FormLabel>
                <Input
                  id="cadastro-confirmacao-senha"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmacaoSenha}
                  onChange={(e) => setConfirmacaoSenha(e.target.value)}
                  {...inputStyles}
                />
              </FormControl>

              <Button
                type="button"
                h="48px"
                minH="48px"
                w="100%"
                borderRadius="11px"
                bg={accent}
                color={navy}
                fontWeight="800"
                letterSpacing="0.01em"
                onClick={handleEnviar}
                boxShadow="0 8px 20px rgba(234, 197, 62, 0.16)"
                _hover={{
                  bg: '#FEE460',
                  boxShadow: '0 10px 24px rgba(234, 197, 62, 0.23)',
                  transform: 'translateY(-1px)',
                  _disabled: { transform: 'none', bg: accent },
                }}
                _active={{ transform: 'translateY(0)' }}
                _focusVisible={{ outline: '2px solid #FEE460', outlineOffset: '2px' }}
                transition="all 180ms ease"
              >
                Criar cadastro
              </Button>
            </VStack>

          </Box>
        </motion.div>
      </Container>
    </Box>
  );
}
