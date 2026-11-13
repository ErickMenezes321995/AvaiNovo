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
  Stack,
  VStack,
  Input,
  Text,
  Image,
  useToast,
  Spinner,
  Flex,
  IconButton,
  Grid,
  Checkbox,
  Icon
} from '@chakra-ui/react';
import { AddIcon, DeleteIcon } from '@chakra-ui/icons';
import { motion } from 'framer-motion';
import { FiUpload, FiUser, FiUsers } from "react-icons/fi";
import Logo from '../../assets/logo-avai-256.png';
import Fundo from '../../assets/fundo.png';


type TipoCadastro = 'individual' | 'time';

export default function CadastroPage() {
  const [tipoCadastro, setTipoCadastro] = useState<TipoCadastro>('individual');
  //const [jogadores, setJogadores] = useState<string[]>([]);
  const [jogosSelecionados, setJogosSelecionados] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();
  const [jogadorInput, setJogadorInput] = useState('');

  const [primeiroNome, setPrimeiroNome] = useState('');
  const [sobrenome, setSobrenome] = useState('');
  const [email, setEmail] = useState('');
  const [nomeTime, setNomeTime] = useState('');
  const [logoTimeFile, setLogoTimeFile] = useState<File | null>(null);
  const [logoTimePreview, setLogoTimePreview] = useState<string | null>(null);
  //const [nomeCompleto, setNomeCompleto] = useState('');

  const [nomeCompleto, setNomeCompleto] = useState('');
   const [telefone, setTelefone] = useState('');
  const [cpf, setCpf] = useState('');
  const [rg, setRg] = useState('');
  const [nick, setNick] = useState('');
  const [foto, setFoto] = useState<string | null>(null);

  const [jogadores, setJogadores] = useState<
    { nomeCompleto: string; telefone: string; cpf: string; rg: string; nick: string; foto: string | null }[]
  >([]);

 

  const jogosDisponiveis = [
    'League of Legends',
    'Valorant',
    'FIFA 24',
    'Overwatch',
    'World of Warcraft',
    'Destiny 2: Competitivo',
  ];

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

  /*-------teste------*/

  const handleAddJogador = () => {
  // Verifica se os campos obrigatórios estão preenchidos
  if (nomeCompleto.trim() && telefone.trim() && cpf.trim() && rg.trim() && nick.trim()) {
    const novoJogador = {
      nomeCompleto: nomeCompleto.trim(),
       telefone: telefone.trim(),
      cpf: cpf.trim(),
      rg: rg.trim(),
      nick: nick.trim(),
      foto, // pode ser null ou string com URL
    };

    setJogadores([...jogadores, novoJogador]);

    // Limpa os inputs após adicionar
    setNomeCompleto('');
    setCpf('');
    setRg('');
    setNick('');
    setFoto(null);
  }
};


  const handleRemoveJogador = (indexToRemove: number) => {
    setJogadores(jogadores.filter((_, idx) => idx !== indexToRemove));
  };

  const handleChangeJogos = (jogo: string) => {
    setJogosSelecionados((prev) =>
      prev.includes(jogo) ? prev.filter((j) => j !== jogo) : [...prev, jogo]
    );
  };

  const handleTipoCadastroChange = (value: TipoCadastro) => {
    setTipoCadastro(value);
  };

  const handleEnviar = async () => {
    setIsLoading(true);

    try {
      const response = await apiFetch('/api/cadastro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          primeiroNome,
          sobrenome,
          email,
          nomeTime,
          jogadores,
          jogosSelecionados,
          tipoCadastro,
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
        setSobrenome('');
        setEmail('');
        setNomeTime('');
        setJogadores([]);
        setJogadorInput('');
        setJogosSelecionados([]);
        setTipoCadastro('individual');
      } else {
        toast({
          title: 'Erro ao enviar inscrição.',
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
              <Box>
                <FormLabel
                  id="tipo-cadastro-label"
                  mb={2}
                  color="whiteAlpha.800"
                  fontSize="sm"
                  fontWeight="700"
                >
                  Tipo de cadastro
                </FormLabel>
                <RadioGroup
                  onChange={(val) => handleTipoCadastroChange(val as TipoCadastro)}
                  value={tipoCadastro}
                  name="tipo-cadastro"
                  aria-labelledby="tipo-cadastro-label"
                >
                  <Flex
                    p={1}
                    h="48px"
                    bg="#081B35"
                    border="1px solid rgba(255, 255, 255, 0.10)"
                    borderRadius="13px"
                    gap={1}
                  >
                    <Radio
                      value="individual"
                      flex="1"
                      minW={0}
                      h="100%"
                      mx={0}
                      px={2}
                      py={0}
                      justifyContent="center"
                      borderRadius="9px"
                      bg={tipoCadastro === 'individual' ? accent : 'transparent'}
                      color={tipoCadastro === 'individual' ? navy : 'whiteAlpha.800'}
                      fontWeight="700"
                      _hover={{
                        bg: tipoCadastro === 'individual' ? '#FFE277' : 'whiteAlpha.100',
                      }}
                      _focusWithin={{ boxShadow: '0 0 0 2px #FFE277' }}
                      sx={{
                        '.chakra-radio__control': { display: 'none' },
                        '.chakra-radio__label': { marginInlineStart: 0 },
                      }}
                    >
                      <Flex as="span" align="center" justify="center" gap={2} lineHeight="normal">
                        <Icon as={FiUser} aria-hidden="true" />
                        Individual
                      </Flex>
                    </Radio>
                    <Radio
                      value="time"
                      flex="1"
                      minW={0}
                      h="100%"
                      mx={0}
                      px={2}
                      py={0}
                      justifyContent="center"
                      borderRadius="9px"
                      bg={tipoCadastro === 'time' ? accent : 'transparent'}
                      color={tipoCadastro === 'time' ? navy : 'whiteAlpha.800'}
                      fontWeight="700"
                      _hover={{
                        bg: tipoCadastro === 'time' ? '#FFE277' : 'whiteAlpha.100',
                      }}
                      _focusWithin={{ boxShadow: '0 0 0 2px #FFE277' }}
                      sx={{
                        '.chakra-radio__control': { display: 'none' },
                        '.chakra-radio__label': { marginInlineStart: 0 },
                      }}
                    >
                      <Flex as="span" align="center" justify="center" gap={2} lineHeight="normal">
                        <Icon as={FiUsers} aria-hidden="true" />
                        Grupo
                      </Flex>
                    </Radio>
                  </Flex>
                </RadioGroup>
              </Box>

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
                  <FormLabel htmlFor="cadastro-sobrenome" mb={1} color="whiteAlpha.800" fontSize="sm">
                    Sobrenome
                  </FormLabel>
                  <Input
                    id="cadastro-sobrenome"
                    placeholder="Seu sobrenome"
                    value={sobrenome}
                    onChange={(e) => setSobrenome(e.target.value)}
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

              <FormControl>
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

              <Box>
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

              {tipoCadastro === 'time' && (
                <Box
                  p={{ base: 4, sm: 5 }}
                  bg="rgba(255, 255, 255, 0.04)"
                  border="1px solid rgba(255, 255, 255, 0.11)"
                  borderRadius="14px"
                >
                  <Flex align="center" gap={2} mb={1}>
                    <Icon as={FiUsers} color={accent} />
                    <Text fontSize="lg" fontWeight="700">
                      Jogadores do grupo
                    </Text>
                  </Flex>
                  <Text mb={4} color="whiteAlpha.650" fontSize="sm">
                    Informe os dados dos integrantes antes de adicioná-los.
                  </Text>

                  <Stack spacing={3}>
                    <Input
                      placeholder="Nome Completo"
                      value={nomeCompleto}
                      onChange={(e) => setNomeCompleto(e.target.value)}
                      {...inputStyles}
                    />
                    <Input
                      placeholder="Telefone"
                      type="tel"
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      {...inputStyles}
                    />
                    <Grid templateColumns={{ base: '1fr', sm: '1fr 1fr' }} gap={3}>
                      <Input
                        placeholder="CPF"
                        value={cpf}
                        onChange={(e) => setCpf(e.target.value)}
                        {...inputStyles}
                      />
                      <Input
                        placeholder="RG"
                        value={rg}
                        onChange={(e) => setRg(e.target.value)}
                        {...inputStyles}
                      />
                    </Grid>
                    <Input
                      placeholder="Nick do Jogador"
                      value={nick}
                      onChange={(e) => setNick(e.target.value)}
                      {...inputStyles}
                    />

                    <Input
                      id="upload-foto"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setFoto(URL.createObjectURL(e.target.files[0]));
                        }
                      }}
                      display="none"
                    />

                    <Button
                      as="label"
                      htmlFor="upload-foto"
                      leftIcon={<Icon as={FiUpload} />}
                      variant="outline"
                      alignSelf={{ base: 'stretch', sm: 'flex-start' }}
                      borderColor="rgba(255, 255, 255, 0.30)"
                      color="whiteAlpha.900"
                      borderRadius="10px"
                      cursor="pointer"
                      _hover={{ bg: 'whiteAlpha.100', borderColor: accent, color: '#FFE277' }}
                      _focusVisible={{ outline: '2px solid #FFE277', outlineOffset: '2px' }}
                      transition="all 180ms ease"
                    >
                      Enviar foto do jogador
                    </Button>

                    {foto && (
                      <Flex align="center" gap={3} flexWrap="wrap">
                        <Image
                          src={foto}
                          alt="Pré-visualização da foto"
                          boxSize="76px"
                          objectFit="cover"
                          borderRadius="full"
                          border="2px solid rgba(255, 216, 77, 0.65)"
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          color="whiteAlpha.800"
                          _hover={{ color: '#FFE277', bg: 'whiteAlpha.100' }}
                          onClick={() => setFoto(null)}
                        >
                          Remover foto
                        </Button>
                      </Flex>
                    )}

                    <Button
                      leftIcon={<AddIcon />}
                      alignSelf={{ base: 'stretch', sm: 'flex-start' }}
                      variant="outline"
                      borderColor="rgba(255, 255, 255, 0.30)"
                      color="white"
                      borderRadius="10px"
                      _hover={{ bg: 'whiteAlpha.100', borderColor: accent, color: '#FFE277' }}
                      onClick={handleAddJogador}
                    >
                      Adicionar jogador
                    </Button>
                  </Stack>

                  {jogadores.length > 0 && (
                    <Stack spacing={2} mt={4}>
                      {jogadores.map((jogador, idx) => (
                        <Flex
                          key={idx}
                          justify="space-between"
                          align="center"
                          gap={3}
                          bg="rgba(255, 255, 255, 0.06)"
                          border="1px solid rgba(255, 255, 255, 0.10)"
                          px={3}
                          py={2}
                          borderRadius="10px"
                        >
                          <Flex align="center" gap={3} minW={0}>
                            {jogador.foto && (
                              <Image
                                boxSize="40px"
                                flexShrink={0}
                                borderRadius="full"
                                src={jogador.foto}
                                alt={jogador.nick}
                              />
                            )}
                            <Text fontWeight="600" noOfLines={1}>
                              {jogador.nick}
                            </Text>
                          </Flex>
                          <IconButton
                            aria-label="Remover jogador"
                            icon={<DeleteIcon />}
                            size="sm"
                            flexShrink={0}
                            variant="ghost"
                            color="whiteAlpha.700"
                            _hover={{ color: '#FCA5A5', bg: 'rgba(248, 113, 113, 0.12)' }}
                            onClick={() => handleRemoveJogador(idx)}
                          />
                        </Flex>
                      ))}
                    </Stack>
                  )}
                </Box>
              )}

              <Box>
                <Text as="h2" mb={2} color="whiteAlpha.900" fontSize="md" fontWeight="700">
                  Jogos em que deseja competir
                </Text>
                <Grid
                  templateColumns={{ base: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }}
                  gap={2}
                >
                  {jogosDisponiveis.map((jogo) => (
                    <Box
                      key={jogo}
                      px={3}
                      py={2.5}
                      bg="rgba(255, 255, 255, 0.045)"
                      border="1px solid rgba(255, 255, 255, 0.10)"
                      borderRadius="10px"
                      transition="all 180ms ease"
                      _hover={{ bg: 'rgba(255, 255, 255, 0.08)', borderColor: 'rgba(255, 216, 77, 0.4)' }}
                    >
                      <Checkbox
                        isChecked={jogosSelecionados.includes(jogo)}
                        onChange={() => handleChangeJogos(jogo)}
                        colorScheme="yellow"
                        color="whiteAlpha.900"
                        alignItems="center"
                        sx={{ '.chakra-checkbox__label': { marginInlineStart: '10px' } }}
                        _focusWithin={{ boxShadow: '0 0 0 2px rgba(255, 216, 77, 0.55)' }}
                      >
                        {jogo}
                      </Checkbox>
                    </Box>
                  ))}
                </Grid>
              </Box>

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
