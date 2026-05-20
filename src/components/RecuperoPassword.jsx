import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const RecuperoPassword = () => {
    const [email, setEmail] = useState('');
    const [inviato, setInviato] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errore, setErrore] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrore('');

        try {
            await axios.post('http://localhost:8081/api/auth/recupero-password', { email });
            setInviato(true);
        } catch (err) {
            setErrore('Errore durante la richiesta. Riprova.');
        } finally {
            setLoading(false);
        }
    };

    if (inviato) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-blue-800">
                <div className="w-full max-w-md">
                    <div className="bg-white rounded-3xl shadow-2xl p-10 text-center">
                        <div className="text-6xl mb-4">📧</div>
                        <h2 className="text-2xl font-black text-slate-800 mb-3">Email Inviata!</h2>
                        <p className="text-slate-600 mb-6 leading-relaxed">
                            Se l'email esiste nel nostro sistema, riceverai le istruzioni per reimpostare la password.
                        </p>
                        <p className="text-sm text-slate-500 mb-6">
                            Controlla anche la cartella spam.
                        </p>
                        <Link
                            to="/login"
                            className="inline-block px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all"
                        >
                            Torna al Login
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-blue-800">
            <div className="w-full max-w-md">
                <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-8 text-center">
                        <div className="w-16 h-16 bg-white/20 rounded-2xl mx-auto mb-4 flex items-center justify-center text-4xl">
                            🔑
                        </div>
                        <h1 className="text-3xl font-black text-white mb-2">Password Dimenticata?</h1>
                        <p className="text-blue-100">Inserisci la tua email per recuperarla</p>
                    </div>

                    {/* Form */}
                    <div className="p-8">
                        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-2">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="tua-email@esempio.it"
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
                                className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-black rounded-xl hover:shadow-lg transition-all disabled:opacity-50 text-lg"
                            >
                                {loading ? 'Invio in corso...' : 'Invia Email'}
                            </button>

                            <div className="text-center text-sm">
                                <Link to="/login" className="text-blue-600 font-semibold hover:text-blue-800">
                                    ← Torna al Login
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RecuperoPassword;
