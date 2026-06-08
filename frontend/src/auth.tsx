/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, getToken, setToken, type Me } from "./api";

type AuthCtx = {
  user: Me | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<Me>;
  registerPartner: (name: string, email: string, password: string, company: string) => Promise<Me>;
  logout: () => void;
};

const Ctx = createContext<AuthCtx>(null as unknown as AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Me | null>(null);
  const [loading, setLoading] = useState(!!getToken());

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    api
      .get<Me>("/api/auth/me")
      .then((r) => setUser(r.data))
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const r = await api.post("/api/auth/login", { email, password });
    setToken(r.data.access_token);
    const me: Me = { role: r.data.role, name: r.data.name, email: r.data.email, vip_tier: r.data.vip_tier };
    setUser(me);
    return me;
  }

  async function registerPartner(name: string, email: string, password: string, company: string) {
    const r = await api.post("/api/auth/partner/register", { name, email, password, company });
    setToken(r.data.access_token);
    const me: Me = { role: r.data.role, name: r.data.name, email: r.data.email, vip_tier: r.data.vip_tier };
    setUser(me);
    return me;
  }

  function logout() {
    setToken(null);
    setUser(null);
  }

  return <Ctx.Provider value={{ user, loading, login, registerPartner, logout }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
