const InformativaPrivacy = () => {
    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4">
            <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-10">
                <div className="text-center mb-10">
                    <div className="text-5xl mb-4">🔒</div>
                    <h1 className="text-3xl font-black text-slate-800">Informativa sulla Privacy</h1>
                    <p className="text-slate-500 mt-2">Versione 1.0 – Ai sensi del GDPR 679/2016</p>
                </div>

                <div className="space-y-8 text-slate-700 leading-relaxed">

                    <section>
                        <h2 className="text-xl font-black text-slate-800 mb-3 pb-2 border-b-2 border-blue-100">
                            1. Titolare del Trattamento
                        </h2>
                        <p>Il titolare del trattamento dei dati personali è la società che ha incaricato il consulente finanziario. I dati di contatto del titolare sono disponibili presso i nostri uffici.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-black text-slate-800 mb-3 pb-2 border-b-2 border-blue-100">
                            2. Dati Raccolti
                        </h2>
                        <p className="mb-3">Raccogliamo le seguenti categorie di dati personali:</p>
                        <ul className="space-y-2 ml-4">
                            <li className="flex items-start gap-2"><span className="text-blue-500 mt-1">•</span><div><strong>Dati anagrafici:</strong> nome, cognome, data e luogo di nascita, codice fiscale, indirizzo</div></li>
                            <li className="flex items-start gap-2"><span className="text-blue-500 mt-1">•</span><div><strong>Dati di contatto:</strong> telefono, email</div></li>
                            <li className="flex items-start gap-2"><span className="text-blue-500 mt-1">•</span><div><strong>Dati reddituali:</strong> buste paga, cedolini pensione, CUD, modello UNICO</div></li>
                            <li className="flex items-start gap-2"><span className="text-blue-500 mt-1">•</span><div><strong>Documenti di identità:</strong> carta d'identità, patente, passaporto</div></li>
                            <li className="flex items-start gap-2"><span className="text-blue-500 mt-1">•</span><div><strong>Dati finanziari:</strong> informazioni sui finanziamenti richiesti e in corso</div></li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-black text-slate-800 mb-3 pb-2 border-b-2 border-blue-100">
                            3. Finalità del Trattamento
                        </h2>
                        <div className="space-y-3">
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <strong>A. Finalità contrattuali (obbligatorio)</strong>
                                <p className="text-sm mt-1">Elaborazione di preventivi, pratiche di finanziamento, cessione del quinto, prestiti personali e mutui. Base giuridica: esecuzione di un contratto.</p>
                            </div>
                            <div className="p-3 bg-green-50 rounded-lg">
                                <strong>B. Comunicazioni commerciali (opzionale)</strong>
                                <p className="text-sm mt-1">Invio di offerte, promozioni e aggiornamenti sui nostri servizi. Base giuridica: consenso dell'interessato.</p>
                            </div>
                            <div className="p-3 bg-purple-50 rounded-lg">
                                <strong>C. Cessione a istituti finanziari (opzionale)</strong>
                                <p className="text-sm mt-1">Trasmissione dei dati a banche e finanziarie partner per la valutazione del merito creditizio. Base giuridica: consenso dell'interessato.</p>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-xl font-black text-slate-800 mb-3 pb-2 border-b-2 border-blue-100">
                            4. Conservazione dei Dati
                        </h2>
                        <p>I dati personali sono conservati per il tempo strettamente necessario alle finalità indicate e comunque non oltre <strong>10 anni</strong> dalla conclusione del rapporto contrattuale, salvo obblighi di legge più lunghi.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-black text-slate-800 mb-3 pb-2 border-b-2 border-blue-100">
                            5. Diritti dell'Interessato
                        </h2>
                        <p className="mb-3">Ai sensi degli artt. 15-22 del GDPR, Lei ha il diritto di:</p>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                ['📋', 'Accesso', 'Ottenere conferma se trattiamo i Suoi dati'],
                                ['✏️', 'Rettifica', 'Correggere dati inesatti o incompleti'],
                                ['🗑️', 'Cancellazione', 'Richiedere la cancellazione dei dati'],
                                ['⏸️', 'Limitazione', 'Limitare il trattamento in certi casi'],
                                ['📦', 'Portabilità', 'Ricevere i dati in formato strutturato'],
                                ['🚫', 'Opposizione', 'Opporsi al trattamento per marketing'],
                            ].map(([emoji, titolo, desc]) => (
                                <div key={titolo} className="p-3 border border-slate-200 rounded-lg">
                                    <p className="font-bold text-slate-800">{emoji} {titolo}</p>
                                    <p className="text-sm text-slate-600 mt-1">{desc}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section>
                        <h2 className="text-xl font-black text-slate-800 mb-3 pb-2 border-b-2 border-blue-100">
                            6. Sicurezza dei Dati
                        </h2>
                        <p>Adottiamo misure tecniche e organizzative adeguate per proteggere i Suoi dati da accessi non autorizzati, perdita, distruzione o alterazione, incluse la cifratura dei dati e l'accesso limitato al personale autorizzato.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-black text-slate-800 mb-3 pb-2 border-b-2 border-blue-100">
                            7. Reclami
                        </h2>
                        <p>Ha il diritto di proporre reclamo al <strong>Garante per la Protezione dei Dati Personali</strong> (www.garanteprivacy.it) se ritiene che il trattamento dei Suoi dati violi il GDPR.</p>
                    </section>

                    <div className="bg-slate-100 rounded-xl p-6 text-center text-sm text-slate-600">
                        <p>Informativa aggiornata al <strong>2025</strong> — Versione 1.0</p>
                        <p className="mt-1">Per esercitare i Suoi diritti o per qualsiasi informazione, contatti il Suo consulente.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InformativaPrivacy;
