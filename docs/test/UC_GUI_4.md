# Category Partition e Test Case — UC_GUI_4 — Creazione aula virtuale

- Use Case: UC_GUI_4
- Riferimento al Use Case: ../rad/uc/UC_GUI_4.md

## Unità funzionale 1: creaAulaVirtuale (classe, sezione, studenti, docenti)

- Requisiti funzionali: RF_GUI_009, RF_GUI_011, RF_GDE_005, RF_GDE_006
- Requisiti non funzionali: RNF_003, RNF_004, RNF_007

### Category Partition

| Campo                 | Valore                                      |
| --------------------- | ------------------------------------------- |
| PARAMETRI             | classe, sezione, studenti, docenti          |
| OGGETTI DELL'AMBIENTE | Aula virtuale, connessione di rete, browser |

| CATEGORIE                                          | SCELTE                                                                                                                       |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Compilazione del campo classe                      | CC1: campo vuoto \[error\]                                                                                                   |
| Compilazione del campo classe                      | CC2: campo compilato \[property classeCompilata\]                                                                            |
| Formato del campo classe                           | FC1: valore non intero \[if classeCompilata\] \[error\]                                                                      |
| Formato del campo classe                           | FC2: valore intero \[if classeCompilata\] \[property classeIntera\]                                                          |
| Intervallo del campo classe                        | IC1: classe < 1 \[if classeIntera\] \[error\]                                                                                |
| Intervallo del campo classe                        | IC2: classe = 1 \[if classeIntera\] \[property classeValida\]                                                                |
| Intervallo del campo classe                        | IC3: classe compresa tra 2 e 4 \[if classeIntera\] \[property classeValida\]                                                 |
| Intervallo del campo classe                        | IC4: classe = 5 \[if classeIntera\] \[property classeValida\]                                                                |
| Intervallo del campo classe                        | IC5: classe > 5 \[if classeIntera\] \[error\]                                                                                |
| Compilazione del campo sezione                     | CS1: campo vuoto \[error\]                                                                                                   |
| Compilazione del campo sezione                     | CS2: campo compilato \[property sezioneCompilata\]                                                                           |
| Formato del campo sezione                          | FS1: singolo carattere alfabetico \[if sezioneCompilata\] \[property sezioneValida\]                                         |
| Formato del campo sezione                          | FS2: singolo carattere non alfabetico \[if sezioneCompilata\] \[error\]                                                      |
| Formato del campo sezione                          | FS3: più di un carattere \[if sezioneCompilata\] \[error\]                                                                   |
| Aula virtuale: la combinazione di classe e sezione | AV1: Esiste già \[if classeValida and sezioneValida\] \[error\]                                                              |
| Aula virtuale: la combinazione di classe e sezione | AV2: Non esiste ancora \[if classeValida and sezioneValida\]                                                                 |
| Numero di e-mail degli studenti inserite           | NES1: nessuna e-mail inserita \[error\]                                                                                      |
| Numero di e-mail degli studenti inserite           | NES2: una e-mail inserita \[property emailStudentiInserite\]                                                                 |
| Numero di e-mail degli studenti inserite           | NES3: più di una e-mail inserita \[property emailStudentiInserite\]                                                          |
| Formato delle e-mail degli studenti                | FES1: tutte le e-mail rispettano il formato nomeutente@dominio \[if emailStudentiInserite\] \[property emailStudenteValida\] |
| Formato delle e-mail degli studenti                | FES2: almeno una e-mail non rispetta il formato nomeutente@dominio \[if emailStudentiInserite\] \[error\]                    |
| Numero di e-mail dei docenti inserite              | NED1: nessuna e-mail inserita \[error\]                                                                                      |
| Numero di e-mail dei docenti inserite              | NED2: una e-mail inserita \[property emailDocentiInserite\]                                                                  |
| Numero di e-mail dei docenti inserite              | NED3: più di una e-mail inserita \[property emailDocentiInserite\]                                                           |
| Formato delle e-mail dei docenti                   | FED1: tutte le e-mail rispettano il formato nomeutente@dominio \[if emailDocentiInserite\]                                   |
| Formato delle e-mail dei docenti                   | FED2: almeno una e-mail non rispetta il formato nomeutente@dominio \[if emailDocentiInserite\] \[error\]                     |
| Stato connessione di rete                          | SC1: connessione attiva                                                                                                      |
| Stato connessione di rete                          | SC2: perdita di connessione \[error\]                                                                                        |
| Browser                                            | B1: scheda del browser aperta                                                                                                |
| Browser                                            | B2: chiusura accidentale del browser \[error\]                                                                               |

### Test Frame e Oracolo

