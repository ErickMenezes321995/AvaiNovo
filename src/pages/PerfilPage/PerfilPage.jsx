import React, { useContext, useEffect, useState } from "react";
import {
  Container,
  Paper,
  Typography,
  CircularProgress,
  Box,
  Avatar,
  Divider,
  Button,
} from "@mui/material";
import { AuthContext } from "../../Context/AuthContext";

export default function PerfilUsuarioMui() {
  const { user, logout, token } = useContext(AuthContext);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  const email = user?.email;

  useEffect(() => {
  const fetchUserData = async () => {
    if (!email || !token) {
      console.log("Email ou token ausente.");
      return;
    }

    console.log("Email do contexto:", email);
    console.log("URL:", `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/users?mail=eq.${encodeURIComponent(email)}`);

    try {
      const res = await fetch(
        `https://yksggzzgvnocuwzmdyda.supabase.co/rest/v1/users?mail=eq.${encodeURIComponent(email)}`,
        {
          method: "GET",
          headers: {
            apikey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlrc2dnenpndm5vY3V3em1keWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc4NDEwNTYsImV4cCI6MjA2MzQxNzA1Nn0.Ulj2yhrvJarDkCEK4zONq2N8z75tyf6ZcRf8K959H3Q", // usar .env em produção
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Prefer: "return=representation",
          },
        }
      );
      const data = await res.json();
      console.log("Dados recebidos da API:", data);

      if (data.length > 0) {
        setUserData(data[0]);
        console.log("Estado userData atualizado:", data[0]);
      }
    } catch (error) {
      console.error("Erro ao buscar dados do usuário:", error);
    } finally {
      setLoading(false);
    }
  };

  fetchUserData();
}, [email, token]);


  if (!user || loading) {
    return (
      <Box display="flex" justifyContent="center" mt={10}>
        <CircularProgress />
      </Box>
    );
  }

  if (!userData) {
    return (
      <Typography variant="h6" textAlign="center" mt={10}>
        Usuário não encontrado.
      </Typography>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={4} sx={{ p: 4 }}>
        <Box display="flex" flexDirection="column" alignItems="center" mb={3}>
          <Avatar sx={{ width: 80, height: 80, mb: 2 }}>
            {userData.name?.charAt(0).toUpperCase()}
          </Avatar>
          <Typography variant="h5" gutterBottom>
            Perfil do Usuário
          </Typography>
          <Button variant="contained" color="error" onClick={logout} sx={{ mt: 2 }}>
            Sair
          </Button>
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Typography variant="body1"><strong>Nome:</strong> {userData.name}</Typography>
        <Typography variant="body1"><strong>Email:</strong> {userData.mail}</Typography>
        <Typography variant="body1"><strong>Data de nascimento:</strong> {userData.birthday}</Typography>
        <Typography variant="body1"><strong>Telefone:</strong> {userData.phone}</Typography>
        <Typography variant="body1"><strong>CPF:</strong> {userData.cpf}</Typography>

        <Divider sx={{ my: 3 }} />
        <Typography variant="subtitle1" color="textSecondary">Token decodificado:</Typography>

        <Paper
          variant="outlined"
          sx={{
            maxHeight: 200,
            overflowY: "auto",
            p: 2,
            backgroundColor: "#f9f9f9",
            fontFamily: "monospace",
            fontSize: "0.875rem",
          }}
        >
          {JSON.stringify(user, null, 2)}
        </Paper>
      </Paper>
    </Container>
  );
}
