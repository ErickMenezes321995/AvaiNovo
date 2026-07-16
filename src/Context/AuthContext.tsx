import React, { 
  createContext, 
  useState, 
  useEffect, 
  ReactNode, 
  useContext 
} from "react";


export interface UserPayload {
  sub: string;
  email?: string;
  role: 'admin' | 'player'; 
  exp: number;
  [key: string]: any;
}

interface AuthContextType {
  token: string | null;
  user: UserPayload | null;
  login: (token: string) => void;
  logout: () => void;
}

const defaultValue: AuthContextType = {
  token: null,
  user: null,
  login: () => {},
  logout: () => {}
};

export const AuthContext = createContext<AuthContextType>(defaultValue);


export const useAuth = () => useContext(AuthContext);

function parseJwt(token: string): UserPayload | null {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const payload = JSON.parse(jsonPayload);
    const currentTime = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < currentTime) {
      console.warn("Token expirado");
      return null;
    }
    return payload;
  } catch (e) {
    console.error("Erro ao decodificar o token:", e);
    return null;
  }
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const storedToken = localStorage.getItem("token");
  const [token, setToken] = useState<string | null>(storedToken);
  const [user, setUser] = useState<UserPayload | null>(() =>
    storedToken ? parseJwt(storedToken) : null
  );

  useEffect(() => {
    if (token) {
      const decodedUser = parseJwt(token);
      if (decodedUser) {
        localStorage.setItem("token", token);
        setUser(decodedUser);
      } else {
        setToken(null);
        localStorage.removeItem("token");
        setUser(null);
      }
    } else {
      localStorage.removeItem("token");
      setUser(null);
    }
  }, [token]);

  const login = (newToken: string) => {
    const decoded = parseJwt(newToken);
    if (decoded) {
      localStorage.setItem("token", newToken);
      setToken(newToken);
      setUser(decoded);
    } else {
      console.warn("Token inválido ou expirado no login.");
    }
  };

  const logout = () => {
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("access_token");

    setTimeout(() => {
      window.location.href = "/";
    }, 400);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