| TEST FRAME                                         | ORACOLO                                                                                                                                                                                                         |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CC1-CS2-FS1                                        | Il sistema segnala un errore per campo obbligatorio classe non compilato, impedendo di proseguire alla sezione studenti                                                                                         |
| CC2-FC1-CS2-FS1                                    | Il sistema segnala un errore perché il campo classe non contiene un valore intero, impedendo di proseguire alla sezione studenti                                                                                |
| CC2-FC2-IC1-CS2-FS1                                | Il sistema segnala un errore perché il valore di classe (< 1) non rispetta l'intervallo consentito, impedendo di proseguire alla sezione studenti                                                               |
| CC2-FC2-IC5-CS2-FS1                                | Il sistema segnala un errore perché il valore di classe (> 5) non rispetta l'intervallo consentito, impedendo di proseguire alla sezione studenti                                                               |
| CC2-FC2-IC2-CS1                                    | Il sistema segnala un errore per campo obbligatorio sezione non compilato, impedendo di proseguire alla sezione studenti                                                                                        |
| CC2-FC2-IC2-CS2-FS2                                | Il sistema segnala un errore perché il campo sezione contiene un carattere non alfabetico, impedendo di proseguire alla sezione studenti                                                                        |
| CC2-FC2-IC2-CS2-FS3                                | Il sistema segnala un errore perché il campo sezione contiene più di un carattere, impedendo di proseguire alla sezione studenti                                                                                |
| CC2-FC2-IC2-CS2-FS1-AV1                            | Il sistema segnala un errore perché l'aula virtuale con quella classe e sezione esiste già nel database, impedendo di proseguire alla sezione studenti                                                          |
| CC2-FC2-IC2-CS2-FS1-AV2-NES1                       | Il sistema segnala un errore perché non è stata inserita alcuna e-mail studente, impedendo di proseguire alla sezione docenti                                                                                   |
| CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES2                  | Il sistema segnala un errore perché almeno una e-mail degli studenti non rispetta il formato richiesto, impedendo di proseguire alla sezione docenti                                                            |
| CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES1-NED1             | Il sistema segnala un errore perché non è stata inserita alcuna e-mail docente, impedendo la creazione dell'aula virtuale                                                                                       |
| CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES1-NED2-FED2        | Il sistema segnala un errore perché almeno una e-mail dei docenti non rispetta il formato richiesto, impedendo la creazione dell'aula virtuale                                                                  |
| SC2                                                | In seguito alla perdita di connessione di rete durante qualsiasi operazione, il sistema chiude la sessione e annulla la creazione dell'aula senza salvare dati nel database                                     |
| B2                                                 | In seguito alla chiusura accidentale del browser durante qualsiasi operazione, il sistema chiude la sessione e annulla la creazione dell'aula senza salvare dati nel database                                   |
| CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES1-NED2-FED1-SC1-B1 | L'aula virtuale con classe e sezione inserite dal referente viene creata associando uno studente e un docente, viene mostrato il messaggio di conferma e viene inviata la notifica e-mail agli utenti coinvolti |
| CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES1-NED3-FED1-SC1-B1 | L'aula virtuale con classe e sezione inserite dal referente viene creata associando uno studente e più docenti, viene mostrato il messaggio di conferma e viene inviata l'e-mail agli utenti coinvolti          |
| CC2-FC2-IC2-CS2-FS1-AV2-NES3-FES1-NED2-FED1-SC1-B1 | L'aula virtuale con classe e sezione inserite dal referente viene creata associando più studenti e un docente, viene mostrato il messaggio di conferma e viene inviata l'e-mail agli utenti coinvolti           |
| CC2-FC2-IC2-CS2-FS1-AV2-NES3-FES1-NED3-FED1-SC1-B1 | L'aula virtuale con classe e sezione inserite dal referente viene creata associando più studenti e più docenti, viene mostrato il messaggio di conferma e viene inviata l'e-mail agli utenti coinvolti          |
| CC2-FC2-IC3-CS2-FS1-AV2-NES2-FES1-NED2-FED1-SC1-B1 | L'aula virtuale con classe e sezione inserite dal referente viene creata associando uno studente e un docente, viene mostrato il messaggio di conferma e viene inviata l'e-mail agli utenti coinvolti           |
| CC2-FC2-IC3-CS2-FS1-AV2-NES2-FES1-NED3-FED1-SC1-B1 | L'aula virtuale con classe e sezione inserite dal referente viene creata associando uno studente e più docenti, viene mostrato il messaggio di conferma e viene inviata l'e-mail agli utenti coinvolti          |
| CC2-FC2-IC3-CS2-FS1-AV2-NES3-FES1-NED2-FED1-SC1-B1 | L'aula virtuale con classe e sezione inserite dal referente viene creata associando più studenti e un docente, viene mostrato il messaggio di conferma e viene inviata l'e-mail agli utenti coinvolti           |
| CC2-FC2-IC3-CS2-FS1-AV2-NES3-FES1-NED3-FED1-SC1-B1 | L'aula virtuale con classe e sezione inserite dal referente viene creata associando più studenti e più docenti, viene mostrato il messaggio di conferma e viene inviata l'e-mail agli utenti coinvolti          |
| CC2-FC2-IC4-CS2-FS1-AV2-NES2-FES1-NED2-FED1-SC1-B1 | L'aula virtuale con classe e sezione inserite dal referente viene creata associando uno studente e un docente, viene mostrato il messaggio di conferma e viene inviata l'e-mail agli utenti coinvolti           |
| CC2-FC2-IC4-CS2-FS1-AV2-NES2-FES1-NED3-FED1-SC1-B1 | L'aula virtuale con classe e sezione inserite dal referente viene creata associando uno studente e più docenti, viene mostrato il messaggio di conferma e viene inviata l'e-mail agli utenti coinvolti          |
| CC2-FC2-IC4-CS2-FS1-AV2-NES3-FES1-NED2-FED1-SC1-B1 | L'aula virtuale con classe e sezione inserite dal referente viene creata associando più studenti e un docente, viene mostrato il messaggio di conferma e viene inviata l'e-mail agli utenti coinvolti           |
| CC2-FC2-IC4-CS2-FS1-AV2-NES3-FES1-NED3-FED1-SC1-B1 | L'aula virtuale con classe e sezione inserite dal referente viene creata associando più studenti e più docenti, viene mostrato il messaggio di conferma e viene inviata l'e-mail agli utenti coinvolti          |

### Test Case

#### TEST CASE ID: TC_GUI_4.1.1

| Campo        | Valore       |
| ------------ | ------------ |
| TEST CASE ID | TC_GUI_4.1.1 |
| TEST FRAME   | CC1-CS2-FS1  |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard per creare una nuova aula virtuale.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la funzione di aggiunta dell'aula virtuale.
2. Visualizza il modulo per l'inserimento di classe e sezione.
3. Inserisce i seguenti dati: Classe = "" (vuoto), Sezione = "A".
4. Seleziona l'opzione per procedere alla sezione successiva.

##### Oracolo

Il sistema segnala tramite un messaggio d'errore che il campo obbligatorio Classe non è stato compilato, impedendo di proseguire alla sezione studenti.

#### TEST CASE ID: TC_GUI_4.1.2

| Campo        | Valore          |
| ------------ | --------------- |
| TEST CASE ID | TC_GUI_4.1.2    |
| TEST FRAME   | CC2-FC1-CS2-FS1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard per creare una nuova aula virtuale.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la funzione di aggiunta dell'aula virtuale.
2. Visualizza il modulo per l'inserimento di classe e sezione.
3. Inserisce i seguenti dati: Classe = "3a", Sezione = "A".
4. Seleziona l'opzione per procedere alla sezione successiva.

##### Oracolo

Il sistema segnala tramite un messaggio d'errore che il campo Classe non rispetta il formato numerico intero richiesto, impedendo di proseguire alla sezione studenti.

#### TEST CASE ID: TC_GUI_4.1.3

