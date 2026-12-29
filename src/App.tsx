import { Outlet, useLocation } from "react-router-dom";
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import { Box } from "@chakra-ui/react";
import { useEffect } from "react";

function App() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const targetId = decodeURIComponent(location.hash.slice(1));
      window.requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
      });
      return;
    }
    window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  const normalizedPath = location.pathname.toLowerCase().replace(/\/$/, "");

 
  const fixedPaths = [
    "/cadastro-federacao",
    "/cadastro-federacao/pagamento",
    "/cadastro-federacao/confirmacao",
    "/federation-registration/payment",
    "/dashboard-federacao",
      "/dashboard-federacao/torneios",
    "/dashboard-federacao/inscricoes",
    "/dashboard-federacao/partidas-rodadas",
    "/dashboard-federacao/minha-federacao",
    "/dashboard-federacao/meu-perfil",
    "/dashboard",
    "/login",
    "/dashboard-gamer",
    "/torneios-gamer",
    "/times-gamer",
    "/partidas-gamer",
    "/cadastrogamer",
    "/livematchpage",
    "/usuarios",
    "/jogadores",
    "/times",
    "/perfil",
    "/torneio",
    "/admin/live",
    "/perfilproplayer",
    // "/profissional",
    "/forummockapp",
    // "/timesp"
  ];


  const dynamicPatterns = [
    /^\/torneio\/rodadas\/\d+$/,     
    /^\/torneio\/partidas\/\d+$/,    
    /^\/torneio\/classificacao\/\d+$/, 
    /^\/inscricao\/\d+$/,    
    /^\/perfilproplayer\/\d+$/,       
    /^\/admin\/live\/[^/]+$/,
  ];

  const isHiddenRoute =
    fixedPaths.includes(normalizedPath) ||
    dynamicPatterns.some((regex) => regex.test(normalizedPath));

    

  return (
    <Box minH="100vh" display="grid" gridTemplateRows="auto 1fr auto">
      {!isHiddenRoute && <Header />}
      <Box
        marginTop={
          location.pathname === "/"
            ? {
                base: "-5.75em",
                md: "-5.75em",
                lg: "-94px",
              }
            : {}
        }
      >
        <Outlet />
      </Box>
      {!isHiddenRoute && <Footer />}
    </Box>
  );
}

export default App;
