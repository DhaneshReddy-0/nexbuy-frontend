import React, { createContext, useState, useContext, useCallback } from "react";
import api from "../api/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const stored = (() => {
    try { return JSON.parse(localStorage.getItem("nb_user")); } catch { return null; }
  })();

  const [user, setUser] = useState(stored);

  const login = useCallback(async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    const data = res.data;
    localStorage.setItem("nb_user", JSON.stringify(data));
    localStorage.setItem("nb_token", data.token);
    setUser(data);
    return data;
  }, []);

  const register = useCallback(async (name, email, password, phone) => {
    const res = await api.post("/auth/register", { name, email, password, phone });
    const data = res.data;
    localStorage.setItem("nb_user", JSON.stringify(data));
    localStorage.setItem("nb_token", data.token);
    setUser(data);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("nb_user");
    localStorage.removeItem("nb_token");
    setUser(null);
  }, []);

  const updateUser = useCallback((updates) => {
    setUser(prev => {
      const updated = { ...prev, ...updates };
      localStorage.setItem("nb_user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