| Campo        | Valore              |
| ------------ | ------------------- |
| TEST CASE ID | TC_GUI_4.1.3        |
| TEST FRAME   | CC2-FC2-IC1-CS2-FS1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard per creare una nuova aula virtuale.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la funzione di aggiunta dell'aula virtuale.
2. Visualizza il modulo per l'inserimento di classe e sezione.
3. Inserisce i seguenti dati: Classe = "0", Sezione = "A".
4. Seleziona l'opzione per procedere alla sezione successiva.

##### Oracolo

Il sistema segnala tramite un messaggio d'errore che il valore del campo Classe non rientra nell'intervallo consentito (1-5), impedendo di proseguire alla sezione studenti.

#### TEST CASE ID: TC_GUI_4.1.4

| Campo        | Valore              |
| ------------ | ------------------- |
| TEST CASE ID | TC_GUI_4.1.4        |
| TEST FRAME   | CC2-FC2-IC5-CS2-FS1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard per creare una nuova aula virtuale.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la funzione di aggiunta dell'aula virtuale.
2. Visualizza il modulo per l'inserimento di classe e sezione.
3. Inserisce i seguenti dati: Classe = "6", Sezione = "A".
4. Seleziona l'opzione per procedere alla sezione successiva.

##### Oracolo

Il sistema segnala tramite un messaggio d'errore che il valore del campo Classe non rientra nell'intervallo consentito (1-5), impedendo di proseguire alla sezione studenti.

#### TEST CASE ID: TC_GUI_4.1.5

| Campo        | Valore          |
| ------------ | --------------- |
| TEST CASE ID | TC_GUI_4.1.5    |
| TEST FRAME   | CC2-FC2-IC2-CS1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard per creare una nuova aula virtuale.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la funzione di aggiunta dell'aula virtuale.
2. Visualizza il modulo per l'inserimento di classe e sezione.
3. Inserisce i seguenti dati: Classe = "1", Sezione = "" (vuoto).
4. Seleziona l'opzione per procedere alla sezione successiva.

##### Oracolo

Il sistema segnala tramite un messaggio d'errore che il campo obbligatorio Sezione non è stato compilato, impedendo di proseguire alla sezione studenti.

#### TEST CASE ID: TC_GUI_4.1.6

| Campo        | Valore              |
| ------------ | ------------------- |
| TEST CASE ID | TC_GUI_4.1.6        |
| TEST FRAME   | CC2-FC2-IC2-CS2-FS2 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard per creare una nuova aula virtuale.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la funzione di aggiunta dell'aula virtuale.
2. Visualizza il modulo per l'inserimento di classe e sezione.
3. Inserisce i seguenti dati: Classe = "1", Sezione = "1".
4. Seleziona l'opzione per procedere alla sezione successiva.

##### Oracolo

Il sistema segnala tramite un messaggio d'errore che il campo Sezione non rispetta il formato alfabetico richiesto, impedendo di proseguire alla sezione studenti.

#### TEST CASE ID: TC_GUI_4.1.7

| Campo        | Valore              |
| ------------ | ------------------- |
| TEST CASE ID | TC_GUI_4.1.7        |
| TEST FRAME   | CC2-FC2-IC2-CS2-FS3 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard per creare una nuova aula virtuale.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la funzione di aggiunta dell'aula virtuale.
2. Visualizza il modulo per l'inserimento di classe e sezione.
3. Inserisce i seguenti dati: Classe = "1", Sezione = "AB".
4. Seleziona l'opzione per procedere alla sezione successiva.

##### Oracolo

Il sistema segnala tramite un messaggio d'errore che il campo Sezione deve contenere un singolo carattere alfabetico, impedendo di proseguire alla sezione studenti.

#### TEST CASE ID: TC_GUI_4.1.8

| Campo        | Valore                  |
| ------------ | ----------------------- |
| TEST CASE ID | TC_GUI_4.1.8            |
| TEST FRAME   | CC2-FC2-IC2-CS2-FS1-AV1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard; nel database dell'istituto esiste già un'aula virtuale 1A.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la funzione di aggiunta dell'aula virtuale.
2. Visualizza il modulo per l'inserimento di classe e sezione.
3. Inserisce i seguenti dati: Classe = "1", Sezione = "A".
4. Seleziona l'opzione per procedere alla sezione successiva.

##### Oracolo

Il sistema verifica la presenza dell'aula nel database e segnala tramite un messaggio d'errore che l'aula virtuale 1A esiste già, impedendo di proseguire alla sezione studenti.

#### TEST CASE ID: TC_GUI_4.1.9

| Campo        | Valore                       |
| ------------ | ---------------------------- |
| TEST CASE ID | TC_GUI_4.1.9                 |
| TEST FRAME   | CC2-FC2-IC2-CS2-FS1-AV2-NES1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard; nel database non esiste alcuna aula virtuale 1A.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la funzione di aggiunta dell'aula virtuale.
2. Inserisce i seguenti dati: Classe = "1", Sezione = "A".
3. Procede alla sezione successiva.
4. Nella pagina di inserimento degli studenti inserisce i seguenti dati: E-mail studenti = "" (vuoto).
5. Seleziona l'opzione per procedere alla sezione successiva.

##### Oracolo

Il sistema segnala tramite un messaggio d'errore che non è stata inserita alcuna e-mail studente, impedendo di proseguire alla sezione docenti.

#### TEST CASE ID: TC_GUI_4.1.10

| Campo        | Valore                            |
| ------------ | --------------------------------- |
| TEST CASE ID | TC_GUI_4.1.10                     |
| TEST FRAME   | CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES2 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard; nel database non esiste alcuna aula virtuale 1A.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la funzione di aggiunta dell'aula virtuale.
2. Inserisce i seguenti dati: Classe = "1", Sezione = "A".
3. Procede alla sezione successiva.
4. Nella sezione studenti inserisce i seguenti dati: E-mail studenti = "m.rossi.aristotele.edu.it".
5. Seleziona l'opzione per procedere alla sezione successiva.

##### Oracolo

Il sistema segnala tramite un messaggio d'errore che l'e-mail studente inserita non rispetta il formato nomeutente@dominio, impedendo di proseguire alla sezione docenti.

#### TEST CASE ID: TC_GUI_4.1.11

| Campo        | Valore                                 |
| ------------ | -------------------------------------- |
| TEST CASE ID | TC_GUI_4.1.11                          |
| TEST FRAME   | CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES1-NED1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard; nel database non esiste alcuna aula virtuale 1A.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, avvia la creazione dell'aula inserendo i seguenti dati: Classe = "1", Sezione = "A".
2. Procede alla sezione studenti.
3. Nella sezione studenti inserisce i seguenti dati: E-mail studenti = "m.rossi@aristotele.edu.it".
4. Procede alla sezione docenti.
5. Nella pagina di inserimento dei docenti inserisce i seguenti dati: E-mail docenti = "" (vuoto).
6. Conferma la creazione dell'aula virtuale.

