# Category Partition e Test Case — UC_GDE_2 — Valutazione di un elaborato

- Use Case: UC_GDE_2
- Riferimento al Use Case: /doc/rad/uc/UC_GDE_2.md

## Category Partition

In conformità al metodo Category Partition, il caso d'uso UC_GDE_2 (Valutazione di un elaborato) è stato modellato come singola unità funzionale end-to-end. Per garantire la mutua esclusività delle scelte, evitare sovrapposizioni tra controllo di obbligatorietà e dominio/lunghezza e gestire correttamente i vincoli, i parametri Voto finale, Commento esplicativo e Analisi sull'uso dell'AI sono stati scomposti in categorie distinte per compilazione, formato, intervallo/lunghezza e precisione decimale. Le interruzioni di rete e la chiusura del browser possono verificarsi in qualsiasi momento successivo al recupero dell'elaborato e sono quindi modellate come scelte indipendenti dal punto del flusso.

| Campo | Valore |
| --- | --- |
| PARAMETRI | Richiesta accesso alla valutazione, Azione richiesta sulla valutazione, Dati inseriti nel form (salvataggio in bozza), Voto finale, Commento esplicativo, Analisi sull'uso dell'AI, Correzioni |
| OGGETTI DELL'AMBIENTE | Database, Connessione di rete, Browser |

| CATEGORIE | SCELTE |
| --- | --- |
| Esito recupero e stato dell'elaborato | EE1 elaborato recuperato correttamente e non ancora valutato [property ElaboratoDisponibile] |
| Esito recupero e stato dell'elaborato | EE2 errore nel recupero dell'elaborato [error] |
| Stato presa visione report AI | PR1 report AI visualizzato prima di valutare [if ElaboratoDisponibile] [property ReportVisualizzato] |
| Stato presa visione report AI | PR2 report AI non visualizzato [if ElaboratoDisponibile] [error] |
| Stato connessione di rete | CR1 connessione attiva e stabile [if ElaboratoDisponibile] [property ConnessioneStabile] |
| Stato connessione di rete | CR2 disconnessione / perdita di rete [if ElaboratoDisponibile] [error] |
| Stato sessione browser | SB1 finestra aperta [if ElaboratoDisponibile] [property BrowserStabile] |
| Stato sessione browser | SB2 chiusura accidentale del browser [if ElaboratoDisponibile] [error] |
| Comando gestione valutazione | CG1 invio definitivo della valutazione [if ReportVisualizzato AND ConnessioneStabile AND BrowserStabile] [property InvioDefinitivo] |
| Comando gestione valutazione | CG2 salvataggio in bozza [if ReportVisualizzato AND ConnessioneStabile AND BrowserStabile] [property Bozza] |
| Comando gestione valutazione | CG3 annullamento valutazione con conferma [if ReportVisualizzato AND ConnessioneStabile AND BrowserStabile] [single] |
| Comando gestione valutazione | CG4 annullamento valutazione poi proseguito [if ReportVisualizzato AND ConnessioneStabile AND BrowserStabile] [single] |
| Contenuto della bozza | CB1 tutti i campi compilati, con dati conformi [if Bozza] |
| Contenuto della bozza | CB2 compilazione parziale (almeno un campo compilato), con dati conformi [if Bozza] |
| Contenuto della bozza | CB3 almeno un campo compilato con dati non conformi [if Bozza] |
| Contenuto della bozza | CB4 nessun campo compilato [if Bozza] |
| Compilazione del voto | CV1 campo vuoto [if InvioDefinitivo] [error] |
| Compilazione del voto | CV2 campo contenente esclusivamente spazi [if InvioDefinitivo] [error] |
| Compilazione del voto | CV3 campo contenente almeno un carattere diverso dallo spazio [if InvioDefinitivo] [property VotoCompilato] |
| Formato del voto | FV1 valore non numerico [if VotoCompilato] [error] |
| Formato del voto | FV2 valore numerico [if VotoCompilato] [property VotoNumerico] |
| Intervallo del voto | IV1 voto < 0 [if VotoNumerico] [error] |
| Intervallo del voto | IV2 voto = 0 [if VotoNumerico] [single] |
| Intervallo del voto | IV3 0 < voto < 10 [if VotoNumerico] |
| Intervallo del voto | IV4 voto = 10 [if VotoNumerico] [single] |
| Intervallo del voto | IV5 voto > 10 [if VotoNumerico] [error] |
| Precisione decimale del voto | DV1 nessuna cifra decimale [if VotoNumerico] |
| Precisione decimale del voto | DV2 una cifra decimale [if VotoNumerico] [single] |
| Precisione decimale del voto | DV3 due cifre decimali [if VotoNumerico] [single] |
| Precisione decimale del voto | DV4 più di due cifre decimali [if VotoNumerico] [error] |
| Compilazione del commento esplicativo | CC1 campo vuoto [if InvioDefinitivo] [error] |
| Compilazione del commento esplicativo | CC2 campo contenente esclusivamente spazi [if InvioDefinitivo] [error] |
| Compilazione del commento esplicativo | CC3 campo contenente almeno un carattere diverso dallo spazio [if InvioDefinitivo] [property CommentoCompilato] |
| Lunghezza del commento esplicativo | LC1 1 ≤ L < 500 [if CommentoCompilato] |
| Lunghezza del commento esplicativo | LC2 L = 500 [if CommentoCompilato] [single] |
| Lunghezza del commento esplicativo | LC3 L > 500 [if CommentoCompilato] [error] |
| Compilazione analisi sull'uso dell'AI | CA1 campo vuoto [if InvioDefinitivo] [error] |
| Compilazione analisi sull'uso dell'AI | CA2 campo contenente esclusivamente spazi [if InvioDefinitivo] [error] |
| Compilazione analisi sull'uso dell'AI | CA3 campo contenente almeno un carattere diverso dallo spazio [if InvioDefinitivo] [property AnalisiCompilata] |
| Lunghezza analisi sull'uso dell'AI | LA1 1 ≤ L < 1000 [if AnalisiCompilata] |
| Lunghezza analisi sull'uso dell'AI | LA2 L = 1000 [if AnalisiCompilata] [single] |
| Lunghezza analisi sull'uso dell'AI | LA3 L > 1000 [if AnalisiCompilata] [error] |
| Presenza e lunghezza correzioni | CO1 vuoto (L = 0 caratteri) [if InvioDefinitivo] |
| Presenza e lunghezza correzioni | CO2 lunghezza interna valida (1 ≤ L < 2000 caratteri) [if InvioDefinitivo] |
| Presenza e lunghezza correzioni | CO3 valore limite massimo (L = 2000 caratteri) [if InvioDefinitivo] [single] |
| Presenza e lunghezza correzioni | CO4 oltre il limite massimo (L > 2000 caratteri) [if InvioDefinitivo] [error] |

