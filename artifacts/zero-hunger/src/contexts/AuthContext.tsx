import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { useLocation } from "wouter";
import { User, type LoginBody, type RegisterBody } from "@workspace/api-client-react";
import {
  clearAuth,
  fetchCurrentUser,
  loadStoredAuth,
  login as authLogin,
  persistAuth,
  register as authRegister,
} from "../services/auth.service";

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (data: LoginBody) => Promise<void>;
  register: (data: RegisterBody) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const initAuth = async () => {
      const storedAuth = loadStoredAuth();
      if (storedAuth.token) {
        setToken(storedAuth.token);
        try {
          const userData = await fetchCurrentUser(storedAuth.token);
          setUser(userData);
          persistAuth({ token: storedAuth.token, user: userData });
        } catch (error) {
          console.error("Failed to load user", error);
          clearAuth();
          setToken(null);
          setUser(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (data: LoginBody) => {
    setIsLoading(true);
    try {
      const response = await authLogin(data);
      setToken(response.token);
      setUser(response.user);
      persistAuth({ token: response.token, user: response.user });
      setLocation("/dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterBody) => {
    setIsLoading(true);
    try {
      const response = await authRegister(data);
      setToken(response.token);
      setUser(response.user);
      persistAuth({ token: response.token, user: response.user });
      setLocation("/dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    clearAuth();
    setLocation("/");
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, register, logout, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
