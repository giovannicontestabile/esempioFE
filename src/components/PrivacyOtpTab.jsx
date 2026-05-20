import { useState } from 'react';
import axiosAuth from '../axiosAuth';

// Componente tab Privacy dentro SchedaCliente
// Gestisce sia modalità "in ufficio" che "invio link remoto"
export default function PrivacyOtpTab({ clienteId, nomeCliente, consensoEsistente, onRefresh }) {

    const [modalita, setModalita] = useState(null); // 'ufficio' | 'remoto' | null
    const [step, setStep] = useState('form'); // 'form' | 'otp' | 'success'
    const [telefono, setTelefono] = useState('');
    const [codiceOtp, setCodiceOtp] = useState('');
    const [tokenRemoto, setTokenRemoto] = useState(null);
    const [linkRemoto, setLinkRemoto] = useState(null);
    const [telefonoMaskerato, setTelefonoMaskerato] = useState('');
    const [loading, setLoading] = useState(false);
    const [errore, setErrore] = useState(null);

    const [consensi, setConsensi] = useState({
        consensoA: true,   // trattamento dati — obbligatorio
        consensoC: false,  // comunicazioni commerciali — opzionale
        consensoD: false,  // cessione istituti — opzionale
    });

    const resetTutto = () => {
        setModalita(null); setStep('form');
        setTelefono(''); setCodiceOtp('');
        setTokenRemoto(null); setLinkRemoto(null);
        setErrore(null); setLoading(false);
    };

    // ─────────────────────────────────────────────────────────────
    // STEP 1: Genera OTP
    // ─────────────────────────────────────────────────────────────
    const generaOtp = async () => {
        if (!telefono.trim()) { setErrore('Inserisci il numero di telefono del cliente'); return; }
        setErrore(null); setLoading(true);
        try {
            if (modalita === 'ufficio') {
                const res = await axiosAuth.post('/api/otp-privacy/genera-ufficio', { clienteId, telefono });
                setTelefonoMaskerato(res.data.telefono);
                setStep('otp');
            } else {
                const res = await axiosAuth.post('/api/otp-privacy/genera-remoto', { clienteId, telefono });
                setTokenRemoto(res.data.tokenRemoto);
                setLinkRemoto(res.data.linkFirma);
                setTelefonoMaskerato(res.data.telefono);
                setStep('otp');
            }
        } catch (err) {
            setErrore(err.response?.data?.error || 'Errore invio OTP');
        } finally { setLoading(false); }
    };

    // ─────────────────────────────────────────────────────────────
    // STEP 2: Verifica OTP (solo modalità ufficio)
    // ─────────────────────────────────────────────────────────────
    const verificaOtp = async () => {
        if (codiceOtp.trim().length !== 8) { setErrore('Il codice deve essere di 8 cifre'); return; }
        setErrore(null); setLoading(true);
        try {
            const res = await axiosAuth.post('/api/otp-privacy/verifica-ufficio', {
                clienteId, codice: codiceOtp, ...consensi
            });
            setStep('success');
            onRefresh();
        } catch (err) {
            setErrore(err.response?.data?.error || 'Codice OTP errato');
        } finally { setLoading(false); }
    };

    const copiaLink = () => {
        if (linkRemoto) {
            navigator.clipboard.writeText(linkRemoto);
            alert('Link copiato!');
        }
    };

    // ─────────────────────────────────────────────────────────────
    // Se la privacy è già firmata — mostra riepilogo
    // ─────────────────────────────────────────────────────────────
    if (consensoEsistente?.consensoTrattamentoDati) {
        return (
            <div className="space-y-4">
                <div className="bg-green-50 border-2 border-green-400 rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <span className="text-4xl">✅</span>
                        <div>
                            <h3 className="font-black text-green-800 text-xl">Privacy firmata digitalmente</h3>
                            <p className="text-green-700 text-sm">
                                Firmata il {consensoEsistente.dataFirma
                                    ? new Date(consensoEsistente.dataFirma).toLocaleString('it-IT')
                                    : '—'}
                            </p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        {[
                            { key: 'consensoTrattamentoDati', label: 'A — Trattamento dati (contrattuale)', req: true },
                            { key: 'consensoLegge', label: 'B — Adempimenti di legge', req: true },
                            { key: 'consensoComunicazioniCommerciali', label: 'C — Comunicazioni commerciali', req: false },
                            { key: 'consensoCessioneTerzi', label: 'D — Cessione istituti finanziari', req: false },
                        ].map(item => (
                            <div key={item.key} className={`p-3 rounded-xl border flex items-center gap-2 ${
                                consensoEsistente[item.key]
                                    ? 'bg-green-50 border-green-300'
                                    : 'bg-slate-50 border-slate-200'
                            }`}>
                                <span>{consensoEsistente[item.key] ? '✅' : '❌'}</span>
                                <span className="text-sm font-semibold text-slate-700">{item.label}</span>
                                {item.req && <span className="ml-auto text-xs text-red-600 font-bold">OBB.</span>}
                            </div>
                        ))}
                    </div>
                    {consensoEsistente.versioneInformativa && (
                        <p className="text-xs text-slate-400 mt-4">
                            Versione informativa: {consensoEsistente.versioneInformativa} —
                            IP/metodo: {consensoEsistente.ipFirma || '—'}
                        </p>
                    )}
                </div>
            </div>
        );
    }

    // ─────────────────────────────────────────────────────────────
    // Firma non ancora effettuata
    // ─────────────────────────────────────────────────────────────
    return (
        <div className="space-y-4">

            {/* Banner avviso */}
            <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 flex items-start gap-3">
                <span className="text-3xl flex-shrink-0">⚠️</span>
                <div>
                    <p className="font-black text-amber-900">Privacy non ancora firmata</p>
                    <p className="text-amber-700 text-sm mt-1">
                        Il cliente deve firmare l'informativa privacy tramite OTP prima di poter
                        ricevere qualsiasi preventivo. Scegli la modalità di firma.
                    </p>
                </div>
            </div>

            {/* Successo */}
            {step === 'success' && (
                <div className="bg-green-50 border-2 border-green-400 rounded-2xl p-6 text-center">
                    <span className="text-5xl block mb-3">✅</span>
                    <h3 className="font-black text-green-800 text-xl mb-1">Privacy firmata!</h3>
                    <p className="text-green-700">
                        {nomeCliente} ha firmato digitalmente la privacy tramite OTP.
                        Ora puoi procedere con il preventivo.
                    </p>
                    <button onClick={resetTutto}
                        className="mt-4 px-6 py-2 bg-green-600 text-white font-bold rounded-full hover:bg-green-700">
                        OK
                    </button>
                </div>
            )}

            {/* Selezione modalità */}
            {!modalita && step !== 'success' && (
                <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => setModalita('ufficio')}
                        className="p-6 bg-white border-2 border-slate-200 rounded-2xl hover:border-blue-400 hover:bg-blue-50 transition-all text-left group">
                        <span className="text-4xl block mb-3">🏢</span>
                        <h3 className="font-black text-slate-800 group-hover:text-blue-800 text-lg">
                            In ufficio
                        </h3>
                        <p className="text-slate-500 text-sm mt-1">
                            Il cliente è presente. Inserisci il suo numero,
                            lui riceve l'SMS e ti detta il codice.
                        </p>
                    </button>
                    <button onClick={() => setModalita('remoto')}
                        className="p-6 bg-white border-2 border-slate-200 rounded-2xl hover:border-purple-400 hover:bg-purple-50 transition-all text-left group">
                        <span className="text-4xl block mb-3">📱</span>
                        <h3 className="font-black text-slate-800 group-hover:text-purple-800 text-lg">
                            A distanza
                        </h3>
                        <p className="text-slate-500 text-sm mt-1">
                            Il cliente è lontano. Gli invii un link SMS,
                            lui firma autonomamente dal suo telefono.
                        </p>
                    </button>
                </div>
            )}

            {/* Form inserimento numero telefono */}
            {modalita && step === 'form' && (
                <div className="bg-white rounded-2xl shadow-md p-6">
                    <div className="flex justify-between items-center mb-5">
                        <h3 className="font-black text-slate-800 text-lg">
                            {modalita === 'ufficio' ? '🏢 Firma in ufficio' : '📱 Firma a distanza'}
                        </h3>
                        <button onClick={resetTutto}
                            className="text-slate-400 hover:text-slate-600 text-sm">
                            ← Cambia modalità
                        </button>
                    </div>

                    <p className="text-slate-600 text-sm mb-5">
                        {modalita === 'ufficio'
                            ? 'Inserisci il numero di cellulare del cliente. Riceverà via SMS un codice OTP di 8 cifre che dovrà comunicarti per completare la firma.'
                            : 'Inserisci il numero di cellulare del cliente. Riceverà un SMS con un link e un codice OTP per firmare autonomamente la privacy.'}
                    </p>

                    <div className="mb-5">
                        <label className="block text-sm font-bold text-slate-600 mb-2">
                            Numero di cellulare del cliente *
                        </label>
                        <div className="flex gap-3">
                            <div className="flex items-center px-3 py-3 bg-slate-100 border border-slate-300 rounded-xl text-slate-600 font-bold text-sm flex-shrink-0">
                                +39
                            </div>
                            <input
                                type="tel"
                                value={telefono}
                                onChange={e => setTelefono(e.target.value)}
                                placeholder="3XX XXX XXXX"
                                className="flex-1 px-4 py-3 border border-slate-300 rounded-xl text-lg tracking-wider"
                                maxLength="10"
                            />
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                            Inserisci solo le 10 cifre (es. 3201234567)
                        </p>
                    </div>

                    {errore && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-300 rounded-xl text-red-700 text-sm font-semibold">
                            ❌ {errore}
                        </div>
                    )}

                    <button onClick={generaOtp} disabled={loading || !telefono.trim()}
                        className="w-full py-3 bg-blue-600 text-white font-black rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg transition-all">
                        {loading ? '⏳ Invio SMS...' :
                            modalita === 'ufficio' ? '📤 Invia OTP via SMS' : '🔗 Invia link di firma via SMS'}
                    </button>
                </div>
            )}

            {/* Step OTP */}
            {step === 'otp' && (
                <div className="bg-white rounded-2xl shadow-md p-6">

                    {/* Modalità UFFICIO: operatore inserisce codice dettato dal cliente */}
                    {modalita === 'ufficio' && (
                        <>
                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
                                <p className="font-bold text-blue-800 text-sm mb-1">
                                    📱 OTP inviato a {telefonoMaskerato}
                                </p>
                                <p className="text-blue-700 text-sm">
                                    Il cliente ha ricevuto un SMS con il codice di 8 cifre.
                                    Chiedigli di comunicartelo e inseriscilo qui sotto.
                                </p>
                                <p className="text-blue-600 text-xs mt-1">⏱ Valido per 10 minuti</p>
                            </div>

                            {/* Consensi */}
                            <div className="mb-5 space-y-2">
                                <p className="text-sm font-bold text-slate-700 mb-3">
                                    Conferma i consensi espressi dal cliente:
                                </p>
                                {[
                                    { key: 'consensoA', label: 'A — Trattamento dati personali', badge: 'OBBLIGATORIO', desc: 'GDPR 679/2016 — finalità contrattuali', locked: true },
                                    { key: 'consensoC', label: 'C — Comunicazioni commerciali', badge: 'OPZIONALE', desc: 'Offerte, promozioni, rinnovi', locked: false },
                                    { key: 'consensoD', label: 'D — Cessione a istituti finanziari', badge: 'OPZIONALE', desc: 'Banche e finanziarie partner', locked: false },
                                ].map(item => (
                                    <label key={item.key}
                                        className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer border transition-all ${
                                            consensi[item.key]
                                                ? 'bg-green-50 border-green-300'
                                                : 'bg-slate-50 border-slate-200'
                                        } ${item.locked ? 'cursor-not-allowed' : ''}`}>
                                        <input type="checkbox"
                                            checked={consensi[item.key]}
                                            disabled={item.locked}
                                            onChange={e => !item.locked && setConsensi({...consensi, [item.key]: e.target.checked})}
                                            className="w-5 h-5 mt-0.5 flex-shrink-0" />
                                        <div className="flex-1">
                                            <p className="font-bold text-sm text-slate-800">
                                                {item.label}
                                                <span className={`ml-2 px-1.5 py-0.5 text-xs rounded font-bold ${
                                                    item.locked ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                                                }`}>{item.badge}</span>
                                            </p>
                                            <p className="text-xs text-slate-500">{item.desc}</p>
                                        </div>
                                    </label>
                                ))}
                            </div>

                            {/* Input codice OTP */}
                            <div className="mb-5">
                                <label className="block text-sm font-bold text-slate-700 mb-2">
                                    Codice OTP comunicato dal cliente (8 cifre)
                                </label>
                                <input
                                    type="text" inputMode="numeric" pattern="[0-9]*"
                                    value={codiceOtp}
                                    onChange={e => setCodiceOtp(e.target.value.replace(/\D/g, '').slice(0, 8))}
                                    placeholder="· · · · · · · ·"
                                    className="w-full px-4 py-4 border-2 border-slate-300 rounded-xl text-3xl text-center tracking-[0.5em] font-mono focus:border-blue-500 focus:outline-none"
                                    maxLength="8"
                                />
                                <p className="text-xs text-slate-400 text-center mt-1">
                                    {codiceOtp.length}/8 cifre inserite
                                </p>
                            </div>

                            {errore && (
                                <div className="mb-4 p-3 bg-red-50 border border-red-300 rounded-xl text-red-700 text-sm font-semibold">
                                    ❌ {errore}
                                </div>
                            )}

                            <div className="flex gap-3">
                                <button onClick={() => { setCodiceOtp(''); setStep('form'); setErrore(null); }}
                                    className="px-6 py-3 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300">
                                    ← Rinvia SMS
                                </button>
                                <button onClick={verificaOtp}
                                    disabled={loading || codiceOtp.length !== 8}
                                    className="flex-1 py-3 bg-green-600 text-white font-black rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg transition-all">
                                    {loading ? '⏳ Verifica in corso...' : '✅ Verifica e Firma Privacy'}
                                </button>
                            </div>
                        </>
                    )}

                    {/* Modalità REMOTO: operatore mostra link e attende */}
                    {modalita === 'remoto' && (
                        <>
                            <div className="bg-purple-50 border border-purple-200 rounded-xl p-5 mb-5">
                                <p className="font-bold text-purple-800 mb-1">
                                    📱 SMS inviato a {telefonoMaskerato}
                                </p>
                                <p className="text-purple-700 text-sm mb-3">
                                    Il cliente ha ricevuto il link per firmare la privacy autonomamente
                                    dal suo telefono. Non appena completa la firma, questa pagina
                                    si aggiornerà automaticamente.
                                </p>
                                <div className="bg-white border border-purple-300 rounded-lg p-3">
                                    <p className="text-xs text-purple-600 font-bold mb-1">Link inviato al cliente:</p>
                                    <p className="text-xs text-purple-900 font-mono break-all">{linkRemoto}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <button onClick={copiaLink}
                                    className="py-3 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700">
                                    📋 Copia link
                                </button>
                                <button onClick={onRefresh}
                                    className="py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700">
                                    🔄 Aggiorna stato
                                </button>
                            </div>

                            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                                <p className="text-amber-800 text-sm font-semibold mb-1">
                                    ⏱ In attesa della firma del cliente
                                </p>
                                <p className="text-amber-700 text-xs">
                                    Il link è valido 10 minuti. Se scade, usa il pulsante
                                    "Rinvia SMS" per generare un nuovo link.
                                </p>
                            </div>

                            <button onClick={() => { setStep('form'); setErrore(null); }}
                                className="w-full mt-4 py-2.5 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300">
                                ← Rinvia SMS
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