##### Oracolo

Il sistema segnala tramite un messaggio d'errore che non è stata inserita alcuna e-mail docente, impedendo la creazione dell'aula virtuale.

#### TEST CASE ID: TC_GUI_4.1.12

| Campo        | Valore                                      |
| ------------ | ------------------------------------------- |
| TEST CASE ID | TC_GUI_4.1.12                               |
| TEST FRAME   | CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES1-NED2-FED2 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard; nel database non esiste alcuna aula virtuale 1A.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, avvia la creazione dell'aula inserendo i seguenti dati: Classe = "1", Sezione = "A".
2. Procede alla sezione studenti.
3. Nella sezione studenti inserisce i seguenti dati: E-mail studenti = "m.rossi@aristotele.edu.it".
4. Procede alla sezione docenti.
5. Nella sezione docenti inserisce i seguenti dati: E-mail docenti = "l.fiume@".
6. Conferma la creazione dell'aula virtuale.

##### Oracolo

Il sistema segnala tramite un messaggio d'errore che l'e-mail docente inserita non rispetta il formato nomeutente@dominio, impedendo la creazione dell'aula virtuale.

#### TEST CASE ID: TC_GUI_4.1.13

| Campo        | Valore        |
| ------------ | ------------- |
| TEST CASE ID | TC_GUI_4.1.13 |
| TEST FRAME   | SC2           |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard; l'aula virtuale 1A non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, avvia la creazione dell'aula inserendo i seguenti dati: Classe = "1", Sezione = "A".
2. Procede alla sezione studenti.
3. Nella sezione studenti inserisce i seguenti dati: E-mail studenti = "m.rossi@aristotele.edu.it".
4. Durante il passaggio alla sezione successiva si verifica una perdita improvvisa della connessione ad Internet.

##### Oracolo

Il sistema rileva l'interruzione della connessione, chiude la sessione corrente e annulla la creazione dell'aula virtuale senza salvare dati nel database.

#### TEST CASE ID: TC_GUI_4.1.14

| Campo        | Valore        |
| ------------ | ------------- |
| TEST CASE ID | TC_GUI_4.1.14 |
| TEST FRAME   | B2            |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard; l'aula virtuale 1A non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, avvia la creazione dell'aula virtuale inserendo i seguenti dati: Classe = "1", Sezione = "A".
2. Procede alla sezione studenti.
3. Nella sezione studenti inserisce i seguenti dati: E-mail studenti = "m.rossi@aristotele.edu.it".
4. Prima di procedere alla sezione successiva, chiude accidentalmente la scheda/finestra del browser.

##### Oracolo

Il sistema chiude la sessione corrente e annulla l'operazione di creazione dell'aula virtuale senza salvare dati parziali nel database.

#### TEST CASE ID: TC_GUI_4.1.15

| Campo        | Valore                                             |
| ------------ | -------------------------------------------------- |
| TEST CASE ID | TC_GUI_4.1.15                                      |
| TEST FRAME   | CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES1-NED2-FED1-SC1-B1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha connessione di rete e scheda browser attive e si trova nella dashboard; l'aula virtuale 1A non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la creazione di una nuova aula virtuale.
2. Inserisce i seguenti dati: Classe = "1", Sezione = "A".
3. Procede alla sezione successiva.
4. Nella sezione studenti inserisce i seguenti dati: E-mail studenti = "m.rossi@aristotele.edu.it".
5. Procede alla sezione successiva.
6. Nella sezione docenti inserisce i seguenti dati: E-mail docenti = "l.fiume@aristotele.edu.it".
7. Conferma la creazione dell'aula.

##### Oracolo

Il sistema crea l'aula virtuale 1A nel database associando lo studente e il docente indicati, mostra al Referente il messaggio di conferma e invia la notifica via e-mail agli utenti coinvolti.

#### TEST CASE ID: TC_GUI_4.1.16

| Campo        | Valore                                             |
| ------------ | -------------------------------------------------- |
| TEST CASE ID | TC_GUI_4.1.16                                      |
| TEST FRAME   | CC2-FC2-IC2-CS2-FS1-AV2-NES2-FES1-NED3-FED1-SC1-B1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha connessione di rete e scheda browser attive e si trova nella dashboard; l'aula virtuale 1B non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la creazione di una nuova aula virtuale.
2. Inserisce i seguenti dati: Classe = "1", Sezione = "B".
3. Procede alla sezione successiva.
4. Nella sezione studenti inserisce i seguenti dati: E-mail studenti = "m.rossi@aristotele.edu.it".
5. Procede alla sezione successiva.
6. Nella sezione docenti inserisce i seguenti dati: E-mail docenti = "l.fiume@aristotele.edu.it", "a.dellagreca@aristotele.edu.it".
7. Conferma la creazione dell'aula.

##### Oracolo

Il sistema crea l'aula virtuale 1B nel database associando lo studente e tutti i docenti indicati, mostra al Referente il messaggio di conferma e invia le notifiche via e-mail agli utenti coinvolti.

#### TEST CASE ID: TC_GUI_4.1.17

| Campo        | Valore                                             |
| ------------ | -------------------------------------------------- |
| TEST CASE ID | TC_GUI_4.1.17                                      |
| TEST FRAME   | CC2-FC2-IC2-CS2-FS1-AV2-NES3-FES1-NED2-FED1-SC1-B1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha connessione di rete e scheda browser attive e si trova nella dashboard; l'aula virtuale 1C non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la creazione di una nuova aula virtuale.
2. Inserisce i seguenti dati: Classe = "1", Sezione = "C".
3. Procede alla sezione successiva.
4. Nella sezione studenti inserisce i seguenti dati: E-mail studenti = "m.rossi@aristotele.edu.it", "g.bianchi@aristotele.edu.it".
5. Procede alla sezione successiva.
6. Nella sezione docenti inserisce i seguenti dati: E-mail docenti = "l.fiume@aristotele.edu.it".
7. Conferma la creazione dell'aula.

##### Oracolo

