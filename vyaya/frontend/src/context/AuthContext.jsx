import { createContext, useContext, useState, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('vyaya_user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, userId, name, email: userEmail } = res.data;
    localStorage.setItem('vyaya_token', token);
    localStorage.setItem('vyaya_user', JSON.stringify({ userId, name, email: userEmail }));
    setUser({ userId, name, email: userEmail });
    return res.data;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password });
    const { token, userId, name: userName, email: userEmail } = res.data;
    localStorage.setItem('vyaya_token', token);
    localStorage.setItem('vyaya_user', JSON.stringify({ userId, name: userName, email: userEmail }));
    setUser({ userId, name: userName, email: userEmail });
    return res.data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('vyaya_token');
    localStorage.removeItem('vyaya_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
