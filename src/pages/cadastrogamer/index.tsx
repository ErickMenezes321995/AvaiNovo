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
  Input,
  Text,
  Image,
  Divider,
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
import { FiUpload } from "react-icons/fi";
import Logo from '../../assets/logo-avai-256.png';
import Fundo from '../../assets/fundo.png';
import Loading from '../../assets/ps5.png';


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

  // Cores conforme original
  const primaryBlue = '#003399';
  const lightBlue = '#092b5a';
  const blueAccent = '#1976d2';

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
    setIsLoading(true);
    setTipoCadastro(value);
    setTimeout(() => {
      setIsLoading(false);
    }, 500);
  };

  const handleEnviar = async () => {
    setIsLoading(true);

    try {
      const response = await fetch('/api/cadastro', {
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
    <Box  minH="100vh"
      bgImage={`url(${Fundo})`}
      bgSize="cover"
      bgPosition="center" >

    <Container
      maxW="container.md"
      minH="100vh"
      py={10}
      display="flex"
      alignItems="center"
      justifyContent="center"
      bg='transparent'    >
      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        style={{ width: '100%' }}
      >
        <Box
          bg="rgba(0, 0, 0, 0.6)"
          borderRadius="lg"
          boxShadow="xl"
          px={{ base: 4, md: 8 }}
          py={10}
          mx="auto"
          maxW="600px"
        >
          <Box mb={6} textAlign="center">
            <Image
              src={Logo}
              alt="Logo Avaí"
              boxSize="80px"
              mx="auto"
              mb={4}
             // animation={isLoading ? 'spin 1.5s linear infinite' : undefined}
              //sx={{
               // '@keyframes spin': {
                //  from: { transform: 'rotate(0deg)' },
                //  to: { transform: 'rotate(360deg)' },
              // },
            //  }}
            />
            <Text
              as="h1"
              fontFamily="'Oswald', sans-serif"
              fontWeight="700"
              fontSize="3xl"
              color={primaryBlue}
              letterSpacing="wider"
              mb={6}
            >
              Cadastro para Campeonato Gamer
            </Text>
          </Box>

          <FormControl mb={6}>
            <FormLabel
              fontWeight="600"
              fontSize="lg"
              color="gray.600"
              mb={2}
            >
              Tipo de Cadastro
            </FormLabel>
            <RadioGroup
              onChange={(val) => handleTipoCadastroChange(val as TipoCadastro)}
              value={tipoCadastro}
              name="tipo-cadastro"
            >
              <Stack direction="row" spacing={8}>
                <Radio value="individual" colorScheme="blue">
                  Individual
                </Radio>
                <Radio value="time" colorScheme="blue">
                  Grupo
                </Radio>
              </Stack>
            </RadioGroup>
          </FormControl>

          {isLoading && (
            <Flex
              position="fixed"
              top={0}
              left={0}
              width="100vw"
              height="100vh"
              bg="rgba(0, 0, 0, 0.6)"
              zIndex={1000}
              alignItems="center"
              justifyContent="center"
              flexDirection="column"
            >
              <Image
                src={Loading}
                alt="Logo Avaí"
                boxSize="100px"
                animation="spin 1.5s linear infinite"
                sx={{
                  '@keyframes spin': {
                    from: { transform: 'rotate(0deg)' },
                    to: { transform: 'rotate(360deg)' },
                  },
                }}
              />
            </Flex>
          )}

          <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={6} mb={6}>
            <Input
              placeholder="Primeiro Nome"
              color="white"
              value={primeiroNome}
              onChange={(e) => setPrimeiroNome(e.target.value)}
              focusBorderColor={primaryBlue}
            />
            <Input
              placeholder="Sobrenome"
              color="white"
              value={sobrenome}
              onChange={(e) => setSobrenome(e.target.value)}
              focusBorderColor={primaryBlue}
            />
          </Grid>

          <Box mb={6}>
            <Input
              placeholder="E-mail"
              color="white"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              focusBorderColor={primaryBlue}
            />
          </Box>

          <Divider mb={6} />

             <Box mb={6}>
                <Input
                  placeholder="Nome do Time"
                  color="white"
                  value={nomeTime}
                  onChange={(e) => setNomeTime(e.target.value)}
                  focusBorderColor={primaryBlue}
                />
              </Box>

                <Box mb={6}>
                  <FormLabel fontWeight="600" fontSize="lg" color={primaryBlue}>
                    Logo do Time
                  </FormLabel>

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
                    leftIcon={<FiUpload />}
                    colorScheme="red"
                    variant="solid"
                    size="md"
                    cursor="pointer"
                  >
                     Upload da Logo
                  </Button>

                {logoTimePreview && (
                      <Box mt={4} textAlign="center">
                        <Image
                          src={logoTimePreview}
                          alt="Pré-visualização da logo do time"
                          boxSize="120px"
                          borderRadius="full"
                          objectFit="cover"
                          boxShadow="md"
                          border="2px solid #003399"
                          mx="auto"
                        />
                        <IconButton
                          aria-label="Remover logo do time"
                          icon={<DeleteIcon />}
                          size="sm"
                          colorScheme="red"
                          mt={2}
                          onClick={() => {
                            setLogoTimeFile(null);
                            setLogoTimePreview(null);
                          }}
                        />
                      </Box>
                    )}
                </Box>

             {tipoCadastro === 'time' && (
                <>
                  <Divider mb={6} />

                  <Text fontWeight="600" fontSize="lg" color={primaryBlue} mb={2}>
                    Jogadores
                  </Text>

                  <Stack spacing={3} mb={4}>
                    <Input
                      placeholder="Nome Completo"
                      color="white"
                      value={nomeCompleto}
                      onChange={(e) => setNomeCompleto(e.target.value)}
                      focusBorderColor={primaryBlue}
                    />
                    <Input
                      placeholder="Telefone"
                      color="white"
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      focusBorderColor={primaryBlue}
                    />
                    <Input
                      placeholder="CPF"
                      color="white"
                      value={cpf}
                      onChange={(e) => setCpf(e.target.value)}
                      focusBorderColor={primaryBlue}
                    />
                    <Input
                      placeholder="RG"
                      color="white"
                      value={rg}
                      onChange={(e) => setRg(e.target.value)}
                      focusBorderColor={primaryBlue}
                    />
                    <Input
                      placeholder="Nick do Jogador"
                      color="white"
                      value={nick}
                      onChange={(e) => setNick(e.target.value)}
                      focusBorderColor={primaryBlue}
                    />
                     <Stack spacing={4}>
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

                     {foto && (
                        <Box textAlign="center" mt={4}>
                          <Image
                            src={foto}
                            alt="Pré-visualização da foto"
                            boxSize="150px"
                            objectFit="cover"
                            borderRadius="full"
                            boxShadow="md"
                            border="2px solid #003399"
                            mx="auto"
                          />
                          <Button
                            mt={2}
                            size="sm"
                            colorScheme="red"
                            onClick={() => setFoto(null)}
                          >
                            Remover foto
                          </Button>
                        </Box>
                      )}
                    <Button
                      as="label"
                      htmlFor="upload-foto"
                      leftIcon={<Icon as={FiUpload} />}
                      colorScheme="blue"
                      bg={primaryBlue}
                      _hover={{ bg: "blue.600" }}
                      cursor="pointer"
                    >
                      Enviar Foto
                    </Button>
                  </Stack>
                    <Button
                      colorScheme="blue"
                      leftIcon={<AddIcon />}
                      onClick={handleAddJogador}
                    >
                      Adicionar
                    </Button>
                  </Stack>

                  {/* Lista de jogadores */}
                  <Box mb={4}>
                    <Stack spacing={3}>
                      {jogadores.map((jogador, idx) => (
                        <Flex
                          key={idx}
                          justify="space-between"
                          align="center"
                          bg="gray.100"
                          px={3}
                          py={2}
                          borderRadius="md"
                        >
                          <Flex align="center" gap={3}>
                            {jogador.foto && (
                              <Image
                                boxSize="40px"
                                borderRadius="full"
                                src={jogador.foto}
                                alt={jogador.nick}
                              />
                            )}
                            <Text fontWeight="bold">{jogador.nick}</Text>
                          </Flex>
                          <IconButton
                            aria-label="Remover jogador"
                            icon={<DeleteIcon />}
                            size="sm"
                            colorScheme="red"
                            onClick={() => handleRemoveJogador(idx)}
                          />
                        </Flex>
                      ))}
                    </Stack>
                  </Box>
                </>
              )}
          <Box mb={6}>
            <Text
              fontWeight="600"
              fontSize="lg"
              color={primaryBlue}
              mb={2}
            >
              Jogos em que deseja competir
            </Text>
            <Stack spacing={2}>
              {jogosDisponiveis.map((jogo) => (
                <Checkbox
                  key={jogo}
                  isChecked={jogosSelecionados.includes(jogo)}
                  onChange={() => handleChangeJogos(jogo)}
                  colorScheme="blue"
                >
                  {jogo}
                </Checkbox>
              ))}
            </Stack>
          </Box>

         <Button
            colorScheme="blue"
            size="lg"
            width="100%"
            onClick={handleEnviar}
          >
            Enviar
          </Button>
        </Box>
      </motion.div>
    </Container>
    </Box>
  );
}
