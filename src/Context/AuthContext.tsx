import React, {
  createContext,
  useState,
  ReactNode,
  useContext
} from "react";

export interface UserPayload {
  sub: string;
  role: 'admin' | 'user' | 'player';
  federation_id?: number | string | null;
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

    const base64 = base64Url
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(
          c =>
            '%' +
            ('00' + c.charCodeAt(0).toString(16)).slice(-2)
        )
        .join('')
    );

    const payload = JSON.parse(jsonPayload);

    const currentTime = Math.floor(Date.now() / 1000);

    if (payload.exp && payload.exp < currentTime) {
      return null;
    }

    return payload;

  } catch (error) {
    console.error("Erro ao decodificar JWT:", error);
    return null;
  }
}

export const AuthProvider = ({
  children
}: {
  children: ReactNode;
}) => {

  const storedToken = localStorage.getItem("token");

  const initialUser = storedToken
    ? parseJwt(storedToken)
    : null;

  const [token, setToken] = useState<string | null>(
    initialUser ? storedToken : null
  );

  const [user, setUser] = useState<UserPayload | null>(
    initialUser
  );

  const login = (newToken: string) => {

    const decoded = parseJwt(newToken);

    if (!decoded) {
      console.warn("Token inválido ou expirado.");
      return;
    }

    localStorage.removeItem("federation_id");
    localStorage.removeItem("federation_name");
    localStorage.setItem("token", newToken);

    localStorage.setItem(
      "role",
      decoded.role?.toLowerCase() || ""
    );

    setToken(newToken);
    setUser(decoded);
  };

  const logout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("access_token");
    localStorage.removeItem("federation_id");
    localStorage.removeItem("federation_name");

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
