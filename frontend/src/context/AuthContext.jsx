import { createContext, useContext, useEffect, useState } from 'react';

const AUTH_STORAGE_KEY = 'medislot_auth';

const AuthContext = createContext(null);

function isTokenValid(token) {
  if (!token || typeof token !== 'string') {
    return false;
  }
  const parts = token.split('.');
  if (parts.length !== 3) {
    return false;
  }
  try {
    const payload = JSON.parse(atob(parts[1]));
    if (!payload.exp) {
      return false;
    }
    return payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState({
    user: null,
    token: null,
    role: null,
  });
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.token && parsed?.user && isTokenValid(parsed.token)) {
          setAuthState({
            user: parsed.user,
            token: parsed.token,
            role: parsed.user.role || null,
          });
        } else {
          localStorage.removeItem(AUTH_STORAGE_KEY);
        }
      }
    } catch {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } finally {
      setInitialized(true);
    }
  }, []);

  const login = (user, token) => {
    if (!user || !token || !isTokenValid(token)) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      setAuthState({ user: null, token: null, role: null });
      return;
    }

    const nextState = {
      user,
      token,
      role: user.role || null,
    };

    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({ user, token })
    );
    setAuthState(nextState);
  };

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setAuthState({ user: null, token: null, role: null });
  };

  return (
    <AuthContext.Provider
      value={{
        user: authState.user,
        token: authState.token,
        role: authState.role,
        initialized,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