Il sistema crea l'aula virtuale 1C nel database associando tutti gli studenti e il docente indicati, mostra al Referente il messaggio di conferma e invia le notifiche via e-mail agli utenti coinvolti.

#### TEST CASE ID: TC_GUI_4.1.18

| Campo        | Valore                                             |
| ------------ | -------------------------------------------------- |
| TEST CASE ID | TC_GUI_4.1.18                                      |
| TEST FRAME   | CC2-FC2-IC2-CS2-FS1-AV2-NES3-FES1-NED3-FED1-SC1-B1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha connessione di rete e scheda browser attive e si trova nella dashboard; l'aula virtuale 1D non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la creazione di una nuova aula virtuale.
2. Inserisce i seguenti dati: Classe = "1", Sezione = "D".
3. Procede alla sezione successiva.
4. Nella sezione studenti inserisce i seguenti dati: E-mail studenti = "m.rossi@aristotele.edu.it", "g.bianchi@aristotele.edu.it".
5. Procede alla sezione successiva.
6. Nella sezione docenti inserisce i seguenti dati: E-mail docenti = "l.fiume@aristotele.edu.it", "a.dellagreca@aristotele.edu.it".
7. Conferma la creazione dell'aula.

##### Oracolo

Il sistema crea l'aula virtuale 1D nel database associando tutti gli studenti e tutti i docenti indicati, mostra al Referente il messaggio di conferma e invia le notifiche via e-mail agli utenti coinvolti.

#### TEST CASE ID: TC_GUI_4.1.19

| Campo        | Valore                                             |
| ------------ | -------------------------------------------------- |
| TEST CASE ID | TC_GUI_4.1.19                                      |
| TEST FRAME   | CC2-FC2-IC3-CS2-FS1-AV2-NES2-FES1-NED2-FED1-SC1-B1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha connessione di rete e scheda browser attive e si trova nella dashboard; l'aula virtuale 3A non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la creazione di una nuova aula virtuale.
2. Inserisce i seguenti dati: Classe = "3", Sezione = "A".
3. Procede alla sezione successiva.
4. Nella sezione studenti inserisce i seguenti dati: E-mail studenti = "g.verdi@aristotele.edu.it".
5. Procede alla sezione successiva.
6. Nella sezione docenti inserisce i seguenti dati: E-mail docenti = "m.cirillo@aristotele.edu.it".
7. Conferma la creazione dell'aula.

##### Oracolo

Il sistema crea l'aula virtuale 3A nel database associando lo studente e il docente indicati, mostra al Referente il messaggio di conferma e invia la notifica via e-mail agli utenti coinvolti.

#### TEST CASE ID: TC_GUI_4.1.20

| Campo        | Valore                                             |
| ------------ | -------------------------------------------------- |
| TEST CASE ID | TC_GUI_4.1.20                                      |
| TEST FRAME   | CC2-FC2-IC3-CS2-FS1-AV2-NES2-FES1-NED3-FED1-SC1-B1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha connessione di rete e scheda browser attive e si trova nella dashboard; l'aula virtuale 3B non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la creazione di una nuova aula virtuale.
2. Inserisce i seguenti dati: Classe = "3", Sezione = "B".
3. Procede alla sezione successiva.
4. Nella sezione studenti inserisce i seguenti dati: E-mail studenti = "g.verdi@aristotele.edu.it".
5. Procede alla sezione successiva.
6. Nella sezione docenti inserisce i seguenti dati: E-mail docenti = "m.cirillo@aristotele.edu.it", "l.fiume@aristotele.edu.it".
7. Conferma la creazione dell'aula.

##### Oracolo

Il sistema crea l'aula virtuale 3B nel database associando lo studente e tutti i docenti indicati, mostra al Referente il messaggio di conferma e invia le notifiche via e-mail agli utenti coinvolti.

#### TEST CASE ID: TC_GUI_4.1.21

| Campo        | Valore                                             |
| ------------ | -------------------------------------------------- |
| TEST CASE ID | TC_GUI_4.1.21                                      |
| TEST FRAME   | CC2-FC2-IC3-CS2-FS1-AV2-NES3-FES1-NED2-FED1-SC1-B1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha connessione di rete e scheda browser attive e si trova nella dashboard; l'aula virtuale 3C non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la creazione di una nuova aula virtuale.
2. Inserisce i seguenti dati: Classe = "3", Sezione = "C".
3. Procede alla sezione successiva.
4. Nella sezione studenti inserisce i seguenti dati: E-mail studenti = "g.verdi@aristotele.edu.it", "s.neri@aristotele.edu.it".
5. Procede alla sezione successiva.
6. Nella sezione docenti inserisce i seguenti dati: E-mail docenti = "m.cirillo@aristotele.edu.it".
7. Conferma la creazione dell'aula.

##### Oracolo

Il sistema crea l'aula virtuale 3C nel database associando tutti gli studenti e il docente indicati, mostra al Referente il messaggio di conferma e invia le notifiche via e-mail agli utenti coinvolti.

#### TEST CASE ID: TC_GUI_4.1.22

| Campo        | Valore                                             |
| ------------ | -------------------------------------------------- |
| TEST CASE ID | TC_GUI_4.1.22                                      |
| TEST FRAME   | CC2-FC2-IC3-CS2-FS1-AV2-NES3-FES1-NED3-FED1-SC1-B1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha connessione di rete e scheda browser attive e si trova nella dashboard; l'aula virtuale 3D non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la creazione di una nuova aula virtuale.
2. Inserisce i seguenti dati: Classe = "3", Sezione = "D".
3. Procede alla sezione successiva.
4. Nella sezione studenti inserisce i seguenti dati: E-mail studenti = "g.verdi@aristotele.edu.it", "s.neri@aristotele.edu.it".
5. Procede alla sezione successiva.
6. Nella sezione docenti inserisce i seguenti dati: E-mail docenti = "m.cirillo@aristotele.edu.it", "l.fiume@aristotele.edu.it".
7. Conferma la creazione dell'aula.

##### Oracolo

Il sistema crea l'aula virtuale 3D nel database associando tutti gli studenti e tutti i docenti indicati, mostra al Referente il messaggio di conferma e invia le notifiche via e-mail agli utenti coinvolti.

#### TEST CASE ID: TC_GUI_4.1.23

