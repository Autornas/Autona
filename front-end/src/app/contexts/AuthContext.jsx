import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(undefined);
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore session from localStorage
    const token = localStorage.getItem('auth_token');
    const userData = localStorage.getItem('auth_user');
    const adminFlag = localStorage.getItem('auth_is_admin');
    if (token && userData) {
      try {
        setAccessToken(token);
        setUser(JSON.parse(userData));
        setIsAdmin(adminFlag === 'true');
      } catch {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        localStorage.removeItem('auth_is_admin');
      }
    }
    setLoading(false);
  }, []);

  const signIn = async (email, password) => {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Login failed');
    setUser(data.user);
    setAccessToken(data.access_token);
    setIsAdmin(data.is_admin === true);
    localStorage.setItem('auth_token', data.access_token);
    localStorage.setItem('auth_user', JSON.stringify(data.user));
    localStorage.setItem('auth_is_admin', data.is_admin === true ? 'true' : 'false');
  };

  const signUp = async (email, password, name) => {
    const response = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Registration failed');
    // Auto sign-in after register
    await signIn(email, password);
  };

  const signOut = async () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_is_admin');
    setUser(null);
    setAccessToken(null);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider value={{ user, accessToken, isAdmin, signIn, signUp, signOut, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
