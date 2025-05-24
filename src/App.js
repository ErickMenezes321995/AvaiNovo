import logo from './logo.svg';
import { BrowserRouter } from 'react-router-dom';
import RoutesApp from "./router/index";
import './App.css';
import { AuthProvider } from '../src/Context/AuthContext.jsx';

function App() {
  return (
      <BrowserRouter> 
      <AuthProvider>   
      <RoutesApp />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
