import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosAuth from '../axiosAuth';

const TAB = { ANAGRAFICA: 0, PRATICA_IN_CORSO: 1, PREVENTIVI: 2, DOCUMENTI: 3, STORICO: 4, PRIVACY: 5 };

export default function SchedaCliente() {
    const { clienteId } = useParams();
    const navigate = useNavigate();
    const [scheda, setScheda] = useState(null);
    const [tab, setTab] = useState(TAB.ANAGRAFICA);
    const [loading, setLoading] = useState(true);
    const ruolo = localStorage.getItem('ruolo');
    const isAdmin = ruolo === 'ADMIN' || ruolo === 'SUPERADMIN';

    useEffect(() => { caricaScheda(); }, [clienteId]);

    const caricaScheda = async () => {
        setLoading(true);
        try {
            const res = await axiosAuth.get('/api/scheda-cliente/' + clienteId);
            setScheda(res.data);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    if (loading) return <div className="flex items-center justify-center min-h-screen"><p className="text-slate-400 text-xl">Caricamento...</p></div>;
    if (!scheda) return <div className="flex items-center justify-center min-h-screen"><p className="text-red-500">Errore caricamento scheda</p></div>;

    const a = scheda.anagrafica;
    const praticheInCorso = scheda.praticheInCorso || [];
    const alerts = scheda.alertsRinnovo || [];

    const tabs = [
        { label: '👤 Anagrafica', t: TAB.ANAGRAFICA },
        { label: `🔄 Pratica in Corso (${praticheInCorso.length})`, t: TAB.PRATICA_IN_CORSO },
        { label: `📊 Preventivi (${scheda.preventivi?.length || 0})`, t: TAB.PREVENTIVI },
        { label: `📄 Documenti (${(scheda.documentiCliente?.length || 0) + (scheda.documentiDaPreventivi?.reduce((s, g) => s + g.documenti.length, 0) || 0)})`, t: TAB.DOCUMENTI },
        { label: `📁 Storico (${scheda.storicoPratiche?.length || 0})`, t: TAB.STORICO },
        { label: '🔒 Privacy', t: TAB.PRIVACY },
    ];

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            {/* Header */}
            <div className="flex items-center gap-4 mb-5">
                <button onClick={() => navigate('/clienti')}
                    className="p-2 bg-white rounded-xl shadow hover:bg-slate-100 font-bold text-slate-600">← Clienti</button>
                <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow">
                    {a.nome?.[0]}{a.cognome?.[0]}
                </div>
                <div className="flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                        <h1 className="text-3xl font-black text-slate-800">{a.nome} {a.cognome}</h1>
                        <span className={'px-3 py-1 text-xs font-bold rounded-full border ' + (a.consensoPrivacy ? 'bg-green-100 text-green-700 border-green-300' : 'bg-red-100 text-red-700 border-red-300')}>
                            {a.consensoPrivacy ? '✓ Privacy OK' : '⚠ Privacy mancante'}
                        </span>
                        {alerts.length > 0 && (
                            <span className="px-3 py-1 text-xs font-black rounded-full bg-amber-100 text-amber-800 border border-amber-300 animate-pulse">
                                🔔 {alerts.length} RINNOVABILE
                            </span>
                        )}
                    </div>
                    <p className="text-slate-500 text-sm mt-0.5">{a.codiceFiscale} · {a.telefono}</p>
                </div>
                {/* Azioni rapide */}
                <div className="flex gap-2">
                    <button onClick={() => { setTab(TAB.PRATICA_IN_CORSO); }}
                        className="px-4 py-2 bg-purple-600 text-white text-sm font-bold rounded-xl hover:bg-purple-700">
                        + Pratica
                    </button>
                    <button onClick={() => navigate('/preventivi?clienteId=' + clienteId)}
                        className="px-4 py-2 bg-green-600 text-white text-sm font-bold rounded-xl hover:bg-green-700">
                        + Preventivo
                    </button>
                </div>
            </div>

            {/* Alert rinnovo banner */}
            {alerts.length > 0 && (
                <div className="mb-5 p-4 bg-amber-50 border-2 border-amber-400 rounded-2xl">
                    <h3 className="font-black text-amber-800 mb-2">🔔 Opportunità di Rinnovo!</h3>
                    {alerts.map((al, i) => (
                        <div key={i} className="flex items-center gap-3 text-sm text-amber-700">
                            <span className="w-2 h-2 bg-amber-500 rounded-full flex-shrink-0"></span>
                            <span><strong>{al.tipo?.replace(/_/g, ' ')}</strong> — {al.istituto || ''} — {al.percentualePagata}% rate pagate</span>
                        </div>
                    ))}
                </div>
            )}

            {/* Tabs */}
            <div className="flex gap-1 mb-5 bg-white rounded-2xl p-1.5 shadow-sm overflow-x-auto">
                {tabs.map(({ label, t }) => (
                    <button key={t} onClick={() => setTab(t)}
                        className={'flex-shrink-0 py-2 px-3 rounded-xl text-sm font-bold transition-all ' + (tab === t ? 'bg-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100')}>
                        {label}
                    </button>
                ))}
            </div>

            {/* ── TAB ANAGRAFICA ── */}
            {tab === TAB.ANAGRAFICA && (
                <div className="bg-white rounded-2xl shadow-md p-8">
                    <h2 className="text-xl font-black text-slate-800 mb-6">Dati Anagrafici</h2>
                    <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                        {[['Nome', a.nome], ['Cognome', a.cognome], ['Codice Fiscale', a.codiceFiscale],
                          ['Telefono', a.telefono], ['Email', a.email], ['Indirizzo', a.indirizzo],
                          ['Data di Nascita', a.dataNascita], ['Luogo di Nascita', a.luogoNascita],
                          ['Collaboratore', a.collaboratore], ['Stato', a.statoChiamata?.replace(/_/g, ' ')]
                        ].map(([label, val]) => (
                            <div key={label} className="border-b border-slate-100 pb-3">
                                <p className="text-xs text-slate-400 uppercase font-semibold mb-1">{label}</p>
                                <p className="text-slate-800 font-semibold">{val || '—'}</p>
                            </div>
                        ))}
                    </div>
                    {a.note && <div className="mt-5 p-4 bg-yellow-50 border border-yellow-200 rounded-xl"><p className="text-xs text-yellow-700 font-bold mb-1">NOTE</p><p className="text-yellow-800">{a.note}</p></div>}
                </div>
            )}

            {/* ── TAB PRATICA IN CORSO ── */}
            {tab === TAB.PRATICA_IN_CORSO && (
                <PraticaInCorsoTab
                    clienteId={clienteId}
                    pratiche={praticheInCorso}
                    alerts={alerts}
                    onRefresh={caricaScheda}
                />
            )}

            {/* ── TAB PREVENTIVI ── */}
            {tab === TAB.PREVENTIVI && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-black text-slate-800">Preventivi</h2>
                        <button onClick={() => navigate('/preventivi?clienteId=' + clienteId)}
                            className="px-5 py-2 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 shadow">
                            + Nuovo Preventivo
                        </button>
                    </div>
                    {(!scheda.preventivi || scheda.preventivi.length === 0) ? (
                        <div className="text-center py-20 text-slate-400">
                            <p className="text-5xl mb-3">📊</p>
                            <p>Nessun preventivo ancora.</p>
                            <p className="text-sm mt-1">Prima inserisci la pratica in corso, poi crea il preventivo per il rinnovo.</p>
                        </div>
                    ) : scheda.preventivi.map(p => (
                        <div key={p.id} className="bg-white rounded-xl shadow-sm p-6">
                            <div className="flex justify-between items-start mb-3">
                                <h3 className="font-black text-slate-800 text-lg">{p.descrizione}</h3>
                                <div className="flex gap-2">
                                    <span className="px-2 py-1 text-xs font-bold rounded-full bg-blue-100 text-blue-800">{p.statoPreventivo?.replace(/_/g, ' ')}</span>
                                    <span className="px-2 py-1 text-xs font-bold rounded-full bg-purple-100 text-purple-800">{p.statoPratica?.replace(/_/g, ' ')}</span>
                                </div>
                            </div>
                            <div className="grid grid-cols-4 gap-4 bg-slate-50 rounded-xl p-4">
                                <div><p className="text-xs text-slate-500">Importo</p><p className="font-bold">€ {p.importoTotale}</p></div>
                                <div><p className="text-xs text-slate-500">Montante</p><p className="font-bold text-blue-600">€ {p.montante}</p></div>
                                <div><p className="text-xs text-slate-500">Rata</p><p className="font-bold text-green-600">€ {p.importoRata}</p></div>
                                {p.importoProvvigione && isAdmin && (
                                    <div><p className="text-xs text-slate-500">Provvigione</p><p className="font-bold text-purple-600">€ {p.importoProvvigione}</p></div>
                                )}
                            </div>
                            {p.note && <div className="mt-3 p-2 bg-yellow-50 rounded text-sm text-yellow-800">📝 {p.note}</div>}
                            <p className="text-xs text-slate-400 mt-2">📎 {p.numeroDocumenti} documenti allegati</p>
                        </div>
                    ))}
                </div>
            )}

            {/* ── TAB DOCUMENTI ── */}
            {tab === TAB.DOCUMENTI && (
                <DocumentiTab clienteId={clienteId} scheda={scheda} onRefresh={caricaScheda} />
            )}

            {/* ── TAB STORICO ── */}
            {tab === TAB.STORICO && (
                <StoricoTab clienteId={clienteId} pratiche={scheda.storicoPratiche || []} isAdmin={isAdmin} onRefresh={caricaScheda} />
            )}

            {/* ── TAB PRIVACY ── */}
            {tab === TAB.PRIVACY && (
                <PrivacyTab
                    clienteId={clienteId}
                    scheda={scheda}
                    onRefresh={caricaScheda}
                    nomeCliente={a.nome + ' ' + a.cognome}
                    isAdmin={isAdmin}
                />
            )}
        </div>
    );
}

