import { Navigate, Route, Routes } from "react-router-dom";
import PrivateRoute from "./private/PrivateRoute"; 
import App from "./App";
import About from "./pages/About/About";
import ContactUs from "./pages/ContactUs/ContactUs";
import ESports from "./pages/eSports/ESports";
import Home from "./pages/Home/Home";
import News from "./pages/News/News";
import Sponsors from "./pages/Sponsors/Sponsors";
import Bracket from "./pages/Bracket";
import LoginPage from "./pages/LoginPage/LoginPage";
import CadastroTorcedor from "./pages/CadastroTorcedorPage/CadastroTorcedorPage";
import CadastroGamer from "./pages/cadastrogamer/index";
import LiveMatchPage from "./pages/LiveMatchPage/LiveMatchPage";
import PlayersList from "./pages/ListaPlayer/ListaPlayer";
import GamerList from "./pages/ListaGamer/index";
import ListTimes from "./pages/ListaTimes/ListaTimes";
// import Teams from "./pages/Teams/Teams";

export const AppRoutes = () => {
  return (
    <Routes>
  <Route element={<App />}>
    <Route index element={<Home />} />
    <Route path="/" element={<Home />} />
    <Route path="sobre" element={<PrivateRoute><About /></PrivateRoute>} />
    {/* <Route path="team" element={<Teams />} /> */}
    <Route path="noticias" element={<News />} />
    <Route path="patrocinadores-parceiros" element={<Sponsors />} />
    <Route path="e-sports" element={<ESports />} />
    <Route path="contato" element={<ContactUs />} />
    <Route path="Bracket" element={<Bracket />} />
    <Route path="LoginPage" element={<LoginPage/>}/>
    <Route path="CadastroTorcedor" element={<CadastroTorcedor/>}/>
    <Route path="CadastroGamer" element={<CadastroGamer/>}/>
    <Route path="LiveMatchPage" element={<LiveMatchPage/>}/>
    <Route path="PlayersList" element={<PlayersList/>}/>
    <Route path="GamerList" element={<GamerList/>}/>
     <Route path="ListTimes" element={<ListTimes/>}/>
    <Route path="*" element={<Navigate to="/" />} />
  </Route>
</Routes>

  );
};
