# USE CASE: Valutazione di un elaborato

| Campo | Valore |
| --- | --- |
| Identificativo | UC_GDE_2 |
| Data | 15/11/2026 |
| Nome | Valutazione di un elaborato. |
| Versione | 0.50.000 |
| Autore | Alojzija Ruotolo |
| Descrizione | Il Docente esamina un elaborato consegnato: inserisce le correzioni, un commento, un’analisi sull’uso dell’AI e una votazione finale. |
| Attore Principale | Docente<br>Utente del Sistema incaricato di esaminare l'elaborato dello studente, fornire un feedback formativo (correzioni e commenti) e certificare il lavoro con un voto. |
| Attori Secondari | N/A |
| Entry Condition | L'attore ha effettuato il login, si trova nell'aula virtuale di una specifica classe e ha selezionato un'attività terminata per la quale vuole visionare gli elaborati non ancora valutati. |
| Exit Condition On Success | Il Sistema salva permanentemente il voto, le correzioni, i commenti e l’analisi sull’uso dell’AI, associandoli all’elaborato. Lo stato dell’elaborato viene aggiornato in ‘Valutato’ e l’esito diventa accessibile in lettura dall’account dello Studente. |
| Exit Condition On Failure | Se il Flusso non giunge al salvataggio definitivo, l’esito non viene reso visibile allo studente e l’elaborato mantiene inalterato il suo stato originario. Le modifiche non salvate vengono scartate in caso di annullamento, mentre i dati salvati come bozza restano disponibili al Docente per riprendere la valutazione. |
| Rilevanza/User Priority | Alta |
| Frequenza Stimata | 20 esecuzioni al giorno per singolo docente. |
| Extension Point | N/A |
| Generalization of | N/A |

## FLUSSO DI EVENTI PRINCIPALE (MAIN SCENARIO)

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 1 | Attore: | Il Docente seleziona l'elaborato di uno specifico studente. |
| 2 | Sistema: | Il Sistema presenta l’elaborato dello studente e rende disponibile l’accesso al relativo report sull’uso dell’AI. La funzione di valutazione viene mostrata in forma visivamente attenuata fino all’avvenuta presa visione del report. |
| 3 | Attore: | Il Docente esamina l'elaborato. |
| 4 | Attore: | Il Docente richiede la visualizzazione del report sull'uso dell'AI. |
| 5 | Sistema: | Il Sistema recupera il report e lo mostra a schermo, rendendo disponibile l’opzione di scaricarlo. |
| 6 | Attore: | Il Docente prende visione del report e richiede di procedere con l'inserimento della valutazione. |
| 7 | Sistema: | Il Sistema verifica che il Docente abbia visualizzato il report e mostra l'interfaccia per l'inserimento della valutazione. |
| 8 | Attore: | Il Docente formula la valutazione immettendo le correzioni, un commento esplicativo, un’analisi sull'uso dell'AI e la votazione finale, per poi confermare l'invio dell'esito. |
| 9 | Sistema: | Il Sistema verifica che i dati obbligatori siano compilati, registra la valutazione, aggiorna lo stato e la rende accessibile allo studente. |

## FLUSSI DI EVENTI ALTERNATIVI / ERRORE

### I Scenario/Flusso di Eventi Alternativo: Visualizzazione elaborato fallita

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 2.1 | Sistema: | Il Sistema rileva un errore nel recuperare l’elaborato. Notifica il fallimento dell'operazione, mantenendo attivo esclusivamente il comando di ritorno all'elenco degli studenti. |

### II Scenario/Flusso di eventi Alternativo: Mancata visione del report sull'uso dell'AI

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 4.1 | Attore: | Il Docente, senza aver preventivamente visualizzato il report, richiede al Sistema di procedere con l'inserimento della valutazione. |
| 4.2 | Sistema: | Il Sistema rileva che il report non è stato visualizzato, non mostra l’interfaccia di valutazione e presenta un alert bloccante sull’obbligo di presa visione del report. |
| 4.3 | Attore: | Il Docente conferma la presa visione dell'avviso. |

