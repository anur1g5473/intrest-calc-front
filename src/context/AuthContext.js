"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const getAuthHeaders = (token) => ({
    headers: { Authorization: `Bearer ${token}` },
  });

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setUser(null);
    router.push("/login");
  }, [router]);

  const checkUserLoggedIn = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await axios.get(`${API_URL}/auth/me`, getAuthHeaders(token));
      setUser(res.data);
    } catch (error) {
      console.error("Token invalid", error);
      logout();
    } finally {
      setLoading(false);
    }
  }, [API_URL, logout]);

  useEffect(() => {
    checkUserLoggedIn();
  }, [checkUserLoggedIn]);

  const register = async (name, email, password, role) => {
    try {
      const res = await axios.post(`${API_URL}/auth/register`, {
        name,
        email,
        password,
        role,
      });

      localStorage.setItem("token", res.data.token);
      setUser(res.data);
      router.push("/dashboard");
      return { success: true };
    } catch (error) {
      return {
        success: false,
        msg: error.response?.data?.message || "Registration failed",
      };
    }
  };

  const login = async (email, password) => {
    try {
      const res = await axios.post(`${API_URL}/auth/login`, {
        email,
        password,
      });

      localStorage.setItem("token", res.data.token);
      setUser(res.data);
      router.push("/dashboard");
      return { success: true };
    } catch (error) {
      return {
        success: false,
        msg: error.response?.data?.message || "Login failed",
      };
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
