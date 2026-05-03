import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, getAuthToken, setAuthToken } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getAuthToken()));

  useEffect(() => {
    let isMounted = true;

    async function loadMe() {
      if (!getAuthToken()) return;

      try {
        const data = await api('/auth/me');
        if (isMounted) setUser(data.user);
      } catch (_error) {
        setAuthToken(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadMe();
    return () => {
      isMounted = false;
    };
  }, []);

  async function login(email, password) {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } });
    setAuthToken(data.token);
    setUser(data.user);
  }

  async function signup(name, email, password) {
    const data = await api('/auth/signup', { method: 'POST', body: { name, email, password } });
    setAuthToken(data.token);
    setUser(data.user);
  }

  function logout() {
    setAuthToken(null);
    setUser(null);
  }

  const value = useMemo(() => ({ user, loading, login, signup, logout }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