## Test Frame e Oracolo

| TEST FRAME | ORACOLO |
| --- | --- |
| EE2 | Il Sistema rileva un errore nel recuperare l'elaborato, notifica il fallimento dell'operazione e mantiene attivo esclusivamente il comando di ritorno all'elenco degli studenti. |
| EE1-PR2 | Il Sistema rileva che il report sull'uso dell'AI non è stato visualizzato, non mostra l'interfaccia di valutazione e presenta un alert bloccante sull'obbligo di presa visione del report; alla conferma dell'avviso, il flusso riprende dalla richiesta di visualizzazione del report. |
| EE1-CR2 | In qualsiasi momento successivo al recupero dell'elaborato, in caso di interruzione della connessione di rete, il Sistema non registra la valutazione, mantiene salvato lo stato attuale e consente al Docente di riprendere lo svolgimento della valutazione. |
| EE1-SB2 | In qualsiasi momento successivo al recupero dell'elaborato, in caso di chiusura accidentale del browser, il Sistema non registra la valutazione, mantiene salvato lo stato attuale e consente al Docente di riprendere lo svolgimento della valutazione. |
| EE1-PR1-CR1-SB1-CG3 | Il Sistema mostra un alert di conferma annullamento; alla conferma del Docente, scarta le modifiche non salvate, ripristina lo stato originale dell'elaborato e riporta il Docente all'elenco degli studenti. |
| EE1-PR1-CR1-SB1-CG4 | Il Sistema mostra un alert di conferma annullamento; scegliendo di proseguire la valutazione, consente al Docente di continuare l'inserimento mantenendo i dati precedentemente inseriti. |
| EE1-PR1-CR1-SB1-CG2-CB1 | Il Sistema registra tutti i dati inseriti in stato di bozza senza applicare validazioni, mantiene inalterato lo stato di consegna dell'elaborato, non rende visibile l'esito allo Studente, riporta il Docente all'elenco degli studenti e mantiene disponibile la bozza salvata per riprendere la valutazione. |
| EE1-PR1-CR1-SB1-CG2-CB2 | Il Sistema registra i dati parzialmente compilati in stato di bozza senza applicare validazioni, mantiene inalterato lo stato di consegna dell'elaborato, non rende visibile l'esito allo Studente, riporta il Docente all'elenco degli studenti e mantiene disponibile la bozza salvata per riprendere la valutazione. |
| EE1-PR1-CR1-SB1-CG2-CB3 | Il Sistema registra i dati in stato di bozza senza applicare validazioni, anche se non conformi, mantiene inalterato lo stato di consegna dell'elaborato, non rende visibile l'esito allo Studente, riporta il Docente all'elenco degli studenti e mantiene disponibile la bozza salvata per riprendere la valutazione. |
| EE1-PR1-CR1-SB1-CG2-CB4 | Il Sistema registra la bozza senza dati compilati senza applicare validazioni, mantiene inalterato lo stato di consegna dell'elaborato, non rende visibile l'esito allo Studente, riporta il Docente all'elenco degli studenti e mantiene disponibile la bozza salvata per riprendere la valutazione. |
| EE1-PR1-CR1-SB1-CG1-CV1-CC3-LC1-CA3-LA1-CO1 | Il Sistema rileva che il campo obbligatorio voto è vuoto, rifiuta l'invio, evidenzia il campo non validato ("Campo obbligatorio") e consente al Docente di integrare o correggere i dati inseriti. |
| EE1-PR1-CR1-SB1-CG1-CV2-CC3-LC1-CA3-LA1-CO1 | Il Sistema rileva che il campo obbligatorio voto contiene esclusivamente spazi, rifiuta l'invio, evidenzia il campo non validato ("Campo obbligatorio") e consente al Docente di integrare o correggere i dati inseriti. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC1-CA3-LA1-CO1 | Il Sistema rileva che il campo obbligatorio commento esplicativo è vuoto, rifiuta l'invio, evidenzia il campo non validato ("Campo obbligatorio") e consente al Docente di integrare o correggere i dati inseriti. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC2-CA3-LA1-CO1 | Il Sistema rileva che il campo obbligatorio commento esplicativo contiene esclusivamente spazi, rifiuta l'invio, evidenzia il campo non validato ("Campo obbligatorio") e consente al Docente di integrare o correggere i dati inseriti. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC1-CA1-CO1 | Il Sistema rileva che il campo obbligatorio analisi sull'uso dell'AI è vuoto, rifiuta l'invio, evidenzia il campo non validato ("Campo obbligatorio") e consente al Docente di integrare o correggere i dati inseriti. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC1-CA2-CO1 | Il Sistema rileva che il campo obbligatorio analisi sull'uso dell'AI contiene esclusivamente spazi, rifiuta l'invio, evidenzia il campo non validato ("Campo obbligatorio") e consente al Docente di integrare o correggere i dati inseriti. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV1-CC3-LC1-CA3-LA1-CO1 | Il Sistema rileva che il voto ha un formato non numerico, blocca l'invio, evidenzia il campo voto come non conforme ("Campo non conforme") e consente al Docente di integrare o correggere i dati inseriti. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV1-DV1-CC3-LC1-CA3-LA1-CO1 | Il Sistema rileva che il voto è inferiore a 0, blocca l'invio, evidenzia il campo voto come non conforme ("Campo non conforme") e consente al Docente di integrare o correggere i dati inseriti. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV5-DV1-CC3-LC1-CA3-LA1-CO1 | Il Sistema rileva che il voto è superiore a 10, blocca l'invio, evidenzia il campo voto come non conforme ("Campo non conforme") e consente al Docente di integrare o correggere i dati inseriti. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV4-CC3-LC1-CA3-LA1-CO1 | Il Sistema rileva che il voto supera le 2 cifre decimali consentite, blocca l'invio, evidenzia il campo voto come non conforme ("Campo non conforme") e consente al Docente di integrare o correggere i dati inseriti. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC3-CA3-LA1-CO1 | Il Sistema rileva che il campo commento esplicativo supera i 500 caratteri, blocca l'invio, evidenzia il campo come non conforme ("Campo non conforme") e consente al Docente di integrare o correggere i dati inseriti. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC1-CA3-LA3-CO1 | Il Sistema rileva che il campo analisi sull'uso dell'AI supera i 1000 caratteri, blocca l'invio, evidenzia il campo come non conforme ("Campo non conforme") e consente al Docente di integrare o correggere i dati inseriti. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC1-CA3-LA1-CO4 | Il Sistema rileva che il campo correzioni supera i 2000 caratteri, blocca l'invio, evidenzia il campo come non conforme ("Campo non conforme") e consente al Docente di integrare o correggere i dati inseriti. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV2-DV1-CC3-LC1-CA3-LA1-CO1 | Il Sistema verifica i dati obbligatori con voto intero al limite minimo 0, salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV4-DV1-CC3-LC1-CA3-LA1-CO1 | Il Sistema verifica i dati obbligatori con voto intero al limite massimo 10, salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV2-CC3-LC1-CA3-LA1-CO1 | Il Sistema verifica i dati obbligatori con voto decimale a 1 cifra, salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV3-CC3-LC1-CA3-LA1-CO1 | Il Sistema verifica i dati obbligatori con voto decimale al limite massimo di 2 cifre, salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC2-CA3-LA1-CO1 | Il Sistema verifica i dati obbligatori con commento esplicativo esattamente al limite massimo di 500 caratteri, salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC1-CA3-LA2-CO1 | Il Sistema verifica i dati obbligatori con analisi sull'uso dell'AI esattamente al limite massimo di 1000 caratteri, salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC1-CA3-LA1-CO3 | Il Sistema verifica i dati obbligatori e le correzioni facoltative esattamente al limite massimo di 2000 caratteri, salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC1-CA3-LA1-CO1 | Il Sistema verifica i dati obbligatori (con correzioni facoltative omesse), salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente. |
| EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC1-CA3-LA1-CO2 | Il Sistema verifica tutti i campi (incluso il campo correzioni facoltativo compilato), salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente. |

