import { Navigate, 
  Route, 
  Routes } 
  from "react-router-dom";

  
import PrivateRoute from "../src/private/PrivateRoute";
import App from "./App";
import About from "./pages/About/About";
import ContactUs from "./pages/ContactUs/ContactUs";
import ESports from "./pages/eSports/ESports";
import Home from "./pages/Home/Home";
import News from "./pages/News/News";
import Sponsors from "./pages/Sponsors/Sponsors";
import Bracket from "./pages/Bracket";
import LoginPage from "./pages/LoginPage/LoginPage";
import CadastroGamer from "./pages/cadastrogamer/index";
import FederationSignupPage from "./pages/FederationCheckout/FederationSignupPage";
import FederationPaymentPage from "./pages/FederationCheckout/FederationPaymentPage";
import FederationConfirmationPage from "./pages/FederationCheckout/FederationConfirmationPage";
import DashboardFederacao from "./pages/DashFederacao/dashboardFederacao";
import TorneiosFederacao from "./pages/DashFederacao/TorneiosFederacao";
import InscricoesFederacao from "./pages/DashFederacao/InscricoesFederacao";
import PartidasRodadasFederacao from "./pages/DashFederacao/PartidasRodadasFederacao";
import MinhaFederacao from "./pages/DashFederacao/MinhaFederacao";
import LiveMatchPage from "./pages/LiveMatchPage/LiveMatchPage";
import UserList from "./pages/ListaUser/ListaUser";
import GamerList from "./pages/ListaGamer/index";
import ListTimes from "./pages/ListaTimes/ListaTimes";
import RequireRole from "../src/components/Auth/RequireRole";
import Profiles from "../src/pages/Profiles/Profiles";
import DashboardGamer from "./pages/DashboardGamer/DashboardGamer";
import TorneiosGamer from "./pages/TorneiosGamer/TorneiosGamer";
import TimesGamer from "./pages/TimesGamer/TimesGamer";
import PartidasGamer from "./pages/PartidasGamer/PartidasGamer";
import TournamentsList from "./pages/TournamentsList/TournamentsList";
import Campeonatos from "./pages/Campeonatos/Campeonatos";
import { TeamRegistrationWrapper } from "./pages/TorneioInscrição/TeamRegistrationWrapper";
import  Partidas  from "./pages/Partidas/index";
import Rodadas from "./pages/Rodadas/index";
import ClassificacaoMock from "./pages/Classificacao";
// import Perfilproplayer from "./pages/PerfilProPlayer/index";
import ForumMockApp from "./pages/forum/index";
import Profissional from "./pages/Profissional/playersPage";
import Timesp from "./pages/Profissional/times";
import Home2 from "./pages/Profissional/home2";