Il Flusso riprende dal passo 4.

### III Scenario/Flusso di eventi Alternativo: Annullamento Valutazione

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 8.1a | Attore: | Durante l'inserimento della valutazione, il Docente decide di non salvare/non inviare la valutazione, pertanto annulla l’operazione. |
| 8.2a | Sistema: | Il Sistema mostra a schermo un alert per confermare l'operazione o annullarla. |
| 8.3a | Docente: | Il Docente prende visione dell'alert e conferma l'annullamento. |
| 8.4a | Sistema: | Il Sistema annulla le modifiche non salvate, ripristina lo stato originale dell'elaborato e riporta il Docente all'elenco degli studenti. |
| 8.3b | Docente: | Il Docente prende visione dell'alert e decide di proseguire la valutazione. |
| 8.4b | Sistema: | Il Sistema consente al Docente di proseguire l'inserimento della valutazione, mantenendo i dati precedentemente inseriti. |

### IV Scenario/Flusso di eventi Alternativo: Salvataggio in Bozza

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 8.1c | Attore: | Il Docente inserisce correzioni, commento, analisi sull’uso dell’AI e voto finale, anche solo parzialmente compilati, e richiede il salvataggio in bozza anziché l’invio definitivo. |
| 8.2c | Sistema: | Il Sistema registra i dati inseriti, anche parziali e senza applicare i controlli di validazione, mantiene inalterato lo stato di consegna dell’elaborato, non rende visibile l’esito allo studente e riporta il Docente all’elenco degli studenti. |

### V Scenario/Flusso di Eventi Alternativo: Campi Obbligatori Mancanti

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 9.1a | Sistema: | Il Sistema rileva che uno o più campi obbligatori (commento, analisi sull'uso dell'AI, voto) sono vuoti o contengono solo spazi, rifiuta l'invio e mostra accanto a ciascun campo mancante il messaggio "Campo obbligatorio", richiedendo l'inserimento. |

Il Flusso riprende dal passo 8.

### VI Scenario/Flusso di Eventi Alternativo: Validazione dei dati

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 9.1b | Sistema: | Verificata la completezza, il Sistema rileva che uno o più campi non rispettano formato o limiti: voto numerico tra 0 e 10 con al più 2 cifre decimali (es. 8,50); commento al massimo 500 caratteri; analisi sull'uso dell'AI al massimo 1000; correzioni al massimo 2000. Blocca l'invio e mostra accanto a ciascun campo non conforme il messaggio "Campo non conforme", richiedendo la correzione. |

Il Flusso riprende dal passo 8.

### I Scenario/Flusso di Eventi di Errore: Interruzione di connessione o chiusura browser

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
|  | Sistema: | In caso di chiusura accidentale del browser o disconnessione, il Sistema mantiene salvato lo stato attuale e consente al Docente di riprendere lo svolgimento. |

## SPECIAL REQUIREMENTS E NOTE

| Campo | Valore |
| --- | --- |
| Special Requirements | RF_GDE_005, RF_GDE_006, RF_GDE_007, RF_GDE_010, RNF_003, RNF_004, RNF_005, RNF_007, RNF_016 |
| Note | Passo 3 e 4<br>Si è scelto di suddividere l'azione dell'attore in due passi consecutivi (esame dell'elaborato e successiva richiesta del report) anziché accorparli. Questa scelta consente di definire un punto di rientro pulito e univoco dal Flusso alternativo II, preservando la consistenza dei percorsi di branching ed evitando doppie visualizzazioni indesiderate dell'elaborato.<br><br>Flusso Alternativo II<br>L’obbligo di presa visione del report è reso nell’interfaccia attenuando visivamente la funzione di valutazione, che resta comunque selezionabile. La selezione prima della visione del report è quindi intercettata dal Sistema con un avviso bloccante, così da rendere esplicito al Docente il motivo del blocco. |

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_RAD.docx
- Versione documento: 1.2
- Sezione/pagine: 3.5.2/64-65-66-67
- Data della conversione: 2026-12-02
- Revisore della conversione: Alojzija Ruotolo