## Test Case

### TEST CASE ID: TC_2.1

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.1 |
| TEST FRAME | EE2 |

#### Pre-condizione

La connessione di rete è attiva, il browser è funzionante, il Docente è autenticato e si trova nella schermata dell'elenco degli elaborati consegnati, ma si verifica un errore di lettura nel database durante il recupero dell'elaborato selezionato.

#### Flusso di eventi

1. Il Docente seleziona un elaborato consegnato dall'elenco degli studenti per avviare la valutazione.
2. Il Sistema tenta di recuperare i dati dell'elaborato dal database, riscontrando un errore di lettura.

#### Oracolo

Il Sistema rileva un errore nel recuperare l'elaborato, notifica il fallimento dell'operazione e mantiene attivo esclusivamente il comando di ritorno all'elenco degli studenti.

### TEST CASE ID: TC_2.2

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.2 |
| TEST FRAME | EE1-PR2 |

#### Pre-condizione

La connessione di rete è attiva, il browser è funzionante, il Docente è autenticato e l'elaborato selezionato è disponibile nel database e non ancora valutato, ma il Docente non ha ancora visualizzato il report sull'uso dell'AI.

#### Flusso di eventi

1. Il Docente seleziona l'elaborato dall'elenco degli studenti e tenta di accedere direttamente alla schermata di valutazione senza aver preso visione del report sull'uso dell'AI.
2. Il Sistema verifica lo stato di presa visione del report sull'uso dell'AI prima di mostrare l'interfaccia di valutazione.

#### Oracolo

Il Sistema rileva che il report sull'uso dell'AI non è stato visualizzato, non mostra l'interfaccia di valutazione e presenta un alert bloccante sull'obbligo di presa visione del report; alla conferma dell'avviso, il flusso riprende dalla richiesta di visualizzazione del report.

