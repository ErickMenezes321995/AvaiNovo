import React, { useState,useContext } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  Card,
  CardContent,
  IconButton,
  InputAdornment,
  useTheme,
  CircularProgress,
  useMediaQuery,
  Modal,
  Snackbar, 
  Alert
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useNavigate } from 'react-router-dom';
import AvaiLogo from '../../assets/logo-avai-256.png';
import fundo from '../../assets/fundo.png';
import { AuthContext } from '../../Context/AuthContext';



export default function LoginPage() {
  const [email, setEmail] = React.useState('');
  const [senha, setSenha] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [error, setError] = useState('');
  
  const [openReset, setOpenReset] = useState(false);
  const [emailReset, setEmailReset] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

 const handleLogin = async () => {
  setIsLoading(true);
  setError('');

  try {
    const response = await fetch('https://yksggzzgvnocuwzmdyda.supabase.co/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: {
        'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email,
        password: senha,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error_description || 'Erro no login');
    }

    // Salva no localStorage (opcional)
    localStorage.setItem('token', data.access_token);
    localStorage.setItem('access_token', data.access_token);

    // Chama o contexto global
    login(data.access_token);

    // Redireciona
    navigate('/PerfilPage');
  } catch (error) {
    console.error('Erro no login:', error.message);
    setError(error.message);
    setOpenSnackbar(true);
  } finally {
    setIsLoading(false);
  }
};




  const handleOpenReset = () => {
    setResetMessage('');
    setEmailReset('');
    setOpenReset(true);
  };

  const handleCloseReset = () => setOpenReset(false);

  const handleResetPassword = async () => {
    if (!emailReset) {
      setResetMessage('Por favor, insira seu email.');
      return;
    }
    setResetLoading(true);
    setResetMessage('');
    try {
      // Simulação de requisição para reset de senha
      await new Promise((res) => setTimeout(res, 1500));
      setResetMessage('Email de recuperação enviado! Verifique sua caixa de entrada.');
    } catch (error) {
      setResetMessage('Erro ao enviar email. Tente novamente.');
    }
    setResetLoading(false);
  };

  return (
    <Box
      sx={{
        backgroundImage: `url(${fundo})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 2
      }}
    >
      <Card
        sx={{
          width: isMobile ? '100%' : 400,
          maxWidth: 400,
          padding: isMobile ? 2 : 4,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          color: '#fff',
          borderRadius: 3,
        }}
      >
        <CardContent>
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <img src={AvaiLogo} alt="Avaí SC" style={{ width: 80 }} />
            <Typography variant="h6" sx={{ mt: 2 }}>
              LOGIN AVAÍ
            </Typography>
            <Snackbar
            open={openSnackbar}
            autoHideDuration={4000}
            onClose={() => setOpenSnackbar(false)}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          >
            <Alert
              onClose={() => setOpenSnackbar(false)}
              severity="error"
              sx={{
                width: '100%',
                backgroundColor: '#005BAC',
                color: '#fff',
                fontWeight: 'bold',
                borderRadius: 2
              }}
            >
              {error}
            </Alert>
          </Snackbar>
          </Box>

          <TextField
            fullWidth
            label="Email"
            variant="outlined"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            margin="normal"
            InputLabelProps={{ style: { color: '#fff' } }}
            InputProps={{ style: { color: '#fff' } }}
          />

          <TextField
            fullWidth
            label="Senha"
            type={showPassword ? 'text' : 'password'}
            variant="outlined"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            margin="normal"
            InputLabelProps={{ style: { color: '#fff' } }}
            InputProps={{
              style: { color: '#fff' },
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                    sx={{ color: '#fff' }}
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              )
            }}
          />

         <Button
          fullWidth
          variant="contained"
          onClick={handleLogin}
          sx={{
            mt: 2,
            backgroundColor: '#005BAC',
            '&:hover': { backgroundColor: '#004080' }
          }}
        >
          ENTRAR
        </Button>

          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <Typography
              onClick={handleOpenReset}
              sx={{
                color: '#bbb',
                cursor: 'pointer',
                textDecoration: 'underline',
                userSelect: 'none'
              }}
              variant="body2"
            >
              Esqueceu sua senha?
            </Typography>

            <Typography variant="body2" sx={{ mt: 1 }}>
              Ainda não possui conta?
            </Typography>
            <Button
              fullWidth
              variant="outlined"
              sx={{ mt: 1, color: '#fff', borderColor: '#fff' }}
              onClick={() => navigate('/CadastroTorcedorPage')}
            >
              CRIAR MINHA CONTA
            </Button>
          </Box>
        </CardContent>
      </Card>

       {/* Modal para reset de senha */}
        <Modal
          open={openReset}
          onClose={handleCloseReset}
          aria-labelledby="modal-reset-password-title"
          aria-describedby="modal-reset-password-description"
        >
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: isMobile ? 320 : 400,
              maxWidth: '90vw',  
              bgcolor: 'background.paper',
              boxShadow: 24,
              borderRadius: 3,
              p: 4,
              outline: 'none',
              boxSizing: 'border-box',
            }}
          >
          <Typography
            id="modal-reset-password-title"
            variant="h6"
            component="h2"
            sx={{ mb: 2, textAlign: 'center', fontWeight: 'bold', color: '#1976d2' }}
          >
            Recuperar Senha
          </Typography>

          <TextField
            fullWidth
            label="Digite seu email"
            variant="outlined"
            value={emailReset}
            onChange={(e) => setEmailReset(e.target.value)}
            sx={{ mb: 2 }}
            autoFocus
          />

          {resetMessage && (
            <Typography
              variant="body2"
              color={resetMessage.includes('erro') ? 'error' : 'success.main'}
              sx={{ mb: 2, textAlign: 'center' }}
            >
              {resetMessage}
            </Typography>
          )}

            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between',
                gap: 1,
              }}
            >
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={handleResetPassword}
              disabled={resetLoading}
              startIcon={resetLoading ? <CircularProgress size={20} color="inherit" /> : null}
            >
              Enviar
            </Button>

            <Button
              variant="outlined"
              fullWidth
              onClick={handleCloseReset}
            >
              Cancelar
            </Button>
          </Box>
          </Box>
        </Modal>
    </Box>
  );
}

