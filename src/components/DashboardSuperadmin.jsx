import { useState, useEffect } from 'react';
import axiosAuth from '../axiosAuth';

const DashboardSuperadmin = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [adminSelezionato, setAdminSelezionato] = useState(null);

    useEffect(() => {
        caricaStats();
    }, []);

    const caricaStats = async () => {
        setLoading(true);
        try {
            const res = await axiosAuth.get('/api/stats/superadmin');
            setStats(res.data);
        } catch (err) {
            console.error('Errore caricamento statistiche');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="p-6 bg-slate-50 min-h-screen flex items-center justify-center">
                <p className="text-slate-400 text-xl">Caricamento statistiche...</p>
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="p-6 bg-slate-50 min-h-screen flex items-center justify-center">
                <p className="text-red-500">Errore caricamento dati</p>
            </div>
        );
    }

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-4xl font-black text-slate-800 mb-2">📊 Dashboard Superadmin</h1>
                <p className="text-slate-500 text-lg">Panoramica completa produzione e statistiche</p>
            </div>

            {/* Stats Globali */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
                    <p className="text-blue-100 text-sm mb-1">Totale Preventivi</p>
                    <p className="text-4xl font-black">{stats.totalePreventivi}</p>
                </div>

                <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
                    <p className="text-purple-100 text-sm mb-1">Admin Attivi</p>
                    <p className="text-4xl font-black">{stats.totaleAdmin}</p>
                </div>

                <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-lg">
                    <p className="text-green-100 text-sm mb-1">Collaboratori</p>
                    <p className="text-4xl font-black">{stats.totaleCollaboratori}</p>
                </div>

                <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl p-6 text-white shadow-lg">
                    <p className="text-amber-100 text-sm mb-1">Provvigioni Erogate</p>
                    <p className="text-4xl font-black">€{stats.totaleProvvigioniErogate?.toFixed(2) || '0.00'}</p>
                </div>
            </div>

            {/* Stati Pratica */}
            <div className="bg-white rounded-2xl shadow-md p-8 mb-8">
                <h2 className="text-2xl font-black text-slate-800 mb-6">Stato Pratiche</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.entries(stats.preventiviPerStatoPratica || {}).map(([stato, count]) => (
                        <div key={stato} className="p-4 border-2 border-slate-200 rounded-xl">
                            <p className="text-xs text-slate-500 mb-1">{stato.replace('_', ' ')}</p>
                            <p className="text-3xl font-black text-slate-800">{count}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Produzione per Admin */}
            <div className="bg-white rounded-2xl shadow-md p-8">
                <h2 className="text-2xl font-black text-slate-800 mb-6">Produzione per Admin</h2>
                <div className="grid gap-6">
                    {stats.statsPerAdmin?.map(admin => (
                        <div key={admin.id} className="border-2 border-slate-200 rounded-xl p-6 hover:border-blue-400 transition-all">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-xl font-black text-slate-800">{admin.nome}</h3>
                                    <p className="text-sm text-slate-500">@{admin.username}</p>
                                </div>
                                <button
                                    onClick={() => setAdminSelezionato(adminSelezionato === admin.id ? null : admin.id)}
                                    className="px-4 py-2 bg-blue-500 text-white text-sm font-bold rounded-lg hover:bg-blue-600"
                                >
                                    {adminSelezionato === admin.id ? 'Nascondi' : 'Dettagli'}
                                </button>
                            </div>

                            <div className="grid grid-cols-5 gap-4 bg-slate-50 rounded-lg p-4">
                                <div>
                                    <p className="text-xs text-slate-500">Collaboratori</p>
                                    <p className="text-2xl font-black text-slate-800">{admin.numeroCollaboratori}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">Clienti</p>
                                    <p className="text-2xl font-black text-slate-800">{admin.numeroClienti}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">Preventivi</p>
                                    <p className="text-2xl font-black text-blue-600">{admin.numeroPreventivi}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">Approvati</p>
                                    <p className="text-2xl font-black text-green-600">{admin.preventiviApprovati}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">Provvigioni</p>
                                    <p className="text-2xl font-black text-purple-600">€{admin.provvigioniGenerate?.toFixed(2) || '0.00'}</p>
                                </div>
                            </div>

                            {/* Dettagli Collaboratori */}
                            {adminSelezionato === admin.id && admin.collaboratori?.length > 0 && (
                                <div className="mt-6 space-y-3">
                                    <h4 className="font-bold text-slate-700 mb-3">Collaboratori di {admin.nome}:</h4>
                                    {admin.collaboratori.map(collab => (
                                        <div key={collab.id} className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                            <div className="flex justify-between items-center mb-2">
                                                <div>
                                                    <p className="font-bold text-slate-800">{collab.nome}</p>
                                                    <p className="text-xs text-slate-500">@{collab.username}</p>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-3 gap-3 mt-3">
                                                <div className="bg-white rounded p-2">
                                                    <p className="text-xs text-slate-500">Preventivi</p>
                                                    <p className="text-lg font-bold text-blue-600">{collab.numeroPreventivi}</p>
                                                </div>
                                                <div className="bg-white rounded p-2">
                                                    <p className="text-xs text-slate-500">Approvati</p>
                                                    <p className="text-lg font-bold text-green-600">{collab.preventiviApprovati}</p>
                                                </div>
                                                <div className="bg-white rounded p-2">
                                                    <p className="text-xs text-slate-500">Provvigioni</p>
                                                    <p className="text-lg font-bold text-purple-600">€{collab.provvigioniGenerate?.toFixed(2) || '0.00'}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}

                    {stats.statsPerAdmin?.length === 0 && (
                        <div className="text-center py-10 text-slate-400">
                            <p className="text-xl">Nessun admin ancora</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DashboardSuperadmin;
