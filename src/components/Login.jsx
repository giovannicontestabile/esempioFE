import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
    const [form, setForm] = useState({ username: '', password: '' });
    const [errore, setErrore] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrore('');

        try {
            const res = await axios.post('http://localhost:8081/api/auth/login', form);
            
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('username', res.data.username);
            localStorage.setItem('nome', res.data.nome);
            localStorage.setItem('ruolo', res.data.ruolo);

            navigate('/home');
        } catch (err) {
            if (err.response?.status === 401) {
                setErrore('Username o password errati');
            } else {
                setErrore('Errore di connessione. Verifica che il backend sia avviato.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-blue-800">
            <div className="w-full max-w-md">
                <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-8 text-center">
                        <div className="w-16 h-16 bg-white/20 rounded-2xl mx-auto mb-4 flex items-center justify-center text-4xl">
                            🔐
                        </div>
                        <h1 className="text-3xl font-black text-white mb-2">CRM Login</h1>
                        <p className="text-blue-100">Accedi al tuo account</p>
                    </div>

                    {/* Form */}
                    <div className="p-8">
                        <form onSubmit={handleLogin} className="flex flex-col gap-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-2">Username</label>
                                <input
                                    type="text"
                                    value={form.username}
                                    onChange={e => setForm({...form, username: e.target.value})}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Il tuo username"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-2">Password</label>
                                <input
                                    type="password"
                                    value={form.password}
                                    onChange={e => setForm({...form, password: e.target.value})}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>

                            {/* Link Recupero Password */}
                            <div className="text-right">
                                <Link 
                                    to="/recupero-password" 
                                    className="text-sm text-blue-600 hover:text-blue-800 font-semibold"
                                >
                                    Password dimenticata?
                                </Link>
                            </div>

                            {errore && (
                                <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">
                                    ⚠️ {errore}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-black rounded-xl hover:shadow-lg transition-all disabled:opacity-50 text-lg"
                            >
                                {loading ? 'Accesso in corso...' : 'Accedi'}
                            </button>

                            <div className="text-center text-sm">
                                <span className="text-slate-500">Non hai un account? </span>
                                <Link to="/registrazione" className="text-blue-600 font-semibold hover:text-blue-800">
                                    Registrati
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
