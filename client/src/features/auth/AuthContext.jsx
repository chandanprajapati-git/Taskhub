import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../../services/api.js';

const AuthContext = createContext(null);
const TOKEN_KEY = 'cognifyz-taskhub-token';

function readToken() {
  try {
    return window.sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function saveToken(token) {
  try {
    window.sessionStorage.setItem(TOKEN_KEY, token);
  } catch {
    throw new Error('Your browser could not save this session. Check your privacy settings and try again.');
  }
}

function removeToken() {
  try {
    window.sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // A blocked storage API should not prevent local logout.
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readToken);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(readToken()));

  useEffect(() => {
    const currentToken = readToken();
    if (!currentToken) {
      setIsLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    authApi.me(currentToken, controller.signal)
      .then((result) => {
        setToken(currentToken);
        setUser(result.user);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        removeToken();
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  const establishSession = useCallback((result) => {
    saveToken(result.token);
    setToken(result.token);
    setUser(result.user);
    setIsLoading(false);
    return result.user;
  }, []);

  const login = useCallback(async (credentials) => {
    const result = await authApi.login(credentials);
    return establishSession(result);
  }, [establishSession]);

  const register = useCallback(async (details) => {
    const result = await authApi.register(details);
    return establishSession(result);
  }, [establishSession]);

  const logout = useCallback(() => {
    removeToken();
    setToken(null);
    setUser(null);
    setIsLoading(false);
  }, []);

  const value = useMemo(() => ({
    token,
    user,
    isLoading,
    isAuthenticated: Boolean(token && user),
    login,
    register,
    logout,
  }), [token, user, isLoading, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