### TEST CASE ID: TC_2.3

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.3 |
| TEST FRAME | EE1-CR2 |

#### Pre-condizione

La connessione di rete è inizialmente attiva, la finestra del browser è aperta, il Docente è autenticato, ha visualizzato il report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato disponibile e non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input:

| Input                    | Valore                                                       |
| ------------------------ | ------------------------------------------------------------ |
| Voto finale              | 8                                                            |
| Commento esplicativo     | Elaborato chiaro e ben strutturato.                          |
| Analisi sull'uso dell'AI | Uso dell'AI conforme alle indicazioni del docente.           |
| Correzioni               | Approfondire il collegamento tra introduzione e conclusioni. |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Durante l'invio della valutazione al server, prima del completamento dell'operazione, si verifica un'interruzione della connessione di rete.
4. Al ripristino della connessione di rete, il Docente accede nuovamente all'elaborato per verificarne lo stato.

#### Oracolo

In qualsiasi momento successivo al recupero dell'elaborato, in caso di interruzione della connessione di rete, il Sistema non registra la valutazione, mantiene salvato lo stato attuale e consente al Docente di riprendere lo svolgimento della valutazione.

### TEST CASE ID: TC_2.4

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.4 |
| TEST FRAME | EE1-SB2 |

#### Pre-condizione

La connessione di rete è attiva, il Docente è autenticato, ha visualizzato il report sull'uso dell'AI e sta svolgendo la valutazione di un elaborato disponibile e non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input senza salvarli:

| Input                    | Valore                                                 |
| ------------------------ | ------------------------------------------------------ |
| Voto finale              | 7.5                                                    |
| Commento esplicativo     | Buona esposizione complessiva dei concetti principali. |
| Analisi sull'uso dell'AI | Utilizzo coerente con le policy dell'attività.         |
| Correzioni               |                                                        |

2. Prima del completamento dell'operazione, la finestra del browser viene chiusa accidentalmente.
3. Il Docente riapre il browser e accede nuovamente all'elaborato.

#### Oracolo

In qualsiasi momento successivo al recupero dell'elaborato, in caso di chiusura accidentale del browser, il Sistema non registra la valutazione, mantiene salvato lo stato attuale e consente al Docente di riprendere lo svolgimento della valutazione.

### TEST CASE ID: TC_2.5

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.5 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG3 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input senza salvarli:

| Input                    | Valore                                              |
| ------------------------ | --------------------------------------------------- |
| Voto finale              | 8                                                   |
| Commento esplicativo     | Argomentazione chiara e ben organizzata.            |
| Analisi sull'uso dell'AI | Uso dell'AI conforme alle indicazioni del docente.  |
| Correzioni               | Chiarire il passaggio finale del secondo paragrafo. |

2. Il Docente clicca sul pulsante "Annulla" per uscire dalla valutazione.
3. Il Sistema mostra un alert di conferma dell'annullamento e il Docente conferma l'operazione.

#### Oracolo

Il Sistema mostra un alert di conferma annullamento; alla conferma del Docente, scarta le modifiche non salvate, ripristina lo stato originale dell'elaborato e riporta il Docente all'elenco degli studenti.

### TEST CASE ID: TC_2.6

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.6 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG4 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input:

| Input                    | Valore                                              |
| ------------------------ | --------------------------------------------------- |
| Voto finale              | 8                                                   |
| Commento esplicativo     | Argomentazione chiara e ben organizzata.            |
| Analisi sull'uso dell'AI | Uso dell'AI conforme alle indicazioni del docente.  |
| Correzioni               | Chiarire il passaggio finale del secondo paragrafo. |

2. Il Docente clicca sul pulsante "Annulla".
3. Il Sistema mostra un alert di conferma dell'annullamento e il Docente sceglie di proseguire la valutazione.

#### Oracolo

Il Sistema mostra un alert di conferma annullamento; scegliendo di proseguire la valutazione, consente al Docente di continuare l'inserimento mantenendo i dati precedentemente inseriti.

### TEST CASE ID: TC_2.7

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.7 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG2-CB1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente compila tutti i campi del form di valutazione con i seguenti input conformi:

| Input                    | Valore                                                                            |
| ------------------------ | --------------------------------------------------------------------------------- |
| Voto finale              | 8.5                                                                               |
| Commento esplicativo     | Elaborato ben strutturato e argomentato in modo chiaro.                           |
| Analisi sull'uso dell'AI | Il report evidenzia un utilizzo minimale e coerente con le linee guida del corso. |
| Correzioni               | Rivedere la conclusione del secondo paragrafo per maggiore chiarezza.             |

2. Il Docente clicca sul pulsante "Salva bozza".

#### Oracolo

Il Sistema registra tutti i dati inseriti in stato di bozza senza applicare validazioni, mantiene inalterato lo stato di consegna dell'elaborato, non rende visibile l'esito allo Studente, riporta il Docente all'elenco degli studenti e mantiene disponibile la bozza salvata per riprendere la valutazione.

### TEST CASE ID: TC_2.8

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.8 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG2-CB2 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente compila parzialmente il form di valutazione inserendo i seguenti input conformi:

| Input                    | Valore                                      |
| ------------------------ | ------------------------------------------- |
| Voto finale              | 8                                           |
| Commento esplicativo     | Buona impostazione generale dell'elaborato. |
| Analisi sull'uso dell'AI |                                             |
| Correzioni               |                                             |

2. Il Docente clicca sul pulsante "Salva bozza".

#### Oracolo

