import { Outlet, useLocation } from "react-router-dom";
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import { Box } from "@chakra-ui/react";
import { useEffect } from "react";

function App() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const normalizedPath = location.pathname.toLowerCase().replace(/\/$/, "");

 
  const fixedPaths = [
    "/cadastro-federacao",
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
