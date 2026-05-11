import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Login() {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const { login, isAuthenticated, loading } = useAuth(); // 👈 Aggiunto isAuthenticated e loading
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  // 👈 Se già autenticato, redirect automatico
  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, loading, navigate, from]);

  // 👈 Se ancora in loading, mostra caricamento
  if (loading) {
    return <div style={{ textAlign: 'center', marginTop: '2rem' }}>Caricamento...</div>;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/auth/login', formData);
      // I cookie sono già impostati dal backend. 
      // Chiamiamo /auth/me tramite il context per caricare user/ruoli
      await login(); 
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Credenziali errate');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '2rem auto', padding: '1.5rem', border: '1px solid #e0e0e0', borderRadius: 8 }}>
      <h2 style={{ textAlign: 'center' }}>Accedi</h2>
      {error && <p style={{ color: '#d32f2f', background: '#ffebee', padding: '0.5rem', borderRadius: 4 }}>{error}</p>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <input type="text" placeholder="Username" value={formData.username}
               onChange={e => setFormData({ ...formData, username: e.target.value })} required
               style={{ padding: '0.6rem', border: '1px solid #ccc', borderRadius: 4 }} />
        <input type="password" placeholder="Password" value={formData.password}
               onChange={e => setFormData({ ...formData, password: e.target.value })} required
               style={{ padding: '0.6rem', border: '1px solid #ccc', borderRadius: 4 }} />
        <button type="submit" style={{ padding: '0.7rem', background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 'bold' }}>
          Accedi
        </button>
      </form>
      <p style={{ textAlign: 'center', marginTop: '1rem' }}>
        Non hai un account? <a href="/register">Registrati</a>
      </p>
    </div>
  );
}