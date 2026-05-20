import { useState } from 'react';
import axiosAuth from '../axiosAuth';

const Ricerca = () => {
    const [cognome, setCognome] = useState('');
    const [risultati, setRisultati] = useState([]);
    const [loading, setLoading] = useState(false);
    const [cercato, setCercato] = useState(false);

    const cerca = async (e) => {
        e.preventDefault();
        if (cognome.trim().length < 2) {
            alert('Inserisci almeno 2 caratteri');
            return;
        }

        setLoading(true);
        setCercato(true);

        try {
            const res = await axiosAuth.get(`/api/clienti/cerca?cognome=${cognome}`);
            setRisultati(res.data);
        } catch (err) {
            alert('Errore durante la ricerca');
            setRisultati([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-black text-slate-800 mb-2">Ricerca Clienti</h1>
                    <p className="text-slate-500">Cerca i tuoi clienti per cognome</p>
                </div>

                {/* Form di ricerca */}
                <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
                    <form onSubmit={cerca} className="flex gap-3">
                        <input
                            type="text"
                            value={cognome}
                            onChange={e => setCognome(e.target.value)}
                            placeholder="Inserisci il cognome..."
                            className="flex-1 px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-8 py-3 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 transition-all disabled:opacity-50"
                        >
                            {loading ? '🔍 Ricerca...' : '🔍 Cerca'}
                        </button>
                    </form>
                </div>

                {/* Risultati */}
                {loading && (
                    <div className="text-center py-10">
                        <div className="inline-block animate-spin text-4xl">⏳</div>
                        <p className="text-slate-500 mt-3">Ricerca in corso...</p>
                    </div>
                )}

                {!loading && cercato && risultati.length === 0 && (
                    <div className="bg-white rounded-2xl shadow-md p-10 text-center">
                        <p className="text-5xl mb-3">🔍</p>
                        <p className="text-slate-600 font-semibold">Nessun risultato trovato</p>
                        <p className="text-slate-400 text-sm mt-1">
                            Prova con un altro cognome
                        </p>
                    </div>
                )}

                {!loading && risultati.length > 0 && (
                    <div>
                        <p className="text-slate-500 text-sm mb-4">
                            Trovati {risultati.length} risultati
                        </p>
                        <div className="grid gap-4">
                            {risultati.map(c => (
                                <div
                                    key={c.id}
                                    className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-all"
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="text-xl font-black text-slate-800">
                                                {c.nome} {c.cognome}
                                            </h3>
                                            <div className="mt-2 space-y-1">
                                                {c.telefono && (
                                                    <p className="text-slate-600 text-sm">
                                                        📞 {c.telefono}
                                                    </p>
                                                )}
                                                {c.email && (
                                                    <p className="text-slate-600 text-sm">
                                                        ✉️ {c.email}
                                                    </p>
                                                )}
                                                {c.codiceFiscale && (
                                                    <p className="text-slate-400 text-xs">
                                                        CF: {c.codiceFiscale}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <span
                                            className={`px-3 py-1 text-xs font-bold rounded-full ${
                                                c.statoChiamata === 'DA_CHIAMARE' ? 'bg-amber-100 text-amber-800' :
                                                c.statoChiamata === 'CHIAMATO' ? 'bg-blue-100 text-blue-800' :
                                                c.statoChiamata === 'IN_TRATTATIVA' ? 'bg-purple-100 text-purple-800' :
                                                'bg-green-100 text-green-800'
                                            }`}
                                        >
                                            {c.statoChiamata?.replace('_', ' ')}
                                        </span>
                                    </div>

                                    {c.indirizzo && (
                                        <div className="mt-3 pt-3 border-t border-slate-100">
                                            <p className="text-slate-500 text-sm">
                                                📍 {c.indirizzo}
                                            </p>
                                        </div>
                                    )}

                                    {c.note && (
                                        <div className="mt-3 p-3 bg-slate-50 rounded-lg">
                                            <p className="text-slate-600 text-sm">💬 {c.note}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Ricerca;