Il Sistema registra i dati parzialmente compilati in stato di bozza senza applicare validazioni, mantiene inalterato lo stato di consegna dell'elaborato, non rende visibile l'esito allo Studente, riporta il Docente all'elenco degli studenti e mantiene disponibile la bozza salvata per riprendere la valutazione.

### TEST CASE ID: TC_2.9

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.9 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG2-CB3 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente compila il form di valutazione inserendo dati non conformi nei seguenti campi:

| Input                    | Valore                      |
| ------------------------ | --------------------------- |
| Voto finale              | 12                          |
| Commento esplicativo     | Bozza iniziale da rivedere. |
| Analisi sull'uso dell'AI |                             |
| Correzioni               |                             |

2. Il Docente clicca sul pulsante "Salva bozza".

#### Oracolo

Il Sistema registra i dati in stato di bozza senza applicare validazioni, anche se non conformi, mantiene inalterato lo stato di consegna dell'elaborato, non rende visibile l'esito allo Studente, riporta il Docente all'elenco degli studenti e mantiene disponibile la bozza salvata per riprendere la valutazione.

### TEST CASE ID: TC_2.10

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.10 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG2-CB4 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente lascia tutti i campi del form di valutazione non compilati:

| Input                    | Valore |
| ------------------------ | ------ |
| Voto finale              |        |
| Commento esplicativo     |        |
| Analisi sull'uso dell'AI |        |
| Correzioni               |        |

2. Il Docente clicca sul pulsante "Salva bozza".

#### Oracolo

Il Sistema registra la bozza senza dati compilati senza applicare validazioni, mantiene inalterato lo stato di consegna dell'elaborato, non rende visibile l'esito allo Studente, riporta il Docente all'elenco degli studenti e mantiene disponibile la bozza salvata per riprendere la valutazione.

### TEST CASE ID: TC_2.11

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.11 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV1-CC3-LC1-CA3-LA1-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input:

| Input                    | Valore                                             |
| ------------------------ | -------------------------------------------------- |
| Voto finale              |                                                    |
| Commento esplicativo     | Elaborato chiaro e ben organizzato.                |
| Analisi sull'uso dell'AI | Uso dell'AI conforme alle indicazioni del docente. |
| Correzioni               |                                                    |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema verifica che il campo obbligatorio voto sia stato compilato.

#### Oracolo

Il Sistema rileva che il campo obbligatorio voto è vuoto, rifiuta l'invio, evidenzia il campo non validato ("Campo obbligatorio") e consente al Docente di integrare o correggere i dati inseriti.

### TEST CASE ID: TC_2.12

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.12 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV2-CC3-LC1-CA3-LA1-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input:

| Input                    | Valore                                             |
| ------------------------ | -------------------------------------------------- |
| Voto finale              | “   “                                              |
| Commento esplicativo     | Elaborato chiaro e ben organizzato.                |
| Analisi sull'uso dell'AI | Uso dell'AI conforme alle indicazioni del docente. |
| Correzioni               |                                                    |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema verifica che il campo obbligatorio voto contenga almeno un carattere diverso dallo spazio.

NOTE: le virgolette delimitano gli spazi e non fanno parte dell'input

#### Oracolo

Il Sistema rileva che il campo obbligatorio voto contiene esclusivamente spazi, rifiuta l'invio, evidenzia il campo non validato ("Campo obbligatorio") e consente al Docente di integrare o correggere i dati inseriti.

### TEST CASE ID: TC_2.13

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.13 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC1-CA3-LA1-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input:

| Input                    | Valore                                             |
| ------------------------ | -------------------------------------------------- |
| Voto finale              | 8                                                  |
| Commento esplicativo     |                                                    |
| Analisi sull'uso dell'AI | Uso dell'AI conforme alle indicazioni del docente. |
| Correzioni               |                                                    |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema verifica che il campo obbligatorio commento esplicativo sia stato compilato.

#### Oracolo

Il Sistema rileva che il campo obbligatorio commento esplicativo è vuoto, rifiuta l'invio, evidenzia il campo non validato ("Campo obbligatorio") e consente al Docente di integrare o correggere i dati inseriti.

### TEST CASE ID: TC_2.14

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.14 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC2-CA3-LA1-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input:

| Input                    | Valore                                             |
| ------------------------ | -------------------------------------------------- |
| Voto finale              | 8                                                  |
| Commento esplicativo     | “    “                                             |
| Analisi sull'uso dell'AI | Uso dell'AI conforme alle indicazioni del docente. |
| Correzioni               |                                                    |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema verifica che il campo obbligatorio commento esplicativo contenga almeno un carattere diverso dallo spazio.

NOTE: le virgolette delimitano gli spazi e non fanno parte dell'input.

#### Oracolo

Il Sistema rileva che il campo obbligatorio commento esplicativo contiene esclusivamente spazi, rifiuta l'invio, evidenzia il campo non validato ("Campo obbligatorio") e consente al Docente di integrare o correggere i dati inseriti.

### TEST CASE ID: TC_2.15

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.15 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC1-CA1-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input:

| Input                    | Valore                              |
| ------------------------ | ----------------------------------- |
| Voto finale              | 8                                   |
| Commento esplicativo     | Elaborato chiaro e ben organizzato. |
| Analisi sull'uso dell'AI |                                     |
| Correzioni               |                                     |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema verifica che il campo obbligatorio analisi sull'uso dell'AI sia stato compilato.

#### Oracolo

Il Sistema rileva che il campo obbligatorio analisi sull'uso dell'AI è vuoto, rifiuta l'invio, evidenzia il campo non validato ("Campo obbligatorio") e consente al Docente di integrare o correggere i dati inseriti.

