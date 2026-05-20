import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosAuth from '../axiosAuth';

const Home = () => {
    const navigate = useNavigate();
    const nome = localStorage.getItem('nome');
    const ruolo = localStorage.getItem('ruolo');
    const isSuperadmin = ruolo === 'SUPERADMIN';
    const isAdmin = ruolo === 'ADMIN' || ruolo === 'SUPERADMIN';

    const [stats, setStats] = useState({
        clienti: 0,
        preventivi: 0,
        preventiviApprovati: 0
    });

    useEffect(() => {
        caricaStats();
    }, []);

    const caricaStats = async () => {
        try {
            const [clientiRes, preventiviRes] = await Promise.all([
                axiosAuth.get('/api/clienti'),
                axiosAuth.get('/api/preventivi')
            ]);

            const preventivi = preventiviRes.data;
            const approvati = preventivi.filter(p => 
                p.statoPratica === 'APPROVATA' || p.statoPratica === 'EROGATA'
            ).length;

            setStats({
                clienti: clientiRes.data.length,
                preventivi: preventivi.length,
                preventiviApprovati: approvati
            });
        } catch (err) {
            console.error('Errore caricamento stats');
        }
    };

    const getBadgeRuolo = () => {
        switch(ruolo) {
            case 'SUPERADMIN': return { color: 'bg-purple-600', emoji: '👑' };
            case 'ADMIN': return { color: 'bg-blue-600', emoji: '🔧' };
            case 'COLLABORATORE': return { color: 'bg-green-600', emoji: '👤' };
            default: return { color: 'bg-gray-600', emoji: '👤' };
        }
    };

    const badge = getBadgeRuolo();

    return (
        <div className="p-8 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
            {/* Header */}
            <div className="mb-10">
                <div className="flex items-center gap-4 mb-4">
                    <div className={`w-16 h-16 ${badge.color} rounded-2xl flex items-center justify-center text-3xl shadow-lg`}>
                        {badge.emoji}
                    </div>
                    <div>
                        <h1 className="text-4xl font-black text-slate-800">Ciao, {nome}! 👋</h1>
                        <p className="text-slate-500 text-lg mt-1">
                            {ruolo === 'SUPERADMIN' && 'Benvenuto nella dashboard amministrativa'}
                            {ruolo === 'ADMIN' && 'Gestisci i tuoi collaboratori e preventivi'}
                            {ruolo === 'COLLABORATORE' && 'Inizia a lavorare sui tuoi preventivi'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-blue-500">
                    <div className="flex justify-between items-start mb-3">
                        <div>
                            <p className="text-slate-500 text-sm font-semibold">Clienti</p>
                            <p className="text-4xl font-black text-slate-800 mt-1">{stats.clienti}</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-2xl">
                            👥
                        </div>
                    </div>
                    <Link to="/clienti" className="text-blue-600 text-sm font-semibold hover:text-blue-800">
                        Vedi tutti →
                    </Link>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-green-500">
                    <div className="flex justify-between items-start mb-3">
                        <div>
                            <p className="text-slate-500 text-sm font-semibold">Preventivi</p>
                            <p className="text-4xl font-black text-slate-800 mt-1">{stats.preventivi}</p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-2xl">
                            📊
                        </div>
                    </div>
                    <Link to="/preventivi" className="text-green-600 text-sm font-semibold hover:text-green-800">
                        Gestisci →
                    </Link>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-purple-500">
                    <div className="flex justify-between items-start mb-3">
                        <div>
                            <p className="text-slate-500 text-sm font-semibold">Approvati</p>
                            <p className="text-4xl font-black text-slate-800 mt-1">{stats.preventiviApprovati}</p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-2xl">
                            ✅
                        </div>
                    </div>
                    <p className="text-purple-600 text-sm font-semibold">
                        {stats.preventivi > 0 ? `${((stats.preventiviApprovati / stats.preventivi) * 100).toFixed(1)}% tasso successo` : 'Nessun preventivo'}
                    </p>
                </div>
            </div>

            {/* Dashboard Superadmin Banner */}
            {isSuperadmin && (
                <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-2xl shadow-xl p-8 mb-10 text-white">
                    <div className="flex justify-between items-center">
                        <div>
                            <div className="flex items-center gap-3 mb-3">
                                <span className="text-4xl">👑</span>
                                <h2 className="text-3xl font-black">Dashboard Superadmin</h2>
                            </div>
                            <p className="text-purple-100 text-lg mb-4">
                                Visualizza statistiche complete, produzione per admin e collaboratori
                            </p>
                            <ul className="space-y-2 text-purple-100">
                                <li className="flex items-center gap-2">
                                    <span>✓</span>
                                    <span>Stats globali preventivi e provvigioni</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span>✓</span>
                                    <span>Produzione per ogni Admin e Collaboratore</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span>✓</span>
                                    <span>Dettaglio stati pratica e timeline</span>
                                </li>
                            </ul>
                        </div>
                        <Link
                            to="/dashboard-superadmin"
                            className="px-8 py-4 bg-white text-purple-600 font-black rounded-xl hover:bg-purple-50 transition-all shadow-lg text-lg"
                        >
                            Apri Dashboard →
                        </Link>
                    </div>
                </div>
            )}

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-black text-slate-800 mb-6">🚀 Azioni Rapide</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <button
                        onClick={() => navigate('/clienti')}
                        className="p-6 border-2 border-slate-200 rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-all text-left"
                    >
                        <div className="text-3xl mb-3">➕</div>
                        <h3 className="font-bold text-slate-800 mb-1">Nuovo Cliente</h3>
                        <p className="text-sm text-slate-500">Aggiungi un nuovo cliente al database</p>
                    </button>

                    <button
                        onClick={() => navigate('/preventivi')}
                        className="p-6 border-2 border-slate-200 rounded-xl hover:border-green-400 hover:bg-green-50 transition-all text-left"
                    >
                        <div className="text-3xl mb-3">📝</div>
                        <h3 className="font-bold text-slate-800 mb-1">Crea Preventivo</h3>
                        <p className="text-sm text-slate-500">Genera un nuovo preventivo</p>
                    </button>

                    <button
                        onClick={() => navigate('/ricerca')}
                        className="p-6 border-2 border-slate-200 rounded-xl hover:border-purple-400 hover:bg-purple-50 transition-all text-left"
                    >
                        <div className="text-3xl mb-3">🔍</div>
                        <h3 className="font-bold text-slate-800 mb-1">Cerca Cliente</h3>
                        <p className="text-sm text-slate-500">Trova un cliente per cognome</p>
                    </button>

                    {isAdmin && (
                        <button
                            onClick={() => navigate('/gestione-utenti')}
                            className="p-6 border-2 border-slate-200 rounded-xl hover:border-amber-400 hover:bg-amber-50 transition-all text-left"
                        >
                            <div className="text-3xl mb-3">👥</div>
                            <h3 className="font-bold text-slate-800 mb-1">Gestione Utenti</h3>
                            <p className="text-sm text-slate-500">Crea e gestisci collaboratori</p>
                        </button>
                    )}

                    <button
                        onClick={() => navigate('/preventivi')}
                        className="p-6 border-2 border-slate-200 rounded-xl hover:border-red-400 hover:bg-red-50 transition-all text-left"
                    >
                        <div className="text-3xl mb-3">📤</div>
                        <h3 className="font-bold text-slate-800 mb-1">Carica Documenti</h3>
                        <p className="text-sm text-slate-500">Upload documenti cliente</p>
                    </button>

                    {isSuperadmin && (
                        <button
                            onClick={() => navigate('/dashboard-superadmin')}
                            className="p-6 border-2 border-purple-300 bg-purple-50 rounded-xl hover:border-purple-400 hover:bg-purple-100 transition-all text-left"
                        >
                            <div className="text-3xl mb-3">📊</div>
                            <h3 className="font-bold text-purple-800 mb-1">Stats Produzione</h3>
                            <p className="text-sm text-purple-600">Dashboard superadmin completa</p>
                        </button>
                    )}
                </div>
            </div>

            {/* Info Ruolo */}
            <div className="mt-10 bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-black text-slate-800 mb-4">ℹ️ Il tuo Ruolo</h2>
                
                {ruolo === 'SUPERADMIN' && (
                    <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
                        <h3 className="font-bold text-purple-800 mb-2">👑 Superadmin</h3>
                        <ul className="space-y-2 text-purple-700">
                            <li>✓ Accesso completo a tutto il sistema</li>
                            <li>✓ Creazione Admin e Collaboratori</li>
                            <li>✓ Visualizzazione stats produzione globale</li>
                            <li>✓ Gestione stati pratiche con note</li>
                            <li>✓ Dashboard avanzata con dettagli per Admin/Collaboratori</li>
                        </ul>
                    </div>
                )}

                {ruolo === 'ADMIN' && (
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                        <h3 className="font-bold text-blue-800 mb-2">🔧 Admin</h3>
                        <ul className="space-y-2 text-blue-700">
                            <li>✓ Creazione Collaboratori assegnati a te</li>
                            <li>✓ Visualizzazione clienti dei tuoi collaboratori</li>
                            <li>✓ Gestione preventivi e stati pratica</li>
                            <li>✓ Inserimento tasso interesse e provvigioni</li>
                        </ul>
                    </div>
                )}

                {ruolo === 'COLLABORATORE' && (
                    <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                        <h3 className="font-bold text-green-800 mb-2">👤 Collaboratore</h3>
                        <ul className="space-y-2 text-green-700">
                            <li>✓ Creazione clienti e preventivi</li>
                            <li>✓ Caricamento documenti</li>
                            <li>✓ Visualizzazione solo dei tuoi clienti</li>
                            <li>✓ Notifiche email quando pratiche si aggiornano</li>
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;
