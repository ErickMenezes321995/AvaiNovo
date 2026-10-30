import React from "react";
import ReactDOM from "react-dom/client";
import axios from "axios";
import "./index.css";
import reportWebVitals from "./reportWebVitals";
import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "./routes";
import { ChakraProvider } from "@chakra-ui/react";
import { theme } from "./utils/theme";
import { AuthProvider } from './Context/AuthContext'; 

axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);

console.log("Desenvolvido por:");
console.log(
  "Erick Saraiva - Front-End (https://www.linkedin.com/in/erickmenezes30/)"
);

root.render(
  <React.StrictMode>
    <ChakraProvider theme={theme}>
      <BrowserRouter>
       <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </ChakraProvider>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
