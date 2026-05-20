import { useState, useEffect } from 'react';
import axiosAuth from '../axiosAuth';

export default function GestioneUtenti() {
    const [collaboratori, setCollaboratori] = useState([]);
    const [tuttiUtenti, setTuttiUtenti] = useState([]);
    const [utenteSelezionato, setUtenteSelezionato] = useState(null);
    const [mostraFormCollaboratore, setMostraFormCollaboratore] = useState(false);
    const [mostraFormAdmin, setMostraFormAdmin] = useState(false);
    const [loading, setLoading] = useState(true);

    const ruolo = localStorage.getItem('ruolo');
    const isSuperadmin = ruolo === 'SUPERADMIN';

    const [formCollab, setFormCollab] = useState({ username: '', password: '', nome: '', email: '' });
    const [formAdmin, setFormAdmin] = useState({ username: '', password: '', nome: '', email: '' });

    useEffect(() => { caricaDati(); }, []);

    const caricaDati = async () => {
        setLoading(true);
        try {
            const resCollab = await axiosAuth.get('/api/utenti/collaboratori');
            setCollaboratori(resCollab.data);
            if (isSuperadmin) {
                const resTutti = await axiosAuth.get('/api/utenti/tutti');
                setTuttiUtenti(resTutti.data);
            }
        } catch (err) {
            console.error('Errore caricamento utenti');
        } finally {
            setLoading(false);
        }
    };

    const apriScheda = async (id) => {
        try {
            const res = await axiosAuth.get('/api/utenti/' + id);
            setUtenteSelezionato(res.data);
        } catch (err) {
            alert('Errore caricamento scheda');
        }
    };

    const eliminaUtente = async (id, nome) => {
        if (!window.confirm('Eliminare ' + nome + '? Questa azione non e reversibile.')) return;
        try {
            await axiosAuth.delete('/api/utenti/' + id);
            alert('Utente eliminato!');
            setUtenteSelezionato(null);
            caricaDati();
        } catch (err) {
            alert(err.response?.data?.error || 'Errore eliminazione');
        }
    };

    const creaCollaboratore = async (e) => {
        e.preventDefault();
        try {
            await axiosAuth.post('/api/auth/crea-collaboratore', formCollab);
            alert('Collaboratore creato!');
            setFormCollab({ username: '', password: '', nome: '', email: '' });
            setMostraFormCollaboratore(false);
            caricaDati();
        } catch (err) { alert(err.response?.data?.error || 'Errore'); }
    };

    const creaAdmin = async (e) => {
        e.preventDefault();
        try {
            await axiosAuth.post('/api/auth/crea-admin', formAdmin);
            alert('Admin creato!');
            setFormAdmin({ username: '', password: '', nome: '', email: '' });
            setMostraFormAdmin(false);
            caricaDati();
        } catch (err) { alert(err.response?.data?.error || 'Errore'); }
    };

    const getRuoloColor = (r) => {
        if (r === 'SUPERADMIN') return 'bg-red-100 text-red-800';
        if (r === 'ADMIN') return 'bg-purple-100 text-purple-800';
        return 'bg-blue-100 text-blue-800';
    };

    const getRuoloBg = (r) => {
        if (r === 'SUPERADMIN') return 'bg-red-600';
        if (r === 'ADMIN') return 'bg-purple-600';
        return 'bg-blue-600';
    };

    const admins = tuttiUtenti.filter(u => u.ruolo === 'ADMIN');

    const CardUtente = ({ u, mostraElimina }) => (
        <div className="flex justify-between items-center p-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-all">
            <div className="flex items-center gap-3">
                <div className={"w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-lg " + getRuoloBg(u.ruolo)}>
                    {u.nome && u.nome[0]}
                </div>
                <div>
                    <p className="font-bold text-slate-800">{u.nome}</p>
                    <p className="text-sm text-slate-500">@{u.username} {u.email ? '· ' + u.email : ''}</p>
                    <div className="flex gap-3 mt-0.5">
                        <p className="text-xs text-blue-600 font-semibold">{u.numeroClienti} clienti</p>
                        {u.adminNome && <p className="text-xs text-slate-400">Admin: {u.adminNome}</p>}
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <span className={"px-2 py-0.5 text-xs font-bold rounded-full " + getRuoloColor(u.ruolo)}>{u.ruolo}</span>
                {u.ruolo !== 'SUPERADMIN' && (
                    <>
                        <button onClick={() => apriScheda(u.id)}
                            className="px-3 py-1.5 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700">
                            Scheda
                        </button>
                        {mostraElimina && (
                            <button onClick={() => eliminaUtente(u.id, u.nome)}
                                className="px-3 py-1.5 bg-red-500 text-white text-sm font-bold rounded-lg hover:bg-red-600">
                                Elimina
                            </button>
                        )}
                    </>
                )}
            </div>
        </div>
    );

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-800">Gestione Utenti</h1>
                    <p className="text-slate-500 mt-1">{isSuperadmin ? 'Pannello Superadmin' : 'I tuoi collaboratori'}</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={() => { setMostraFormCollaboratore(!mostraFormCollaboratore); setMostraFormAdmin(false); }}
                        className="px-5 py-2.5 bg-blue-600 text-white font-bold rounded-full hover:bg-blue-700 shadow transition-all">
                        {mostraFormCollaboratore ? 'Chiudi' : '+ Collaboratore'}
                    </button>
                    {isSuperadmin && (
                        <button onClick={() => { setMostraFormAdmin(!mostraFormAdmin); setMostraFormCollaboratore(false); }}
                            className="px-5 py-2.5 bg-purple-600 text-white font-bold rounded-full hover:bg-purple-700 shadow transition-all">
                            {mostraFormAdmin ? 'Chiudi' : '+ Admin'}
                        </button>
                    )}
                </div>
            </div>

            {/* Form Collaboratore */}
            {mostraFormCollaboratore && (
                <div className="bg-white rounded-2xl shadow-md p-8 mb-6">
                    <h2 className="text-xl font-black mb-5 text-slate-800">Nuovo Collaboratore</h2>
                    <form onSubmit={creaCollaboratore} className="grid grid-cols-2 gap-4">
                        {[['nome','Nome Completo','text',true],['email','Email','email',false],
                          ['username','Username','text',true],['password','Password','password',true]
                        ].map(([key, label, type, req]) => (
                            <div key={key}>
                                <label className="block text-sm font-semibold text-slate-600 mb-1">{label}{req ? ' *' : ''}</label>
                                <input type={type} value={formCollab[key]} required={req} minLength={type === 'password' ? 6 : undefined}
                                    onChange={e => setFormCollab({...formCollab, [key]: e.target.value})}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl" />
                            </div>
                        ))}
                        <div className="col-span-2 flex justify-end">
                            <button type="submit" className="px-8 py-3 bg-blue-600 text-white font-bold rounded-full hover:bg-blue-700 shadow">
                                Crea Collaboratore
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Form Admin */}
            {isSuperadmin && mostraFormAdmin && (
                <div className="bg-white rounded-2xl shadow-md p-8 mb-6">
                    <h2 className="text-xl font-black mb-5 text-slate-800">Nuovo Admin</h2>
                    <form onSubmit={creaAdmin} className="grid grid-cols-2 gap-4">
                        {[['nome','Nome Completo','text',true],['email','Email','email',false],
                          ['username','Username','text',true],['password','Password','password',true]
                        ].map(([key, label, type, req]) => (
                            <div key={key}>
                                <label className="block text-sm font-semibold text-slate-600 mb-1">{label}{req ? ' *' : ''}</label>
                                <input type={type} value={formAdmin[key]} required={req} minLength={type === 'password' ? 6 : undefined}
                                    onChange={e => setFormAdmin({...formAdmin, [key]: e.target.value})}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl" />
                            </div>
                        ))}
                        <div className="col-span-2 flex justify-end">
                            <button type="submit" className="px-8 py-3 bg-purple-600 text-white font-bold rounded-full hover:bg-purple-700 shadow">
                                Crea Admin
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Sezione Admin (solo SUPERADMIN) */}
            {isSuperadmin && admins.length > 0 && (
                <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
                    <h2 className="text-xl font-black text-slate-800 mb-4">Admin ({admins.length})</h2>
                    <div className="space-y-3">
                        {admins.map(u => <CardUtente key={u.id} u={u} mostraElimina={true} />)}
                    </div>
                </div>
            )}

            {/* Sezione Collaboratori */}
            <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
                <h2 className="text-xl font-black text-slate-800 mb-4">
                    {isSuperadmin ? 'Tutti i Collaboratori' : 'I tuoi Collaboratori'} ({collaboratori.length})
                </h2>
                {loading ? (
                    <p className="text-slate-400 text-center py-10">Caricamento...</p>
                ) : collaboratori.length === 0 ? (
                    <div className="text-center py-10 text-slate-400">
                        <p className="text-3xl mb-2">Nessun collaboratore ancora</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {collaboratori.map(u => <CardUtente key={u.id} u={u} mostraElimina={isSuperadmin} />)}
                    </div>
                )}
            </div>

            {/* Tutti gli utenti (solo SUPERADMIN) */}
            {isSuperadmin && (
                <div className="bg-white rounded-2xl shadow-md p-6">
                    <h2 className="text-xl font-black text-slate-800 mb-4">Tutti gli Utenti ({tuttiUtenti.length})</h2>
                    <div className="space-y-3">
                        {tuttiUtenti.map(u => <CardUtente key={u.id} u={u} mostraElimina={true} />)}
                    </div>
                </div>
            )}

            {/* Modal Scheda Utente */}
            {utenteSelezionato && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-screen overflow-y-auto">
                        {/* Header */}
                        <div className={"p-6 rounded-t-2xl " + getRuoloBg(utenteSelezionato.ruolo)}>
                            <div className="flex justify-between items-start">
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-white text-3xl font-black">
                                        {utenteSelezionato.nome && utenteSelezionato.nome[0]}
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black text-white">{utenteSelezionato.nome}</h2>
                                        <p className="text-white/80 text-sm">@{utenteSelezionato.username}</p>
                                        <span className="inline-block mt-1 px-3 py-0.5 bg-white/20 text-white text-xs font-bold rounded-full">
                                            {utenteSelezionato.ruolo}
                                        </span>
                                    </div>
                                </div>
                                <button onClick={() => setUtenteSelezionato(null)}
                                    className="text-white/80 hover:text-white text-2xl font-bold leading-none">x</button>
                            </div>
                        </div>

                        {/* Corpo */}
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-slate-50 rounded-xl p-4">
                                    <p className="text-xs text-slate-500 font-semibold mb-1">EMAIL</p>
                                    <p className="font-bold text-slate-800 break-all">{utenteSelezionato.email || '-'}</p>
                                </div>
                                <div className="bg-slate-50 rounded-xl p-4">
                                    <p className="text-xs text-slate-500 font-semibold mb-1">CLIENTI GESTITI</p>
                                    <p className="text-2xl font-black text-blue-600">{utenteSelezionato.numeroClienti}</p>
                                </div>
                                {utenteSelezionato.adminNome && (
                                    <div className="col-span-2 bg-purple-50 rounded-xl p-4">
                                        <p className="text-xs text-purple-600 font-semibold mb-1">ADMIN DI RIFERIMENTO</p>
                                        <p className="font-bold text-purple-800">{utenteSelezionato.adminNome} (@{utenteSelezionato.adminUsername})</p>
                                    </div>
                                )}
                            </div>

                            {/* Collaboratori dell'admin */}
                            {utenteSelezionato.collaboratori && utenteSelezionato.collaboratori.length > 0 && (
                                <div>
                                    <h3 className="font-black text-slate-800 mb-3">
                                        Suoi Collaboratori ({utenteSelezionato.collaboratori.length})
                                    </h3>
                                    <div className="space-y-2">
                                        {utenteSelezionato.collaboratori.map(c => (
                                            <div key={c.id} className="flex justify-between items-center p-3 bg-blue-50 rounded-xl border border-blue-200">
                                                <div>
                                                    <p className="font-bold text-slate-800 text-sm">{c.nome}</p>
                                                    <p className="text-xs text-slate-500">@{c.username} · {c.email}</p>
                                                </div>
                                                <p className="text-xs text-blue-600 font-bold">{c.numeroClienti} clienti</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Pulsante elimina */}
                            {isSuperadmin && utenteSelezionato.ruolo !== 'SUPERADMIN' && (
                                <div className="pt-4 border-t border-slate-200">
                                    <button onClick={() => eliminaUtente(utenteSelezionato.id, utenteSelezionato.nome)}
                                        className="w-full py-3 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 shadow transition-all">
                                        Elimina Utente
                                    </button>
                                    {utenteSelezionato.ruolo === 'ADMIN' && (
                                        <p className="text-xs text-slate-400 text-center mt-2">
                                            I collaboratori verranno disassegnati dall'admin
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
