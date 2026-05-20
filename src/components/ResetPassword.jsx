import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get('token');

    const [form, setForm] = useState({
        password: '',
        confermaPassword: ''
    });
    const [completato, setCompletato] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errore, setErrore] = useState('');

    useEffect(() => {
        if (!token) {
            setErrore('Token mancante o non valido');
        }
    }, [token]);

    const valida = () => {
        if (form.password.length < 6) {
            setErrore('La password deve avere almeno 6 caratteri');
            return false;
        }
        if (form.password !== form.confermaPassword) {
            setErrore('Le password non coincidono');
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrore('');

        if (!valida()) return;

        setLoading(true);

        try {
            await axios.post('http://localhost:8081/api/auth/reset-password', {
                token: token,
                password: form.password
            });
            setCompletato(true);
            setTimeout(() => navigate('/login'), 3000);
        } catch (err) {
            if (err.response?.data?.error) {
                setErrore(err.response.data.error);
            } else {
                setErrore('Errore durante il reset. Richiedi un nuovo link.');
            }
        } finally {
            setLoading(false);
        }
    };

    if (completato) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-600 to-green-800">
                <div className="w-full max-w-md">
                    <div className="bg-white rounded-3xl shadow-2xl p-10 text-center">
                        <div className="text-6xl mb-4">✅</div>
                        <h2 className="text-2xl font-black text-slate-800 mb-3">Password Aggiornata!</h2>
                        <p className="text-slate-600 mb-6">
                            La tua password è stata reimpostata con successo.
                        </p>
                        <p className="text-sm text-slate-500">
                            Reindirizzamento al login...
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-purple-800">
            <div className="w-full max-w-md">
                <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-purple-600 to-purple-700 p-8 text-center">
                        <div className="w-16 h-16 bg-white/20 rounded-2xl mx-auto mb-4 flex items-center justify-center text-4xl">
                            🔐
                        </div>
                        <h1 className="text-3xl font-black text-white mb-2">Nuova Password</h1>
                        <p className="text-purple-100">Reimposta la tua password</p>
                    </div>

                    {/* Form */}
                    <div className="p-8">
                        {errore && !token ? (
                            <div className="text-center">
                                <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 mb-4">
                                    ⚠️ {errore}
                                </div>
                                <Link
                                    to="/recupero-password"
                                    className="inline-block px-6 py-3 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700"
                                >
                                    Richiedi Nuovo Link
                                </Link>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-600 mb-2">
                                        Nuova Password
                                    </label>
                                    <input
                                        type="password"
                                        value={form.password}
                                        onChange={e => setForm({...form, password: e.target.value})}
                                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        placeholder="••••••••"
                                        minLength="6"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-600 mb-2">
                                        Conferma Password
                                    </label>
                                    <input
                                        type="password"
                                        value={form.confermaPassword}
                                        onChange={e => setForm({...form, confermaPassword: e.target.value})}
                                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>

                                {errore && (
                                    <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">
                                        ⚠️ {errore}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-black rounded-xl hover:shadow-lg transition-all disabled:opacity-50 text-lg"
                                >
                                    {loading ? 'Aggiornamento...' : 'Reimposta Password'}
                                </button>

                                <div className="text-center text-sm">
                                    <Link to="/login" className="text-purple-600 font-semibold hover:text-purple-800">
                                        ← Torna al Login
                                    </Link>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