### TEST CASE ID: TC_2.16

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.16 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC1-CA2-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input:

| Input                    | Valore                              |
| ------------------------ | ----------------------------------- |
| Voto finale              | 8                                   |
| Commento esplicativo     | Elaborato chiaro e ben organizzato. |
| Analisi sull'uso dell'AI | “    “                              |
| Correzioni               |                                     |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema verifica che il campo obbligatorio analisi sull'uso dell'AI contenga almeno un carattere diverso dallo spazio.

NOTE: le virgolette delimitano gli spazi e non fanno parte dell'input.

#### Oracolo

Il Sistema rileva che il campo obbligatorio analisi sull'uso dell'AI contiene esclusivamente spazi, rifiuta l'invio, evidenzia il campo non validato ("Campo obbligatorio") e consente al Docente di integrare o correggere i dati inseriti.

### TEST CASE ID: TC_2.17

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.17 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV1-CC3-LC1-CA3-LA1-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input:

| Input                    | Valore                                             |
| ------------------------ | -------------------------------------------------- |
| Voto finale              | otto                                               |
| Commento esplicativo     | Elaborato chiaro e ben organizzato.                |
| Analisi sull'uso dell'AI | Uso dell'AI conforme alle indicazioni del docente. |
| Correzioni               |                                                    |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema verifica la completezza dei campi obbligatori e controlla che il voto inserito abbia un formato numerico.

#### Oracolo

Il Sistema rileva che il voto ha un formato non numerico, blocca l'invio, evidenzia il campo voto come non conforme ("Campo non conforme") e consente al Docente di integrare o correggere i dati inseriti.

### TEST CASE ID: TC_2.18

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.18 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV1-DV1-CC3-LC1-CA3-LA1-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input:

| Input                    | Valore                                             |
| ------------------------ | -------------------------------------------------- |
| Voto finale              | -1                                                 |
| Commento esplicativo     | Elaborato chiaro e ben organizzato.                |
| Analisi sull'uso dell'AI | Uso dell'AI conforme alle indicazioni del docente. |
| Correzioni               |                                                    |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema verifica la completezza dei campi obbligatori e controlla che il voto inserito rientri nell'intervallo [0, 10].

#### Oracolo

Il Sistema rileva che il voto è inferiore a 0, blocca l'invio, evidenzia il campo voto come non conforme ("Campo non conforme") e consente al Docente di integrare o correggere i dati inseriti.

### TEST CASE ID: TC_2.19

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.19 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV5-DV1-CC3-LC1-CA3-LA1-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input:

| Input                    | Valore                                             |
| ------------------------ | -------------------------------------------------- |
| Voto finale              | 11                                                 |
| Commento esplicativo     | Elaborato chiaro e ben organizzato.                |
| Analisi sull'uso dell'AI | Uso dell'AI conforme alle indicazioni del docente. |
| Correzioni               |                                                    |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema verifica la completezza dei campi obbligatori e controlla che il voto inserito rientri nell'intervallo [0, 10].

#### Oracolo

Il Sistema rileva che il voto è superiore a 10, blocca l'invio, evidenzia il campo voto come non conforme ("Campo non conforme") e consente al Docente di integrare o correggere i dati inseriti.

### TEST CASE ID: TC_2.20

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.20 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV4-CC3-LC1-CA3-LA1-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input:

| Input                    | Valore                                             |
| ------------------------ | -------------------------------------------------- |
| Voto finale              | 8.755                                              |
| Commento esplicativo     | Elaborato chiaro e ben organizzato.                |
| Analisi sull'uso dell'AI | Uso dell'AI conforme alle indicazioni del docente. |
| Correzioni               |                                                    |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema verifica la completezza dei campi obbligatori e controlla che il voto inserito non superi le 2 cifre decimali consentite.

#### Oracolo

Il Sistema rileva che il voto supera le 2 cifre decimali consentite, blocca l'invio, evidenzia il campo voto come non conforme ("Campo non conforme") e consente al Docente di integrare o correggere i dati inseriti.

### TEST CASE ID: TC_2.21

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.21 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC3-CA3-LA1-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input (con commento esplicativo di 501 caratteri):

| Input                    | Valore                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Voto finale              | 8                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Commento esplicativo     | L'elaborato presenta una struttura logica ben articolata, con argomentazioni pertinenti e un linguaggio adeguato al contesto disciplinare. L'elaborato presenta una struttura logica ben articolata, con argomentazioni pertinenti e un linguaggio adeguato al contesto disciplinare. L'elaborato presenta una struttura logica ben articolata, con argomentazioni pertinenti e un linguaggio adeguato al contesto disciplinare. Analisi dettagliata del contenuto dell'elaborato e della coerenza argomentativa ris. |
| Analisi sull'uso dell'AI | Uso dell'AI conforme alle indicazioni del docente.                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Correzioni               |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema verifica la completezza dei campi obbligatori e controlla che la lunghezza del commento esplicativo non superi i 500 caratteri.

#### Oracolo

Il Sistema rileva che il campo commento esplicativo supera i 500 caratteri, blocca l'invio, evidenzia il campo come non conforme ("Campo non conforme") e consente al Docente di integrare o correggere i dati inseriti.

### TEST CASE ID: TC_2.22

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.22 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC1-CA3-LA3-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input (con analisi sull'uso dell'AI di 1001 caratteri):

