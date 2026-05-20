import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:8081';

export default function FirmaPrivacyRemota() {
    const { token } = useParams();
    const [stato, setStato] = useState('caricamento'); // caricamento | attesa | otp | success | errore
    const [dati, setDati] = useState(null);
    const [errore, setErrore] = useState(null);
    const [codice, setCodice] = useState('');
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1); // 1=leggi informativa, 2=inserisci OTP

    const [consensi, setConsensi] = useState({
        consensoA: true,
        consensoC: false,
        consensoD: false,
    });

    useEffect(() => {
        caricaDati();
    }, [token]);

    const caricaDati = async () => {
        try {
            const res = await axios.get(`${API}/api/otp-privacy/remoto/${token}`);
            setDati(res.data);
            setStato('attesa');
        } catch (err) {
            setErrore(err.response?.data?.error || 'Link non valido o scaduto');
            setStato('errore');
        }
    };

    const verificaOtp = async () => {
        if (codice.trim().length !== 8) { setErrore('Il codice deve essere di 8 cifre'); return; }
        setErrore(null);
        setLoading(true);
        try {
            await axios.post(`${API}/api/otp-privacy/verifica-remoto/${token}`, {
                codice,
                ...consensi,
                userAgent: navigator.userAgent  // invia browser/dispositivo per log legale
            });
            setStato('success');
        } catch (err) {
            setErrore(err.response?.data?.error || 'Codice OTP errato. Riprova.');
        } finally {
            setLoading(false);
        }
    };

    // ── CARICAMENTO ────────────────────────────────────────────
    if (stato === 'caricamento') {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-600">Caricamento in corso...</p>
                </div>
            </div>
        );
    }

    // ── ERRORE / LINK SCADUTO ──────────────────────────────────
    if (stato === 'errore') {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
                    <span className="text-6xl block mb-4">❌</span>
                    <h2 className="text-2xl font-black text-slate-800 mb-3">Link non valido</h2>
                    <p className="text-slate-600 mb-6">{errore}</p>
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                        <p className="text-amber-800 text-sm font-semibold">
                            Contatta il tuo operatore per ricevere un nuovo link di firma.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // ── SUCCESSO ───────────────────────────────────────────────
    if (stato === 'success') {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
                    <span className="text-6xl block mb-4">✅</span>
                    <h2 className="text-2xl font-black text-green-800 mb-3">
                        Privacy firmata con successo!
                    </h2>
                    <p className="text-green-700 mb-2">
                        Gentile <strong>{dati?.nomeCliente}</strong>,
                    </p>
                    <p className="text-slate-600 mb-6">
                        la tua firma digitale è stata registrata. Il tuo consulente può ora
                        procedere con la richiesta di finanziamento.
                    </p>
                    <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-left">
                        <p className="text-green-800 text-sm font-bold mb-2">Riepilogo consensi firmati:</p>
                        <div className="space-y-1.5">
                            <div className="flex items-center gap-2 text-sm">
                                <span>✅</span>
                                <span className="text-slate-700">A — Trattamento dati personali (obbligatorio)</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <span>✅</span>
                                <span className="text-slate-700">B — Adempimenti di legge (presa visione)</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <span>{consensi.consensoC ? '✅' : '❌'}</span>
                                <span className="text-slate-700">C — Comunicazioni commerciali</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <span>{consensi.consensoD ? '✅' : '❌'}</span>
                                <span className="text-slate-700">D — Cessione a istituti finanziari</span>
                            </div>
                        </div>
                    </div>
                    <p className="text-xs text-slate-400 mt-6">
                        Puoi chiudere questa pagina.
                    </p>
                </div>
            </div>
        );
    }

    // ── FIRMA IN DUE STEP ─────────────────────────────────────
    return (
        <div className="min-h-screen bg-slate-50 p-4">
            <div className="max-w-lg mx-auto">

                {/* Header */}
                <div className="bg-blue-700 text-white rounded-2xl p-6 mb-6 text-center">
                    <p className="text-blue-200 text-sm mb-1">CRM Gestionale Finanziario</p>
                    <h1 className="text-2xl font-black">Firma Informativa Privacy</h1>
                    <p className="text-blue-200 text-sm mt-1">
                        Gentile <strong className="text-white">{dati?.nomeCliente}</strong>
                    </p>
                </div>

                {/* Indicatore step */}
                <div className="flex items-center mb-6">
                    <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm flex-shrink-0 ${
                        step >= 1 ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'}`}>1</div>
                    <div className="flex-1 h-1 mx-2 rounded" style={{
                        background: step >= 2 ? '#2563eb' : '#e2e8f0'
                    }}></div>
                    <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm flex-shrink-0 ${
                        step >= 2 ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'}`}>2</div>
                    <p className="ml-3 text-sm text-slate-500">
                        {step === 1 ? 'Leggi e acconsenti' : 'Inserisci codice OTP'}
                    </p>
                </div>

                {/* STEP 1: Informativa e consensi */}
                {step === 1 && (
                    <div className="bg-white rounded-2xl shadow-md p-6">
                        <h2 className="font-black text-slate-800 text-lg mb-4">
                            Informativa Privacy GDPR
                        </h2>

                        {/* Testo informativa compatto */}
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-5 max-h-64 overflow-y-auto text-sm text-slate-700 leading-relaxed">
                            <p className="font-bold text-slate-800 mb-2">
                                Informativa ai sensi dell'art. 13 Reg. UE 2016/679 (GDPR)
                            </p>
                            <p className="mb-2">
                                I suoi dati personali (nome, cognome, CF, reddito, documenti di identità)
                                sono trattati dal Titolare per le finalità di seguito indicate.
                            </p>
                            <p className="font-semibold mb-1">Finalità A — Contrattuale (obbligatoria)</p>
                            <p className="mb-2">
                                Elaborazione pratiche di finanziamento, cessione del quinto, prestiti
                                personali, mutui. Senza questo consenso non è possibile procedere.
                            </p>
                            <p className="font-semibold mb-1">Finalità B — Legge (non richiede consenso)</p>
                            <p className="mb-2">
                                Obblighi antiriciclaggio, fiscali, verso Banca d'Italia e OAM.
                            </p>
                            <p className="font-semibold mb-1">Finalità C — Comunicazioni commerciali (opzionale)</p>
                            <p className="mb-2">
                                Invio di offerte, promozioni e aggiornamenti tramite SMS/email.
                            </p>
                            <p className="font-semibold mb-1">Finalità D — Cessione a partner (opzionale)</p>
                            <p className="mb-2">
                                Trasmissione dati a banche e finanziarie convenzionate per la
                                valutazione del merito creditizio (SIC/CRIF).
                            </p>
                            <p className="font-semibold mb-1">I tuoi diritti</p>
                            <p>
                                Hai diritto di accesso, rettifica, cancellazione, portabilità e
                                opposizione. Puoi esercitarli contattando il Titolare.
                                Per reclami: www.garanteprivacy.it
                            </p>
                        </div>

                        {/* Consensi */}
                        <div className="space-y-3 mb-6">
                            {[
                                { key: 'consensoA', label: 'Acconsento al trattamento per finalità contrattuali', badge: 'OBBLIGATORIO', locked: true },
                                { key: 'consensoC', label: 'Acconsento a ricevere comunicazioni commerciali', badge: 'OPZIONALE', locked: false },
                                { key: 'consensoD', label: 'Acconsento alla cessione a istituti finanziari partner', badge: 'OPZIONALE', locked: false },
                            ].map(item => (
                                <label key={item.key}
                                    className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                                        consensi[item.key]
                                            ? 'border-green-400 bg-green-50'
                                            : 'border-slate-200 bg-slate-50'
                                    } ${item.locked ? 'cursor-default' : ''}`}>
                                    <input type="checkbox"
                                        checked={consensi[item.key]}
                                        disabled={item.locked}
                                        onChange={e => !item.locked && setConsensi({...consensi, [item.key]: e.target.checked})}
                                        className="w-5 h-5 mt-0.5 flex-shrink-0 accent-green-600" />
                                    <div>
                                        <p className="font-semibold text-slate-800 text-sm">{item.label}</p>
                                        <span className={`text-xs font-bold px-2 py-0.5 rounded mt-1 inline-block ${
                                            item.locked
                                                ? 'bg-red-100 text-red-700'
                                                : 'bg-gray-100 text-gray-600'
                                        }`}>{item.badge}</span>
                                    </div>
                                </label>
                            ))}
                        </div>

                        <p className="text-xs text-slate-400 mb-5 text-center">
                            Procedendo confermi di aver letto e compreso l'informativa.
                            La firma avverrà tramite codice OTP ricevuto via SMS.
                        </p>

                        <button onClick={() => setStep(2)}
                            disabled={!consensi.consensoA}
                            className="w-full py-4 bg-blue-600 text-white font-black rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg text-lg transition-all">
                            Continua — Inserisci il codice OTP →
                        </button>
                    </div>
                )}

                {/* STEP 2: Inserimento OTP */}
                {step === 2 && (
                    <div className="bg-white rounded-2xl shadow-md p-6">
                        <h2 className="font-black text-slate-800 text-lg mb-2">
                            Inserisci il codice OTP
                        </h2>

                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
                            <p className="text-blue-800 text-sm">
                                Hai ricevuto un SMS al numero <strong>{dati?.telefono}</strong>
                                {' '}con un codice di 8 cifre. Inseriscilo qui per completare la firma.
                            </p>
                            <p className="text-blue-600 text-xs mt-1">⏱ Il codice è valido 10 minuti</p>
                        </div>

                        <div className="mb-5">
                            <input
                                type="text" inputMode="numeric" pattern="[0-9]*"
                                value={codice}
                                onChange={e => setCodice(e.target.value.replace(/\D/g, '').slice(0, 8))}
                                placeholder="· · · · · · · ·"
                                className="w-full px-4 py-5 border-2 border-slate-300 rounded-xl text-4xl text-center tracking-[0.6em] font-mono focus:border-blue-500 focus:outline-none"
                                maxLength="8"
                                autoFocus
                            />
                            <p className="text-center text-sm text-slate-400 mt-2">
                                {codice.length}/8 cifre
                            </p>
                        </div>

                        {errore && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-300 rounded-xl text-red-700 text-sm font-semibold">
                                ❌ {errore}
                            </div>
                        )}

                        <button onClick={verificaOtp}
                            disabled={loading || codice.length !== 8}
                            className="w-full py-4 bg-green-600 text-white font-black rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg text-lg transition-all">
                            {loading ? '⏳ Verifica in corso...' : '✅ Firma la Privacy'}
                        </button>

                        <button onClick={() => { setStep(1); setCodice(''); setErrore(null); }}
                            className="w-full mt-3 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200">
                            ← Torna indietro
                        </button>
                    </div>
                )}

                <p className="text-center text-xs text-slate-400 mt-6">
                    Documento firmato ai sensi del GDPR Reg. UE 2016/679 e D.Lgs. 196/2003
                </p>
            </div>
        </div>
    );
}
