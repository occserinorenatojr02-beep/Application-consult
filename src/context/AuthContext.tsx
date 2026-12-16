import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { apiFetch } from "../api";
import { API_URL } from "../config";

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: "student" | "faculty";
  account_status: "active" | "inactive";
  student_id: string | null;
  department: string | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const savedToken = await AsyncStorage.getItem("token");
        if (savedToken) {
          setToken(savedToken);
          const data = await apiFetch("/me.php");
          if (data?.success) {
            setUser(data.profile);
          }
        }
      } catch {
        // Server unreachable on startup; keep the saved token and let the user retry
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function refreshProfile() {
    const data = await apiFetch("/me.php");
    if (data?.success) {
      setUser(data.profile);
    }
  }
// kung succeed ang pag login, i-save ang token sa AsyncStorage ug i-set ang user state. Kung dili succeed, i-return ang error message.
  async function login(email: string, password: string) {
    const response = await fetch(`${API_URL}/login.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();

    if (data.success && data.token) {
      await AsyncStorage.setItem("token", data.token);
      setToken(data.token);
      setUser(data.user);
      return { success: true };
    }
    return { success: false, message: data.message || "Login failed." };
  }
// remove ang token sa AsyncStorage ug i-set ang user state to null. I-redirect ang user sa login page.
  async function logout() {
    const savedToken = await AsyncStorage.getItem("token");
    try {
      await fetch(`${API_URL}/logout.php`, {
        method: "POST",
        headers: { Authorization: `Bearer ${savedToken}` },
      });
    } catch {
      // Clear local session even if offline
    }
    await AsyncStorage.removeItem("token");
    setToken(null);
    setUser(null);
    router.replace("/login");
  }
// Provide the user, token, loading state, and auth functions to the context consumers.

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);