| Campo        | Valore                                             |
| ------------ | -------------------------------------------------- |
| TEST CASE ID | TC_GUI_4.1.23                                      |
| TEST FRAME   | CC2-FC2-IC4-CS2-FS1-AV2-NES2-FES1-NED2-FED1-SC1-B1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha connessione di rete e scheda browser attive e si trova nella dashboard; l'aula virtuale 5A non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la creazione di una nuova aula virtuale.
2. Inserisce i seguenti dati: Classe = "5", Sezione = "A".
3. Procede alla sezione successiva.
4. Nella sezione studenti inserisce i seguenti dati: E-mail studenti = "f.esposito@aristotele.edu.it".
5. Procede alla sezione successiva.
6. Nella sezione docenti inserisce i seguenti dati: E-mail docenti = "a.dellagreca@aristotele.edu.it".
7. Conferma la creazione dell'aula.

##### Oracolo

Il sistema crea l'aula virtuale 5A nel database associando lo studente e il docente indicati, mostra al Referente il messaggio di conferma e invia la notifica via e-mail agli utenti coinvolti.

#### TEST CASE ID: TC_GUI_4.1.24

| Campo        | Valore                                             |
| ------------ | -------------------------------------------------- |
| TEST CASE ID | TC_GUI_4.1.24                                      |
| TEST FRAME   | CC2-FC2-IC4-CS2-FS1-AV2-NES2-FES1-NED3-FED1-SC1-B1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha connessione di rete e scheda browser attive e si trova nella dashboard; l'aula virtuale 5B non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la creazione di una nuova aula virtuale.
2. Inserisce i seguenti dati: Classe = "5", Sezione = "B".
3. Procede alla sezione successiva.
4. Nella sezione studenti inserisce i seguenti dati: E-mail studenti = "f.esposito@aristotele.edu.it".
5. Procede alla sezione successiva.
6. Nella sezione docenti inserisce i seguenti dati: E-mail docenti = "a.dellagreca@aristotele.edu.it", "m.cirillo@aristotele.edu.it".
7. Conferma la creazione dell'aula.

##### Oracolo

Il sistema crea l'aula virtuale 5B nel database associando lo studente e tutti i docenti indicati, mostra al Referente il messaggio di conferma e invia le notifiche via e-mail agli utenti coinvolti.

#### TEST CASE ID: TC_GUI_4.1.25

| Campo        | Valore                                             |
| ------------ | -------------------------------------------------- |
| TEST CASE ID | TC_GUI_4.1.25                                      |
| TEST FRAME   | CC2-FC2-IC4-CS2-FS1-AV2-NES3-FES1-NED2-FED1-SC1-B1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha connessione di rete e scheda browser attive e si trova nella dashboard; l'aula virtuale 5C non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la creazione di una nuova aula virtuale.
2. Inserisce i seguenti dati: Classe = "5", Sezione = "C".
3. Procede alla sezione successiva.
4. Nella sezione studenti inserisce i seguenti dati: E-mail studenti = "f.esposito@aristotele.edu.it", "c.russo@aristotele.edu.it".
5. Procede alla sezione successiva.
6. Nella sezione docenti inserisce i seguenti dati: E-mail docenti = "a.dellagreca@aristotele.edu.it".
7. Conferma la creazione dell'aula.

##### Oracolo

Il sistema crea l'aula virtuale 5C nel database associando tutti gli studenti e il docente indicati, mostra al Referente il messaggio di conferma e invia le notifiche via e-mail agli utenti coinvolti.

#### TEST CASE ID: TC_GUI_4.1.26

| Campo        | Valore                                             |
| ------------ | -------------------------------------------------- |
| TEST CASE ID | TC_GUI_4.1.26                                      |
| TEST FRAME   | CC2-FC2-IC4-CS2-FS1-AV2-NES3-FES1-NED3-FED1-SC1-B1 |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha connessione di rete e scheda browser attive e si trova nella dashboard; l'aula virtuale 5D non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la creazione di una nuova aula virtuale.
2. Inserisce i seguenti dati: Classe = "5", Sezione = "D".
3. Procede alla sezione successiva.
4. Nella sezione studenti inserisce i seguenti dati: E-mail studenti = "f.esposito@aristotele.edu.it", "c.russo@aristotele.edu.it".
5. Procede alla sezione successiva.
6. Nella sezione docenti inserisce i seguenti dati: E-mail docenti = "a.dellagreca@aristotele.edu.it", "m.cirillo@aristotele.edu.it".
7. Conferma la creazione dell'aula.

##### Oracolo

Il sistema crea l'aula virtuale 5D nel database associando tutti gli studenti e tutti i docenti indicati, mostra al Referente il messaggio di conferma e invia le notifiche via e-mail agli utenti coinvolti.

---

## Unità funzionale 2: annullaCreazioneAula (sezione, confermaAnnullamento)

- Requisiti funzionali: RF_GUI_009, RF_GUI_011
- Requisiti non funzionali: RNF_003, RNF_004, RNF_007

### Category Partition

| Campo                 | Valore                            |
| --------------------- | --------------------------------- |
| PARAMETRI             | Sezione, confermaAnnullamento     |
| OGGETTI DELL'AMBIENTE | Stato dati nella sezione corrente |

| CATEGORIE                                                                   | SCELTE                                              |
| --------------------------------------------------------------------------- | --------------------------------------------------- |
| Sezione del modulo di creazione in cui il referente richiede l'annullamento | S1: inserimento classe e sezione                    |
| Sezione del modulo di creazione in cui il referente richiede l'annullamento | S2: inserimento e-mail studenti                     |
| Sezione del modulo di creazione in cui il referente richiede l'annullamento | S3: inserimento e-mail docenti                      |
| Stato dati nella sezione corrente                                           | SD1: nessun dato inserito nella sezione corrente    |
| Stato dati nella sezione corrente                                           | SD2: almeno un dato inserito nella sezione corrente |
| Conferma di annullamento creazione                                          | CA1: confermato                                     |
| Conferma di annullamento creazione                                          | CA2: non confermato                                 |

### Test Frame e Oracolo

