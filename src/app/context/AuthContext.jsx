// src/app/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const storedUser  = await SecureStore.getItemAsync('proptech_user');
        const storedToken = await SecureStore.getItemAsync('proptech_token');
        if (storedUser && storedToken) {
          setUser(JSON.parse(storedUser));
        }
      } catch (_) {
        // ignore parse errors
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (userData) => {
    setUser(userData);
    await SecureStore.setItemAsync('proptech_user', JSON.stringify(userData));
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    await SecureStore.deleteItemAsync('proptech_user');
    await SecureStore.deleteItemAsync('proptech_token');
  }, []);

  const updateUser = useCallback(async (updates) => {
    setUser((prev) => {
      const updated = { ...prev, ...updates };
      SecureStore.setItemAsync('proptech_user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const isAdmin   = user?.role === 'ADMIN';
  const isMorador = user?.role === 'MORADOR';

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser, isAdmin, isMorador }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}