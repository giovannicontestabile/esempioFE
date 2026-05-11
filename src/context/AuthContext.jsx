import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // All'avvio, verifica se esiste una sessione valida
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await api.get('/auth/me');
        setUser(res.data);
      } catch (error) {
        // Se errore 401 o 403, utente non autenticato
        if (error.response?.status === 401 || error.response?.status === 403) {
          setUser(null);
        } else {
          // Per altri errori (es. backend non disponibile), logga ma non settare user
          console.warn('Errore nel controllo autenticazione:', error);
        }
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // In AuthContext.jsx
const login = async () => {
  try {
    const res = await api.get('/auth/me');
    setUser(res.data);
    return res.data;
  } catch (error) {
    setUser(null);
    throw error;
  }
};

const logout = async () => {
  try { await api.post('/auth/logout'); } catch {}
  setUser(null);
  window.location.href = '/login';
};


  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve essere usato dentro <AuthProvider>');
  return ctx;
};