| Input                    | Valore                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Voto finale              | 8                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Commento esplicativo     | Elaborato chiaro e ben organizzato.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Analisi sull'uso dell'AI | Il report sull'uso dell'intelligenza artificiale evidenzia un impiego consapevole e limitato esclusivamente alla revisione formale del testo, mantenendo originale l'elaborazione concettuale. Il report sull'uso dell'intelligenza artificiale evidenzia un impiego consapevole e limitato esclusivamente alla revisione formale del testo, mantenendo originale l'elaborazione concettuale. Il report sull'uso dell'intelligenza artificiale evidenzia un impiego consapevole e limitato esclusivamente alla revisione formale del testo, mantenendo originale l'elaborazione concettuale. Il report sull'uso dell'intelligenza artificiale evidenzia un impiego consapevole e limitato esclusivamente alla revisione formale del testo, mantenendo originale l'elaborazione concettuale. Il report sull'uso dell'intelligenza artificiale evidenzia un impiego consapevole e limitato esclusivamente alla revisione formale del testo, mantenendo originale l'elaborazione concettuale. Analisi dettagliata del contenuto dell'elabor. |
| Correzioni               |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema verifica la completezza dei campi obbligatori e controlla che la lunghezza dell'analisi sull'uso dell'AI non superi i 1000 caratteri.

#### Oracolo

Il Sistema rileva che il campo analisi sull'uso dell'AI supera i 1000 caratteri, blocca l'invio, evidenzia il campo come non conforme ("Campo non conforme") e consente al Docente di integrare o correggere i dati inseriti.

### TEST CASE ID: TC_2.23

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.23 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC1-CA3-LA1-CO4 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input (con correzioni di 2001 caratteri):

| Input                    | Valore                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Voto finale              | 8                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Commento esplicativo     | Elaborato chiaro e ben organizzato.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Analisi sull'uso dell'AI | Uso dell'AI conforme alle indicazioni del docente.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Correzioni               | Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Analisi dettagliata del contenuto dell'elaborato e della coerenza argomentativa . |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema verifica la completezza dei campi obbligatori e controlla che la lunghezza del campo correzioni non superi i 2000 caratteri.

#### Oracolo

Il Sistema rileva che il campo correzioni supera i 2000 caratteri, blocca l'invio, evidenzia il campo come non conforme ("Campo non conforme") e consente al Docente di integrare o correggere i dati inseriti.

### TEST CASE ID: TC_2.24

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.24 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV2-DV1-CC3-LC1-CA3-LA1-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input validi:

| Input                    | Valore                                                                          |
| ------------------------ | ------------------------------------------------------------------------------- |
| Voto finale              | 0                                                                               |
| Commento esplicativo     | Elaborato non rispondente ai requisiti minimi della traccia.                    |
| Analisi sull'uso dell'AI | Contenuto generato quasi interamente tramite AI senza rielaborazione personale. |
| Correzioni               |                                                                                 |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema valida tutti i campi obbligatori con voto intero pari al limite minimo 0.

#### Oracolo

Il Sistema verifica i dati obbligatori con voto intero al limite minimo 0, salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente.

### TEST CASE ID: TC_2.25

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.25 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV4-DV1-CC3-LC1-CA3-LA1-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input validi:

| Input                    | Valore                                                                     |
| ------------------------ | -------------------------------------------------------------------------- |
| Voto finale              | 10                                                                         |
| Commento esplicativo     | Elaborato eccellente, completo e rigoroso in ogni sezione.                 |
| Analisi sull'uso dell'AI | Nessuna anomalia rilevata nel report AI; esposizione pienamente originale. |
| Correzioni               |                                                                            |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema valida tutti i campi obbligatori con voto intero pari al limite massimo 10.

#### Oracolo

Il Sistema verifica i dati obbligatori con voto intero al limite massimo 10, salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente.

### TEST CASE ID: TC_2.26

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.26 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV2-CC3-LC1-CA3-LA1-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input validi:

| Input                    | Valore                                                                 |
| ------------------------ | ---------------------------------------------------------------------- |
| Voto finale              | 7.5                                                                    |
| Commento esplicativo     | Buona analisi complessiva con argomentazioni solide.                   |
| Analisi sull'uso dell'AI | Uso dell'AI limitato al supporto redazionale e coerente con il report. |
| Correzioni               |                                                                        |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema valida tutti i campi obbligatori con voto decimale a 1 cifra.

#### Oracolo

Il Sistema verifica i dati obbligatori con voto decimale a 1 cifra, salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente.

### TEST CASE ID: TC_2.27

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.27 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV3-CC3-LC1-CA3-LA1-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input validi:

| Input                    | Valore                                                                |
| ------------------------ | --------------------------------------------------------------------- |
| Voto finale              | 8.25                                                                  |
| Commento esplicativo     | Ottimo sviluppo dei contenuti e buona padronanza lessicale.           |
| Analisi sull'uso dell'AI | Il report conferma un contributo originale prevalente dello studente. |
| Correzioni               |                                                                       |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema valida tutti i campi obbligatori con voto decimale al limite massimo di 2 cifre.

#### Oracolo

Il Sistema verifica i dati obbligatori con voto decimale al limite massimo di 2 cifre, salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente.

### TEST CASE ID: TC_2.28

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.28 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC2-CA3-LA1-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input validi (con commento esplicativo di 500 caratteri):

