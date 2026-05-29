import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { api } from "../lib/api";

function normalizeUser(raw) {
  return {
    ...raw,
    firstName: raw.first_name ?? raw.firstName,
    lastName: raw.last_name ?? raw.lastName,
    createdAt: raw.created_at ?? raw.createdAt,
  };
}

export function useAuth() {
  const [, setLocation] = useLocation();
  const [user, setUser] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("user");
    if (stored) {
      try { 
        const parsedUser = JSON.parse(stored);
        setUser(parsedUser); 
      } catch { 
        sessionStorage.clear(); 
      }
    }
    setIsInitialized(true);
  }, []);

  const loginWithData = (token, rawUser) => {
    const u = normalizeUser(rawUser);
    localStorage.setItem("token", token);
    sessionStorage.setItem("user", JSON.stringify(u));
    setUser(u);
    redirect(u.role);
  };

  const login = async (email, password) => {
    try {
      const res = await api.post("/auth/login", { email, password });
      loginWithData(res.token, res.user);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    sessionStorage.clear();
    setUser(null);
    setLocation("/login");
  };

  const redirect = (role) => {
    if (role === "admin") setLocation("/dashboard/admin");
    else if (role === "alumni") setLocation("/dashboard/alumni");
    else setLocation("/dashboard/student");
  };

  return { user, isAuthenticated: !!user, isInitialized, login, loginWithData, logout };
}
