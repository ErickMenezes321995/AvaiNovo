// src/router/index.js
import React from "react"; 
import { Routes, Route } from "react-router-dom";
import Bracket from "../Bracket/index";
import LiveMatchPage from "../LiveMatchPage/LiveMatchPage.jsx";

function RoutesApp() {
    return (
        <Routes>
            <Route path="/" element={<Bracket />} />
            <Route path="/live-match/:id" element={<LiveMatchPage />} />
        </Routes>
    );
}

export default RoutesApp;