| TEST FRAME | ORACOLO                                                                                                                                                                                                  |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1-SD1-CA1 | Il sistema chiude l'alert, annulla la creazione dell'aula senza salvare nulla nel database e segnala l'avvenuto annullamento                                                                             |
| S1-SD1-CA2 | Il sistema chiude l'alert e consente al Referente di proseguire nella schermata di inserimento classe e sezione con i campi ancora vuoti                                                                 |
| S1-SD2-CA1 | Il sistema chiude l'alert, scarta i dati inseriti per classe e sezione senza salvare nulla nel database e segnala l'avvenuto annullamento                                                                |
| S1-SD2-CA2 | Il sistema chiude l'alert e consente al Referente di proseguire nella schermata di inserimento classe e sezione mantenendo i dati già inseriti                                                           |
| S2-SD1-CA1 | Il sistema chiude l'alert, scarta classe e sezione inserite senza salvare nulla nel database e segnala l'avvenuto annullamento                                                                           |
| S2-SD1-CA2 | Il sistema chiude l'alert e consente al Referente di proseguire nella schermata e-mail studenti mantenendo validi classe e sezione, con i campi relativi alle e-mail degli studenti ancora vuoti         |
| S2-SD2-CA1 | Il sistema chiude l'alert, scarta classe, sezione ed e-mail studenti parziali senza salvare nulla nel database e segnala l'avvenuto annullamento                                                         |
| S2-SD2-CA2 | Il sistema chiude l'alert e consente al Referente di proseguire nella schermata e-mail studenti mantenendo sia classe e sezione sia le e-mail studenti già inserite                                      |
| S3-SD1-CA1 | Il sistema chiude l'alert, scarta classe, sezione ed e-mail studenti senza salvare l'aula nel database, e segnala l'avvenuto annullamento                                                                |
| S3-SD1-CA2 | Il sistema chiude l'alert e consente al Referente di proseguire nella schermata e-mail docenti mantenendo i dati delle due sezioni precedenti, con i campi relativi alle e-mail dei docenti ancora vuoti |
| S3-SD2-CA1 | Il sistema chiude l'alert, scarta tutti i dati inseriti (classe, sezione, studenti e docenti) senza creare l'aula nel database, e segnala l'avvenuto annullamento                                        |
| S3-SD2-CA2 | Il sistema chiude l'alert e consente al Referente di proseguire nella schermata e-mail docenti mantenendo sia i dati delle due sezioni precedenti sia le e-mail docenti già inserite                     |

### Test Case

#### TEST CASE ID: TC_GUI_4.2.1

| Campo        | Valore       |
| ------------ | ------------ |
| TEST CASE ID | TC_GUI_4.2.1 |
| TEST FRAME   | S1-SD1-CA1   |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard per creare una nuova aula virtuale; nessuna aula è salvata nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la funzione di aggiunta dell'aula virtuale.
2. Visualizza la sezione di inserimento di classe e sezione e inserisce i seguenti dati: Classe = "" (vuoto), Sezione = "" (vuoto).
3. Seleziona l'opzione per annullare la creazione dell'aula.
4. Nell'alert di conferma mostrato dal sistema, conferma l'annullamento.

##### Oracolo

Il sistema chiude l'alert, annulla la creazione dell'aula senza salvare nulla nel database e segnala al Referente l'avvenuto annullamento.

#### TEST CASE ID: TC_GUI_4.2.2

| Campo        | Valore       |
| ------------ | ------------ |
| TEST CASE ID | TC_GUI_4.2.2 |
| TEST FRAME   | S1-SD1-CA2   |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard per creare una nuova aula virtuale; nessuna aula è salvata nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la funzione di aggiunta dell'aula virtuale.
2. Visualizza la sezione di inserimento di classe e sezione e inserisce i seguenti dati: Classe = "" (vuoto), Sezione = "" (vuoto).
3. Seleziona l'opzione per annullare la creazione dell'aula.
4. Nell'alert di conferma mostrato dal sistema, sceglie di non confermare l'annullamento.

##### Oracolo

Il sistema chiude l'alert e consente al Referente di proseguire nella schermata di inserimento di classe e sezione con i campi ancora vuoti.

#### TEST CASE ID: TC_GUI_4.2.3

| Campo        | Valore       |
| ------------ | ------------ |
| TEST CASE ID | TC_GUI_4.2.3 |
| TEST FRAME   | S1-SD2-CA1   |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard per creare una nuova aula virtuale; nessuna aula è salvata nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la funzione di aggiunta dell'aula virtuale.
2. Nella prima sezione inserisce i seguenti dati: Classe = "1", Sezione = "" (vuoto).
3. Seleziona l'opzione per annullare la creazione dell'aula.
4. Nell'alert di conferma mostrato dal sistema, conferma l'annullamento.

##### Oracolo

Il sistema chiude l'alert, scarta il dato parziale inserito per Classe senza salvare nulla nel database e segnala al Referente l'avvenuto annullamento.

#### TEST CASE ID: TC_GUI_4.2.4

| Campo        | Valore       |
| ------------ | ------------ |
| TEST CASE ID | TC_GUI_4.2.4 |
| TEST FRAME   | S1-SD2-CA2   |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e si trova nella dashboard per creare una nuova aula virtuale; nessuna aula è salvata nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, seleziona la funzione di aggiunta dell'aula virtuale.
2. Nella prima sezione inserisce i seguenti dati: Classe = "1", Sezione = "" (vuoto).
3. Seleziona l'opzione per annullare la creazione dell'aula.
4. Nell'alert di conferma mostrato dal sistema, sceglie di non confermare l'annullamento.

##### Oracolo

Il sistema chiude l'alert e consente al Referente di proseguire nella schermata di inserimento di classe e sezione mantenendo il valore "1" già inserito nel campo Classe.

#### TEST CASE ID: TC_GUI_4.2.5

| Campo        | Valore       |
| ------------ | ------------ |
| TEST CASE ID | TC_GUI_4.2.5 |
| TEST FRAME   | S2-SD1-CA1   |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e ha già completato la prima sezione inserendo Classe = "1" e Sezione = "A"; l'aula 1A non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, accede alla seconda sezione dedicata all'inserimento delle e-mail degli studenti e inserisce i seguenti dati: E-mail studenti = "" (vuoto).
2. Seleziona l'opzione per annullare la creazione dell'aula.
3. Nell'alert di conferma mostrato dal sistema, conferma l'annullamento.

##### Oracolo

Il sistema chiude l'alert, scarta Classe e Sezione inserite nella sezione precedente senza salvare nulla nel database e segnala al Referente l'avvenuto annullamento.

#### TEST CASE ID: TC_GUI_4.2.6