| Input                    | Valore                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Voto finale              | 8                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Commento esplicativo     | L'elaborato presenta una struttura logica ben articolata, con argomentazioni pertinenti e un linguaggio adeguato al contesto disciplinare. L'elaborato presenta una struttura logica ben articolata, con argomentazioni pertinenti e un linguaggio adeguato al contesto disciplinare. L'elaborato presenta una struttura logica ben articolata, con argomentazioni pertinenti e un linguaggio adeguato al contesto disciplinare. Analisi dettagliata del contenuto dell'elaborato e della coerenza argomentativa ri. |
| Analisi sull'uso dell'AI | Uso dell'AI conforme alle indicazioni del docente.                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Correzioni               |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema valida tutti i campi obbligatori con commento esplicativo esattamente al limite massimo di 500 caratteri.

#### Oracolo

Il Sistema verifica i dati obbligatori con commento esplicativo esattamente al limite massimo di 500 caratteri, salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente.

### TEST CASE ID: TC_2.29

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.29 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC1-CA3-LA2-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input validi (con analisi sull'uso dell'AI di 1000 caratteri):

| Input                    | Valore                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Voto finale              | 8                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Commento esplicativo     | Elaborato chiaro e ben organizzato.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Analisi sull'uso dell'AI | Il report sull'uso dell'intelligenza artificiale evidenzia un impiego consapevole e limitato esclusivamente alla revisione formale del testo, mantenendo originale l'elaborazione concettuale. Il report sull'uso dell'intelligenza artificiale evidenzia un impiego consapevole e limitato esclusivamente alla revisione formale del testo, mantenendo originale l'elaborazione concettuale. Il report sull'uso dell'intelligenza artificiale evidenzia un impiego consapevole e limitato esclusivamente alla revisione formale del testo, mantenendo originale l'elaborazione concettuale. Il report sull'uso dell'intelligenza artificiale evidenzia un impiego consapevole e limitato esclusivamente alla revisione formale del testo, mantenendo originale l'elaborazione concettuale. Il report sull'uso dell'intelligenza artificiale evidenzia un impiego consapevole e limitato esclusivamente alla revisione formale del testo, mantenendo originale l'elaborazione concettuale. Analisi dettagliata del contenuto dell'elabo. |
| Correzioni               |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema valida tutti i campi obbligatori con analisi sull'uso dell'AI esattamente al limite massimo di 1000 caratteri.

#### Oracolo

Il Sistema verifica i dati obbligatori con analisi sull'uso dell'AI esattamente al limite massimo di 1000 caratteri, salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente.

### TEST CASE ID: TC_2.30

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.30 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC1-CA3-LA1-CO3 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input validi (con correzioni facoltative di 2000 caratteri):

| Input                    | Valore                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Voto finale              | 8                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Commento esplicativo     | Elaborato chiaro e ben organizzato.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Analisi sull'uso dell'AI | Uso dell'AI conforme alle indicazioni del docente.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Correzioni               | Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Si suggerisce di approfondire i riferimenti teorici nel secondo paragrafo, chiarire i passaggi conclusivi e uniformare la terminologia tecnica utilizzata nelle diverse sezioni dell'elaborato. Analisi dettagliata del contenuto dell'elaborato e della coerenza argomentativa. |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema valida tutti i campi obbligatori e il campo facoltativo correzioni esattamente al limite massimo di 2000 caratteri.

#### Oracolo

Il Sistema verifica i dati obbligatori e le correzioni facoltative esattamente al limite massimo di 2000 caratteri, salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente.

### TEST CASE ID: TC_2.31

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.31 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC1-CA3-LA1-CO1 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input validi (omettendo il campo facoltativo correzioni):

| Input                    | Valore                                             |
| ------------------------ | -------------------------------------------------- |
| Voto finale              | 8                                                  |
| Commento esplicativo     | Elaborato chiaro e ben organizzato.                |
| Analisi sull'uso dell'AI | Uso dell'AI conforme alle indicazioni del docente. |
| Correzioni               |                                                    |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema valida tutti i campi obbligatori.

#### Oracolo

Il Sistema verifica i dati obbligatori (con correzioni facoltative omesse), salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente.

### TEST CASE ID: TC_2.32

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.32 |
| TEST FRAME | EE1-PR1-CR1-SB1-CG1-CV3-FV2-IV3-DV1-CC3-LC1-CA3-LA1-CO2 |

#### Pre-condizione

La connessione di rete è attiva, la finestra del browser è aperta, il Docente è autenticato, ha preso visione del report sull'uso dell'AI e si trova nella schermata di valutazione di un elaborato non ancora valutato.

#### Flusso di eventi

1. Il Docente inserisce nel form di valutazione i seguenti input validi (compilando anche il campo facoltativo correzioni):

| Input                    | Valore                                                              |
| ------------------------ | ------------------------------------------------------------------- |
| Voto finale              | 8                                                                   |
| Commento esplicativo     | Elaborato chiaro e ben organizzato.                                 |
| Analisi sull'uso dell'AI | Uso dell'AI conforme alle indicazioni del docente.                  |
| Correzioni               | Approfondire il collegamento tra l'introduzione e l'analisi finale. |

2. Il Docente clicca sul pulsante "Invia valutazione".
3. Il Sistema valida tutti i campi obbligatori e il campo facoltativo correzioni.

#### Oracolo

Il Sistema verifica tutti i campi (incluso il campo correzioni facoltativo compilato), salva correttamente tutti i dati inseriti associandoli all'elaborato di riferimento, aggiorna lo stato dell'elaborato in 'Valutato' e rende l'esito accessibile in lettura allo Studente.

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_TCS.pdf
- Versione documento: 1.2
- Sezione/pagine: 2.2.2/ 94-126
- Data della conversione: 2026-12-07
- Revisore della conversione: ARu