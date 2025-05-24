// src/router/index.js
import React from "react"; 
import { Routes, Route } from "react-router-dom";
import Bracket from "../pages/Bracket/index";
import LiveMatchPage from "../pages/LiveMatchPage/LiveMatchPage.jsx";
import LoginPage from "../pages/LoginPage/LoginPage.jsx";
import Cadastrogamer from "../pages/cadastrogamer/index.jsx";
import Private from "../private/PrivateRoute.jsx";
import CadastroTorcedorPage from "../pages/CadastroTorcedorPage/CadastroTorcedorPage.jsx";
import PerfilPage from "../pages/PerfilPage/PerfilPage.jsx";

function RoutesApp() {
     const token = localStorage.getItem("token");
    return (
        <Routes>
             <Route path="/" element={<LoginPage/>} />
              <Route path="/CadastroTorcedorPage" element={<CadastroTorcedorPage/>}/>
            <Route path="/Bracket" element={<Private><Bracket/></Private>} />
            <Route path="/live-match/:id" element={<LiveMatchPage />} />
            <Route path="/Cadastrogamer" element={<Cadastrogamer />} />
            <Route path="/PerfilPage" element={<Private><PerfilPage token={token}/></Private>}/>
        </Routes>
    );
}

export default RoutesApp;