| Campo        | Valore       |
| ------------ | ------------ |
| TEST CASE ID | TC_GUI_4.2.6 |
| TEST FRAME   | S2-SD1-CA2   |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e ha già completato la prima sezione inserendo Classe = "1" e Sezione = "A"; l'aula 1A non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, accede alla seconda sezione dedicata all'inserimento delle e-mail degli studenti e inserisce i seguenti dati: E-mail studenti = "" (vuoto).
2. Seleziona l'opzione per annullare la creazione dell'aula.
3. Nell'alert di conferma mostrato dal sistema, sceglie di non confermare l'annullamento.

##### Oracolo

Il sistema chiude l'alert e consente al Referente di proseguire nella schermata e-mail studenti mantenendo validi Classe = "1" e Sezione = "A", con i campi relativi agli studenti ancora vuoti.

#### TEST CASE ID: TC_GUI_4.2.7

| Campo        | Valore       |
| ------------ | ------------ |
| TEST CASE ID | TC_GUI_4.2.7 |
| TEST FRAME   | S2-SD2-CA1   |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e ha già completato la prima sezione inserendo Classe = "1" e Sezione = "A"; l'aula 1A non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, nella seconda sezione relativa alle e-mail studenti inserisce i seguenti dati: E-mail studenti = "m.rossi@aristotele.edu.it".
2. Seleziona l'opzione per annullare la creazione dell'aula.
3. Nell'alert di conferma mostrato dal sistema, conferma l'annullamento.

##### Oracolo

Il sistema chiude l'alert, scarta Classe, Sezione e l'e-mail studente inserita senza salvare nulla nel database e segnala al Referente l'avvenuto annullamento.

#### TEST CASE ID: TC_GUI_4.2.8

| Campo        | Valore       |
| ------------ | ------------ |
| TEST CASE ID | TC_GUI_4.2.8 |
| TEST FRAME   | S2-SD2-CA2   |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e ha già completato la prima sezione inserendo Classe = "1" e Sezione = "A"; l'aula 1A non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, nella seconda sezione relativa alle e-mail degli studenti inserisce i seguenti dati: E-mail studenti = "m.rossi@aristotele.edu.it".
2. Seleziona l'opzione per annullare la creazione dell'aula.
3. Nell'alert di conferma mostrato dal sistema, sceglie di non confermare l'annullamento.

##### Oracolo

Il sistema chiude l'alert e consente al Referente di proseguire nella schermata e-mail studenti mantenendo sia Classe = "1" e Sezione = "A" sia l'e-mail "m.rossi@aristotele.edu.it" già inserita.

#### TEST CASE ID: TC_GUI_4.2.9

| Campo        | Valore       |
| ------------ | ------------ |
| TEST CASE ID | TC_GUI_4.2.9 |
| TEST FRAME   | S3-SD1-CA1   |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e ha già completato le prime due sezioni con Classe = "1", Sezione = "A" e studente "m.rossi@aristotele.edu.it"; l'aula 1A non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, accede alla terza sezione dedicata all'inserimento delle e-mail dei docenti e inserisce i seguenti dati: E-mail docenti = "" (vuoto).
2. Seleziona l'opzione per annullare la creazione dell'aula.
3. Nell'alert di conferma mostrato dal sistema, conferma l'annullamento.

##### Oracolo

Il sistema chiude l'alert, scarta Classe, Sezione ed e-mail studenti senza creare l'aula nel database né inviare notifiche, e segnala al Referente l'avvenuto annullamento.

#### TEST CASE ID: TC_GUI_4.2.10

| Campo        | Valore        |
| ------------ | ------------- |
| TEST CASE ID | TC_GUI_4.2.10 |
| TEST FRAME   | S3-SD1-CA2    |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e ha già completato le prime due sezioni con Classe = "1", Sezione = "A" e studente "m.rossi@aristotele.edu.it"; l'aula 1A non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, accede alla terza sezione dedicata all'inserimento delle e-mail dei docenti e inserisce i seguenti dati: E-mail docenti = "" (vuoto).
2. Seleziona l'opzione per annullare la creazione dell'aula.
3. Nell'alert di conferma mostrato dal sistema, sceglie di non confermare l'annullamento.

##### Oracolo

Il sistema chiude l'alert e consente al Referente di proseguire nella schermata e-mail docenti mantenendo i dati delle due sezioni precedenti, con i campi relativi alle e-mail dei docenti ancora vuoti.

#### TEST CASE ID: TC_GUI_4.2.11

| Campo        | Valore        |
| ------------ | ------------- |
| TEST CASE ID | TC_GUI_4.2.11 |
| TEST FRAME   | S3-SD2-CA1    |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e ha già completato le prime due sezioni con Classe = "1", Sezione = "A" e studente "m.rossi@aristotele.edu.it"; l'aula 1A non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, nella terza sezione relativa alle e-mail dei docenti inserisce i seguenti dati: E-mail docenti = "l.fiume@aristotele.edu.it".
2. Seleziona l'opzione per annullare la creazione dell'aula.
3. Nell'alert di conferma mostrato dal sistema, conferma l'annullamento.

##### Oracolo

Il sistema chiude l'alert, scarta tutti i dati inseriti (classe, sezione, studenti e docenti) senza creare l'aula nel database né inviare notifiche, e segnala al Referente l'avvenuto annullamento.

#### TEST CASE ID: TC_GUI_4.2.12

| Campo        | Valore        |
| ------------ | ------------- |
| TEST CASE ID | TC_GUI_4.2.12 |
| TEST FRAME   | S3-SD2-CA2    |

##### Pre-condizione

Il Referente d'istituto è autenticato, ha una connessione di rete attiva e ha già completato le prime due sezioni con Classe = "1", Sezione = "A" e studente "m.rossi@aristotele.edu.it"; l'aula 1A non esiste nel database.

##### Flusso di eventi

1. Marco Bellini, Referente d'istituto autenticato, nella terza sezione relativa alle e-mail dei docenti inserisce i seguenti dati: E-mail docenti = "l.fiume@aristotele.edu.it".
2. Seleziona l'opzione per annullare la creazione dell'aula.
3. Nell'alert di conferma mostrato dal sistema, sceglie di non confermare l'annullamento.

##### Oracolo

Il sistema chiude l'alert e consente al Referente di proseguire nella schermata e-mail docenti mantenendo sia i dati delle due sezioni precedenti sia l'e-mail docente "l.fiume@aristotele.edu.it" già inserita.

---

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_TCS.pdf
- Versione documento: 1.2
- Sezione/pagine: 2.1.6, 2.1.17, pp.46-71, 71-78
- Data della conversione: 2026-12-06
- Revisore della conversione: Angelo Verolla
