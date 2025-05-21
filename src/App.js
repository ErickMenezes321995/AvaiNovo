import logo from './logo.svg';
import { BrowserRouter } from 'react-router-dom';
import RoutesApp from "./router/index";
import './App.css';

function App() {
  return (
      <BrowserRouter>    
      <RoutesApp />
    </BrowserRouter>
  );
}

export default App;
