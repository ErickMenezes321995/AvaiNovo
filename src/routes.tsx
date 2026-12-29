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
import DashboardFederacao from "./pages/federation-admin/dashboard/dashboardFederacao";
import TorneiosFederacao from "./pages/federation-admin/tournaments/TorneiosFederacao";
import InscricoesFederacao from "./pages/federation-admin/registrations/InscricoesFederacao";
import PartidasRodadasFederacao from "./pages/federation-admin/matches-rounds/PartidasRodadasFederacao";
import MinhaFederacao from "./pages/federation-admin/federation/MinhaFederacao";
import MeuPerfilFederacao from "./pages/federation-admin/my-profile/MeuPerfilFederacao";
import UserList from "./pages/global-admin/users/ListaUser";
import GamerList from "./pages/global-admin/gamers/ListaGamer";
import ListTimes from "./pages/global-admin/teams/ListaTimes";
import RequireRole from "../src/components/Auth/RequireRole";
import Profiles from "../src/pages/Profiles/Profiles";
import DashboardGamer from "./pages/gamer/dashboard/DashboardGamer";
import TorneiosGamer from "./pages/gamer/tournaments/TorneiosGamer";
import TimesGamer from "./pages/gamer/teams/TimesGamer";
import PartidasGamer from "./pages/gamer/matches/PartidasGamer";
import TournamentsList from "./pages/global-admin/tournaments/list/TournamentsList";
import Campeonatos from "./pages/Campeonatos/Campeonatos";
import { TeamRegistrationWrapper } from "./pages/TorneioInscrição/TeamRegistrationWrapper";
import  Partidas  from "./pages/global-admin/tournaments/matches/Partidas";
import Rodadas from "./pages/global-admin/tournaments/rounds/Rodadas";
import LiveAdmin from "./pages/global-admin/live-matches/LiveAdmin";
import GerenciarLiveAdmin from "./pages/global-admin/live-matches/GerenciarLiveAdmin";
import PublicLive from "./pages/public-live/PublicLive";
import RequireGlobalAdmin from "./pages/global-admin/RequireGlobalAdmin";
import GlobalAdminDashboard from "./pages/global-admin/dashboard/GlobalAdminDashboard";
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
      <Route path="noticias" element={<News />} />
      <Route path="patrocinadores-parceiros" element={<Sponsors />} />
      <Route path="e-sports" element={<ESports />} />
      <Route path="contato" element={<ContactUs />} />
      <Route path="campeonatos" element={<Campeonatos />} />
      <Route path="chaveamento/:id" element={<Bracket />} />
      <Route path="live/:matchId" element={<PublicLive />} />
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
      <Route
        path="dashboard-federacao/meu-perfil"
        element={
          <PrivateRoute>
            <RequireRole allowedRoles={["admin"]}>
              <MeuPerfilFederacao />
            </RequireRole>
          </PrivateRoute>
        }
      />
      <Route path="CadastroGamer" element={<CadastroGamer/>}/>
      <Route path="torneio" element={<TournamentsList/>}/>
      <Route
        path="LiveMatchPage"
        element={
          <PrivateRoute>
            <RequireGlobalAdmin>
              <Navigate to="/admin/live" replace />
            </RequireGlobalAdmin>
          </PrivateRoute>
        }
      />
      <Route path="usuarios"element={<RequireRole allowedRoles={["admin", "player"]}><UserList /></RequireRole>}/>
      <Route path="jogadores" element={<RequireRole allowedRoles={["admin", "player"]}><GamerList /></RequireRole>}/>
      <Route path="times"element={<PrivateRoute><RequireRole allowedRoles={["admin", "player"]}><ListTimes /></RequireRole></PrivateRoute>}/>
      <Route path="perfil"element={<PrivateRoute><RequireRole allowedRoles={["admin", "player"]}><Profiles /></RequireRole></PrivateRoute>}/>
      <Route
        path="dashboard"
        element={
          <PrivateRoute>
            <RequireGlobalAdmin>
              <GlobalAdminDashboard />
            </RequireGlobalAdmin>
          </PrivateRoute>
        }
      />
      <Route
        path="admin/live"
        element={
          <PrivateRoute>
            <RequireGlobalAdmin>
              <LiveAdmin />
            </RequireGlobalAdmin>
          </PrivateRoute>
        }
      />
      <Route
        path="admin/live/:matchId"
        element={
          <PrivateRoute>
            <RequireGlobalAdmin>
              <GerenciarLiveAdmin />
            </RequireGlobalAdmin>
          </PrivateRoute>
        }
      />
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
