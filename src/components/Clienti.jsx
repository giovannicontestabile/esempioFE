import { useState, useEffect } from 'react';
import axiosAuth from '../axiosAuth';
import { useNavigate } from 'react-router-dom';

export default function Clienti() {
    const [clienti, setClienti] = useState([]);
    const [navigate_] = [useNavigate()];
    const navigate = navigate_;

    // ── Modalità del form ────────────────────────────────────
    // null = lista, 'nuovo' = crea, 'modifica' = modifica, 'otp' = firma OTP dopo creazione
    const [modalForm, setModalForm] = useState(null);
    const [clienteInModifica, setClienteInModifica] = useState(null);

    // Step OTP dopo creazione cliente
    // 'modalita' = scelta ufficio/remoto, 'telefono' = inserimento num, 'codice' = inserimento OTP, 'success'
    const [otpStep, setOtpStep] = useState('modalita');
    const [otpModalita, setOtpModalita] = useState(null);
    const [nuovoClienteId, setNuovoClienteId] = useState(null);
    const [nuovoClienteNome, setNuovoClienteNome] = useState('');
    const [otpTelefono, setOtpTelefono] = useState('');
    const [otpCodice, setOtpCodice] = useState('');
    const [otpTelMask, setOtpTelMask] = useState('');
    const [otpLinkRemoto, setOtpLinkRemoto] = useState(null);
    const [otpConsensi, setOtpConsensi] = useState({ consensoA: true, consensoC: false, consensoD: false });
    const [otpCodiceTest, setOtpCodiceTest] = useState(null); // visibile solo in modalità simulata
    const [otpErrore, setOtpErrore] = useState(null);

    // Form anagrafica
    const [form, setForm] = useState({
        nome: '', cognome: '', telefono: '', email: '',
        codiceFiscale: '', indirizzo: '', note: '', dataNascita: '', luogoNascita: ''
    });
    const [errori, setErrori] = useState({});

    const ruolo = localStorage.getItem('ruolo');
    const isAdmin = ruolo === 'ADMIN' || ruolo === 'SUPERADMIN';

    useEffect(() => { caricaClienti(); }, []);

    const caricaClienti = async () => {
        try { const res = await axiosAuth.get('/api/clienti'); setClienti(res.data); }
        catch (err) { console.error('Errore caricamento clienti'); }
    };

    const resetTutto = () => {
        setModalForm(null);
        setClienteInModifica(null);
        setForm({ nome: '', cognome: '', telefono: '', email: '', codiceFiscale: '', indirizzo: '', note: '', dataNascita: '', luogoNascita: '' });
        setErrori({});
        setOtpStep('modalita'); setOtpModalita(null);
        setNuovoClienteId(null); setNuovoClienteNome('');
        setOtpTelefono(''); setOtpCodice(''); setOtpTelMask('');
        setOtpLinkRemoto(null); setOtpErrore(null);
        setOtpConsensi({ consensoA: true, consensoC: false, consensoD: false });
    };

    const apriModifica = (c) => {
        setClienteInModifica(c);
        setForm({
            nome: c.nome || '', cognome: c.cognome || '', telefono: c.telefono || '',
            email: c.email || '', codiceFiscale: c.codiceFiscale || '', indirizzo: c.indirizzo || '',
            note: c.note || '', dataNascita: c.dataNascita || '', luogoNascita: c.luogoNascita || ''
        });
        setModalForm('modifica');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const eliminaCliente = async (id, nome) => {
        if (!window.confirm('Eliminare ' + nome + '?\n\nATTENZIONE: verranno eliminati anche tutti i preventivi, pratiche e documenti collegati.')) return;
        try {
            await axiosAuth.delete('/api/clienti/' + id);
            caricaClienti();
        } catch (err) {
            const msg = err.response?.data?.error || err.response?.data?.message || err.message;
            alert('Errore eliminazione: ' + msg);
            console.error('Errore delete cliente:', err);
        }
    };

    const valida = () => {
        const e = {};
        if (!form.nome.trim()) e.nome = 'Nome obbligatorio';
        if (!form.cognome.trim()) e.cognome = 'Cognome obbligatorio';
        if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Email non valida';
        if (form.telefono && !/^\d{9,10}$/.test(form.telefono.replace(/\s/g, ''))) e.telefono = 'Telefono non valido';
        if (form.codiceFiscale && !/^[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]$/i.test(form.codiceFiscale)) e.codiceFiscale = 'Codice Fiscale non valido';
        setErrori(e);
        return Object.keys(e).length === 0;
    };

    // ── SALVA CLIENTE (solo anagrafica, niente consensi) ─────
    const salvaCliente = async (e) => {
        e.preventDefault();
        if (!valida()) return;
        try {
            if (clienteInModifica) {
                // Modifica — non tocca la privacy
                await axiosAuth.put('/api/clienti/' + clienteInModifica.id, form);
                alert('Cliente aggiornato!');
                resetTutto();
                caricaClienti();
            } else {
                // Creazione nuovo — poi passa a firma OTP
                const res = await axiosAuth.post('/api/clienti', form);
                setNuovoClienteId(res.data.id);
                setNuovoClienteNome(res.data.nome + ' ' + res.data.cognome);
                // Pre-compila telefono se già inserito nell'anagrafica
                if (form.telefono) setOtpTelefono(form.telefono);
                setModalForm('otp');
                window.scrollTo({ top: 0, behavior: 'smooth' });
                caricaClienti();
            }
        } catch (err) {
            alert('Errore salvataggio: ' + (err.response?.data?.error || err.message));
        }
    };

    // ── OTP: genera codice ───────────────────────────────────
    const otpGenera = async () => {
        if (!otpTelefono.trim()) { setOtpErrore('Inserisci il numero di cellulare del cliente'); return; }
        setOtpErrore(null); setOtpLoading(true);
        try {
            if (otpModalita === 'ufficio') {
                const res = await axiosAuth.post('/api/otp-privacy/genera-ufficio', {
                    clienteId: nuovoClienteId, telefono: otpTelefono
                });
                setOtpTelMask(res.data.telefono);
                if (res.data.codiceTest) setOtpCodiceTest(res.data.codiceTest);
                setOtpStep('codice');
            } else {
                const res = await axiosAuth.post('/api/otp-privacy/genera-remoto', {
                    clienteId: nuovoClienteId, telefono: otpTelefono
                });
                setOtpTelMask(res.data.telefono);
                setOtpLinkRemoto(res.data.linkFirma);
                if (res.data.codiceTest) setOtpCodiceTest(res.data.codiceTest);
                setOtpStep('codice');
            }
        } catch (err) {
            setOtpErrore(err.response?.data?.error || 'Errore invio SMS');
        } finally { setOtpLoading(false); }
    };

    // ── OTP: verifica codice ─────────────────────────────────
    const otpVerifica = async () => {
        if (otpCodice.trim().length !== 8) { setOtpErrore('Il codice deve essere di 8 cifre'); return; }
        setOtpErrore(null); setOtpLoading(true);
        try {
            await axiosAuth.post('/api/otp-privacy/verifica-ufficio', {
                clienteId: nuovoClienteId, codice: otpCodice, ...otpConsensi
            });
            setOtpStep('success');
            caricaClienti();
        } catch (err) {
            setOtpErrore(err.response?.data?.error || 'Codice OTP errato. Riprova.');
        } finally { setOtpLoading(false); }
    };

    const inputClass = campo =>
        'w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 ' +
        (errori[campo] ? 'border-red-400 bg-red-50' : 'border-slate-300');

    const getStatoColor = s => ({
        DA_CHIAMARE: 'bg-gray-100 text-gray-700',
        CHIAMATO: 'bg-blue-100 text-blue-700',
        IN_TRATTATIVA: 'bg-amber-100 text-amber-700',
        CHIUSO: 'bg-green-100 text-green-700'
    })[s] || 'bg-gray-100 text-gray-700';

    const senzaPrivacy = clienti.filter(c => !c.consensoPrivacy).length;

    // ────────────────────────────────────────────────────────
    // RENDER
    // ────────────────────────────────────────────────────────
    return (
        <div className="p-6 bg-slate-50 min-h-screen">

            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-800">Clienti</h1>
                    <p className="text-slate-500 mt-1 text-sm">
                        {clienti.length} clienti totali
                        {senzaPrivacy > 0 && (
                            <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-700 text-xs font-bold rounded-full">
                                ⚠ {senzaPrivacy} senza privacy firmata
                            </span>
                        )}
                    </p>
                </div>
                {!modalForm && (
                    <button onClick={() => setModalForm('nuovo')}
                        className="px-6 py-3 bg-blue-600 text-white font-bold rounded-full hover:bg-blue-700 shadow-lg transition-all">
                        + Nuovo Cliente
                    </button>
                )}
                {modalForm && (
                    <button onClick={resetTutto}
                        className="px-6 py-3 bg-gray-200 text-gray-700 font-bold rounded-full hover:bg-gray-300 transition-all">
                        ✕ Chiudi
                    </button>
                )}
            </div>

            {/* ══════════════════════════════════════════════════════
                STEP 1: FORM ANAGRAFICA (nuovo o modifica)
            ══════════════════════════════════════════════════════ */}
            {(modalForm === 'nuovo' || modalForm === 'modifica') && (
                <div className="bg-white rounded-2xl shadow-md p-8 mb-6">

                    {/* Progress bar — solo per nuovo */}
                    {modalForm === 'nuovo' && (
                        <div className="flex items-center gap-3 mb-6">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-black text-sm">1</div>
                                <span className="font-bold text-blue-700 text-sm">Dati anagrafici</span>
                            </div>
                            <div className="flex-1 h-1 bg-slate-200 rounded"></div>
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-slate-200 text-slate-400 rounded-full flex items-center justify-center font-black text-sm">2</div>
                                <span className="text-slate-400 text-sm">Firma privacy OTP</span>
                            </div>
                            <div className="flex-1 h-1 bg-slate-200 rounded"></div>
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-slate-200 text-slate-400 rounded-full flex items-center justify-center font-black text-sm">3</div>
                                <span className="text-slate-400 text-sm">Completato</span>
                            </div>
                        </div>
                    )}

                    <h2 className="text-xl font-black text-slate-800 mb-6">
                        {modalForm === 'modifica'
                            ? '✏️ Modifica: ' + clienteInModifica.nome + ' ' + clienteInModifica.cognome
                            : 'Dati Anagrafici Cliente'}
                    </h2>

                    <form onSubmit={salvaCliente}>
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-1">Nome *</label>
                                <input type="text" value={form.nome} onChange={aggiorna('nome')} className={inputClass('nome')} autoComplete="off" />
                                {errori.nome && <p className="text-red-500 text-xs mt-1">{errori.nome}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-1">Cognome *</label>
                                <input type="text" value={form.cognome} onChange={aggiorna('cognome')} className={inputClass('cognome')} autoComplete="off" />
                                {errori.cognome && <p className="text-red-500 text-xs mt-1">{errori.cognome}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-1">Telefono</label>
                                <input type="tel" value={form.telefono} onChange={aggiorna('telefono')} className={inputClass('telefono')} placeholder="3XX XXX XXXX" />
                                {errori.telefono && <p className="text-red-500 text-xs mt-1">{errori.telefono}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-1">Email</label>
                                <input type="email" value={form.email} onChange={aggiorna('email')} className={inputClass('email')} />
                                {errori.email && <p className="text-red-500 text-xs mt-1">{errori.email}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-1">Codice Fiscale</label>
                                <input type="text" value={form.codiceFiscale}
                                    onChange={e => setForm(f => ({ ...f, codiceFiscale: e.target.value.toUpperCase() }))}
                                    className={inputClass('codiceFiscale')} maxLength="16" />
                                {errori.codiceFiscale && <p className="text-red-500 text-xs mt-1">{errori.codiceFiscale}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-1">Indirizzo</label>
                                <input type="text" value={form.indirizzo} onChange={aggiorna('indirizzo')} className={inputClass('indirizzo')} />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-1">Data di Nascita</label>
                                <input type="date" value={form.dataNascita} onChange={aggiorna('dataNascita')} className={inputClass('dataNascita')} />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-600 mb-1">Luogo di Nascita</label>
                                <input type="text" value={form.luogoNascita} onChange={aggiorna('luogoNascita')} className={inputClass('luogoNascita')} />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-sm font-semibold text-slate-600 mb-1">Note</label>
                                <textarea value={form.note} onChange={aggiorna('note')} rows="2"
                                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none" />
                            </div>
                        </div>

                        {modalForm === 'nuovo' && (
                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
                                <p className="text-blue-800 text-sm font-semibold">
                                    ℹ️ Dopo aver salvato i dati anagrafici, procederai direttamente alla firma digitale
                                    della privacy tramite OTP SMS — nessun modulo cartaceo richiesto.
                                </p>
                            </div>
                        )}

                        <div className="flex gap-3 justify-end">
                            <button type="button" onClick={resetTutto}
                                className="px-6 py-3 bg-gray-200 text-gray-700 font-bold rounded-full hover:bg-gray-300">
                                Annulla
                            </button>
                            <button type="submit"
                                className={'px-8 py-3 text-white font-bold rounded-full shadow transition-all ' +
                                    (modalForm === 'modifica' ? 'bg-amber-600 hover:bg-amber-700' : 'bg-blue-600 hover:bg-blue-700')}>
                                {modalForm === 'modifica' ? '💾 Salva Modifiche' : 'Avanti — Firma Privacy →'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ══════════════════════════════════════════════════════
                STEP 2: FIRMA PRIVACY CON OTP
            ══════════════════════════════════════════════════════ */}
            {modalForm === 'otp' && (
                <div className="bg-white rounded-2xl shadow-md p-8 mb-6">

                    {/* Progress bar */}
                    <div className="flex items-center gap-3 mb-6">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center font-black text-sm">✓</div>
                            <span className="text-green-600 text-sm font-bold">Dati anagrafici</span>
                        </div>
                        <div className="flex-1 h-1 bg-blue-600 rounded"></div>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-black text-sm">2</div>
                            <span className="font-bold text-blue-700 text-sm">Firma privacy OTP</span>
                        </div>
                        <div className="flex-1 h-1 bg-slate-200 rounded"></div>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-slate-200 text-slate-400 rounded-full flex items-center justify-center font-black text-sm">3</div>
                            <span className="text-slate-400 text-sm">Completato</span>
                        </div>
                    </div>

                    <div className="flex justify-between items-start mb-5">
                        <div>
                            <h2 className="text-xl font-black text-slate-800">Firma Privacy — {nuovoClienteNome}</h2>
                            <p className="text-slate-500 text-sm mt-1">
                                Cliente creato ✅ — ora firma l'informativa privacy tramite OTP SMS
                            </p>
                        </div>
                        <button onClick={() => {
                                alert('Il cliente è stato creato ma la privacy non è ancora firmata.\nPotrai firmarla dalla Scheda Cliente → tab Privacy.');
                                resetTutto();
                            }}
                            className="text-slate-400 hover:text-slate-600 text-sm underline">
                            Firma dopo →
                        </button>
                    </div>

                    {/* SUCCESS */}
                    {otpStep === 'success' && (
                        <div className="text-center py-8">
                            <span className="text-6xl block mb-4">✅</span>
                            <h3 className="font-black text-green-800 text-2xl mb-2">Privacy firmata!</h3>
                            <p className="text-green-700 mb-6">
                                <strong>{nuovoClienteNome}</strong> ha firmato digitalmente l'informativa privacy.
                                Puoi ora procedere con la creazione di un preventivo.
                            </p>
                            <div className="flex gap-3 justify-center">
                                <button onClick={() => navigate('/clienti/' + nuovoClienteId)}
                                    className="px-6 py-3 bg-blue-600 text-white font-bold rounded-full hover:bg-blue-700 shadow">
                                    📋 Apri Scheda Cliente
                                </button>
                                <button onClick={() => navigate('/preventivi?clienteId=' + nuovoClienteId)}
                                    className="px-6 py-3 bg-green-600 text-white font-bold rounded-full hover:bg-green-700 shadow">
                                    📊 Crea Preventivo →
                                </button>
                                <button onClick={resetTutto}
                                    className="px-6 py-3 bg-slate-200 text-slate-700 font-bold rounded-full hover:bg-slate-300">
                                    + Altro Cliente
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP: Scelta modalità */}
                    {otpStep === 'modalita' && (
                        <div className="grid grid-cols-2 gap-4">
                            <button onClick={() => { setOtpModalita('ufficio'); setOtpStep('telefono'); }}
                                className="p-6 border-2 border-slate-200 rounded-2xl hover:border-blue-400 hover:bg-blue-50 transition-all text-left group">
                                <span className="text-4xl block mb-3">🏢</span>
                                <h3 className="font-black text-slate-800 group-hover:text-blue-800 text-lg">In ufficio</h3>
                                <p className="text-slate-500 text-sm mt-1">
                                    Il cliente è presente. Inserisci il suo numero, lui riceve l'SMS
                                    e ti detta il codice OTP.
                                </p>
                            </button>
                            <button onClick={() => { setOtpModalita('remoto'); setOtpStep('telefono'); }}
                                className="p-6 border-2 border-slate-200 rounded-2xl hover:border-purple-400 hover:bg-purple-50 transition-all text-left group">
                                <span className="text-4xl block mb-3">📱</span>
                                <h3 className="font-black text-slate-800 group-hover:text-purple-800 text-lg">A distanza</h3>
                                <p className="text-slate-500 text-sm mt-1">
                                    Il cliente è lontano. Gli invii un link SMS e lui firma
                                    autonomamente dal suo telefono.
                                </p>
                            </button>
                        </div>
                    )}

                    {/* STEP: Inserimento telefono */}
                    {otpStep === 'telefono' && (
                        <div>
                            <div className="flex items-center gap-2 mb-5">
                                <button onClick={() => setOtpStep('modalita')} className="text-slate-400 hover:text-slate-600 text-sm">← Cambia</button>
                                <span className="text-sm font-bold text-slate-600">
                                    {otpModalita === 'ufficio' ? '🏢 In ufficio' : '📱 A distanza'}
                                </span>
                            </div>
                            <p className="text-slate-600 text-sm mb-5">
                                {otpModalita === 'ufficio'
                                    ? 'Il cliente riceverà un SMS con il codice OTP di 8 cifre da comunicarti.'
                                    : 'Il cliente riceverà un SMS con link e codice OTP per firmare autonomamente.'}
                            </p>
                            <div className="mb-5">
                                <label className="block text-sm font-bold text-slate-600 mb-2">Cellulare del cliente *</label>
                                <div className="flex gap-3">
                                    <div className="flex items-center px-3 py-3 bg-slate-100 border border-slate-300 rounded-xl text-slate-600 font-bold text-sm flex-shrink-0">+39</div>
                                    <input type="tel" value={otpTelefono}
                                        onChange={e => setOtpTelefono(e.target.value)}
                                        placeholder="3XX XXX XXXX"
                                        className="flex-1 px-4 py-3 border border-slate-300 rounded-xl text-lg tracking-wider"
                                        maxLength="10" autoFocus />
                                </div>
                                <p className="text-xs text-slate-400 mt-1">10 cifre senza prefisso (es. 3201234567)</p>
                            </div>
                            {otpErrore && <p className="mb-4 p-3 bg-red-50 border border-red-300 rounded-xl text-red-700 text-sm font-semibold">❌ {otpErrore}</p>}
                            <button onClick={otpGenera} disabled={otpLoading || !otpTelefono.trim()}
                                className="w-full py-3 bg-blue-600 text-white font-black rounded-xl hover:bg-blue-700 disabled:opacity-50 shadow-lg transition-all">
                                {otpLoading ? '⏳ Invio SMS...' : otpModalita === 'ufficio' ? '📤 Invia OTP via SMS' : '🔗 Invia link via SMS'}
                            </button>
                        </div>
                    )}

                    {/* STEP: Inserimento codice OTP (modalità ufficio) */}
                    {otpStep === 'codice' && otpModalita === 'ufficio' && (
                        <div>
                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
                                <p className="font-bold text-blue-800 text-sm">📱 OTP inviato a {otpTelMask}</p>
                                <p className="text-blue-600 text-xs mt-1">⏱ Valido 10 minuti — chiedi al cliente il codice SMS</p>
                            </div>

                            {/* Box codice TEST — visibile solo finché non si attiva Twilio */}
                            {otpCodiceTest && (
                                <div className="bg-yellow-50 border-2 border-yellow-400 rounded-xl p-4 mb-5">
                                    <p className="text-yellow-800 text-xs font-bold mb-1">
                                        🧪 MODALITÀ TEST — SMS simulato (rimuovere in produzione)
                                    </p>
                                    <p className="text-yellow-700 text-sm mb-2">
                                        Codice che il cliente avrebbe ricevuto via SMS:
                                    </p>
                                    <p className="text-4xl font-black text-yellow-900 tracking-[0.4em] text-center py-3 bg-white rounded-xl border border-yellow-300">
                                        {otpCodiceTest}
                                    </p>
                                    <button onClick={() => setOtpCodice(otpCodiceTest)}
                                        className="w-full mt-3 py-2 bg-yellow-500 text-white text-sm font-bold rounded-lg hover:bg-yellow-600">
                                        ↓ Inserisci automaticamente nel campo
                                    </button>
                                </div>
                            )}

                            {/* Consensi */}
                            <p className="text-sm font-bold text-slate-700 mb-3">Consensi espressi dal cliente:</p>
                            <div className="space-y-2 mb-5">
                                {[
                                    { key: 'consensoA', label: 'A — Trattamento dati personali', badge: 'OBBLIGATORIO', locked: true },
                                    { key: 'consensoC', label: 'C — Comunicazioni commerciali', badge: 'OPZIONALE', locked: false },
                                    { key: 'consensoD', label: 'D — Cessione a istituti finanziari', badge: 'OPZIONALE', locked: false },
                                ].map(item => (
                                    <label key={item.key}
                                        className={'flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ' +
                                            (otpConsensi[item.key] ? 'bg-green-50 border-green-300' : 'bg-slate-50 border-slate-200')}>
                                        <input type="checkbox" checked={otpConsensi[item.key]} disabled={item.locked}
                                            onChange={e => !item.locked && setOtpConsensi(c => ({ ...c, [item.key]: e.target.checked }))}
                                            className="w-5 h-5 mt-0.5 flex-shrink-0" />
                                        <div>
                                            <p className="font-bold text-sm text-slate-800">{item.label}
                                                <span className={'ml-2 px-1.5 py-0.5 text-xs rounded font-bold ' +
                                                    (item.locked ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600')}>
                                                    {item.badge}
                                                </span>
                                            </p>
                                        </div>
                                    </label>
                                ))}
                            </div>

                            <div className="mb-5">
                                <label className="block text-sm font-bold text-slate-700 mb-2">Codice OTP (8 cifre) comunicato dal cliente</label>
                                <input type="text" inputMode="numeric" value={otpCodice}
                                    onChange={e => setOtpCodice(e.target.value.replace(/\D/g, '').slice(0, 8))}
                                    placeholder="· · · · · · · ·"
                                    className="w-full px-4 py-4 border-2 border-slate-300 rounded-xl text-3xl text-center tracking-[0.5em] font-mono focus:border-blue-500 focus:outline-none"
                                    maxLength="8" autoFocus />
                                <p className="text-xs text-slate-400 text-center mt-1">{otpCodice.length}/8 cifre</p>
                            </div>
                            {otpErrore && <p className="mb-4 p-3 bg-red-50 border border-red-300 rounded-xl text-red-700 text-sm font-semibold">❌ {otpErrore}</p>}
                            <div className="flex gap-3">
                                <button onClick={() => { setOtpCodice(''); setOtpStep('telefono'); setOtpErrore(null); }}
                                    className="px-5 py-3 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300">
                                    ← Rinvia SMS
                                </button>
                                <button onClick={otpVerifica} disabled={otpLoading || otpCodice.length !== 8}
                                    className="flex-1 py-3 bg-green-600 text-white font-black rounded-xl hover:bg-green-700 disabled:opacity-50 shadow-lg transition-all">
                                    {otpLoading ? '⏳ Verifica...' : '✅ Verifica e Firma Privacy'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP: Attesa firma remota */}
                    {otpStep === 'codice' && otpModalita === 'remoto' && (
                        <div>
                            <div className="bg-purple-50 border border-purple-200 rounded-xl p-5 mb-5">
                                <p className="font-bold text-purple-800 mb-1">📱 SMS inviato a {otpTelMask}</p>
                                <p className="text-purple-700 text-sm mb-3">
                                    Il cliente ha ricevuto il link per firmare autonomamente.
                                    Quando ha completato, clicca "Aggiorna stato".
                                </p>
                                <div className="bg-white border border-purple-200 rounded-lg p-3">
                                    <p className="text-xs text-purple-600 font-bold mb-1">Link inviato:</p>
                                    <p className="text-xs font-mono break-all text-purple-900">{otpLinkRemoto}</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <button onClick={() => navigator.clipboard.writeText(otpLinkRemoto).then(() => alert('Link copiato!'))}
                                    className="py-3 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700">
                                    📋 Copia link
                                </button>
                                <button onClick={caricaClienti}
                                    className="py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700">
                                    🔄 Aggiorna stato
                                </button>
                            </div>
                            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl mb-4">
                                <p className="text-amber-800 text-sm font-semibold">⏱ Link valido 10 minuti</p>
                                <p className="text-amber-600 text-xs mt-1">Se scade usa "← Rinvia SMS" per generarne uno nuovo.</p>
                            </div>
                            <button onClick={() => { setOtpStep('telefono'); setOtpErrore(null); }}
                                className="w-full py-2.5 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300">
                                ← Rinvia SMS
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* ══════════════════════════════════════════════════════
                LISTA CLIENTI
            ══════════════════════════════════════════════════════ */}
            {!modalForm && (
                <div className="grid gap-4">
                    {clienti.length === 0 ? (
                        <div className="text-center py-20 text-slate-400">
                            <p className="text-5xl mb-3">📋</p>
                            <p>Nessun cliente ancora. Aggiungine uno!</p>
                        </div>
                    ) : clienti.map(c => (
                        <div key={c.id} className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-all border border-slate-100">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-lg flex-shrink-0">
                                        {c.nome?.[0]}{c.cognome?.[0]}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h3 className="text-lg font-black text-slate-800">{c.nome} {c.cognome}</h3>
                                            <span className={'px-2 py-0.5 text-xs font-bold rounded-full ' +
                                                (c.consensoPrivacy ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
                                                {c.consensoPrivacy ? '✓ Privacy OK' : '⚠ Privacy mancante'}
                                            </span>
                                        </div>
                                        <p className="text-slate-500 text-sm">
                                            {c.telefono && '📞 ' + c.telefono}
                                            {c.telefono && c.email && '  ·  '}
                                            {c.email && '✉ ' + c.email}
                                        </p>
                                        {c.codiceFiscale && <p className="text-slate-400 text-xs">CF: {c.codiceFiscale}</p>}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                                    <select value={c.statoChiamata || 'DA_CHIAMARE'}
                                        onChange={e => axiosAuth.put('/api/clienti/' + c.id + '/stato', { stato: e.target.value }).then(caricaClienti)}
                                        className={'text-xs font-bold rounded-full px-3 py-1.5 border-0 cursor-pointer ' + getStatoColor(c.statoChiamata)}>
                                        <option value="DA_CHIAMARE">Da chiamare</option>
                                        <option value="CHIAMATO">Chiamato</option>
                                        <option value="IN_TRATTATIVA">In trattativa</option>
                                        <option value="CHIUSO">Chiuso</option>
                                    </select>
                                    <button onClick={() => navigate('/clienti/' + c.id)}
                                        className="px-3 py-1.5 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700">
                                        📋 Scheda
                                    </button>
                                    <button onClick={() => apriModifica(c)}
                                        className="px-3 py-1.5 bg-amber-500 text-white text-sm font-bold rounded-lg hover:bg-amber-600">
                                        ✏️ Modifica
                                    </button>
                                    <button onClick={() => navigate('/preventivi?clienteId=' + c.id)}
                                        className="px-3 py-1.5 bg-green-600 text-white text-sm font-bold rounded-lg hover:bg-green-700">
                                        + Preventivo
                                    </button>
                                    {isAdmin && (
                                        <button onClick={() => eliminaCliente(c.id, c.nome + ' ' + c.cognome)}
                                            className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                                            🗑️
                                        </button>
                                    )}
                                </div>
                            </div>
                            {c.note && (
                                <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                                    <p className="text-slate-600 text-sm">📝 {c.note}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
