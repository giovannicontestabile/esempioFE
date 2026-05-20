import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axiosAuth from '../axiosAuth';

export default function Preventivi() {
    const location = useLocation();
    const navigate = useNavigate();
    const clienteIdDaUrl = new URLSearchParams(location.search).get("clienteId");

    const [preventivi, setPreventivi] = useState([]);
    const [clienti, setClienti] = useState([]);
    const [mostraForm, setMostraForm] = useState(!!clienteIdDaUrl);
    const [preventivoInModifica, setPreventivoInModifica] = useState(null);
    const [errorePrivacy, setErrorePrivacy] = useState(null);

    const ruolo = localStorage.getItem('ruolo');
    const isAdmin = ruolo === 'ADMIN' || ruolo === 'SUPERADMIN';

    const formVuoto = {
        descrizione: 'Cessione del Quinto', importoTotale: '',
        numeroRate: 120, tassoInteresse: '', percentualeProvvigione: '',
        clienteId: clienteIdDaUrl || ''
    };
    const [form, setForm] = useState(formVuoto);
    const [cambioStato, setCambioStato] = useState({ preventivoId: null, tipo: 'preventivo', stato: '', note: '' });
    const [uploadFiles, setUploadFiles] = useState({ preventivoId: null, tipo: 'CARTA_IDENTITA_FRONTE', file: null });

    useEffect(() => { caricaTutto(); }, []);

    const caricaTutto = async () => {
        try {
            const [rp, rc] = await Promise.all([
                axiosAuth.get('/api/preventivi'),
                axiosAuth.get('/api/clienti')
            ]);
            setPreventivi(rp.data);
            setClienti(rc.data);
        } catch (err) { console.error('Errore caricamento'); }
    };

    const resetForm = () => {
        setForm(formVuoto);
        setPreventivoInModifica(null);
        setMostraForm(false);
        setErrorePrivacy(null);
    };

    const apriModifica = (p) => {
        setPreventivoInModifica(p);
        setForm({
            descrizione: p.descrizione || 'Cessione del Quinto',
            importoTotale: p.importoTotale || '',
            numeroRate: p.numeroRate || 120,
            tassoInteresse: p.tassoInteresse || '',
            percentualeProvvigione: p.percentualeProvvigione || '',
            clienteId: p.cliente?.id || ''
        });
        setErrorePrivacy(null);
        setMostraForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Cliente selezionato nel form
    const clienteSelezionato = clienti.find(c => String(c.id) === String(form.clienteId));
    const privacyOk = clienteSelezionato ? Boolean(clienteSelezionato.consensoPrivacy) : null;

    const calcolaAnteprima = () => {
        if (!form.importoTotale || !form.numeroRate) return null;
        const cap = parseFloat(form.importoTotale);
        const rate = parseInt(form.numeroRate);
        const tasso = form.tassoInteresse ? parseFloat(form.tassoInteresse) : 0;
        const prov = form.percentualeProvvigione ? parseFloat(form.percentualeProvvigione) : 0;
        let montante = cap;
        if (tasso > 0) montante = cap + cap * (tasso / 100) * (rate / 12);
        return {
            montante: montante.toFixed(2),
            rata: (montante / rate).toFixed(2),
            provvigione: (cap * prov / 100).toFixed(2)
        };
    };

    const salva = async (e) => {
        e.preventDefault();
        setErrorePrivacy(null);

        // BLOCCO FRONTEND: controlla privacy prima ancora di chiamare il backend
        if (!preventivoInModifica && clienteSelezionato && !clienteSelezionato.consensoPrivacy) {
            setErrorePrivacy({
                clienteNome: clienteSelezionato.nome + ' ' + clienteSelezionato.cognome,
                clienteId: clienteSelezionato.id
            });
            return;
        }

        try {
            if (preventivoInModifica) {
                await axiosAuth.put('/api/preventivi/' + preventivoInModifica.id, form);
                alert('Preventivo aggiornato!');
            } else {
                if (!form.clienteId) { alert('Seleziona un cliente'); return; }
                await axiosAuth.post('/api/preventivi', form);
                alert('Preventivo creato con successo!');
            }
            resetForm();
            caricaTutto();
        } catch (err) {
            // BLOCCO BACKEND: doppia sicurezza (error 422 PRIVACY_NON_FIRMATA)
            if (err.response?.data?.error === 'PRIVACY_NON_FIRMATA') {
                setErrorePrivacy({
                    clienteNome: err.response.data.clienteNome,
                    clienteId: err.response.data.clienteId
                });
            } else {
                alert('Errore: ' + (err.response?.data?.message || err.message));
            }
        }
    };

    const aggiornaStato = async () => {
        if (!cambioStato.stato) { alert('Seleziona uno stato'); return; }
        try {
            await axiosAuth.put('/api/preventivi/' + cambioStato.preventivoId + '/stato', cambioStato);
            alert('Stato aggiornato!');
            setCambioStato({ preventivoId: null, tipo: 'preventivo', stato: '', note: '' });
            caricaTutto();
        } catch (err) { alert('Errore aggiornamento stato'); }
    };

    const uploadDocumento = async () => {
        if (!uploadFiles.file) { alert('Seleziona un file'); return; }
        const fd = new FormData();
        fd.append('file', uploadFiles.file);
        fd.append('tipo', uploadFiles.tipo);
        try {
            await axiosAuth.post('/api/preventivi/' + uploadFiles.preventivoId + '/documenti', fd,
                { headers: { 'Content-Type': 'multipart/form-data' } });
            alert('Documento caricato!');
            setUploadFiles({ preventivoId: null, tipo: 'CARTA_IDENTITA_FRONTE', file: null });
        } catch (err) { alert('Errore upload'); }
    };

    const eliminaPreventivo = async (id) => {
        if (!window.confirm('Eliminare questo preventivo?')) return;
        try { await axiosAuth.delete('/api/preventivi/' + id); caricaTutto(); }
        catch (err) { alert('Errore eliminazione'); }
    };

    const getPC = (s) => ({
        IN_LAVORAZIONE: 'bg-gray-100 text-gray-800',
        DA_VALUTARE: 'bg-blue-100 text-blue-800',
        APPROVATO_CLIENTE: 'bg-green-100 text-green-800',
        RESPINTO_CLIENTE: 'bg-red-100 text-red-800',
        RICHIEDE_MODIFICHE: 'bg-yellow-100 text-yellow-800'
    })[s] || 'bg-gray-100 text-gray-800';

    const getPP = (s) => ({
        NON_INVIATA: 'bg-gray-100 text-gray-800',
        IN_CARICAMENTO: 'bg-blue-100 text-blue-800',
        IN_VALUTAZIONE: 'bg-purple-100 text-purple-800',
        APPROVATA: 'bg-green-100 text-green-800',
        RESPINTA: 'bg-red-100 text-red-800',
        SOSPESA: 'bg-yellow-100 text-yellow-800',
        EROGATA: 'bg-emerald-100 text-emerald-800'
    })[s] || 'bg-gray-100 text-gray-800';

    const anteprima = calcolaAnteprima();

    // Conteggio clienti senza privacy
    const clientiSenzaPrivacy = clienti.filter(c => !c.consensoPrivacy).length;

    return (
        <div className="p-6 bg-slate-50 min-h-screen">

            {/* ── HEADER ─────────────────────────────────────────────── */}
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-800">Preventivi</h1>
                    <p className="text-slate-500 mt-1 text-sm">
                        {isAdmin ? 'Gestione completa preventivi' : 'I tuoi preventivi'}
                    </p>
                    {clientiSenzaPrivacy > 0 && (
                        <p className="text-red-600 text-xs font-semibold mt-1">
                            ⚠ {clientiSenzaPrivacy} client{clientiSenzaPrivacy > 1 ? 'i' : 'e'} senza privacy firmata
                        </p>
                    )}
                </div>
                <div className="flex items-center gap-3">
                    {/* Link PDF sempre visibile nell'header */}
                    <a href="/InformativaPrivacy_CRM.pdf" target="_blank" download
                        className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 text-blue-700 border border-blue-300 font-bold rounded-full hover:bg-blue-100 transition-all text-sm">
                        📥 Scarica Modulo Privacy
                    </a>
                    <button onClick={() => { resetForm(); setMostraForm(!mostraForm); }}
                        className="px-6 py-2.5 bg-green-600 text-white font-bold rounded-full hover:bg-green-700 shadow-lg transition-all">
                        {mostraForm ? '✕ Chiudi' : '+ Nuovo Preventivo'}
                    </button>
                </div>
            </div>

            {/* ── BANNER INFORMATIVO PRIVACY ──────────────────────────── */}
            <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 mb-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <span className="text-2xl">📋</span>
                    <div>
                        <p className="font-black text-amber-900 text-sm">
                            Il modulo privacy deve essere firmato dal cliente prima di qualsiasi preventivo
                        </p>
                        <p className="text-amber-700 text-xs mt-0.5">
                            Scarica il PDF → stampalo → fallo firmare → registra il consenso nella scheda cliente → poi crea il preventivo
                        </p>
                    </div>
                </div>
                <a href="/InformativaPrivacy_CRM.pdf" target="_blank" download
                    className="flex-shrink-0 px-4 py-2 bg-amber-600 text-white font-bold rounded-xl hover:bg-amber-700 transition-all text-sm shadow">
                    📥 PDF Privacy
                </a>
            </div>

            {/* ── FORM CREA / MODIFICA ────────────────────────────────── */}
            {mostraForm && (
                <div className="bg-white rounded-2xl shadow-md p-8 mb-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-black text-slate-800">
                            {preventivoInModifica ? '✏️ Modifica Preventivo' : 'Nuovo Preventivo'}
                        </h2>
                        {preventivoInModifica && (
                            <span className="px-3 py-1 bg-amber-100 text-amber-800 text-sm font-bold rounded-full">
                                Modifica: {preventivoInModifica.cliente?.nome} {preventivoInModifica.cliente?.cognome}
                            </span>
                        )}
                    </div>

                    <form onSubmit={salva} className="grid grid-cols-2 gap-5">

                        {/* Selezione cliente (solo per nuovo preventivo) */}
                        {!preventivoInModifica && (
                            <div className="col-span-2">
                                <label className="block text-sm font-semibold text-slate-600 mb-2">
                                    Cliente *
                                </label>
                                <select value={form.clienteId}
                                    onChange={e => {
                                        setForm({...form, clienteId: e.target.value});
                                        setErrorePrivacy(null);
                                    }}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl" required>
                                    <option value="">-- Seleziona un cliente --</option>
                                    {clienti.map(c => (
                                        <option key={c.id} value={c.id}>
                                            {c.nome} {c.cognome}
                                            {c.codiceFiscale ? ' — ' + c.codiceFiscale : ''}
                                            {!c.consensoPrivacy ? '  ⚠ PRIVACY MANCANTE' : '  ✓ Privacy OK'}
                                        </option>
                                    ))}
                                </select>

                                {/* Badge stato privacy cliente selezionato */}
                                {form.clienteId && clienteSelezionato && (
                                    <div className={`mt-3 p-4 rounded-xl flex items-center justify-between gap-4 transition-all ${
                                        privacyOk
                                            ? 'bg-green-50 border border-green-300'
                                            : 'bg-red-50 border-2 border-red-400'
                                    }`}>
                                        <div className="flex items-center gap-3 flex-1">
                                            <span className="text-2xl flex-shrink-0">
                                                {privacyOk ? '✅' : '🚫'}
                                            </span>
                                            <div>
                                                <p className={`font-black text-sm ${privacyOk ? 'text-green-800' : 'text-red-800'}`}>
                                                    {privacyOk
                                                        ? 'Privacy firmata — puoi procedere con il preventivo'
                                                        : 'PRIVACY NON FIRMATA — impossibile creare il preventivo'}
                                                </p>
                                                {!privacyOk && (
                                                    <p className="text-red-600 text-xs mt-0.5">
                                                        Stampa il modulo PDF, fallo firmare al cliente,
                                                        poi registra il consenso nella scheda cliente
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        {!privacyOk && (
                                            <div className="flex gap-2 flex-shrink-0">
                                                <a href="/InformativaPrivacy_CRM.pdf" target="_blank" download
                                                    className="px-3 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 shadow flex items-center gap-1">
                                                    📥 PDF Privacy
                                                </a>
                                                <button type="button"
                                                    onClick={() => navigate('/clienti/' + clienteSelezionato.id)}
                                                    className="px-3 py-2 bg-amber-600 text-white text-xs font-bold rounded-lg hover:bg-amber-700 shadow">
                                                    Registra →
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Tipo prestito */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-2">Tipo Prestito</label>
                            <select value={form.descrizione}
                                onChange={e => setForm({...form, descrizione: e.target.value})}
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl">
                                <option value="Cessione del Quinto">Cessione del Quinto</option>
                                <option value="Prestito Personale">Prestito Personale</option>
                                <option value="Prestito con Delegazione">Prestito con Delegazione</option>
                                <option value="Mutuo">Mutuo</option>
                            </select>
                        </div>

                        {/* Importo */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-2">Importo Richiesto (€) *</label>
                            <input type="number" step="0.01" required value={form.importoTotale}
                                onChange={e => setForm({...form, importoTotale: e.target.value})}
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl" />
                        </div>

                        {/* Rate */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-600 mb-2">Numero Rate *</label>
                            <input type="number" required value={form.numeroRate} min="1" max="480"
                                onChange={e => setForm({...form, numeroRate: e.target.value})}
                                className="w-full px-4 py-3 border border-slate-300 rounded-xl" />
                        </div>

                        {/* Campi solo Admin */}
                        {isAdmin && (
                            <>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-600 mb-2">
                                        Tasso Interesse (% annuo) 🔒
                                    </label>
                                    <input type="number" step="0.01" value={form.tassoInteresse}
                                        onChange={e => setForm({...form, tassoInteresse: e.target.value})}
                                        className="w-full px-4 py-3 border border-slate-300 rounded-xl bg-blue-50"
                                        placeholder="Es. 5.5" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-600 mb-2">
                                        Provvigione (%) 🔒
                                    </label>
                                    <input type="number" step="0.01" value={form.percentualeProvvigione}
                                        onChange={e => setForm({...form, percentualeProvvigione: e.target.value})}
                                        className="w-full px-4 py-3 border border-slate-300 rounded-xl bg-purple-50"
                                        placeholder="Es. 2.5" />
                                </div>
                            </>
                        )}

                        {/* Anteprima calcoli */}
                        {anteprima && (
                            <div className="col-span-2 bg-blue-50 border border-blue-200 rounded-xl p-5">
                                <h3 className="font-bold text-blue-800 mb-3">📊 Anteprima Calcoli</h3>
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <p className="text-xs text-blue-600">Montante Totale</p>
                                        <p className="text-2xl font-black text-blue-800">€ {anteprima.montante}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-blue-600">Rata Mensile</p>
                                        <p className="text-2xl font-black text-green-600">€ {anteprima.rata}</p>
                                    </div>
                                    {isAdmin && anteprima.provvigione !== '0.00' && (
                                        <div>
                                            <p className="text-xs text-blue-600">Provvigione</p>
                                            <p className="text-2xl font-black text-purple-600">€ {anteprima.provvigione}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* ── BLOCCO ERRORE PRIVACY ───────────────────────────── */}
                        {errorePrivacy && (
                            <div className="col-span-2 p-6 bg-red-50 border-2 border-red-500 rounded-2xl">
                                <div className="flex items-start gap-4">
                                    <span className="text-5xl flex-shrink-0">🚫</span>
                                    <div className="flex-1">
                                        <h3 className="font-black text-red-800 text-xl mb-2">
                                            Impossibile creare il preventivo
                                        </h3>
                                        <p className="text-red-700 mb-4 leading-relaxed">
                                            <strong>{errorePrivacy.clienteNome}</strong> non ha ancora firmato
                                            l'informativa privacy. La firma è <strong>obbligatoria per legge</strong> prima
                                            di qualsiasi richiesta di finanziamento (GDPR art. 13, D.Lgs. 141/2010).
                                        </p>

                                        <div className="bg-white border border-red-200 rounded-xl p-4 mb-4">
                                            <p className="text-red-800 font-bold text-sm mb-3">
                                                📋 Procedura da seguire:
                                            </p>
                                            <ol className="text-red-700 text-sm space-y-2 ml-4 list-decimal">
                                                <li>
                                                    <strong>Scarica e stampa</strong> il Modulo Informativa Privacy (PDF)
                                                </li>
                                                <li>
                                                    Illustra l'informativa al cliente e raccogli le firme sui consensi
                                                    (A obbligatorio, B/C/D opzionali)
                                                </li>
                                                <li>
                                                    Scansiona e archivia il modulo firmato nel fascicolo cliente
                                                </li>
                                                <li>
                                                    Vai alla <strong>Scheda Cliente → tab Privacy</strong> e registra i consensi
                                                </li>
                                                <li>
                                                    Torna qui e crea il preventivo
                                                </li>
                                            </ol>
                                        </div>

                                        <div className="flex gap-3 flex-wrap">
                                            <a href="/InformativaPrivacy_CRM.pdf" target="_blank" download
                                                className="px-5 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 flex items-center gap-2 shadow-lg transition-all">
                                                📥 Scarica Modulo Privacy PDF
                                            </a>
                                            <button type="button"
                                                onClick={() => navigate('/clienti/' + errorePrivacy.clienteId)}
                                                className="px-5 py-3 bg-amber-600 text-white font-bold rounded-xl hover:bg-amber-700 shadow-lg transition-all">
                                                👤 Vai alla Scheda Cliente →
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Pulsanti azione */}
                        <div className="col-span-2 flex gap-3 justify-end pt-2">
                            <button type="button" onClick={resetForm}
                                className="px-6 py-3 bg-gray-200 text-gray-700 font-bold rounded-full hover:bg-gray-300">
                                Annulla
                            </button>
                            <button type="submit"
                                disabled={!preventivoInModifica && form.clienteId && privacyOk === false}
                                className={`px-8 py-3 text-white font-bold rounded-full shadow transition-all
                                    ${preventivoInModifica ? 'bg-amber-600 hover:bg-amber-700' : 'bg-green-600 hover:bg-green-700'}
                                    ${!preventivoInModifica && form.clienteId && privacyOk === false ? 'opacity-40 cursor-not-allowed' : ''}`}>
                                {preventivoInModifica ? '💾 Salva Modifiche' : '✓ Crea Preventivo'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ── LISTA PREVENTIVI ────────────────────────────────────── */}
            <div className="grid gap-4">
                {preventivi.length === 0 ? (
                    <div className="text-center py-20 text-slate-400 bg-white rounded-2xl">
                        <p className="text-5xl mb-3">📊</p>
                        <p className="font-semibold">Nessun preventivo ancora</p>
                        <p className="text-sm mt-1">Ricorda: prima fai firmare la privacy al cliente</p>
                    </div>
                ) : preventivi.map(p => (
                    <div key={p.id} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-all border border-slate-100">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-lg font-black text-slate-800">{p.descrizione}</h3>
                                <p className="text-sm text-slate-500">
                                    Cliente: <strong>{p.cliente?.nome} {p.cliente?.cognome}</strong>
                                </p>
                                {p.dataCreazione && (
                                    <p className="text-xs text-slate-400">
                                        Creato: {new Date(p.dataCreazione).toLocaleDateString('it-IT')}
                                    </p>
                                )}
                            </div>
                            <div className="flex gap-2 flex-wrap justify-end">
                                <span className={'px-2 py-1 text-xs font-bold rounded-full ' + getPC(p.statoPreventivo)}>
                                    {p.statoPreventivo?.replace(/_/g, ' ')}
                                </span>
                                {isAdmin && (
                                    <span className={'px-2 py-1 text-xs font-bold rounded-full ' + getPP(p.statoPratica)}>
                                        {p.statoPratica?.replace(/_/g, ' ')}
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-4 gap-4 bg-slate-50 rounded-lg p-4 mb-4">
                            <div>
                                <p className="text-xs text-slate-500">Importo richiesto</p>
                                <p className="font-bold text-slate-800">€ {p.importoTotale}</p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">Montante</p>
                                <p className="font-bold text-blue-600">€ {p.montante}</p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">Rata mensile</p>
                                <p className="font-bold text-green-600">€ {p.importoRata}</p>
                            </div>
                            {p.importoProvvigione && isAdmin && (
                                <div>
                                    <p className="text-xs text-slate-500">Provvigione</p>
                                    <p className="font-bold text-purple-600">€ {p.importoProvvigione}</p>
                                </div>
                            )}
                        </div>

                        {p.note && (
                            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
                                📝 {p.note}
                            </div>
                        )}

                        <div className="flex gap-2 flex-wrap">
                            <button onClick={() => apriModifica(p)}
                                className="px-4 py-2 bg-amber-500 text-white text-sm font-bold rounded-lg hover:bg-amber-600">
                                ✏️ Modifica
                            </button>
                            <button onClick={() => setCambioStato({ preventivoId: p.id, tipo: 'preventivo', stato: '', note: '' })}
                                className="px-4 py-2 bg-blue-500 text-white text-sm font-bold rounded-lg hover:bg-blue-600">
                                Stato Cliente
                            </button>
                            {isAdmin && (
                                <button onClick={() => setCambioStato({ preventivoId: p.id, tipo: 'pratica', stato: '', note: '' })}
                                    className="px-4 py-2 bg-purple-500 text-white text-sm font-bold rounded-lg hover:bg-purple-600">
                                    Stato Pratica
                                </button>
                            )}
                            <button onClick={() => setUploadFiles({ preventivoId: p.id, tipo: 'CARTA_IDENTITA_FRONTE', file: null })}
                                className="px-4 py-2 bg-green-500 text-white text-sm font-bold rounded-lg hover:bg-green-600">
                                📎 Documenti
                            </button>
                            {isAdmin && (
                                <button onClick={() => eliminaPreventivo(p.id)}
                                    className="px-4 py-2 bg-red-500 text-white text-sm font-bold rounded-lg hover:bg-red-600">
                                    🗑️
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* ── MODAL CAMBIO STATO ──────────────────────────────────── */}
            {cambioStato.preventivoId && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
                        <h3 className="text-xl font-black mb-4">
                            Cambia Stato {cambioStato.tipo === 'preventivo' ? 'Preventivo (visibile cliente)' : 'Pratica (interno)'}
                        </h3>
                        <div className="flex flex-col gap-4">
                            <select value={cambioStato.stato}
                                onChange={e => setCambioStato({...cambioStato, stato: e.target.value})}
                                className="px-4 py-3 border border-slate-300 rounded-xl">
                                <option value="">-- Seleziona stato --</option>
                                {cambioStato.tipo === 'preventivo' ? (<>
                                    <option value="IN_LAVORAZIONE">In Lavorazione</option>
                                    <option value="DA_VALUTARE">Da Valutare (Cliente)</option>
                                    <option value="APPROVATO_CLIENTE">Approvato Cliente ✅</option>
                                    <option value="RESPINTO_CLIENTE">Respinto Cliente ❌</option>
                                    <option value="RICHIEDE_MODIFICHE">Richiede Modifiche</option>
                                </>) : (<>
                                    <option value="NON_INVIATA">Non Inviata</option>
                                    <option value="IN_CARICAMENTO">In Caricamento</option>
                                    <option value="IN_VALUTAZIONE">In Valutazione</option>
                                    <option value="APPROVATA">Approvata ✅</option>
                                    <option value="RESPINTA">Respinta ❌</option>
                                    <option value="SOSPESA">Sospesa</option>
                                    <option value="EROGATA">Erogata 💰</option>
                                </>)}
                            </select>
                            <textarea value={cambioStato.note}
                                onChange={e => setCambioStato({...cambioStato, note: e.target.value})}
                                placeholder="Note per il collaboratore (opzionale)" rows="3"
                                className="px-4 py-3 border border-slate-300 rounded-xl" />
                            <div className="flex gap-2">
                                <button onClick={aggiornaStato}
                                    className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700">
                                    Salva
                                </button>
                                <button onClick={() => setCambioStato({ preventivoId: null, tipo: 'preventivo', stato: '', note: '' })}
                                    className="flex-1 py-3 bg-gray-300 text-gray-700 font-bold rounded-xl hover:bg-gray-400">
                                    Annulla
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── MODAL UPLOAD DOCUMENTI ──────────────────────────────── */}
            {uploadFiles.preventivoId && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
                        <h3 className="text-xl font-black mb-4">Carica Documento</h3>
                        <div className="flex flex-col gap-4">
                            <select value={uploadFiles.tipo}
                                onChange={e => setUploadFiles({...uploadFiles, tipo: e.target.value})}
                                className="px-4 py-3 border border-slate-300 rounded-xl">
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
                            <input type="file" accept=".pdf,.jpg,.jpeg"
                                onChange={e => setUploadFiles({...uploadFiles, file: e.target.files[0]})}
                                className="px-4 py-3 border border-slate-300 rounded-xl" />
                            <div className="flex gap-2">
                                <button onClick={uploadDocumento}
                                    className="flex-1 py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700">
                                    Carica
                                </button>
                                <button onClick={() => setUploadFiles({ preventivoId: null, tipo: 'CARTA_IDENTITA_FRONTE', file: null })}
                                    className="flex-1 py-3 bg-gray-300 text-gray-700 font-bold rounded-xl hover:bg-gray-400">
                                    Annulla
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
