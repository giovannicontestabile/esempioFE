import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const Registrazione = () => {
    const [form, setForm] = useState({
        username: '',
        password: '',
        confermaPassword: '',
        nome: '',
        email: '',  // <--- AGGIUNTO!
        ruolo: 'COLLABORATORE'
    });
    const [errore, setErrore] = useState('');
    const [successo, setSuccesso] = useState(false);
    const navigate = useNavigate();

    const valida = () => {
        if (form.password.length < 6) {
            setErrore('La password deve avere almeno 6 caratteri');
            return false;
        }
        if (form.password !== form.confermaPassword) {
            setErrore('Le password non coincidono');
            return false;
        }
        // Validazione email
        if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
            setErrore('Email non valida');
            return false;
        }
        return true;
    };

    const registra = async (e) => {
        e.preventDefault();
        setErrore('');

        if (!valida()) return;

        try {
            await axios.post('http://localhost:8081/api/auth/registra', {
                username: form.username,
                password: form.password,
                nome: form.nome,
                email: form.email,  // <--- AGGIUNTO!
                ruolo: form.ruolo
            });

            setSuccesso(true);
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            if (err.response?.status === 409) {
                setErrore('Username già in uso');
            } else {
                setErrore('Errore durante la registrazione');
            }
        }
    };

    if (successo) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-600 to-green-800">
                <div className="bg-white rounded-3xl p-10 text-center shadow-2xl">
                    <div className="text-6xl mb-4">✅</div>
                    <h2 className="text-2xl font-black text-slate-800 mb-2">Registrazione completata!</h2>
                    <p className="text-slate-600">Reindirizzamento al login...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-purple-800 p-4">
            <div className="w-full max-w-md">
                <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-purple-600 to-purple-700 p-8 text-center">
                        <div className="w-16 h-16 bg-white/20 rounded-2xl mx-auto mb-4 flex items-center justify-center text-4xl">
                            ✨
                        </div>
                        <h1 className="text-3xl font-black text-white mb-2">Registrazione</h1>
                        <p className="text-purple-100">Crea il tuo account</p>
                    </div>

                    {/* Form */}
                    <div className="p-8">
                        <form onSubmit={registra} className="flex flex-col gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-2">Nome Completo</label>
                                <input
                                    type="text"
                                    value={form.nome}
                                    onChange={e => setForm({...form, nome: e.target.value})}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    placeholder="Mario Rossi"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-2">Email</label>
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={e => setForm({...form, email: e.target.value})}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    placeholder="mario.rossi@email.it"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-2">Username</label>
                                <input
                                    type="text"
                                    value={form.username}
                                    onChange={e => setForm({...form, username: e.target.value})}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    placeholder="mario.rossi"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-2">Password</label>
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
                                <label className="block text-sm font-semibold text-slate-600 mb-2">Conferma Password</label>
                                <input
                                    type="password"
                                    value={form.confermaPassword}
                                    onChange={e => setForm({...form, confermaPassword: e.target.value})}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-2">Ruolo</label>
                                <select
                                    value={form.ruolo}
                                    onChange={e => setForm({...form, ruolo: e.target.value})}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                                >
                                    <option value="COLLABORATORE">Collaboratore</option>
                                    <option value="ADMIN">Amministratore</option>
                                </select>
                            </div>

                            {errore && (
                                <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">
                                    ⚠️ {errore}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="w-full py-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-black rounded-xl hover:shadow-lg transition-all text-lg"
                            >
                                Registrati
                            </button>

                            <div className="text-center text-sm">
                                <span className="text-slate-500">Hai già un account? </span>
                                <Link to="/login" className="text-purple-600 font-semibold hover:text-purple-800">
                                    Accedi
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Registrazione;
