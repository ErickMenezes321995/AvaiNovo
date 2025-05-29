import React, { useState } from 'react';  
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  TextField,
  Typography,
  Checkbox,
  Grid,
  InputAdornment,
  IconButton,
  Input,
  Divider,
  useTheme,
  Backdrop,           
  Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { motion } from 'framer-motion';
import Logo from '../../assets/logo-avai-256.png';



export default function CadastroPage() {
  const theme = useTheme();
  const [tipoCadastro, setTipoCadastro] = useState('individual');
  const [jogadores, setJogadores] = useState([]);
  const [jogadorInput, setJogadorInput] = useState('');
  const [jogosSelecionados, setJogosSelecionados] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [alertMessage, setAlertMessage] = React.useState('');
  const [alertSeverity, setAlertSeverity] = React.useState('success'); 


  // Estados para inputs controlados
  const [primeiroNome, setPrimeiroNome] = useState('');
  const [sobrenome, setSobrenome] = useState('');
  const [email, setEmail] = useState('');
  const [nomeTime, setNomeTime] = useState('');
  const [treinadorNome, setTreinadorNome] = useState('');
  const [treinadorSobrenome, setTreinadorSobrenome] = useState('');

  const jogosDisponiveis = [
    'League of Legends',
    'Valorant',
    'FIFA 24',
    'Overwatch',
    'World of Warcraft',
    'Destiny 2: Competitivo',
  ];

  // Azul escuro principal
  const primaryBlue = '#003399';
  // Azul claro para fundo
  const lightBlue = '#092b5a';
  // Azul vibrante para destaques
  const blueAccent = '#1976d2';

  const handleAddJogador = () => {
    if (jogadorInput.trim()) {
      setJogadores([...jogadores, jogadorInput.trim()]);
      setJogadorInput('');
    }
  };

  const handleRemoveJogador = (indexToRemove) => {
    setJogadores(jogadores.filter((_, idx) => idx !== indexToRemove));
  };

  const handleChangeJogos = (event) => {
    const value = event.target.name;
    setJogosSelecionados((prev) =>
      prev.includes(value)
        ? prev.filter((jogo) => jogo !== value)
        : [...prev, value]
    );
  };

  const handleTipoCadastroChange = (e) => {
    setIsLoading(true);
    const novoTipo = e.target.value;
    setTipoCadastro(novoTipo);
    setTimeout(() => {
      setIsLoading(false);
    }, 500); 
  };

  // Função para enviar os dados para o backend
 const handleEnviar = async () => {
  setIsLoading(true);
  setAlertMessage('');

  try {
    const response = await fetch('/api/cadastro', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        primeiroNome,
        sobrenome,
        email,
        nomeTime,
        treinadorNome,
        treinadorSobrenome,
        jogadores,
        jogosSelecionados,
        tipoCadastro,
      }),
    });

    if (response.ok) {
      setAlertMessage('Inscrição enviada com sucesso!');
      setAlertSeverity('success');

      // Limpa os campos após enviar
      setPrimeiroNome('');
      setSobrenome('');
      setEmail('');
      setNomeTime('');
      setTreinadorNome('');
      setTreinadorSobrenome('');
      setJogadores([]);
      setJogadorInput('');
      setJogosSelecionados([]);
      setTipoCadastro('individual');
    } else {
      setAlertMessage('Erro ao enviar inscrição.');
      setAlertSeverity('error');
    }
  } catch (error) {
    console.error('Erro:', error);
    setAlertMessage('Erro ao enviar inscrição.');
    setAlertSeverity('error');
  }

  setIsLoading(false);
};


  const containerVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  };

  return (
    <Container
      maxWidth={false}
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 5,
        bgcolor: lightBlue,
      }}
    >
      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        style={{ width: '100%' }}
      >
        <Card
          sx={{
            bgcolor: theme.palette.background.paper,
            borderRadius: 4,
            boxShadow: theme.shadows[8],
            px: { xs: 2, sm: 4 },
            py: 5,
            mx: 'auto',
            maxWidth: 600,
          }}
        >
          <CardContent>    
            <Box display="flex" justifyContent="center" mb={2}>
              <img
                src={Logo}
                alt="Logo Avaí"
                style={{ width: 80, height: 80 }}
              />
            </Box>        
            <Typography
              variant="h4"
              align="center"
              gutterBottom
              sx={{
                fontFamily: "'Oswald', sans-serif",
                fontWeight: '700',
                mb: 4,
                color: primaryBlue,
                letterSpacing: 1,
              }}
            >
              Cadastro para Campeonato Gamer
            </Typography>

            <FormControl fullWidth margin="normal">
              <FormLabel
                sx={{
                  mb: 1,
                  fontWeight: 600,
                  color: theme.palette.text.secondary,
                  fontSize: '1rem',
                }}
              >
                Tipo de Cadastro
              </FormLabel>
              <RadioGroup
                row
                value={tipoCadastro}
                onChange={handleTipoCadastroChange}
                aria-label="tipo-cadastro"
                name="tipo-cadastro"
              >
                <FormControlLabel
                  value="individual"
                  control={<Radio color="primary" />}
                  label="Individual"
                  sx={{ mr: 4 }}
                />
                <FormControlLabel
                  value="time"
                  control={<Radio color="primary" />}
                  label="Grupo"
                />
              </RadioGroup>

              <Backdrop
                sx={{ 
                  color: '#fff', 
                  zIndex: (theme) => theme.zIndex.drawer + 1,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                open={isLoading}
              >
                <img 
                  src={Logo} 
                  alt="Logo Avaí" 
                  style={{
                    width: 100,
                    height: 100,
                    animation: 'spin 1.5s linear infinite',
                  }}
                />
              </Backdrop>
            </FormControl>

            <Grid
              container
              spacing={3}
              justifyContent="center"
              alignItems="center"
              sx={{ mt: 1 }}
            >
              <Grid item xs={12} sm={6} sx={{bgcolor:"transparent", width:"100%"}}>
                <TextField
                  fullWidth
                  label="Primeiro Nome"
                  variant="outlined"
                  InputLabelProps={{ shrink: true }}
                  size="medium"
                  height='100%'
                  value={primeiroNome}
                  onChange={(e) => setPrimeiroNome(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      transition: 'all 0.3s ease',
                      boxShadow: 'inset 0 0 8px rgba(0,0,0,0.05)',
                      '&.Mui-focused': {
                        boxShadow: `0 0 8px ${primaryBlue}`,
                      },
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6} sx={{bgcolor:"transparent", width:"100%"}}>
                <TextField
                  fullWidth
                  label="Sobrenome"
                  variant="outlined"
                  InputLabelProps={{ shrink: true }}
                  size="medium"
                  value={sobrenome}
                  onChange={(e) => setSobrenome(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      transition: 'all 0.3s ease',
                      boxShadow: 'inset 0 0 8px rgba(0,0,0,0.05)',
                      '&.Mui-focused': {
                        boxShadow: `0 0 8px ${primaryBlue}`,
                      },
                    },
                  }}
                />
              </Grid>
            </Grid>

            <Box mt={3}>
              <TextField
                fullWidth
                label="E-mail"
                variant="outlined"
                InputLabelProps={{ shrink: true }}
                size="medium"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    transition: 'all 0.3s ease',
                    boxShadow: 'inset 0 0 8px rgba(0,0,0,0.05)',
                    '&.Mui-focused': {
                      boxShadow: `0 0 8px ${primaryBlue}`,
                    },
                  },
                }}
              />
            </Box>

            {tipoCadastro === 'time' && (
              <>
                <Divider sx={{ my: 4 }} />

                <Box mb={3}>
                  <TextField
                    fullWidth
                    label="Nome do Time"
                    variant="outlined"
                    InputLabelProps={{ shrink: true }}
                    size="medium"
                    value={nomeTime}
                    onChange={(e) => setNomeTime(e.target.value)}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        transition: 'all 0.3s ease',
                        boxShadow: 'inset 0 0 8px rgba(0,0,0,0.05)',
                        '&.Mui-focused': {
                          boxShadow: `0 0 8px ${primaryBlue}`,
                        },
                      },
                    }}
                  />
                </Box>

                <Grid container spacing={3} justifyContent="center" alignItems="center">
                  <Grid item xs={12} sm={6} sx={{bgcolor:"transparent", width:"100%"}}>
                    <TextField
                      fullWidth
                      label="Treinador (Nome)"
                      variant="outlined"
                      InputLabelProps={{ shrink: true }}
                      size="medium"
                      value={treinadorNome}
                      onChange={(e) => setTreinadorNome(e.target.value)}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          transition: 'all 0.3s ease',
                          boxShadow: 'inset 0 0 8px rgba(0,0,0,0.05)',
                          '&.Mui-focused': {
                            boxShadow: `0 0 8px ${primaryBlue}`,
                          },
                        },
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} sx={{bgcolor:"transparent", width:"100%"}}>
                    <TextField
                      fullWidth
                      label="Treinador (Sobrenome)"
                      variant="outlined"
                      InputLabelProps={{ shrink: true }}
                      size="medium"
                      value={treinadorSobrenome}
                      onChange={(e) => setTreinadorSobrenome(e.target.value)}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          transition: 'all 0.3s ease',
                          boxShadow: 'inset 0 0 8px rgba(0,0,0,0.05)',
                          '&.Mui-focused': {
                            boxShadow: `0 0 8px ${primaryBlue}`,
                          },
                        },
                      }}
                    />
                  </Grid>
                </Grid>

                <Box mt={3}>
                  <Typography
                    variant="subtitle1"
                    gutterBottom
                    sx={{ fontWeight: 600, color: primaryBlue }}
                  >
                    Jogadores
                  </Typography>

                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={9}>
                      <TextField
                        fullWidth
                        label="Adicionar jogador"
                        value={jogadorInput}
                        onChange={(e) => setJogadorInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddJogador();
                          }
                        }}
                      />
                    </Grid>
                    <Grid item xs={3}>
                      <Button
                        variant="outlined"
                        startIcon={<AddIcon />}
                        onClick={handleAddJogador}
                        disabled={!jogadorInput.trim()}
                        sx={{ height: '100%' }}
                      >
                        Adicionar
                      </Button>
                    </Grid>
                  </Grid>

                  <Box mt={2}>
                    {jogadores.length === 0 && (
                      <Typography variant="body2" color="text.secondary">
                        Nenhum jogador adicionado ainda.
                      </Typography>
                    )}

                    {jogadores.map((nome, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          p: 1,
                          my: 1,
                          border: `1px solid ${blueAccent}`,
                          borderRadius: 1,
                        }}
                      >
                        <Typography>{nome}</Typography>
                        <IconButton
                          aria-label="remover jogador"
                          onClick={() => handleRemoveJogador(idx)}
                          size="small"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    ))}
                  </Box>
                </Box>
              </>
            )}

            <Divider sx={{ my: 4 }} />

            <Box mb={3}>
              <Typography
                variant="h6"
                sx={{ color: primaryBlue, fontWeight: 'bold', mb: 2 }}
              >
                Jogos para inscrição
              </Typography>

              <Grid container spacing={2}>
                {jogosDisponiveis.map((jogo, idx) => (
                  <Grid item xs={12} sm={6} key={idx}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={jogosSelecionados.includes(jogo)}
                          onChange={handleChangeJogos}
                          name={jogo}
                          sx={{
                            color: primaryBlue,
                            '&.Mui-checked': {
                              color: blueAccent,
                            },
                          }}
                        />
                      }
                      label={jogo}
                    />
                  </Grid>
                ))}
              </Grid>
            </Box>

           <Box mt={4} display="flex" flexDirection="column" alignItems="center" gap={2}>
              <Button
                variant="contained"
                size="large"
                onClick={handleEnviar}
                sx={{
                  px: 5,
                  py: 1.5,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  borderRadius: '999px',
                  boxShadow: `0 4px 12px -2px ${primaryBlue}`,
                  backgroundColor: primaryBlue,
                  '&:hover': {
                    backgroundColor: blueAccent,
                  },
                }}
                disabled={isLoading}
              >
                {isLoading ? 'Enviando...' : 'Enviar Inscrição'}
              </Button>

              {alertMessage && (
                <Alert severity={alertSeverity} sx={{ width: '100%', maxWidth: 400 }}>
                  {alertMessage}
                </Alert>
              )}
            </Box>
          </CardContent>
        </Card>
      </motion.div>
    </Container>
  );
}
