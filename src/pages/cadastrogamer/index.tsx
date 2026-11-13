import { apiFetch } from '../../API';
import React, { useState } from 'react';
import {
  Box,
  Button,
  Container,
  FormControl,
  FormLabel,
  VStack,
  Input,
  Text,
  Image,
  useToast,
  Spinner,
  Flex,
  IconButton,
  Grid,
  Icon
} from '@chakra-ui/react';
import { DeleteIcon } from '@chakra-ui/icons';
import { motion } from 'framer-motion';
import { FiUpload } from "react-icons/fi";
import Logo from '../../assets/logo-avai-256.png';
import Fundo from '../../assets/fundo.png';


export default function CadastroPage() {
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  const [primeiroNome, setPrimeiroNome] = useState('');
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacaoSenha, setConfirmacaoSenha] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [celular, setCelular] = useState('');
  const [nomeTime, setNomeTime] = useState('');
  const [logoTimeFile, setLogoTimeFile] = useState<File | null>(null);
  const [logoTimePreview, setLogoTimePreview] = useState<string | null>(null);

  const navy = '#10233F';
  const accent = '#FFD84D';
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
      boxShadow: '0 0 0 1px #FFD84D',
      bg: 'rgba(255, 255, 255, 0.09)',
    },
    transition: 'all 180ms ease',
  };

  const handleEnviar = async () => {
    if (senha !== confirmacaoSenha) {
      toast({
        title: 'As senhas não conferem.',
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await apiFetch('/api/cadastro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          primeiroNome,
          nickname,
          email,
          password: senha,
          birthday: dataNascimento,
          telefone: celular,
          nomeTime,
          jogadores: [],
          jogosSelecionados: [],
          tipoCadastro: 'individual',
        }),
      });

      if (response.ok) {
        toast({
          title: 'Inscrição enviada com sucesso!',
          status: 'success',
          duration: 5000,
          isClosable: true,
        });

        // Limpa os campos após enviar
        setPrimeiroNome('');
        setNickname('');
        setEmail('');
        setSenha('');
        setConfirmacaoSenha('');
        setDataNascimento('');
        setCelular('');
        setNomeTime('');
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

    setIsLoading(false);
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
      bgImage={"linear-gradient(115deg, rgba(3, 15, 35, 0.62), rgba(3, 23, 50, 0.34)), url(" + Fundo + ")"}
      bgSize="cover"
      bgPosition="center"
      display="flex"
      alignItems="center"
      justifyContent="center"
      px={{ base: 4, sm: 6 }}
      py={{ base: 5, md: 6 }}
      boxSizing="border-box"
      marginTop="24px"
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
            bg="rgba(4, 20, 45, 0.91)"
            color="white"
            border="1px solid rgba(255, 255, 255, 0.15)"
            borderRadius="18px"
            p={{ base: 5, sm: 6, md: 8 }}
            boxShadow="0 24px 70px rgba(0, 10, 28, 0.48)"
            backdropFilter="blur(12px)"
          >
            <Box mb={{ base: 5, md: 6 }} textAlign="center">
              <Image
                src={Logo}
                alt="Escudo do Avaí Sport Clube"
                w={16}
                h={16}
                objectFit="contain"
                mx="auto"
                mb={3}
                filter="drop-shadow(0 5px 12px rgba(0, 0, 0, 0.22))"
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
                <FormControl>
                  <FormLabel htmlFor="cadastro-primeiro-nome" mb={1} color="whiteAlpha.800" fontSize="sm">
                    Primeiro Nome
                  </FormLabel>
                  <Input
                    id="cadastro-primeiro-nome"
                    placeholder="Seu primeiro nome"
                    value={primeiroNome}
                    onChange={(e) => setPrimeiroNome(e.target.value)}
                    {...inputStyles}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel htmlFor="cadastro-nickname" mb={1} color="whiteAlpha.800" fontSize="sm">
                    Nickname
                  </FormLabel>
                  <Input
                    id="cadastro-nickname"
                    placeholder="Seu nickname"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    {...inputStyles}
                  />
                </FormControl>
              </Grid>

              <FormControl>
                <FormLabel htmlFor="cadastro-email" mb={1} color="whiteAlpha.800" fontSize="sm">
                  E-mail
                </FormLabel>
                <Input
                  id="cadastro-email"
                  placeholder="seu@email.com"
                  type="email"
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
                <FormControl>
                  <FormLabel htmlFor="cadastro-celular" mb={1} color="whiteAlpha.800" fontSize="sm">
                    Número de celular
                  </FormLabel>
                  <Input
                    id="cadastro-celular"
                    placeholder="(00) 00000-0000"
                    type="tel"
                    autoComplete="tel"
                    value={celular}
                    onChange={(e) => setCelular(e.target.value)}
                    {...inputStyles}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel htmlFor="cadastro-data-nascimento" mb={1} color="whiteAlpha.800" fontSize="sm">
                    Data de nascimento
                  </FormLabel>
                  <Input
                    id="cadastro-data-nascimento"
                    type="date"
                    autoComplete="bday"
                    value={dataNascimento}
                    onChange={(e) => setDataNascimento(e.target.value)}
                    {...inputStyles}
                  />
                </FormControl>
              </Grid>

              <Grid
                templateColumns={{ base: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }}
                gap={{ base: 3, sm: 4 }}
                alignItems="start"
              >
                <FormControl order={{ base: 1, sm: 2 }}>
                  <FormLabel htmlFor="cadastro-nome-time" mb={1} color="whiteAlpha.800" fontSize="sm">
                    Nome do Time
                  </FormLabel>
                  <Input
                    id="cadastro-nome-time"
                    placeholder="Nome do seu time"
                    value={nomeTime}
                    onChange={(e) => setNomeTime(e.target.value)}
                    {...inputStyles}
                  />
                </FormControl>

                <Box order={{ base: 2, sm: 1 }}>
                  <FormLabel mb={1} color="whiteAlpha.800" fontSize="sm" fontWeight="700">
                    Logo do Time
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
                      color: '#FFE277',
                    }}
                    _focusVisible={{ outline: '2px solid #FFE277', outlineOffset: '2px' }}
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

              <FormControl>
                <FormLabel htmlFor="cadastro-senha" mb={1} color="whiteAlpha.800" fontSize="sm">
                  Senha
                </FormLabel>
                <Input
                  id="cadastro-senha"
                  type="password"
                  autoComplete="new-password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  {...inputStyles}
                />
              </FormControl>

              <FormControl>
                <FormLabel htmlFor="cadastro-confirmacao-senha" mb={1} color="whiteAlpha.800" fontSize="sm">
                  Confirmar senha
                </FormLabel>
                <Input
                  id="cadastro-confirmacao-senha"
                  type="password"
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
                isDisabled={isLoading}
                onClick={handleEnviar}
                boxShadow="0 8px 20px rgba(255, 216, 77, 0.16)"
                _hover={{
                  bg: '#FFE277',
                  boxShadow: '0 10px 24px rgba(255, 216, 77, 0.23)',
                  transform: 'translateY(-1px)',
                  _disabled: { transform: 'none', bg: accent },
                }}
                _active={{ transform: 'translateY(0)' }}
                _focusVisible={{ outline: '2px solid #FFE277', outlineOffset: '2px' }}
                transition="all 180ms ease"
              >
                Criar cadastro
              </Button>
            </VStack>

            {isLoading && (
              <Flex
                position="fixed"
                inset={0}
                w="100vw"
                h="100vh"
                bg="rgba(3, 15, 35, 0.78)"
                backdropFilter="blur(4px)"
                zIndex={1000}
                align="center"
                justify="center"
                direction="column"
                px={4}
              >
                <Spinner thickness="3px" speed="0.7s" color={accent} size="xl" />
                <Text mt={4} color="white" fontWeight="600">
                  Processando cadastro...
                </Text>
              </Flex>
            )}
          </Box>
        </motion.div>
      </Container>
    </Box>
  );
}
