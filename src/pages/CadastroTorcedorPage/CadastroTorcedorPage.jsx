import React, { useState } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  InputAdornment,
  IconButton,
  Container,
  Paper,
  CircularProgress,
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions,
  useTheme, 
  useMediaQuery
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import Logo from "../../assets/logo-avai-256.png";
import Fundo from "../../assets/fundo.png";

function validarCPF(cpf) {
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

export default function CadastroTorcedorPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [cpfError, setCpfError] = useState('');
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    cpf: '',
    nascimento: '',
    telefone: '',
    senha: '',
    confirmarSenha: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const [showConfirmModal, setShowConfirmModal] = useState(false);


const handleSubmit = async (e) => {
  e.preventDefault();

  if (!validarCPF(formData.cpf)) {
    setCpfError('CPF inválido');
    return;
  } else {
    setCpfError('');
  }

  if (formData.senha !== formData.confirmarSenha) {
    alert('As senhas não coincidem.');
    return;
  }

  setIsLoading(true);

  try {
    // 1) Criar usuário no auth do Supabase
    const signupResponse = await fetch('https://yksggzzgvnocuwzmdyda.supabase.co/auth/v1/signup', {
  method: 'POST',
  headers: {
            'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: formData.email,
    password: formData.senha,
    user_metadata: {
      full_name: formData.nome,
      cpf: formData.cpf,
      telefone: formData.telefone,
      nascimento: formData.nascimento,
    }
  }),
});


    const signupData = await signupResponse.json();
    console.log('Resposta do signup:', signupData);

    if (!signupResponse.ok) {
      throw new Error(signupData.error_description || 'Erro ao cadastrar usuário');
    }

    if (!signupData.access_token) {
       setShowConfirmModal(true);
      return; // Remova o navigate daqui
      }

    const userId = signupData.user?.id || signupData.id;

    if (!userId) {
      throw new Error('ID do usuário não retornado no signup');
    }


    const profileResponse = await fetch('https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/torcedores', {
      method: 'POST',
      headers: {
        'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q',
        'Authorization': `Bearer ${signupData.access_token}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation',
      },
      body: JSON.stringify({
        user_id: userId,
        nome: formData.nome,
        email: formData.email,
        cpf: formData.cpf,
        nascimento: formData.nascimento,
        telefone: formData.telefone,
      }),
    });

    if (!profileResponse.ok) {
      const profileError = await profileResponse.json();
      throw new Error(profileError.message || 'Erro ao salvar dados adicionais');
    }

    alert('Cadastro realizado com sucesso!');
    navigate('/');

  } catch (error) {
    alert(`Erro: ${error.message}`);
    console.error('Erro no cadastro:', error);
  } finally {
    setIsLoading(false);
  }
};

  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down(false));


  return (
    <Box
      sx={{
        backgroundImage: `Url(${Fundo})`,
        backgroundSize: 'cover',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        '& .MuiFormLabel-asterisk': {
          display: 'none',
        },
      }}
    >
      <Container maxWidth="sm" sx={{ marginTop: "15px", marginBottom: "15px" }}>
        <Paper elevation={10} sx={{ p: 4, borderRadius: 3, bgcolor: 'rgba(0, 0, 0, 0.7)', color: '#fff' }}>
          <Box textAlign="center" mb={2}>
            <img src={Logo} alt="Avaí F.C." width="80" />
            <Typography variant="h6" mt={2}>
              CADASTRO DE TORCEDOR
            </Typography>
          </Box>
          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Nome completo"
              name="nome"
              value={formData.nome}
              onChange={handleChange}
              margin="normal"
              required
              InputLabelProps={{ style: { color: '#ccc' } }}
              InputProps={{ style: { color: '#fff' } }}
            />
            <TextField
              fullWidth
              label="E-mail"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              margin="normal"
              required
              InputLabelProps={{ style: { color: '#ccc' } }}
              InputProps={{ style: { color: '#fff' } }}
            />
            <TextField
              fullWidth
              label="CPF"
              name="cpf"
              value={formData.cpf}
              onChange={handleChange}
              margin="normal"
              required
              error={!!cpfError}
              helperText={cpfError}
              InputLabelProps={{ style: { color: '#ccc' } }}
              InputProps={{ style: { color: '#fff' } }}
            />
            <TextField
              fullWidth
              label="Data de nascimento"
              name="nascimento"
              type="date"
              value={formData.nascimento}
              onChange={handleChange}
              margin="normal"
              required
              InputLabelProps={{ shrink: true, style: { color: '#ccc' } }}
              InputProps={{ style: { color: '#000', filter: 'invert(1)' } }}
            />
            <TextField
              fullWidth
              label="Telefone"
              name="telefone"
              value={formData.telefone}
              onChange={handleChange}
              margin="normal"
              required
              InputLabelProps={{ style: { color: '#ccc' } }}
              InputProps={{ style: { color: '#fff' } }}
            />
            <TextField
              fullWidth
              label="Senha"
              name="senha"
              type={showPassword ? 'text' : 'password'}
              value={formData.senha}
              onChange={handleChange}
              margin="normal"
              required
              InputLabelProps={{ style: { color: 'white' } }}
              InputProps={{
                style: { color: '#fff' },
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={togglePasswordVisibility} edge="end" sx={{ color: '#fff' }}>
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              fullWidth
              label="Confirmar senha"
              name="confirmarSenha"
              type={showPassword ? 'text' : 'password'}
              value={formData.confirmarSenha}
              onChange={handleChange}
              margin="normal"
              required
              InputLabelProps={{ style: { color: '#ccc' } }}
              InputProps={{ style: { color: '#fff' } }}
            />
            <Button
              fullWidth
              variant="contained"
              color="primary"
              type="submit"
              sx={{ mt: 2, bgcolor: '#0074cc', height: '40px' }}
              disabled={isLoading}
            >
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                {isLoading ? (
                  <CircularProgress size={24} sx={{ color: '#fff' }} />
                ) : (
                  'CADASTRAR'
                )}
              </Box>
            </Button>
             <Box sx={{ textAlign: 'center', mt: 2 }}>
              <Typography variant="body2" sx={{ mt: 1 }}>
                Já possui conta?
              </Typography>
              <Button 
            fullWidth
              variant="outlined"
              sx={{ mt: 1, color: '#fff', borderColor: '#fff' }}
              onClick={() => navigate('/')}
            >
              Login
            </Button>
            </Box>
          </form>
        </Paper>
      </Container>

      {/*modal*/}
     <Dialog
          open={showConfirmModal}
          onClose={() => setShowConfirmModal(false)}
          PaperProps={{
            sx: {
              borderRadius: 2,
              mx: 2,
              px: 2,
              py: 3,
              width: '100%',
              maxWidth: 360,
            },
          }}
        >

          <DialogTitle
            sx={{
              fontSize: fullScreen ? '1.1rem' : '1.25rem',
              textAlign: 'center',
            }}
          >
            Confirme seu E-mail
          </DialogTitle>
          <DialogContent>
            <Typography sx={{ fontSize: fullScreen ? '0.9rem' : '1rem' }}>
              Um e-mail de confirmação foi enviado para <strong>{formData.email}</strong>.
              Por favor, acesse sua caixa de entrada e confirme para ativar sua conta.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'center' }}>
            <Button
              onClick={() => {
                setShowConfirmModal(false);
                navigate('/');
              }}
              color="primary"
              variant="contained"
              fullWidth={fullScreen}
            >
              ENTRAR
            </Button>
          </DialogActions>
        </Dialog>
    </Box>
  );
}
