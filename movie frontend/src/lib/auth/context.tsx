import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  type AuthResponse,
  login as apiLogin,
  register as apiRegister,
  setToken,
  getToken,
} from "@/lib/api/client";

interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  hydrated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const USER_KEY = "cinereserve_user";
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Hydrate from localStorage on client mount
    const token = getToken();
    const raw = typeof window !== "undefined" ? localStorage.getItem(USER_KEY) : null;
    if (token && raw) {
      try {
        setUser(JSON.parse(raw) as AuthUser);
      } catch {
        setUser(null);
      }
    }
    setHydrated(true);
  }, []);

  const applyAuth = useCallback((r: AuthResponse) => {
    setToken(r.token);
    const u: AuthUser = { id: r.id, name: r.name, email: r.email, role: r.role };
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isAdmin: user?.role === "ADMIN" || user?.role === "ROLE_ADMIN",
      hydrated,
      login: async (email, password) => {
        const r = await apiLogin({ email, password });
        applyAuth(r);
      },
      register: async (name, email, password) => {
        const r = await apiRegister({ name, email, password });
        applyAuth(r);
      },
      logout: () => {
        setToken(null);
        localStorage.removeItem(USER_KEY);
        setUser(null);
      },
    }),
    [user, hydrated, applyAuth],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