export const AppRoutes = () => {
  return (
  <Routes>
    <Route element={<App />}>
      <Route index element={<Home />} />
      <Route path="/" element={<Home />} />
      <Route path="sobre" element={<About />} />
      {/* <Route path="team" element={<Teams />} /> */}
      <Route path="noticias" element={<News />} />
      <Route path="patrocinadores-parceiros" element={<Sponsors />} />
      <Route path="e-sports" element={<ESports />} />
      <Route path="contato" element={<ContactUs />} />
      <Route path="campeonatos" element={<Campeonatos />} />
      <Route path="chaveamento/:id" element={<Bracket />} />
      <Route path="login" element={<LoginPage/>}/>
      <Route
        path="dashboard-gamer"
        element={
          <PrivateRoute>
            <RequireRole allowedRoles={["player"]}>
              <DashboardGamer />
            </RequireRole>
          </PrivateRoute>
        }
      />
      <Route
        path="torneios-gamer"
        element={
          <PrivateRoute>
            <RequireRole allowedRoles={["player"]}>
              <TorneiosGamer />
            </RequireRole>
          </PrivateRoute>
        }
      />
      <Route
        path="times-gamer"
        element={
          <PrivateRoute>
            <RequireRole allowedRoles={["player"]}>
              <TimesGamer />
            </RequireRole>
          </PrivateRoute>
        }
      />
      <Route
        path="partidas-gamer"
        element={
          <PrivateRoute>
            <RequireRole allowedRoles={["player"]}>
              <PartidasGamer />
            </RequireRole>
          </PrivateRoute>
        }
      />
      <Route path="/torneio/classificacao/:id" element={<ClassificacaoMock/>} />
      <Route path="cadastro-federacao" element={<FederationSignupPage />} />
      <Route path="cadastro-federacao/pagamento" element={<FederationPaymentPage />} />
      <Route path="cadastro-federacao/confirmacao" element={<FederationConfirmationPage />} />
      <Route path="federation-registration/payment" element={<FederationPaymentPage />} />
      <Route
        path="dashboard-federacao"
        element={
          <PrivateRoute>
            <DashboardFederacao />
          </PrivateRoute>
        }
      />
      <Route
        path="dashboard-federacao/torneios"
        element={
          <PrivateRoute>
            <RequireRole allowedRoles={["admin"]}>
              <TorneiosFederacao />
            </RequireRole>
          </PrivateRoute>
        }
      />
      <Route
        path="dashboard-federacao/inscricoes"
        element={
          <PrivateRoute>
            <RequireRole allowedRoles={["admin"]}>
              <InscricoesFederacao />
            </RequireRole>
          </PrivateRoute>
        }
      />
      <Route
        path="dashboard-federacao/partidas-rodadas"
        element={
          <PrivateRoute>
            <RequireRole allowedRoles={["admin"]}>
              <PartidasRodadasFederacao />
            </RequireRole>
          </PrivateRoute>
        }
      />
      <Route
        path="dashboard-federacao/minha-federacao"
        element={
          <PrivateRoute>
            <RequireRole allowedRoles={["admin"]}>
              <MinhaFederacao />
            </RequireRole>
          </PrivateRoute>
        }
      />
      <Route path="CadastroGamer" element={<CadastroGamer/>}/>
      <Route path="torneio" element={<TournamentsList/>}/>
      <Route path="LiveMatchPage"element={<RequireRole allowedRoles={["admin", "player"]}><LiveMatchPage /></RequireRole>}/>
      <Route path="usuarios"element={<RequireRole allowedRoles={["admin", "player"]}><UserList /></RequireRole>}/>
      <Route path="jogadores" element={<RequireRole allowedRoles={["admin", "player"]}><GamerList /></RequireRole>}/>
      <Route path="times"element={<PrivateRoute><RequireRole allowedRoles={["admin", "player"]}><ListTimes /></RequireRole></PrivateRoute>}/>
      <Route path="perfil"element={<PrivateRoute><RequireRole allowedRoles={["admin", "player"]}><Profiles /></RequireRole></PrivateRoute>}/>
      <Route path="inscricao/:id"element={<PrivateRoute><RequireRole allowedRoles={["admin", "player"]}><  TeamRegistrationWrapper /></RequireRole></PrivateRoute>}/>
      <Route path="/torneio/Partidas/:id" element={<PrivateRoute><RequireRole allowedRoles={["admin", "player"]}><Partidas/></RequireRole></PrivateRoute>}/>
      <Route path="torneio/rodadas/:id" element={<PrivateRoute><RequireRole allowedRoles={["admin", "player"]}><Rodadas/></RequireRole></PrivateRoute>}/>
      {/* <Route path="Perfilproplayer/:id" element={<Perfilproplayer/>}/> */}
      {/* <Route path="profissional" element={<Profissional/>}/> */}
      <Route path="Timesp" element={<Timesp/>}/>
       <Route path="Home2" element={<Home2/>}/>
      <Route path="ForumMockApp" element={<ForumMockApp/>}/>
      <Route path="*" element={<Navigate to="/" />} />
    </Route>
  </Routes>
  );
};
