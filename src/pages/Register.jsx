import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Register() {
  const [formData, setFormData] = useState({ username: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useAuth();

  // Se già autenticato, redirect alla dashboard
  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, loading, navigate]);

  // Se ancora in loading, mostra caricamento
  if (loading) {
    return <div style={{ textAlign: 'center', marginTop: '2rem' }}>Caricamento...</div>;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      return setError('Le password non coincidono');
    }

    try {
      const { confirmPassword, ...payload } = formData;
      await api.post('/auth/register', payload);
      setSuccess('Registrazione completata! Redirect al login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Errore durante la registrazione');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '2rem auto', padding: '1rem', border: '1px solid #ccc', borderRadius: 8 }}>
      <h2>Registrazione</h2>
      {error && <p style={{ color: 'red', background: '#fee', padding: 8 }}>{error}</p>}
      {success && <p style={{ color: 'green', background: '#efe', padding: 8 }}>{success}</p>}
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <input type="text" placeholder="Username" value={formData.username}
               onChange={e => setFormData({ ...formData, username: e.target.value })} required />
        <input type="password" placeholder="Password" value={formData.password}
               onChange={e => setFormData({ ...formData, password: e.target.value })} required />
        <input type="password" placeholder="Conferma Password" value={formData.confirmPassword}
               onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })} required />
        <button type="submit" style={{ padding: '0.6rem', cursor: 'pointer', background: '#007bff', color: '#fff', border: 'none', borderRadius: 4 }}>
          Registrati
        </button>
      </form>
    </div>
  );
}