// ────────────────────────────────────────────────────────────────
// TAB: PRATICA IN CORSO
// ────────────────────────────────────────────────────────────────
function PraticaInCorsoTab({ clienteId, pratiche, alerts, onRefresh }) {
    const [mostraForm, setMostraForm] = useState(pratiche.length === 0);
    const [praticaInModifica, setPraticaInModifica] = useState(null);
    const formVuoto = {
        tipoProdotto: 'CESSIONE_DEL_QUINTO', importoFinanziato: '',
        importoRata: '', numeroRateTotali: '', numeroRatePagate: '0',
        tassoInteresse: '', istitutoErogante: '', dataInizio: '', dataFine: '', note: ''
    };
    const [form, setForm] = useState(formVuoto);

    const pct = form.numeroRateTotali && form.numeroRatePagate
        ? ((parseInt(form.numeroRatePagate) / parseInt(form.numeroRateTotali)) * 100).toFixed(1)
        : null;
    const isRinnovabile = pct >= 40 && (form.tipoProdotto === 'CESSIONE_DEL_QUINTO' || form.tipoProdotto === 'PRESTITO_CON_DELEGA');

    const apriModifica = (pr) => {
        setPraticaInModifica(pr);
        setForm({
            tipoProdotto: pr.tipoProdotto || 'CESSIONE_DEL_QUINTO',
            importoFinanziato: pr.importoFinanziato || '',
            importoRata: pr.importoRata || '',
            numeroRateTotali: pr.numeroRateTotali || '',
            numeroRatePagate: pr.numeroRatePagate || '0',
            tassoInteresse: pr.tassoInteresse || '',
            istitutoErogante: pr.istitutoErogante || '',
            dataInizio: pr.dataInizio || '',
            dataFine: pr.dataFine || '',
            note: pr.note || ''
        });
        setMostraForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const annullaForm = () => {
        setPraticaInModifica(null);
        setForm(formVuoto);
        setMostraForm(false);
    };

    const salva = async (e) => {
        e.preventDefault();
        try {
            if (praticaInModifica) {
                // MODIFICA pratica esistente
                await axiosAuth.put('/api/scheda-cliente/' + clienteId + '/pratica/' + praticaInModifica.id, form);
                alert('Pratica aggiornata con successo!');
                annullaForm();
            } else {
                // NUOVA pratica
                const res = await axiosAuth.post('/api/scheda-cliente/' + clienteId + '/pratica-in-corso', form);
                if (res.data.isRinnovabile) {
                    alert('Pratica inserita!\nATTENZIONE: gia rinnovabile al ' + res.data.percentualePagata.toFixed(1) + '%! Email inviata al collaboratore.');
                } else {
                    alert('Pratica in corso inserita! Il sistema monitora il raggiungimento del 40% per il rinnovo.');
                }
                setMostraForm(false);
            }
            onRefresh();
        } catch (e) { alert('Errore: ' + (e.response?.data?.error || e.message)); }
    };

    return (
        <div className="space-y-6">
            {/* Pratiche in corso esistenti */}
            {pratiche.length > 0 && pratiche.map(pr => (
                <div key={pr.id} className={'bg-white rounded-2xl shadow-md p-6 ' + (pr.isRinnovabile ? 'border-2 border-amber-400' : 'border border-slate-200')}>
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-black text-slate-800 text-xl">{pr.tipoProdotto?.replace(/_/g, ' ')}</h3>
                                {pr.isRinnovabile && (
                                    <span className="px-3 py-1 bg-amber-100 text-amber-800 text-sm font-black rounded-full border border-amber-300 animate-pulse">
                                        🔔 RINNOVABILE ORA!
                                    </span>
                                )}
                            </div>
                            <p className="text-slate-500">{pr.istitutoErogante || 'Istituto non specificato'}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded-full">IN CORSO</span>
                            <button onClick={() => apriModifica(pr)}
                                className="px-4 py-1.5 bg-amber-500 text-white text-sm font-bold rounded-lg hover:bg-amber-600 transition-all">
                                ✏️ Modifica
                            </button>
                        </div>
                    </div>

                    {/* Dati finanziamento */}
                    <div className="grid grid-cols-4 gap-4 bg-slate-50 rounded-xl p-4 mb-4">
                        <div>
                            <p className="text-xs text-slate-500 mb-1">Importo Finanziato</p>
                            <p className="text-xl font-black text-slate-800">€ {pr.importoFinanziato}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 mb-1">Rata Mensile</p>
                            <p className="text-xl font-black text-green-600">€ {pr.importoRata || '—'}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 mb-1">Rate Pagate</p>
                            <p className="text-xl font-black text-blue-600">{pr.numeroRatePagate} / {pr.numeroRateTotali}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 mb-1">Tasso</p>
                            <p className="text-xl font-black text-slate-800">{pr.tassoInteresse ? pr.tassoInteresse + '%' : '—'}</p>
                        </div>
                    </div>

                    {/* Barra avanzamento */}
                    <div className="mb-4">
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-slate-500 font-semibold">Avanzamento pagamenti</span>
                            <span className={'font-black text-lg ' + (pr.isRinnovabile ? 'text-amber-600' : 'text-blue-600')}>
                                {pr.percentualePagata}%
                            </span>
                        </div>
                        <div className="h-5 bg-slate-200 rounded-full overflow-hidden">
                            <div className={'h-full rounded-full transition-all ' + (pr.isRinnovabile ? 'bg-gradient-to-r from-amber-400 to-amber-500' : 'bg-gradient-to-r from-blue-400 to-blue-600')}
                                style={{ width: Math.min(pr.percentualePagata, 100) + '%' }} />
                        </div>
                        {/* Soglia 40% marker */}
                        <div className="relative h-3">
                            <div className="absolute top-0 h-3 w-0.5 bg-red-500" style={{ left: '40%' }}>
                                <span className="absolute -top-5 -translate-x-1/2 text-xs text-red-500 font-bold">40%</span>
                            </div>
                        </div>
                        {pr.isRinnovabile ? (
                            <p className="text-amber-600 font-black text-sm mt-2">✓ Soglia raggiunta — proponi il rinnovo al cliente!</p>
                        ) : (
                            <p className="text-slate-500 text-xs mt-2">
                                Mancano {Math.max(0, Math.ceil(pr.numeroRateTotali * 0.4) - pr.numeroRatePagate)} rate al 40% · Il sistema invierà una notifica automatica
                            </p>
                        )}
                    </div>

                    {/* Date */}
                    <div className="flex gap-6 text-sm text-slate-500 border-t border-slate-100 pt-3">
                        <span>📅 Inizio: <strong className="text-slate-700">{pr.dataInizio || '—'}</strong></span>
                        <span>🏁 Fine prevista: <strong className="text-slate-700">{pr.dataFine || '—'}</strong></span>
                    </div>
                </div>
            ))}

            {/* Form inserimento / modifica pratica in corso */}
            {(mostraForm || pratiche.length === 0) && (
                <div className="bg-white rounded-2xl shadow-md p-8">
                    <div className="flex justify-between items-center mb-2">
                        <h2 className="text-xl font-black text-slate-800">
                            {praticaInModifica ? '✏️ Modifica Pratica in Corso' : pratiche.length === 0 ? 'Inserisci Pratica in Corso' : '+ Aggiungi Altra Pratica'}
                        </h2>
                        {praticaInModifica && (
                            <span className="px-3 py-1 bg-amber-100 text-amber-800 text-sm font-bold rounded-full">Modalità Modifica</span>
                        )}
                    </div>
                    <p className="text-slate-500 text-sm mb-6">
                        {praticaInModifica
                            ? 'Modifica i dati della pratica in corso. I calcoli verranno aggiornati automaticamente.'
                            : 'Inserisci il finanziamento attivo del cliente. Il sistema calcolerà automaticamente quando raggiunge il 40% e invierà una notifica per il rinnovo.'}
                    </p>

                    <form onSubmit={salva} className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="text-sm font-semibold text-slate-600 mb-1 block">Tipo Prodotto *</label>
                            <select value={form.tipoProdotto} onChange={e => setForm({...form, tipoProdotto: e.target.value})}
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl bg-slate-50 text-slate-800 font-semibold">
                                <option value="CESSIONE_DEL_QUINTO">Cessione del Quinto</option>
                                <option value="PRESTITO_CON_DELEGA">Prestito con Delega</option>
                                <option value="PRESTITO_PERSONALE">Prestito Personale</option>
                                <option value="MUTUO">Mutuo</option>
                                <option value="ALTRO">Altro</option>
                            </select>
                            {(form.tipoProdotto === 'CESSIONE_DEL_QUINTO' || form.tipoProdotto === 'PRESTITO_CON_DELEGA') && (
                                <p className="text-xs text-purple-600 mt-1 font-semibold">✓ Prodotto rinnovabile — notifica automatica al 40%</p>
                            )}
                        </div>

                        <div>
                            <label className="text-sm font-semibold text-slate-600 mb-1 block">Istituto Finanziario *</label>
                            <input type="text" required value={form.istitutoErogante} placeholder="Es. Findomestic, BNL, Compass..."
                                onChange={e => setForm({...form, istitutoErogante: e.target.value})}
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl" />
                        </div>

                        <div>
                            <label className="text-sm font-semibold text-slate-600 mb-1 block">Importo Finanziato (€) *</label>
                            <input type="number" step="0.01" required value={form.importoFinanziato}
                                onChange={e => setForm({...form, importoFinanziato: e.target.value})}
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl" placeholder="Es. 20000" />
                        </div>

                        <div>
                            <label className="text-sm font-semibold text-slate-600 mb-1 block">Importo Rata Mensile (€)</label>
                            <input type="number" step="0.01" value={form.importoRata}
                                onChange={e => setForm({...form, importoRata: e.target.value})}
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl" placeholder="Es. 350" />
                        </div>

                        <div>
                            <label className="text-sm font-semibold text-slate-600 mb-1 block">Tasso Interesse (% annuo)</label>
                            <input type="number" step="0.01" value={form.tassoInteresse}
                                onChange={e => setForm({...form, tassoInteresse: e.target.value})}
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl" placeholder="Es. 5.5" />
                        </div>

                        <div>
                            <label className="text-sm font-semibold text-slate-600 mb-1 block">Numero Rate Totali *</label>
                            <input type="number" required value={form.numeroRateTotali}
                                onChange={e => setForm({...form, numeroRateTotali: e.target.value})}
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl" placeholder="Es. 120" />
                        </div>

                        <div>
                            <label className="text-sm font-semibold text-slate-600 mb-1 block">Rate Già Pagate *</label>
                            <input type="number" required value={form.numeroRatePagate}
                                onChange={e => setForm({...form, numeroRatePagate: e.target.value})}
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl" placeholder="Es. 24" />
                        </div>

                        <div>
                            <label className="text-sm font-semibold text-slate-600 mb-1 block">Data Inizio</label>
                            <input type="date" value={form.dataInizio}
                                onChange={e => setForm({...form, dataInizio: e.target.value})}
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl" />
                        </div>

                        <div>
                            <label className="text-sm font-semibold text-slate-600 mb-1 block">Data Fine Prevista</label>
                            <input type="date" value={form.dataFine}
                                onChange={e => setForm({...form, dataFine: e.target.value})}
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl" />
                        </div>

                        <div className="col-span-2">
                            <label className="text-sm font-semibold text-slate-600 mb-1 block">Note</label>
                            <textarea value={form.note} rows="2"
                                onChange={e => setForm({...form, note: e.target.value})}
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl" />
                        </div>

                        {/* Anteprima avanzamento */}
                        {pct !== null && (
                            <div className="col-span-2 p-4 rounded-xl border-2 bg-slate-50 border-slate-200">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="font-semibold text-slate-700">Avanzamento attuale</span>
                                    <span className={'font-black text-xl ' + (isRinnovabile ? 'text-amber-600' : 'text-blue-600')}>{pct}%</span>
                                </div>
                                <div className="h-4 bg-slate-200 rounded-full overflow-hidden mb-2">
                                    <div className={'h-full rounded-full ' + (isRinnovabile ? 'bg-amber-400' : 'bg-blue-500')}
                                        style={{ width: Math.min(pct, 100) + '%' }} />
                                </div>
                                {isRinnovabile ? (
                                    <div className="p-3 bg-amber-50 border border-amber-300 rounded-lg">
                                        <p className="text-amber-700 font-black text-sm">🔔 ATTENZIONE: questa pratica è già rinnovabile! Verrà inviata email di notifica.</p>
                                    </div>
                                ) : (
                                    <p className="text-slate-500 text-sm">
                                        {form.tipoProdotto === 'CESSIONE_DEL_QUINTO' || form.tipoProdotto === 'PRESTITO_CON_DELEGA'
                                            ? 'Notifica automatica quando raggiunge il 40%'
                                            : 'Prodotto non rinnovabile automaticamente'}
                                    </p>
                                )}
                            </div>
                        )}

                        <div className="col-span-2 flex gap-3 justify-end">
                            {(pratiche.length > 0 || praticaInModifica) && (
                                <button type="button" onClick={annullaForm}
                                    className="px-6 py-3 bg-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-300">Annulla</button>
                            )}
                            <button type="submit"
                                className={'px-8 py-3 text-white font-bold rounded-xl shadow-lg ' + (praticaInModifica ? 'bg-amber-600 hover:bg-amber-700' : 'bg-purple-600 hover:bg-purple-700')}>
                                {praticaInModifica ? '💾 Salva Modifiche' : 'Salva Pratica in Corso'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {pratiche.length > 0 && !mostraForm && (
                <button onClick={() => setMostraForm(true)}
                    className="w-full py-3 border-2 border-dashed border-purple-300 text-purple-600 font-bold rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all">
                    + Aggiungi Altra Pratica in Corso
                </button>
            )}
        </div>
    );
}

// ────────────────────────────────────────────────────────────────
// TAB: DOCUMENTI
// ────────────────────────────────────────────────────────────────
function DocumentiTab({ clienteId, scheda, onRefresh }) {
    const [tipo, setTipo] = useState('CARTA_IDENTITA_FRONTE');
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);

    const docCliente = scheda.documentiCliente || [];
    const docDaPreventivi = scheda.documentiDaPreventivi || [];

    const identita = docCliente.filter(d => d.categoria === 'IDENTITA');
    const reddito = docCliente.filter(d => d.categoria === 'REDDITO');
    const altri = docCliente.filter(d => d.categoria === 'ALTRO');

    const carica = async () => {
        if (!file) { alert('Seleziona un file'); return; }
        setLoading(true);
        const fd = new FormData();
        fd.append('file', file);
        fd.append('tipo', tipo);
        try {
            await axiosAuth.post('/api/scheda-cliente/' + clienteId + '/documenti', fd, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert('Documento caricato!');
            setFile(null);
            onRefresh();
        } catch (e) { alert('Errore caricamento'); }
        finally { setLoading(false); }
    };

    const DocCard = ({ d }) => (
        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 hover:border-blue-300 transition-all">
            <span className="text-3xl">{d.nomeFile?.endsWith('.pdf') ? '📕' : '🖼️'}</span>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-800 truncate">{d.tipo?.replace(/_/g, ' ')}</p>
                <p className="text-xs text-slate-500 truncate">{d.nomeFile}</p>
                <p className="text-xs text-slate-400">{d.dataCaricamento ? new Date(d.dataCaricamento).toLocaleDateString('it-IT') : ''} {d.caricatoDa ? '· ' + d.caricatoDa : ''}</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Upload diretto */}
            <div className="bg-white rounded-2xl shadow-md p-6">
                <h2 className="text-xl font-black text-slate-800 mb-5">Carica Documento del Cliente</h2>
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <label className="text-sm font-semibold text-slate-600 mb-1 block">Tipo Documento</label>
                        <select value={tipo} onChange={e => setTipo(e.target.value)}
                            className="w-full px-4 py-3 border border-slate-300 rounded-xl bg-slate-50">
                            <optgroup label="Documenti Identità">
                                <option value="CARTA_IDENTITA_FRONTE">Carta Identità (Fronte)</option>
                                <option value="CARTA_IDENTITA_RETRO">Carta Identità (Retro)</option>
                                <option value="PATENTE_FRONTE">Patente (Fronte)</option>
                                <option value="PATENTE_RETRO">Patente (Retro)</option>
                                <option value="PASSAPORTO">Passaporto</option>
                            </optgroup>
                            <optgroup label="Documenti Reddito">
                                <option value="BUSTA_PAGA">Busta Paga</option>
                                <option value="CEDOLINO_PENSIONE">Cedolino Pensione</option>
                                <option value="CUD">CUD</option>
                                <option value="UNICO">UNICO</option>
                            </optgroup>
                            <option value="ALTRO">Altro</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-sm font-semibold text-slate-600 mb-1 block">File (PDF, JPG, JPEG)</label>
                        <input type="file" accept=".pdf,.jpg,.jpeg"
                            onChange={e => setFile(e.target.files[0])}
                            className="w-full px-4 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-sm" />
                    </div>
                </div>
                <button onClick={carica} disabled={loading || !file}
                    className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 disabled:opacity-50 shadow transition-all">
                    {loading ? 'Caricamento...' : '📤 Carica Documento'}
                </button>
            </div>

            {/* Documenti del cliente - Identità */}
            {identita.length > 0 && (
                <div className="bg-white rounded-2xl shadow-md p-6">
                    <h3 className="font-black text-slate-800 mb-4">🪪 Documenti di Identità ({identita.length})</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {identita.map(d => <DocCard key={d.id} d={d} />)}
                    </div>
                </div>
            )}

            {/* Reddito */}
            {reddito.length > 0 && (
                <div className="bg-white rounded-2xl shadow-md p-6">
                    <h3 className="font-black text-slate-800 mb-4">💼 Documenti di Reddito ({reddito.length})</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {reddito.map(d => <DocCard key={d.id} d={d} />)}
                    </div>
                </div>
            )}

            {/* Altri */}
            {altri.length > 0 && (
                <div className="bg-white rounded-2xl shadow-md p-6">
                    <h3 className="font-black text-slate-800 mb-4">📎 Altri Documenti ({altri.length})</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {altri.map(d => <DocCard key={d.id} d={d} />)}
                    </div>
                </div>
            )}

            {/* Documenti dai preventivi */}
            {docDaPreventivi.length > 0 && (
                <div className="bg-white rounded-2xl shadow-md p-6">
                    <h3 className="font-black text-slate-800 mb-4">📊 Documenti dai Preventivi</h3>
                    {docDaPreventivi.map(g => (
                        <div key={g.preventivoId} className="mb-4">
                            <p className="text-sm font-semibold text-slate-600 mb-2 pb-1 border-b border-slate-100">
                                Preventivo: {g.preventivoDescrizione}
                            </p>
                            <div className="grid grid-cols-2 gap-3">
                                {g.documenti.map(d => <DocCard key={d.id} d={d} />)}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {docCliente.length === 0 && docDaPreventivi.length === 0 && (
                <div className="text-center py-20 text-slate-400 bg-white rounded-2xl">
                    <p className="text-5xl mb-3">📄</p>
                    <p className="text-lg font-semibold">Nessun documento ancora</p>
                    <p className="text-sm mt-1">Usa il modulo sopra per caricare i documenti del cliente</p>
                </div>
            )}
        </div>
    );
}

// ────────────────────────────────────────────────────────────────
// TAB: STORICO PRATICHE
// ────────────────────────────────────────────────────────────────
function StoricoTab({ clienteId, pratiche, isAdmin, onRefresh }) {
    const [mostraForm, setMostraForm] = useState(false);
    const [praticaInModifica, setPraticaInModifica] = useState(null);
    const formVuoto = {
        tipoProdotto: 'CESSIONE_DEL_QUINTO', importoFinanziato: '', importoRata: '',
        numeroRateTotali: '', numeroRatePagate: '', tassoInteresse: '',
        istitutoErogante: '', dataInizio: '', dataFine: '', dataLiquidazione: '',
        provvigioneIncassata: '', stato: 'LIQUIDATA', note: ''
    };
    const [form, setForm] = useState(formVuoto);

    const apriModifica = (pr) => {
        setPraticaInModifica(pr);
        setForm({
            tipoProdotto: pr.tipoProdotto || 'CESSIONE_DEL_QUINTO',
            importoFinanziato: pr.importoFinanziato || '',
            importoRata: pr.importoRata || '',
            numeroRateTotali: pr.numeroRateTotali || '',
            numeroRatePagate: pr.numeroRatePagate || '',
            tassoInteresse: pr.tassoInteresse || '',
            istitutoErogante: pr.istitutoErogante || '',
            dataInizio: pr.dataInizio || '',
            dataFine: pr.dataFine || '',
            dataLiquidazione: pr.dataLiquidazione || '',
            provvigioneIncassata: pr.provvigioneIncassata || '',
            stato: pr.stato || 'LIQUIDATA',
            note: pr.note || ''
        });
        setMostraForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const annullaForm = () => {
        setPraticaInModifica(null);
        setForm(formVuoto);
        setMostraForm(false);
    };

    const salva = async (e) => {
        e.preventDefault();
        try {
            if (praticaInModifica) {
                await axiosAuth.put('/api/scheda-cliente/' + clienteId + '/pratica/' + praticaInModifica.id, form);
                alert('Pratica storica aggiornata!');
            } else {
                await axiosAuth.post('/api/scheda-cliente/' + clienteId + '/pratica', form);
                alert('Pratica storica inserita!');
            }
            annullaForm();
            onRefresh();
        } catch (e) { alert('Errore: ' + (e.response?.data?.error || e.message)); }
    };

    const campi = [
        ['importoFinanziato', 'Importo (€)', 'number'],
        ['importoRata', 'Rata (€)', 'number'],
        ['numeroRateTotali', 'Rate Totali', 'number'],
        ['numeroRatePagate', 'Rate Pagate', 'number'],
        ['istitutoErogante', 'Istituto', 'text'],
        ['tassoInteresse', 'Tasso (%)', 'number'],
        ['dataInizio', 'Data Inizio', 'date'],
        ['dataFine', 'Data Fine', 'date'],
        ['dataLiquidazione', 'Data Liquidazione', 'date'],
    ];

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-black text-slate-800">Storico Pratiche</h2>
                <button onClick={() => { annullaForm(); setMostraForm(!mostraForm); }}
                    className="px-5 py-2 bg-slate-700 text-white font-bold rounded-xl hover:bg-slate-800 shadow">
                    {mostraForm ? '✕ Chiudi' : '+ Aggiungi Storico'}
                </button>
            </div>

            {mostraForm && (
                <div className="bg-white rounded-2xl shadow-md p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-black text-slate-800">
                            {praticaInModifica ? '✏️ Modifica Pratica Storica' : 'Inserisci Pratica Storica'}
                        </h3>
                        {praticaInModifica && (
                            <span className="px-3 py-1 bg-amber-100 text-amber-800 text-sm font-bold rounded-full">Modalità Modifica</span>
                        )}
                    </div>
                    <form onSubmit={salva} className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="text-sm font-semibold text-slate-600 mb-1 block">Tipo Prodotto</label>
                            <select value={form.tipoProdotto} onChange={e => setForm({...form, tipoProdotto: e.target.value})}
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl">
                                <option value="CESSIONE_DEL_QUINTO">Cessione del Quinto</option>
                                <option value="PRESTITO_CON_DELEGA">Prestito con Delega</option>
                                <option value="PRESTITO_PERSONALE">Prestito Personale</option>
                                <option value="MUTUO">Mutuo</option>
                                <option value="ALTRO">Altro</option>
                            </select>
                        </div>
                        {campi.map(([key, label, type]) => (
                            <div key={key}>
                                <label className="text-sm font-semibold text-slate-600 mb-1 block">{label}</label>
                                <input type={type} step={type === 'number' ? '0.01' : undefined} value={form[key]}
                                    onChange={e => setForm({...form, [key]: e.target.value})}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl" />
                            </div>
                        ))}
                        {isAdmin && (
                            <div>
                                <label className="text-sm font-semibold text-slate-600 mb-1 block">Provvigione Incassata (€) 🔒</label>
                                <input type="number" step="0.01" value={form.provvigioneIncassata}
                                    onChange={e => setForm({...form, provvigioneIncassata: e.target.value})}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl bg-purple-50" />
                            </div>
                        )}
                        <div>
                            <label className="text-sm font-semibold text-slate-600 mb-1 block">Stato</label>
                            <select value={form.stato} onChange={e => setForm({...form, stato: e.target.value})}
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl">
                                <option value="LIQUIDATA">Liquidata</option>
                                <option value="RINNOVATA">Rinnovata</option>
                                <option value="ESTINTA_ANTICIPATAMENTE">Estinta Anticipatamente</option>
                            </select>
                        </div>
                        <div className="col-span-2">
                            <label className="text-sm font-semibold text-slate-600 mb-1 block">Note</label>
                            <textarea value={form.note} rows="2" onChange={e => setForm({...form, note: e.target.value})}
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl" />
                        </div>
                        <div className="col-span-2 flex gap-3 justify-end">
                            <button type="button" onClick={annullaForm}
                                className="px-6 py-3 bg-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-300">Annulla</button>
                            <button type="submit"
                                className={'px-6 py-3 text-white font-bold rounded-xl shadow ' + (praticaInModifica ? 'bg-amber-600 hover:bg-amber-700' : 'bg-slate-700 hover:bg-slate-800')}>
                                {praticaInModifica ? '💾 Salva Modifiche' : 'Salva Storico'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {pratiche.length === 0 ? (
                <div className="text-center py-16 text-slate-400 bg-white rounded-2xl">
                    <p className="text-4xl mb-2">📁</p><p>Nessuna pratica storica</p>
                </div>
            ) : pratiche.map(pr => (
                <div key={pr.id} className="bg-white rounded-xl shadow-sm p-5">
                    <div className="flex justify-between items-start mb-3">
                        <div>
                            <h3 className="font-black text-slate-800">{pr.tipoProdotto?.replace(/_/g, ' ')}</h3>
                            <p className="text-slate-500 text-sm">{pr.istitutoErogante || '—'}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className={'px-3 py-1 text-xs font-bold rounded-full ' + (pr.stato === 'LIQUIDATA' ? 'bg-gray-100 text-gray-700' : pr.stato === 'RINNOVATA' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
                                {pr.stato?.replace(/_/g, ' ')}
                            </span>
                            <button onClick={() => apriModifica(pr)}
                                className="px-3 py-1.5 bg-amber-500 text-white text-sm font-bold rounded-lg hover:bg-amber-600 transition-all">
                                ✏️ Modifica
                            </button>
                        </div>
                    </div>
                    <div className="grid grid-cols-4 gap-3 bg-slate-50 rounded-lg p-3 text-sm">
                        <div><p className="text-xs text-slate-500">Importo</p><p className="font-bold">€ {pr.importoFinanziato}</p></div>
                        <div><p className="text-xs text-slate-500">Rata</p><p className="font-bold">€ {pr.importoRata || '—'}</p></div>
                        <div><p className="text-xs text-slate-500">Rate</p><p className="font-bold">{pr.numeroRatePagate}/{pr.numeroRateTotali}</p></div>
                        {isAdmin && pr.provvigioneIncassata && <div><p className="text-xs text-slate-500">Provvigione</p><p className="font-bold text-purple-600">€ {pr.provvigioneIncassata}</p></div>}
                    </div>
                    <div className="flex gap-4 text-xs text-slate-400 mt-3">
                        <span>Inizio: {pr.dataInizio || '—'}</span>
                        <span>Fine: {pr.dataFine || '—'}</span>
                        <span>Liquidata: {pr.dataLiquidazione || '—'}</span>
                    </div>
                </div>
            ))}
        </div>
    );
}

// ────────────────────────────────────────────────────────────────
// TAB: PRIVACY con OTP — solo ADMIN e SUPERADMIN possono firmare
// ────────────────────────────────────────────────────────────────
function PrivacyTab({ clienteId, scheda, onRefresh, nomeCliente, isAdmin }) {

    const consensoEsistente = scheda?.consensoPrivacy;

    // ── Stato per il flusso OTP ──────────────────────────────
    const [modalita, setModalita] = useState(null); // 'ufficio' | 'remoto'
    const [step, setStep] = useState('form');        // 'form' | 'otp' | 'success'
    const [telefono, setTelefono] = useState('');
    const [codiceOtp, setCodiceOtp] = useState('');
    const [tokenRemoto, setTokenRemoto] = useState(null);
    const [linkRemoto, setLinkRemoto] = useState(null);
    const [telMask, setTelMask] = useState('');
    const [loading, setLoading] = useState(false);
    const [errore, setErrore] = useState(null);
    const [consensi, setConsensi] = useState({
        consensoA: true, consensoC: false, consensoD: false
    });

    const resetOtp = () => {
        setModalita(null); setStep('form');
        setTelefono(''); setCodiceOtp('');
        setTokenRemoto(null); setLinkRemoto(null);
        setErrore(null); setLoading(false);
    };

    const generaOtp = async () => {
        if (!telefono.trim()) { setErrore('Inserisci il numero di telefono del cliente'); return; }
        setErrore(null); setLoading(true);
        try {
            if (modalita === 'ufficio') {
                const res = await axiosAuth.post('/api/otp-privacy/genera-ufficio', { clienteId, telefono });
                setTelMask(res.data.telefono);
                setStep('otp');
            } else {
                const res = await axiosAuth.post('/api/otp-privacy/genera-remoto', { clienteId, telefono });
                setTokenRemoto(res.data.tokenRemoto);
                setLinkRemoto(res.data.linkFirma);
                setTelMask(res.data.telefono);
                setStep('otp');
            }
        } catch (err) {
            setErrore(err.response?.data?.error || 'Errore invio OTP');
        } finally { setLoading(false); }
    };

    const verificaOtp = async () => {
        if (codiceOtp.trim().length !== 8) { setErrore('Il codice deve essere di 8 cifre'); return; }
        setErrore(null); setLoading(true);
        try {
            await axiosAuth.post('/api/otp-privacy/verifica-ufficio', {
                clienteId, codice: codiceOtp, ...consensi
            });
            setStep('success');
            onRefresh();
        } catch (err) {
            setErrore(err.response?.data?.error || 'Codice OTP errato. Riprova.');
        } finally { setLoading(false); }
    };

    // ── Se già firmata — mostra riepilogo ────────────────────
    if (consensoEsistente?.consensoTrattamentoDati) {
        return (
            <div className="space-y-4">
                <div className="bg-green-50 border-2 border-green-400 rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-5">
                        <span className="text-4xl">✅</span>
                        <div>
                            <h3 className="font-black text-green-800 text-xl">Privacy firmata digitalmente con OTP</h3>
                            <p className="text-green-600 text-sm">
                                {consensoEsistente.dataFirma
                                    ? 'Firmata il ' + new Date(consensoEsistente.dataFirma).toLocaleString('it-IT')
                                    : 'Data firma non registrata'}
                            </p>
                        </div>
                    </div>

                    {/* Consensi */}
                    <div className="grid grid-cols-2 gap-3 mb-5">
                        {[
                            { key: 'consensoTrattamentoDati', label: 'A — Trattamento dati (contrattuale)', req: true },
                            { key: null, label: 'B — Adempimenti di legge', req: true, forceTrue: true },
                            { key: 'consensoComunicazioniCommerciali', label: 'C — Comunicazioni commerciali', req: false },
                            { key: 'consensoCessioneTerzi', label: 'D — Cessione istituti finanziari', req: false },
                        ].map((item, i) => {
                            const val = item.forceTrue ? true : consensoEsistente[item.key];
                            return (
                                <div key={i} className={`p-3 rounded-xl border flex items-center gap-2 ${val ? 'bg-green-50 border-green-300' : 'bg-slate-50 border-slate-200'}`}>
                                    <span className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold flex-shrink-0 ${val ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                                        {val ? 'SI' : 'NO'}
                                    </span>
                                    <span className="text-sm font-semibold text-slate-700">{item.label}</span>
                                    {item.req && <span className="ml-auto text-xs text-red-600 font-bold flex-shrink-0">OBB.</span>}
                                </div>
                            );
                        })}
                    </div>

                    {/* Dati legali firma — prova in caso di contenzioso */}
                    <div className="bg-white border border-green-200 rounded-xl p-4">
                        <p className="text-xs font-black text-slate-500 uppercase tracking-wider mb-3">
                            🔏 Dati prova legale
                        </p>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                            <div>
                                <p className="text-slate-400 font-semibold mb-0.5">Modalità firma</p>
                                <p className="font-bold text-slate-700">
                                    {consensoEsistente.modalitaFirma === 'OTP_REMOTO'
                                        ? '📱 OTP Remoto (SMS + link)'
                                        : consensoEsistente.modalitaFirma === 'OTP_UFFICIO'
                                        ? '🏢 OTP in ufficio (SMS)'
                                        : '📄 Firma cartacea'}
                                </p>
                            </div>
                            <div>
                                <p className="text-slate-400 font-semibold mb-0.5">Versione informativa</p>
                                <p className="font-bold text-slate-700">v{consensoEsistente.versioneInformativa || '1.0'}</p>
                            </div>
                            <div>
                                <p className="text-slate-400 font-semibold mb-0.5">IP richiesta</p>
                                <p className="font-bold text-slate-700 font-mono">{consensoEsistente.ipFirma || '—'}</p>
                            </div>
                            <div>
                                <p className="text-slate-400 font-semibold mb-0.5">Email ricevuta</p>
                                <p className="font-bold text-slate-700">
                                    {consensoEsistente.emailRicevutaInviata
                                        ? '✅ Inviata a ' + (consensoEsistente.emailRicevutaA || '—')
                                        : '❌ Non inviata (email mancante)'}
                                </p>
                            </div>
                            {consensoEsistente.hashInformativa && (
                                <div className="col-span-2">
                                    <p className="text-slate-400 font-semibold mb-0.5">Hash SHA-256 documento firmato</p>
                                    <p className="font-mono text-slate-600 break-all text-xs bg-slate-50 p-2 rounded-lg">
                                        {consensoEsistente.hashInformativa}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Solo admin può rifirmare */}
                    {isAdmin && (
                        <button onClick={resetOtp}
                            className="mt-5 px-5 py-2 bg-amber-100 text-amber-800 font-bold rounded-xl hover:bg-amber-200 text-sm border border-amber-300">
                            🔄 Aggiorna consenso privacy
                        </button>
                    )}
                </div>
            </div>
        );
    }

    // ── Collaboratore: può solo vedere, non firmare ──────────
    if (!isAdmin) {
        return (
            <div className="space-y-4">
                <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-6 text-center">
                    <span className="text-5xl block mb-3">🔒</span>
                    <h3 className="font-black text-amber-800 text-xl mb-2">Privacy non ancora firmata</h3>
                    <p className="text-amber-700">
                        La firma della privacy deve essere avviata da un <strong>Admin</strong> o dal <strong>Superadmin</strong>.
                        Contatta il tuo responsabile per procedere.
                    </p>
                </div>
            </div>
        );
    }

    // ── Admin/Superadmin: flusso OTP completo ────────────────
    return (
        <div className="space-y-4">

            {/* Banner avviso */}
            {step !== 'success' && !modalita && (
                <div className="bg-red-50 border border-red-300 rounded-2xl p-4 flex items-start gap-3">
                    <span className="text-2xl flex-shrink-0">⚠️</span>
                    <div>
                        <p className="font-black text-red-800">Privacy non ancora firmata</p>
                        <p className="text-red-600 text-sm mt-1">
                            Senza firma non è possibile creare preventivi.
                            Avvia la procedura di firma digitale tramite OTP SMS.
                        </p>
                    </div>
                </div>
            )}

            {/* Successo */}
            {step === 'success' && (
                <div className="bg-green-50 border-2 border-green-400 rounded-2xl p-8 text-center">
                    <span className="text-5xl block mb-3">✅</span>
                    <h3 className="font-black text-green-800 text-2xl mb-2">Privacy firmata!</h3>
                    <p className="text-green-700 mb-4">
                        <strong>{nomeCliente}</strong> ha firmato digitalmente tramite OTP.
                        Ora puoi procedere con la creazione del preventivo.
                    </p>
                    <button onClick={resetOtp}
                        className="px-8 py-3 bg-green-600 text-white font-bold rounded-full hover:bg-green-700 shadow">
                        OK ✓
                    </button>
                </div>
            )}

            {/* Selezione modalità */}
            {!modalita && step !== 'success' && (
                <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => setModalita('ufficio')}
                        className="p-6 bg-white border-2 border-slate-200 rounded-2xl hover:border-blue-400 hover:bg-blue-50 transition-all text-left group">
                        <span className="text-4xl block mb-3">🏢</span>
                        <h3 className="font-black text-slate-800 group-hover:text-blue-800 text-lg">In ufficio</h3>
                        <p className="text-slate-500 text-sm mt-1">
                            Il cliente è presente. Inserisci il suo numero,
                            lui riceve l'SMS e ti detta il codice.
                        </p>
                    </button>
                    <button onClick={() => setModalita('remoto')}
                        className="p-6 bg-white border-2 border-slate-200 rounded-2xl hover:border-purple-400 hover:bg-purple-50 transition-all text-left group">
                        <span className="text-4xl block mb-3">📱</span>
                        <h3 className="font-black text-slate-800 group-hover:text-purple-800 text-lg">A distanza</h3>
                        <p className="text-slate-500 text-sm mt-1">
                            Il cliente è lontano. Gli invii un link SMS
                            e lui firma autonomamente dal telefono.
                        </p>
                    </button>
                </div>
            )}

            {/* Form inserimento telefono */}
            {modalita && step === 'form' && (
                <div className="bg-white rounded-2xl shadow-md p-6">
                    <div className="flex justify-between items-center mb-5">
                        <h3 className="font-black text-slate-800 text-lg">
                            {modalita === 'ufficio' ? '🏢 Firma in ufficio' : '📱 Firma a distanza'}
                        </h3>
                        <button onClick={resetOtp} className="text-slate-400 hover:text-slate-600 text-sm">
                            ← Cambia
                        </button>
                    </div>
                    <p className="text-slate-500 text-sm mb-5">
                        {modalita === 'ufficio'
                            ? 'Il cliente riceverà via SMS un codice OTP di 8 cifre. Chiedigli di comunicartelo e inseriscilo qui.'
                            : 'Il cliente riceverà un SMS con link e codice OTP per firmare autonomamente dal telefono.'}
                    </p>
                    <div className="mb-5">
                        <label className="block text-sm font-bold text-slate-600 mb-2">Cellulare del cliente *</label>
                        <div className="flex gap-3">
                            <div className="flex items-center px-3 py-3 bg-slate-100 border border-slate-300 rounded-xl text-slate-600 font-bold text-sm flex-shrink-0">
                                +39
                            </div>
                            <input type="tel" value={telefono}
                                onChange={e => setTelefono(e.target.value)}
                                placeholder="3XX XXX XXXX"
                                className="flex-1 px-4 py-3 border border-slate-300 rounded-xl text-lg tracking-wider"
                                maxLength="10" />
                        </div>
                    </div>
                    {errore && <p className="mb-4 p-3 bg-red-50 border border-red-300 rounded-xl text-red-700 text-sm font-semibold">❌ {errore}</p>}
                    <button onClick={generaOtp} disabled={loading || !telefono.trim()}
                        className="w-full py-3 bg-blue-600 text-white font-black rounded-xl hover:bg-blue-700 disabled:opacity-50 shadow-lg transition-all">
                        {loading ? '⏳ Invio SMS...' : modalita === 'ufficio' ? '📤 Invia OTP via SMS' : '🔗 Invia link di firma via SMS'}
                    </button>
                </div>
            )}

            {/* Step OTP — modalità UFFICIO */}
            {step === 'otp' && modalita === 'ufficio' && (
                <div className="bg-white rounded-2xl shadow-md p-6">
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
                        <p className="font-bold text-blue-800 text-sm">📱 OTP inviato a {telMask}</p>
                        <p className="text-blue-600 text-xs mt-1">⏱ Valido 10 minuti — chiedi al cliente di comunicarti il codice</p>
                    </div>
                    {/* Consensi */}
                    <div className="mb-5 space-y-2">
                        <p className="text-sm font-bold text-slate-700 mb-3">Consensi espressi dal cliente:</p>
                        {[
                            { key: 'consensoA', label: 'A — Trattamento dati personali', badge: 'OBBLIGATORIO', locked: true },
                            { key: 'consensoC', label: 'C — Comunicazioni commerciali', badge: 'OPZIONALE', locked: false },
                            { key: 'consensoD', label: 'D — Cessione a istituti finanziari', badge: 'OPZIONALE', locked: false },
                        ].map(item => (
                            <label key={item.key} className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer border transition-all ${consensi[item.key] ? 'bg-green-50 border-green-300' : 'bg-slate-50 border-slate-200'}`}>
                                <input type="checkbox" checked={consensi[item.key]}
                                    disabled={item.locked}
                                    onChange={e => !item.locked && setConsensi({...consensi, [item.key]: e.target.checked})}
                                    className="w-5 h-5 mt-0.5 flex-shrink-0" />
                                <div>
                                    <p className="font-bold text-sm text-slate-800">{item.label}
                                        <span className={`ml-2 px-1.5 py-0.5 text-xs rounded font-bold ${item.locked ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>{item.badge}</span>
                                    </p>
                                </div>
                            </label>
                        ))}
                    </div>
                    {/* Input OTP */}
                    <div className="mb-5">
                        <label className="block text-sm font-bold text-slate-700 mb-2">Codice OTP (8 cifre) comunicato dal cliente</label>
                        <input type="text" inputMode="numeric" value={codiceOtp}
                            onChange={e => setCodiceOtp(e.target.value.replace(/\D/g, '').slice(0, 8))}
                            placeholder="· · · · · · · ·"
                            className="w-full px-4 py-4 border-2 border-slate-300 rounded-xl text-3xl text-center tracking-[0.5em] font-mono focus:border-blue-500 focus:outline-none"
                            maxLength="8" />
                        <p className="text-xs text-slate-400 text-center mt-1">{codiceOtp.length}/8 cifre</p>
                    </div>
                    {errore && <p className="mb-4 p-3 bg-red-50 border border-red-300 rounded-xl text-red-700 text-sm font-semibold">❌ {errore}</p>}
                    <div className="flex gap-3">
                        <button onClick={() => { setCodiceOtp(''); setStep('form'); setErrore(null); }}
                            className="px-5 py-3 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300">
                            ← Rinvia SMS
                        </button>
                        <button onClick={verificaOtp} disabled={loading || codiceOtp.length !== 8}
                            className="flex-1 py-3 bg-green-600 text-white font-black rounded-xl hover:bg-green-700 disabled:opacity-50 shadow-lg transition-all">
                            {loading ? '⏳ Verifica...' : '✅ Verifica e Firma Privacy'}
                        </button>
                    </div>
                </div>
            )}

            {/* Step OTP — modalità REMOTO */}
            {step === 'otp' && modalita === 'remoto' && (
                <div className="bg-white rounded-2xl shadow-md p-6">
                    <div className="bg-purple-50 border border-purple-200 rounded-xl p-5 mb-5">
                        <p className="font-bold text-purple-800 mb-1">📱 SMS inviato a {telMask}</p>
                        <p className="text-purple-700 text-sm mb-3">
                            Il cliente ha ricevuto il link per firmare autonomamente. Appena completa,
                            clicca "Aggiorna stato" per verificare.
                        </p>
                        <div className="bg-white border border-purple-200 rounded-lg p-3">
                            <p className="text-xs text-purple-600 font-bold mb-1">Link inviato:</p>
                            <p className="text-xs font-mono break-all text-purple-900">{linkRemoto}</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mb-4">
                        <button onClick={() => navigator.clipboard.writeText(linkRemoto).then(() => alert('Link copiato!'))}
                            className="py-3 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700">
                            📋 Copia link
                        </button>
                        <button onClick={onRefresh}
                            className="py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700">
                            🔄 Aggiorna stato
                        </button>
                    </div>
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl mb-4">
                        <p className="text-amber-800 text-sm font-semibold">⏱ Link valido 10 minuti</p>
                        <p className="text-amber-600 text-xs mt-1">Se scade, usa "Rinvia SMS" per generarne uno nuovo.</p>
                    </div>
                    <button onClick={() => { setStep('form'); setErrore(null); }}
                        className="w-full py-2.5 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300">
                        ← Rinvia SMS
                    </button>
                </div>
            )}
        </div>
    );
}
