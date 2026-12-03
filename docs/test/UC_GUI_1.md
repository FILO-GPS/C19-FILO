# Category Partition e Test Case — UC_GUI_1 — Effettua Primo accesso Utente Didattico

- Use Case: UC_GUI_1
- Riferimento al Use Case: ../rad/uc/UC_GUI_1.md

In conformità al metodo Category Partition, il caso d'uso UC_GUI_1 (Effettua Primo accesso Utente Didattico) è stato scomposto in tre unità funzionali indipendenti corrispondenti alle tre fasi atomiche della procedura di attivazione dell'account (Schermata E-mail, Schermata Verifica PIN e Schermata Impostazione Password), eliminando le combinazioni spurie tra parametri appartenenti a schermate distinte.

---

## Unità Funzionale 1: Richiesta e invio PIN temporaneo

### Category Partition

| Campo | Valore |
| --- | --- |
| PARAMETRI | E-mail istituzionale, Azione sulla schermata di inserimento dell'e-mail |
| OGGETTI DELL'AMBIENTE | Database, Connessione di rete, Browser. |

| CATEGORIE | SCELTE |
| --- | --- |
| Azione selezionata | AE1 conferma dell'e-mail [property ConfermaEmail] |
| Azione selezionata | AE2 annullamento dell'operazione |
| Compilazione dell’email | CE1 non compilata [if ConfermaEmail] [error] |
| Compilazione dell’email | CE2 compilata [if ConfermaEmail] [property EmailCompilata] |
| Formato dell’email | FE1 non conforme al formato richiesto (non rispetta nome.cognome@tipoutente.dominio o contiene spazi) [if EmailCompilata] [error] |
| Formato dell’email | FE2 conforme al formato richiesto (nome.cognome@tipoutente.dominio, senza spazi) [if EmailCompilata] [property EmailValida] |
| Presenza dell’email nel DB | PE1 e-mail non presente nel database [if EmailValida] [error] |
| Presenza dell’email nel DB | PE2 e-mail presente nel database [if EmailValida] [property EmailPresente] |
| Stato dell’account | SA1 account già attivo [if EmailPresente] [error] |
| Stato dell’account | SA2 account non attivo [if EmailPresente] [property AccountNonAttivo] |
| Connessione di rete | CR1 connessione interrotta durante l'invio [if AccountNonAttivo] [error] |
| Connessione di rete | CR2 connessione attiva [if AccountNonAttivo] [property ConnessioneAttiva] |
| Stato del Browser | SB1 chiusura accidentale del browser durante l'invio [if ConnessioneAttiva] [error] |
| Stato del Browser | SB2 browser attivo [if ConnessioneAttiva] |

### Test Frame e Oracolo

| TEST FRAME | ORACOLO |
| --- | --- |
| AE1-CE1 | Il Sistema invita l'utente a compilare il campo e-mail attraverso la visualizzazione del messaggio accanto al campo e-mail (“Compila questo campo”), mantenendo l'utente nella schermata corrente senza inviare alcun PIN. |
| AE1-CE2-FE1 | Il Sistema invita l'utente a rispettare il formato richiesto attraverso la visualizzazione del messaggio accanto al campo e-mail (“E-mail non riconosciuta o account già attivo”), mantenendo l'utente nella schermata corrente senza inviare alcun PIN. |
| AE1-CE2-FE2-PE1 | Il Sistema visualizza il messaggio di errore inline “E-mail non riconosciuta o account già attivo”, informando l'utente che l'e-mail istituzionale inserita non risulta pre-registrata nel database e non genera alcun PIN temporaneo. |
| AE1-CE2-FE2-PE2-SA1 | Il Sistema rileva che l'account associato all'e-mail risulta già attivo, visualizza il messaggio di errore inline “E-mail non riconosciuta o account già attivo” e non genera alcun PIN temporaneo. |
| AE1-CE2-FE2-PE2-SA2-CR1 | In caso di interruzione della connessione di rete durante l'invio dell'e-mail, il Sistema interrompe immediatamente la procedura in corso, annulla l'operazione di accesso, mantiene l'account in stato non attivo e non crea alcuna sessione utente. |
| AE1-CE2-FE2-PE2-SA2-CR2-SB1 | In caso di chiusura accidentale del browser durante l'invio dell'e-mail, il Sistema interrompe immediatamente la procedura in corso, annulla l'operazione di accesso, mantiene l'account in stato non attivo e non crea alcuna sessione utente. |
| AE2 | Il Sistema interrompe la procedura di primo accesso senza generare o inviare alcun PIN, mantiene l'account in stato non attivo e reindirizza l'utente alla schermata di login principale. |
| AE1-CE2-FE2-PE2-SA2-CR2-SB2 | Il Sistema verifica la validità dell'e-mail e lo stato non attivo dell'account, genera un PIN temporaneo di 6 cifre (validità 15 minuti, 0 tentativi falliti), lo invia all'indirizzo e-mail istituzionale e mostra la schermata di inserimento PIN. |

### Test Case

#### TEST CASE ID: TC_1.1.1

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.1.1 |
| TEST FRAME | AE1-CE1 |

##### Pre-condizione

L'Utente Didattico si trova nella schermata di accesso della piattaforma FILO e desidera attivare il proprio account.

##### Flusso di eventi

1. Luca Fiume seleziona l'opzione “Primo accesso”.
2. Il Sistema mostra la schermata di primo accesso con il campo “E-mail istituzionale”.
3. Luca lascia vuoto il campo e-mail:

| Input | Valore |
| --- | --- |
| E-mail istituzionale | (vuoto) |

4. Luca clicca sul pulsante “Invia PIN”.
5. Il Sistema verifica la completezza del campo e-mail.

##### Oracolo

Il Sistema invita l'utente a compilare il campo e-mail attraverso la visualizzazione del messaggio accanto al campo e-mail (“Compila questo campo”), mantenendo l'utente nella schermata corrente senza inviare alcun PIN.

#### TEST CASE ID: TC_1.1.2

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.1.2 |
| TEST FRAME | AE1-CE2-FE1 |

##### Pre-condizione

L'Utente Didattico si trova nella schermata di accesso della piattaforma FILO.

##### Flusso di eventi

1. Luca Fiume seleziona l'opzione “Primo accesso”.
2. Il Sistema mostra la schermata di primo accesso richiedendo l'e-mail istituzionale.
3. Luca inserisce un indirizzo e-mail non conforme al formato richiesto (privo di '@' e con uno spazio):

| Input | Valore |
| --- | --- |
| E-mail istituzionale | luca fiumedocenti.aristotele.edu.it |

4. Luca clicca sul pulsante “Invia PIN”.
5. Il Sistema controlla il formato dell'e-mail inserita.

##### Oracolo

Il Sistema invita l'utente a rispettare il formato richiesto attraverso la visualizzazione del messaggio accanto al campo e-mail (“E-mail non riconosciuta o account già attivo”), mantenendo l'utente nella schermata corrente senza inviare alcun PIN.

#### TEST CASE ID: TC_1.1.3

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.1.3 |
| TEST FRAME | AE1-CE2-FE2-PE1 |

##### Pre-condizione

L'Utente Didattico si trova nella schermata di accesso della piattaforma FILO. L'indirizzo s.neri@docenti.aristotele.edu.it non è stato pre-registrato nel database dal Referente d'Istituto.

##### Flusso di eventi

1. Salvatore Neri seleziona l'opzione “Primo accesso”.
2. Il Sistema mostra la schermata di primo accesso.
3. Salvatore inserisce un indirizzo e-mail formalmente valido ma non presente nel database:

| Input | Valore |
| --- | --- |
| E-mail istituzionale | s.neri@docenti.aristotele.edu.it |

4. Salvatore clicca sul pulsante “Invia PIN”.
5. Il Sistema verifica il formato dell'e-mail e ne ricerca la presenza nel database.

##### Oracolo

Il Sistema visualizza il messaggio di errore inline “E-mail non riconosciuta o account già attivo”, informando l'utente che l'e-mail istituzionale inserita non risulta pre-registrata nel database e non genera alcun PIN temporaneo.

#### TEST CASE ID: TC_1.1.4

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.1.4 |
| TEST FRAME | AE1-CE2-FE2-PE2-SA1 |

##### Pre-condizione

L'account del docente Giuseppe Esposito (g.esposito@docenti.aristotele.edu.it) è presente nel database ed è già stato attivato in precedenza (stato = attivo). L'utente si trova nella schermata di accesso.

##### Flusso di eventi

1. Giuseppe Esposito seleziona l'opzione “Primo accesso”.
2. Il Sistema mostra la schermata di primo accesso.
3. Giuseppe inserisce la propria e-mail istituzionale associata ad un account già attivo:

| Input | Valore |
| --- | --- |
| E-mail istituzionale | g.esposito@docenti.aristotele.edu.it |

4. Giuseppe clicca sul pulsante “Invia PIN”.
5. Il Sistema verifica che l'e-mail sia presente nel database e controlla lo stato dell'account.

##### Oracolo

Il Sistema rileva che l'account associato all'e-mail risulta già attivo, visualizza il messaggio di errore inline “E-mail non riconosciuta o account già attivo” e non genera alcun PIN temporaneo.

#### TEST CASE ID: TC_1.1.5

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.1.5 |
| TEST FRAME | AE1-CE2-FE2-PE2-SA2-CR1 |

##### Pre-condizione

Il Referente d'Istituto ha pre-registrato l'e-mail l.fiume@docenti.aristotele.edu.it lasciando l'account in stato non attivo. L'Utente Didattico si trova nella schermata di accesso. La connessione di rete è attiva.

##### Flusso di eventi

1. Luca Fiume seleziona l'opzione “Primo accesso”.
2. Il Sistema mostra la schermata di primo accesso.
3. Luca inserisce un'e-mail valida associata a un account non attivo:

| Input | Valore |
| --- | --- |
| E-mail istituzionale | l.fiume@docenti.aristotele.edu.it |

4. Luca clicca sul pulsante “Invia PIN”.
5. Durante l'invio della richiesta la connessione di rete si interrompe improvvisamente.

##### Oracolo

In caso di interruzione della connessione di rete durante l'invio dell'e-mail, il Sistema interrompe immediatamente la procedura in corso, annulla l'operazione di accesso, mantiene l'account in stato non attivo e non crea alcuna sessione utente.

#### TEST CASE ID: TC_1.1.6

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.1.6 |
| TEST FRAME | AE1-CE2-FE2-PE2-SA2-CR2-SB1 |

##### Pre-condizione

Il Referente d'Istituto ha pre-registrato l'e-mail l.fiume@docenti.aristotele.edu.it lasciando l'account in stato non attivo. La connessione di rete è attiva e l'utente si trova nella schermata di accesso.

##### Flusso di eventi

1. Luca Fiume seleziona l'opzione “Primo accesso”.
2. Il Sistema mostra la schermata di primo accesso.
3. Luca inserisce un'e-mail valida associata a un account non attivo:

| Input | Valore |
| --- | --- |
| E-mail istituzionale | l.fiume@docenti.aristotele.edu.it |

4. Luca clicca sul pulsante “Invia PIN”.
5. Durante l'invio della richiesta la finestra del browser viene chiusa accidentalmente.

##### Oracolo

In caso di chiusura accidentale del browser durante l'invio dell'e-mail, il Sistema interrompe immediatamente la procedura in corso, non genera né invia alcun PIN temporaneo, mantiene l'account in stato non attivo e non crea alcuna sessione utente.

#### TEST CASE ID: TC_1.1.7

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.1.7 |
| TEST FRAME | AE2 |

##### Pre-condizione

L'Utente Didattico si trova nella schermata di accesso della piattaforma FILO e l'account associato è in stato non attivo.

##### Flusso di eventi

1. Luca Fiume seleziona l'opzione “Primo accesso”.
2. Il Sistema mostra la schermata di primo accesso richiedendo l'inserimento dell'e-mail istituzionale.
3. Luca seleziona l'opzione “Annulla” per interrompere volontariamente la procedura.
4. Il Sistema elabora la richiesta di annullamento.

##### Oracolo

Il Sistema interrompe la procedura di primo accesso senza generare o inviare alcun PIN, mantiene l'account in stato non attivo e reindirizza l'utente alla schermata di login principale.

#### TEST CASE ID: TC_1.1.8

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.1.8 |
| TEST FRAME | AE1-CE2-FE2-PE2-SA2-CR2-SB2 |

##### Pre-condizione

Il Referente d'Istituto ha pre-registrato l'e-mail istituzionale del docente Luca Fiume (l.fiume@docenti.aristotele.edu.it) associandola all'aula virtuale “3A”, lasciando l'account in stato non attivo. La connessione di rete e il browser sono attivi. L'Utente Didattico si trova nella schermata di accesso della piattaforma FILO.

##### Flusso di eventi

1. Luca Fiume seleziona l'opzione “Primo accesso”.
2. Il Sistema mostra la schermata di primo accesso richiedendo l'inserimento dell'e-mail istituzionale.
3. Luca inserisce nel form i seguenti dati:

| Input | Valore |
| --- | --- |
| E-mail istituzionale | l.fiume@docenti.aristotele.edu.it |

4. Luca clicca sul pulsante “Invia PIN”.
5. Il Sistema verifica che l'e-mail rispetti il formato richiesto, sia presente nel database e sia associata a un account in stato non attivo.

##### Oracolo

Il Sistema verifica la validità dell'e-mail e lo stato non attivo dell'account, genera un PIN temporaneo di 6 cifre (validità 15 minuti, 0 tentativi falliti), lo invia all'indirizzo e-mail istituzionale e mostra la schermata di inserimento PIN.

---

## Unità Funzionale 2: Verifica e gestione PIN temporaneo

### Category Partition

| Campo | Valore |
| --- | --- |
| PARAMETRI | Azione schermata PIN, PIN temporaneo |
| OGGETTI DELL'AMBIENTE | Database, Connessione di rete, Browser. |

| CATEGORIE | SCELTE |
| --- | --- |
| Azione schermata PIN | AZ1 conferma inserimento PIN [property ConfermaPIN] |
| Azione schermata PIN | AZ2 selezione “Invia di nuovo il PIN” |
| Azione schermata PIN | AZ3 selezione “Annulla” |
| Compilazione del campo PIN | CI1 non compilato [if ConfermaPIN] [error] |
| Compilazione del campo PIN | CI2 compilato [if ConfermaPIN] [property PinCompilato] |
| Formato del PIN Inserito | FP1 non conforme al formato richiesto (non numerico o lunghezza diversa da 6 cifre) [if PinCompilato] [error] |
| Formato del PIN Inserito | FP2 conforme al formato richiesto (6 cifre numeriche) [if PinCompilato] [property PinFormatoValido] |
| Validità temporale del PIN generato | VT1 PIN scaduto (> 15 minuti) [if PinFormatoValido] |
| Validità temporale del PIN generato | VT2 PIN non scaduto (≤ 15 minuti) [if PinFormatoValido] [property PinNonScaduto] |
| Numero di tentativi falliti precedenti | NT1 0 o 1 tentativo fallito [if PinNonScaduto] [property PinUtilizzabile] |
| Numero di tentativi falliti precedenti | NT2 2 tentativi falliti [if PinNonScaduto] [property PinUtilizzabile] |
| Numero di tentativi falliti precedenti | NT3 3 tentativi falliti (PIN già invalidato) [if PinNonScaduto] |
| Corrispondenza del PIN inserito con quello originariamente inviato. | CP1 non coincidente [if PinUtilizzabile] |
| Corrispondenza del PIN inserito con quello originariamente inviato. | CP2 coincidente [if PinFormatoValido] [property PinConvalidato] |
| Connessione di rete | CR1 connessione interrotta durante l'invio [if PinUtilizzabile and PinConvalidato] [error] |
| Connessione di rete | CR2 connessione attiva [if PinUtilizzabile and PinConvalidato] [property ConnessioneAttiva] |
| Stato del Browser | SB1 chiusura accidentale del browser durante l'invio [if ConnessioneAttiva] [error] |
| Stato del Browser | SB2 browser attivo [if ConnessioneAttiva] |

### Test Frame e Oracolo

| TEST FRAME | ORACOLO |
| --- | --- |
| AZ1-CI1 | Il Sistema invita l'utente a compilare il campo PIN attraverso la visualizzazione del messaggio accanto al campo (“Compila questo campo”), senza incrementare il contatore dei tentativi errati. |
| AZ1-CI2-FP1 | Il Sistema rileva che il PIN inserito non rispetta il formato richiesto (codice numerico di 6 cifre), incrementa il contatore dei tentativi falliti (< 3, invalidando definitivamente il PIN al raggiungimento del 3° tentativo errato), svuota il campo, visualizza il messaggio di errore “PIN errato o scaduto” e richiede un nuovo inserimento. |
| AZ1-CI2-FP2-VT1-CP2 | Il Sistema rileva che il PIN è scaduto (> 15 minuti), rifiuta la convalida anche se il codice inserito coincide con quello inviato, invalida il PIN, svuota il campo e visualizza il messaggio di errore “PIN errato o scaduto”. |
| AZ1-CI2-FP2-VT2-NT1-CP1 | Il Sistema rileva che il PIN non coincide con quello inviato, incrementa il contatore dei tentativi falliti (< 3), svuota il campo e visualizza il messaggio di errore “PIN errato o scaduto”, consentendo un nuovo tentativo. |
| AZ1-CI2-FP2-VT2-NT2-CP1 | Raggiunto il limite massimo di 3 tentativi errati, il Sistema invalida definitivamente il PIN corrente, svuota il campo e visualizza il messaggio di errore “PIN errato o scaduto”, invitando a richiedere un nuovo PIN. |
| AZ1-CI2-FP2-VT2-NT3-CP2 | Il Sistema rileva che il PIN risulta già invalidato per raggiungimento dei 3 tentativi falliti, rifiuta la convalida anche a fronte del codice originariamente inviato, svuota il campo e visualizza il messaggio di errore “PIN errato o scaduto”. |
| AZ1-CI2-FP2-VT2-NT1-CP2-CR1 | In caso di interruzione della connessione di rete durante la verifica del PIN, il Sistema interrompe immediatamente la procedura in corso, annulla l'operazione di accesso, mantiene l'account in stato non attivo e non crea alcuna sessione utente. |
| AZ1-CI2-FP2-VT2-NT1-CP2-CR2-SB1 | In caso di chiusura accidentale del browser durante la verifica del PIN, il Sistema interrompe immediatamente la procedura in corso, annulla l'operazione di accesso, mantiene l'account in stato non attivo e non crea alcuna sessione utente. |
| AZ2 | Il Sistema invalida il PIN precedente, genera un nuovo PIN temporaneo di 6 cifre, azzera i tentativi errati, lo invia via e-mail e notifica l'avvenuto reinvio restando nella schermata PIN. |
| AZ3 | Il Sistema interrompe la procedura mantenendo l'account in stato non attivo e reindirizza l'utente alla schermata di login principale. |
| AZ1-CI2-FP2-VT2-NT1-CP2-CR2-SB2 | Il Sistema verifica che il PIN sia non scaduto, utilizzabile (0 o 1 tentativo fallito pregresso) e coincidente con quello inviato, convalida il PIN e mostra la schermata per l'impostazione della nuova password. |
| AZ1-CI2-FP2-VT2-NT2-CP2-CR2-SB2 | Il Sistema verifica che il PIN sia non scaduto, ancora utilizzabile (2 tentativi falliti pregressi) e coincidente con quello inviato, convalida il PIN al 3° tentativo utile e mostra la schermata per l'impostazione della nuova password. |

### Test Case

#### TEST CASE ID: TC_1.2.1

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.2.1 |
| TEST FRAME | AZ1-CI1 |

##### Pre-condizione

L'account del docente Luca Fiume (l.fiume@docenti.aristotele.edu.it) è in stato non attivo; il Sistema ha generato il PIN temporaneo 784512 (valido, non scaduto, 0 tentativi falliti pregressi) e l'utente si trova nella schermata di inserimento PIN.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di inserimento PIN.
2. Luca lascia vuoto il campo PIN:

| Input | Valore |
| --- | --- |
| PIN temporaneo | (vuoto) |

3. Luca clicca sul pulsante di conferma inserimento PIN.
4. Il Sistema verifica la completezza del campo PIN.

##### Oracolo

Il Sistema invita l'utente a compilare il campo PIN attraverso la visualizzazione del messaggio accanto al campo (“Compila questo campo”), senza incrementare il contatore dei tentativi errati.

#### TEST CASE ID: TC_1.2.2

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.2.2 |
| TEST FRAME | AZ1-CI2-FP1 |

##### Pre-condizione

L'account del docente Luca Fiume (l.fiume@docenti.aristotele.edu.it) è in stato non attivo; il Sistema ha generato il PIN temporaneo 784512 (non scaduto ≤ 15 minuti, 0 tentativi falliti pregressi) e l'utente si trova nella schermata di inserimento PIN.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di inserimento PIN.
2. Luca inserisce un codice non conforme al formato richiesto (alfanumerico di 4 caratteri anziché 6 cifre numeriche):

| Input | Valore |
| --- | --- |
| PIN temporaneo | 12AB |

3. Luca clicca sul pulsante di conferma inserimento PIN.
4. Il Sistema controlla il formato del PIN inserito.

##### Oracolo

Il Sistema rileva che il PIN inserito non rispetta il formato richiesto (codice numerico di 6 cifre), incrementa il contatore dei tentativi falliti (< 3, invalidando definitivamente il PIN al raggiungimento del 3° tentativo errato), svuota il campo, visualizza il messaggio di errore “PIN errato o scaduto” e richiede un nuovo inserimento.

#### TEST CASE ID: TC_1.2.3

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.2.3 |
| TEST FRAME | AZ1-CI2-FP2-VT1-CP2 |

##### Pre-condizione

L'account del docente Luca Fiume (l.fiume@docenti.aristotele.edu.it) è in stato non attivo; il Sistema ha generato il PIN temporaneo 784512, ma sono trascorsi più di 15 minuti dalla generazione (PIN scaduto). L'utente si trova nella schermata di inserimento PIN.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di inserimento PIN dopo la scadenza dei 15 minuti di validità.
2. Luca inserisce il codice originariamente inviato:

| Input | Valore |
| --- | --- |
| PIN temporaneo | 784512 |

3. Luca clicca sul pulsante di conferma inserimento PIN.
4. Il Sistema verifica il formato e la validità temporale del PIN.

##### Oracolo

Il Sistema rileva che il PIN è scaduto (> 15 minuti), rifiuta la convalida anche se il codice inserito coincide con quello inviato, invalida il PIN, svuota il campo e visualizza il messaggio di errore “PIN errato o scaduto”.

#### TEST CASE ID: TC_1.2.4

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.2.4 |
| TEST FRAME | AZ1-CI2-FP2-VT2-NT1-CP1 |

##### Pre-condizione

L'account del docente Luca Fiume (l.fiume@docenti.aristotele.edu.it) è in stato non attivo; il Sistema ha generato il PIN temporaneo 784512 (non scaduto ≤ 15 minuti, 0 tentativi falliti pregressi) e l'utente si trova nella schermata di inserimento PIN.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di inserimento PIN.
2. Luca inserisce un codice numerico di 6 cifre errato:

| Input | Valore |
| --- | --- |
| PIN temporaneo | 999999 |

3. Luca clicca sul pulsante di conferma inserimento PIN.
4. Il Sistema confronta il PIN inserito con 784512.

##### Oracolo

Il Sistema rileva che il PIN non coincide con quello inviato, incrementa il contatore dei tentativi falliti (< 3), svuota il campo e visualizza il messaggio di errore “PIN errato o scaduto”, consentendo un nuovo tentativo.

#### TEST CASE ID: TC_1.2.5

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.2.5 |
| TEST FRAME | AZ1-CI2-FP2-VT2-NT2-CP1 |

##### Pre-condizione

L'account del docente Luca Fiume (l.fiume@docenti.aristotele.edu.it) è in stato non attivo; il Sistema ha generato il PIN temporaneo 784512 (non scaduto ≤ 15 minuti) e l'utente ha già effettuato 2 tentativi errati nella sessione corrente.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di inserimento PIN dopo 2 tentativi errati.
2. Luca inserisce al 3° tentativo un codice numerico di 6 cifre errato:

| Input | Valore |
| --- | --- |
| PIN temporaneo | 111111 |

3. Luca clicca sul pulsante di conferma inserimento PIN.
4. Il Sistema verifica la corrispondenza del codice e aggiorna il contatore degli errori.

##### Oracolo

Raggiunto il limite massimo di 3 tentativi errati, il Sistema invalida definitivamente il PIN corrente, svuota il campo e visualizza il messaggio di errore “PIN errato o scaduto”, invitando a richiedere un nuovo PIN.

#### TEST CASE ID: TC_1.2.6

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.2.6 |
| TEST FRAME | AZ1-CI2-FP2-VT2-NT3-CP2 |

##### Pre-condizione

L'account del docente Luca Fiume (l.fiume@docenti.aristotele.edu.it) è in stato non attivo; il PIN temporaneo 784512 (entro i 15 minuti) risulta già invalidato a seguito di 3 tentativi falliti precedenti. L'utente si trova nella schermata di inserimento PIN.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di inserimento PIN dopo aver già esaurito i 3 tentativi consentiti.
2. Luca inserisce il codice originariamente ricevuto:

| Input | Valore |
| --- | --- |
| PIN temporaneo | 784512 |

3. Luca clicca sul pulsante di conferma inserimento PIN.
4. Il Sistema verifica lo stato di utilizzabilità del PIN.

##### Oracolo

Il Sistema rileva che il PIN risulta già invalidato per raggiungimento dei 3 tentativi falliti, rifiuta la convalida anche a fronte del codice originariamente inviato, svuota il campo e visualizza il messaggio di errore “PIN errato o scaduto”.

#### TEST CASE ID: TC_1.2.7

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.2.7 |
| TEST FRAME | AZ1-CI2-FP2-VT2-NT1-CP2-CR1 |

##### Pre-condizione

L'account del docente Luca Fiume (l.fiume@docenti.aristotele.edu.it) è in stato non attivo; il Sistema ha generato il PIN temporaneo 784512 (valido, non scaduto, 0 tentativi falliti pregressi) e l'utente si trova nella schermata di inserimento PIN. La connessione di rete è attiva.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di inserimento PIN.
2. Luca inserisce il PIN temporaneo corretto:

| Input | Valore |
| --- | --- |
| PIN temporaneo | 784512 |

3. Luca clicca sul pulsante di conferma inserimento PIN.
4. Durante l'invio della richiesta di verifica la connessione di rete si interrompe improvvisamente.

##### Oracolo

In caso di interruzione della connessione di rete durante la verifica del PIN, il Sistema interrompe immediatamente la procedura in corso, annulla l'operazione di accesso, mantiene l'account in stato non attivo e non crea alcuna sessione utente.

#### TEST CASE ID: TC_1.2.8

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.2.8 |
| TEST FRAME | AZ1-CI2-FP2-VT2-NT1-CP2-CR2-SB1 |

##### Pre-condizione

L'account del docente Luca Fiume (l.fiume@docenti.aristotele.edu.it) è in stato non attivo; il Sistema ha generato il PIN temporaneo 784512 (valido, non scaduto, 0 tentativi falliti pregressi), la connessione è attiva e l'utente si trova nella schermata di inserimento PIN.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di inserimento PIN.
2. Luca inserisce il PIN temporaneo corretto:

| Input | Valore |
| --- | --- |
| PIN temporaneo | 784512 |

3. Luca clicca sul pulsante di conferma inserimento PIN.
4. Durante l'invio della richiesta di verifica la finestra del browser viene chiusa accidentalmente.

##### Oracolo

In caso di chiusura accidentale del browser durante la verifica del PIN, il Sistema interrompe immediatamente la procedura in corso, annulla l'operazione, mantiene l'account in stato non attivo e non crea alcuna sessione utente.

#### TEST CASE ID: TC_1.2.9

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.2.9 |
| TEST FRAME | AZ2 |

##### Pre-condizione

L'account del docente Luca Fiume (l.fiume@docenti.aristotele.edu.it) è in stato non attivo; è stato generato in precedenza il PIN 784512 e l'utente si trova nella schermata di inserimento PIN senza aver ricevuto o avendo smarrito l'e-mail.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di inserimento PIN.
2. Luca seleziona l'opzione “Invia di nuovo il PIN”.
3. Il Sistema elabora la richiesta di rigenerazione e reinvio del codice temporaneo.

##### Oracolo

Il Sistema invalida il PIN precedente, genera un nuovo PIN temporaneo di 6 cifre, azzera i tentativi errati, lo invia via e-mail e notifica l'avvenuto reinvio restando nella schermata PIN.

#### TEST CASE ID: TC_1.2.10

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.2.10 |
| TEST FRAME | AZ3 |

##### Pre-condizione

L'account del docente Luca Fiume (l.fiume@docenti.aristotele.edu.it) è in stato non attivo e l'utente si trova nella schermata di inserimento PIN.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di inserimento PIN.
2. Luca seleziona l'opzione “Annulla” per interrompere volontariamente l'attivazione.
3. Il Sistema elabora la richiesta di annullamento.

##### Oracolo

Il Sistema interrompe la procedura mantenendo l'account in stato non attivo e reindirizza l'utente alla schermata di login principale.

#### TEST CASE ID: TC_1.2.11

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.2.11 |
| TEST FRAME | AZ1-CI2-FP2-VT2-NT1-CP2-CR2-SB2 |

##### Pre-condizione

L'account del docente Luca Fiume (l.fiume@docenti.aristotele.edu.it) è in stato non attivo; il Sistema ha generato il PIN temporaneo 784512 (valido, non scaduto ≤ 15 minuti, 0 tentativi falliti pregressi). La connessione di rete e il browser sono attivi e l'utente si trova nella schermata di inserimento PIN.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di verifica del PIN temporaneo.
2. Luca inserisce il PIN temporaneo ricevuto via e-mail:

| Input | Valore |
| --- | --- |
| PIN temporaneo | 784512 |

3. Luca clicca sul pulsante di conferma inserimento PIN.
4. Il Sistema verifica la validità temporale, il numero di tentativi pregressi, il formato e la corrispondenza del PIN inserito con quello associato all'account.

##### Oracolo

Il Sistema verifica che il PIN sia non scaduto, utilizzabile (0 o 1 tentativo fallito pregresso) e coincidente con quello inviato, convalida il PIN e mostra la schermata per l'impostazione della nuova password.

#### TEST CASE ID: TC_1.2.12

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.2.12 |
| TEST FRAME | AZ1-CI2-FP2-VT2-NT2-CP2-CR2-SB2 |

##### Pre-condizione

L'account del docente Luca Fiume (l.fiume@docenti.aristotele.edu.it) è in stato non attivo; il Sistema ha generato il PIN temporaneo 784512 (non scaduto ≤ 15 minuti) e l'utente ha già registrato 2 tentativi falliti nella sessione corrente (1 tentativo utile residuo). Connessione e browser sono attivi.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di inserimento PIN dopo aver già registrato 2 tentativi falliti.
2. Luca inserisce al 3° tentativo il PIN temporaneo corretto ricevuto via e-mail:

| Input | Valore |
| --- | --- |
| PIN temporaneo | 784512 |

3. Luca clicca sul pulsante di conferma inserimento PIN.
4. Il Sistema verifica che il PIN sia ancora non scaduto, utilizzabile e coincidente con quello inviato.

##### Oracolo

Il Sistema verifica che il PIN sia non scaduto, ancora utilizzabile (2 tentativi falliti pregressi) e coincidente con quello inviato, convalida il PIN al 3° tentativo utile e mostra la schermata per l'impostazione della nuova password.

---

## Unità Funzionale 3: Impostazione nuova password e attivazione account

### Category Partition

| Campo | Valore |
| --- | --- |
| PARAMETRI | Nuova password, Conferma password |
| OGGETTI DELL'AMBIENTE | Connessione di rete, Browser. |

| CATEGORIE | SCELTE |
| --- | --- |
| Compilazione della nuova password | CN1 Campo vuoto [error]. |
| Compilazione della nuova password | CN2 Campo compilato [property NuovaPasswordCompilata]. |
| Lunghezza della nuova password | LP1: 1 ≤ L < 8 [if NuovaPasswordCompilata] [error]. |
| Lunghezza della nuova password | LP2: L = 8 [if NuovaPasswordCompilata] [property LunghezzaValida]. |
| Lunghezza della nuova password | LP3: 8 < L < 64 [if NuovaPasswordCompilata] [property LunghezzaValida]. |
| Lunghezza della nuova password | LP4: L = 64 [if NuovaPasswordCompilata] [property LunghezzaValida]. |
| Lunghezza della nuova password | LP5: L > 64 [if NuovaPasswordCompilata] [error]. |
| Presenza di spazi nella nuova password | PS1 contiene almeno uno spazio [if NuovaPasswordCompilata] [error] |
| Presenza di spazi nella nuova password | PS2 priva di spazi [if NuovaPasswordCompilata] [property SenzaSpazi] |
| Presenza di lettera maiuscola nella nuova password | LM1 priva di lettera maiuscola [if NuovaPasswordCompilata] [error] |
| Presenza di lettera maiuscola nella nuova password | LM2 contiene almeno una lettera maiuscola [if NuovaPasswordCompilata] [property ConMaiuscola] |
| Presenza di lettera minuscola nella nuova password | LN1 priva di lettera minuscola [if NuovaPasswordCompilata] [error] |
| Presenza di lettera minuscola nella nuova password | LN2 contiene almeno una lettera minuscola [if NuovaPasswordCompilata] [property ConMinuscola] |
| Presenza di numero nella nuova password | NM1 priva di numero [if NuovaPasswordCompilata] [error] |
| Presenza di numero nella nuova password | NM2 contiene almeno un numero [if NuovaPasswordCompilata] [property ConNumero] |
| Presenza di carattere speciale nella nuova password | CS1 priva di carattere speciale [if NuovaPasswordCompilata] [error] |
| Presenza di carattere speciale nella nuova password | CS2 contiene almeno un carattere speciale [if NuovaPasswordCompilata] [property ConCarattereSpeciale] |
| Compilazione del campo Conferma Password | CC1 non compilato [error] |
| Compilazione del campo Conferma Password | CC2 compilato [property ConfermaCompilata] |
| Corrispondenza delle Password | CP1 Password non coincidenti (anche per maiuscole/minuscole) [if NuovaPasswordCompilata AND ConfermaCompilata] [error] |
| Corrispondenza delle Password | CP2 Password coincidenti (case-sensitive) [if NuovaPasswordCompilata AND ConfermaCompilata] [property PwdConfermata] |
| Connessione di rete | CR1 connessione interrotta durante l'invio [error] |
| Connessione di rete | CR2 connessione attiva |
| Stato del Browser | SB1 chiusura accidentale del browser durante l'invio [error] |
| Stato del Browser | SB2 browser attivo |

### Test Frame e Oracolo

| TEST FRAME | ORACOLO |
| --- | --- |
| CN1-CC2-CR2-SB2 | Il Sistema invita l'utente a inserire la nuova password attraverso la visualizzazione del messaggio accanto al campo password (“Compila questo campo”), mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti. |
| CN2-LP1-PS2-LM2-LN2-NM2-CS2-CC2-CP2-CR2-SB2 | Il Sistema invita l'utente a inserire una password di almeno 8 caratteri attraverso la visualizzazione del messaggio accanto al campo password, mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti. |
| CN2-LP5-PS2-LM2-LN2-NM2-CS2-CC2-CP2-CR2-SB2 | Il Sistema invita l'utente a inserire una password di massimo 64 caratteri attraverso la visualizzazione del messaggio accanto al campo password, mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti. |
| CN2-LP3-PS1-LM2-LN2-NM2-CS2-CC2-CP2-CR2-SB2 | Il Sistema invita l'utente a inserire una password priva di spazi attraverso la visualizzazione del messaggio accanto al campo password, mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti. |
| CN2-LP3-PS2-LM1-LN2-NM2-CS2-CC2-CP2-CR2-SB2 | Il Sistema invita l'utente a includere almeno una lettera maiuscola attraverso la visualizzazione del messaggio accanto al campo password, mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti. |
| CN2-LP3-PS2-LM2-LN1-NM2-CS2-CC2-CP2-CR2-SB2 | Il Sistema invita l'utente a includere almeno una lettera minuscola attraverso la visualizzazione del messaggio accanto al campo password, mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti. |
| CN2-LP3-PS2-LM2-LN2-NM1-CS2-CC2-CP2-CR2-SB2 | Il Sistema invita l'utente a includere almeno un numero attraverso la visualizzazione del messaggio accanto al campo password, mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti. |
| CN2-LP3-PS2-LM2-LN2-NM2-CS1-CC2-CP2-CR2-SB2 | Il Sistema invita l'utente a includere almeno un carattere speciale attraverso la visualizzazione del messaggio accanto al campo password, mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti. |
| CN2-LP3-PS2-LM2-LN2-NM2-CS2-CC1-CR2-SB2 | Il Sistema invita l'utente a compilare il campo di conferma password attraverso la visualizzazione del messaggio accanto al campo (“Compila questo campo”), mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti. |
| CN2-LP3-PS2-LM2-LN2-NM2-CS2-CC2-CP1-CR2-SB2 | Il Sistema visualizza il messaggio di errore che segnala che le due password inserite non coincidono, mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti. |
| CN2-LP3-PS2-LM2-LN2-NM2-CS2-CC2-CP2-CR1-SB2 | In caso di interruzione della connessione di rete durante l'invio della nuova password, il Sistema interrompe immediatamente la procedura in corso, annulla l'operazione di accesso, mantiene l'account in stato non attivo e non crea alcuna sessione utente. |
| CN2-LP3-PS2-LM2-LN2-NM2-CS2-CC2-CP2-CR2-SB1 | In caso di chiusura accidentale del browser durante l'invio della nuova password, il Sistema interrompe immediatamente la procedura in corso, annulla l'operazione di accesso, mantiene l'account in stato non attivo e non crea alcuna sessione utente. |
| CN2-LP2-PS2-LM2-LN2-NM2-CS2-CC2-CP2-CR2-SB2 | Il Sistema salva l'hash della nuova password (8 caratteri), imposta lo stato dell'account su attivo, invalida il PIN temporaneo, mostra un alert di conferma e reindirizza l'utente alla pagina di login. |
| CN2-LP3-PS2-LM2-LN2-NM2-CS2-CC2-CP2-CR2-SB2 | Il Sistema salva l'hash della nuova password (lunghezza intermedia compresa tra 9 e 63 caratteri, es. 12 caratteri), imposta lo stato dell'account su attivo, invalida il PIN temporaneo, mostra un alert di conferma e reindirizza l'utente alla pagina di login. |
| CN2-LP4-PS2-LM2-LN2-NM2-CS2-CC2-CP2-CR2-SB2 | Il Sistema salva l'hash della nuova password (64 caratteri), imposta lo stato dell'account su attivo, invalida il PIN temporaneo, mostra un alert di conferma e reindirizza l'utente alla pagina di login. |

### Test Case

#### TEST CASE ID: TC_1.3.1

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.3.1 |
| TEST FRAME | CN1-CC2-CR2-SB2 |

##### Pre-condizione

L'Utente Didattico Luca Fiume (l.fiume@docenti.aristotele.edu.it) ha superato con successo la verifica del PIN temporaneo e si trova nella schermata di impostazione della nuova password.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata con i campi “Nuova password” e “Conferma password”.
2. Luca lascia vuoto il campo “Nuova password” e compila il campo “Conferma password”:

| Input | Valore |
| --- | --- |
| Nuova password | (vuoto) |
| Conferma password | Fiume2026!Ab |

3. Luca clicca sul pulsante di conferma.
4. Il Sistema verifica la completezza del campo “Nuova password”.

##### Oracolo

Il Sistema invita l'utente a inserire la nuova password attraverso la visualizzazione del messaggio accanto al campo password (“Compila questo campo”), mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti.

#### TEST CASE ID: TC_1.3.2

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.3.2 |
| TEST FRAME | CN2-LP1-PS2-LM2-LN2-NM2-CS2-CC2-CP2-CR2-SB2 |

##### Pre-condizione

L'Utente Didattico Luca Fiume (l.fiume@docenti.aristotele.edu.it) ha superato con successo la verifica del PIN temporaneo e si trova nella schermata di impostazione della nuova password.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di scelta della nuova password.
2. Luca inserisce una password di lunghezza inferiore a 8 caratteri (7 caratteri), valida in tutti gli altri requisiti e coincidente con la conferma:

| Input | Valore |
| --- | --- |
| Nuova password | Filo26! |
| Conferma password | Filo26! |

3. Luca clicca sul pulsante di conferma.
4. Il Sistema verifica la lunghezza della nuova password.

##### Oracolo

Il Sistema invita l'utente a inserire una password di almeno 8 caratteri attraverso la visualizzazione del messaggio accanto al campo password, mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti.

#### TEST CASE ID: TC_1.3.3

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.3.3 |
| TEST FRAME | CN2-LP5-PS2-LM2-LN2-NM2-CS2-CC2-CP2-CR2-SB2 |

##### Pre-condizione

L'Utente Didattico Luca Fiume (l.fiume@docenti.aristotele.edu.it) ha superato con successo la verifica del PIN temporaneo e si trova nella schermata di impostazione della nuova password.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di scelta della nuova password.
2. Luca inserisce una password di lunghezza superiore a 64 caratteri (65 caratteri), valida in tutti gli altri requisiti e coincidente con la conferma:

| Input | Valore |
| --- | --- |
| Nuova password | Fiume2026!AbcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ123 |
| Conferma password | Fiume2026!AbcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ123 |

3. Luca clicca sul pulsante di conferma.
4. Il Sistema verifica la lunghezza della nuova password.

##### Oracolo

Il Sistema invita l'utente a inserire una password di massimo 64 caratteri attraverso la visualizzazione del messaggio accanto al campo password, mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti.

#### TEST CASE ID: TC_1.3.4

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.3.4 |
| TEST FRAME | CN2-LP3-PS1-LM2-LN2-NM2-CS2-CC2-CP2-CR2-SB2 |

##### Pre-condizione

L'Utente Didattico Luca Fiume (l.fiume@docenti.aristotele.edu.it) ha superato con successo la verifica del PIN temporaneo e si trova nella schermata di impostazione della nuova password.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di scelta della nuova password.
2. Luca inserisce una password di lunghezza valida ma contenente uno spazio, valida in tutti gli altri requisiti e coincidente con la conferma:

| Input | Valore |
| --- | --- |
| Nuova password | Fiume 2026! |
| Conferma password | Fiume 2026! |

3. Luca clicca sul pulsante di conferma.
4. Il Sistema controlla l'assenza di spazi nella password inserita.

##### Oracolo

Il Sistema invita l'utente a inserire una password priva di spazi attraverso la visualizzazione del messaggio accanto al campo password, mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti.

#### TEST CASE ID: TC_1.3.5

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.3.5 |
| TEST FRAME | CN2-LP3-PS2-LM1-LN2-NM2-CS2-CC2-CP2-CR2-SB2 |

##### Pre-condizione

L'Utente Didattico Luca Fiume (l.fiume@docenti.aristotele.edu.it) ha superato con successo la verifica del PIN temporaneo e si trova nella schermata di impostazione della nuova password.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di scelta della nuova password.
2. Luca inserisce una password priva di lettere maiuscole, valida in tutti gli altri requisiti e coincidente con la conferma:

| Input | Valore |
| --- | --- |
| Nuova password | fiume2026! |
| Conferma password | fiume2026! |

3. Luca clicca sul pulsante di conferma.
4. Il Sistema verifica la presenza di almeno una lettera maiuscola.

##### Oracolo

Il Sistema invita l'utente a includere almeno una lettera maiuscola attraverso la visualizzazione del messaggio accanto al campo password, mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti.

#### TEST CASE ID: TC_1.3.6

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.3.6 |
| TEST FRAME | CN2-LP3-PS2-LM2-LN1-NM2-CS2-CC2-CP2-CR2-SB2 |

##### Pre-condizione

L'Utente Didattico Luca Fiume (l.fiume@docenti.aristotele.edu.it) ha superato con successo la verifica del PIN temporaneo e si trova nella schermata di impostazione della nuova password.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di scelta della nuova password.
2. Luca inserisce una password priva di lettere minuscole, valida in tutti gli altri requisiti e coincidente con la conferma:

| Input | Valore |
| --- | --- |
| Nuova password | FIUME2026! |
| Conferma password | FIUME2026! |

3. Luca clicca sul pulsante di conferma.
4. Il Sistema verifica la presenza di almeno una lettera minuscola.

##### Oracolo

Il Sistema invita l'utente a includere almeno una lettera minuscola attraverso la visualizzazione del messaggio accanto al campo password, mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti.

#### TEST CASE ID: TC_1.3.7

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.3.7 |
| TEST FRAME | CN2-LP3-PS2-LM2-LN2-NM1-CS2-CC2-CP2-CR2-SB2 |

##### Pre-condizione

L'Utente Didattico Luca Fiume (l.fiume@docenti.aristotele.edu.it) ha superato con successo la verifica del PIN temporaneo e si trova nella schermata di impostazione della nuova password.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di scelta della nuova password.
2. Luca inserisce una password priva di caratteri numerici, valida in tutti gli altri requisiti e coincidente con la conferma:

| Input | Valore |
| --- | --- |
| Nuova password | FiumeTest! |
| Conferma password | FiumeTest! |

3. Luca clicca sul pulsante di conferma.
4. Il Sistema verifica la presenza di almeno un numero.

##### Oracolo

Il Sistema invita l'utente a includere almeno un numero attraverso la visualizzazione del messaggio accanto al campo password, mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti.

#### TEST CASE ID: TC_1.3.8

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.3.8 |
| TEST FRAME | CN2-LP3-PS2-LM2-LN2-NM2-CS1-CC2-CP2-CR2-SB2 |

##### Pre-condizione

L'Utente Didattico Luca Fiume (l.fiume@docenti.aristotele.edu.it) ha superato con successo la verifica del PIN temporaneo e si trova nella schermata di impostazione della nuova password.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di scelta della nuova password.
2. Luca inserisce una password priva di caratteri speciali, valida in tutti gli altri requisiti e coincidente con la conferma:

| Input | Valore |
| --- | --- |
| Nuova password | Fiume2026A |
| Conferma password | Fiume2026A |

3. Luca clicca sul pulsante di conferma.
4. Il Sistema verifica la presenza di almeno un carattere speciale.

##### Oracolo

Il Sistema invita l'utente a includere almeno un carattere speciale attraverso la visualizzazione del messaggio accanto al campo password, mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti.

#### TEST CASE ID: TC_1.3.9

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.3.9 |
| TEST FRAME | CN2-LP3-PS2-LM2-LN2-NM2-CS2-CC1-CR2-SB2 |

##### Pre-condizione

L'Utente Didattico Luca Fiume (l.fiume@docenti.aristotele.edu.it) ha superato con successo la verifica del PIN temporaneo e si trova nella schermata di impostazione della nuova password.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di scelta della nuova password.
2. Luca inserisce una nuova password valida ma lascia vuoto il campo “Conferma password”:

| Input | Valore |
| --- | --- |
| Nuova password | Fiume2026!Ab |
| Conferma password | (vuoto) |

3. Luca clicca sul pulsante di conferma.
4. Il Sistema verifica la completezza del campo “Conferma password”.

##### Oracolo

Il Sistema invita l'utente a compilare il campo di conferma password attraverso la visualizzazione del messaggio accanto al campo (“Compila questo campo”), mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti.

#### TEST CASE ID: TC_1.3.10

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.3.10 |
| TEST FRAME | CN2-LP3-PS2-LM2-LN2-NM2-CS2-CC2-CP1-CR2-SB2 |

##### Pre-condizione

L'Utente Didattico Luca Fiume (l.fiume@docenti.aristotele.edu.it) ha superato con successo la verifica del PIN temporaneo e si trova nella schermata di impostazione della nuova password.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di scelta della nuova password.
2. Luca inserisce una nuova password valida e compila la conferma con un valore che differisce per maiuscole/minuscole:

| Input | Valore |
| --- | --- |
| Nuova password | Fiume2026!Ab |
| Conferma password | Fiume2026!ab |

3. Luca clicca sul pulsante di conferma.
4. Il Sistema confronta case-sensitive i valori dei due campi password.

##### Oracolo

Il Sistema visualizza il messaggio di errore che segnala che le due password inserite non coincidono, mantenendo l'account in stato non attivo, impedendo il completamento della procedura di primo accesso e consentendo all'Utente Didattico di integrare o correggere i dati inseriti.

#### TEST CASE ID: TC_1.3.11

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.3.11 |
| TEST FRAME | CN2-LP3-PS2-LM2-LN2-NM2-CS2-CC2-CP2-CR1-SB2 |

##### Pre-condizione

L'Utente Didattico Luca Fiume (l.fiume@docenti.aristotele.edu.it) ha superato con successo la verifica del PIN temporaneo e si trova nella schermata di impostazione della nuova password. La connessione di rete è attiva.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di scelta della nuova password.
2. Luca compila correttamente entrambi i campi password:

| Input | Valore |
| --- | --- |
| Nuova password | Fiume2026!Ab |
| Conferma password | Fiume2026!Ab |

3. Luca clicca sul pulsante di conferma.
4. Durante l'invio della nuova password la connessione di rete si interrompe improvvisamente.

##### Oracolo

In caso di interruzione della connessione di rete durante l'invio della nuova password, il Sistema interrompe immediatamente la procedura in corso, annulla l'operazione di accesso, mantiene l'account in stato non attivo e non crea alcuna sessione utente.

#### TEST CASE ID: TC_1.3.12

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.3.12 |
| TEST FRAME | CN2-LP3-PS2-LM2-LN2-NM2-CS2-CC2-CP2-CR2-SB1 |

##### Pre-condizione

L'Utente Didattico Luca Fiume (l.fiume@docenti.aristotele.edu.it) ha superato con successo la verifica del PIN temporaneo, la connessione di rete è attiva e si trova nella schermata di impostazione della nuova password.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di scelta della nuova password.
2. Luca compila correttamente entrambi i campi password:

| Input | Valore |
| --- | --- |
| Nuova password | Fiume2026!Ab |
| Conferma password | Fiume2026!Ab |

3. Luca clicca sul pulsante di conferma.
4. Durante l'invio della nuova password la finestra del browser viene chiusa accidentalmente.

##### Oracolo

In caso di chiusura accidentale del browser durante l'invio della nuova password, il Sistema interrompe immediatamente la procedura in corso, annulla l'operazione di accesso, mantiene l'account in stato non attivo e non crea alcuna sessione utente.

#### TEST CASE ID: TC_1.3.13

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.3.13 |
| TEST FRAME | CN2-LP2-PS2-LM2-LN2-NM2-CS2-CC2-CP2-CR2-SB2 |

##### Pre-condizione

L'account del docente Luca Fiume (l.fiume@docenti.aristotele.edu.it) è in stato non attivo; l'utente ha superato con successo la verifica del PIN temporaneo, connessione di rete e browser sono attivi, e si trova nella schermata di impostazione della nuova password.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di scelta della nuova password con i campi “Nuova password” e “Conferma password”.
2. Luca compila entrambi i campi con una password valida della lunghezza minima di 8 caratteri:

| Input | Valore |
| --- | --- |
| Nuova password | Filo26!A |
| Conferma password | Filo26!A |

3. Luca clicca sul pulsante di conferma.
4. Il Sistema verifica il formato e la corrispondenza delle due password inserite.

##### Oracolo

Il Sistema salva l'hash della nuova password (8 caratteri), imposta lo stato dell'account su attivo, invalida il PIN temporaneo, mostra un alert di conferma e reindirizza l'utente alla pagina di login.

#### TEST CASE ID: TC_1.3.14

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.3.14 |
| TEST FRAME | CN2-LP3-PS2-LM2-LN2-NM2-CS2-CC2-CP2-CR2-SB2 |

##### Pre-condizione

L'account del docente Luca Fiume (l.fiume@docenti.aristotele.edu.it) è in stato non attivo; l'utente ha superato con successo la verifica del PIN temporaneo, connessione di rete e browser sono attivi, e si trova nella schermata di impostazione della nuova password.

##### Flusso di eventi

1. Luca Fiume si trova nella schermata di scelta della nuova password.
2. Luca compila entrambi i campi con una password valida di lunghezza intermedia (12 caratteri):

| Input | Valore |
| --- | --- |
| Nuova password | Fiume2026!Ab |
| Conferma password | Fiume2026!Ab |

3. Luca clicca sul pulsante di conferma.
4. Il Sistema verifica il formato e la corrispondenza delle due password inserite.

##### Oracolo

Il Sistema salva l'hash della nuova password (lunghezza intermedia compresa tra 9 e 63 caratteri, es. 12 caratteri), imposta lo stato dell'account su attivo, invalida il PIN temporaneo, mostra un alert di conferma e reindirizza l'utente alla pagina di login.

#### TEST CASE ID: TC_1.3.15

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.3.15 |
| TEST FRAME | CN2-LP4-PS2-LM2-LN2-NM2-CS2-CC2-CP2-CR2-SB2 |

##### Pre-condizione

L'account della docente Chiara Bianchi (c.bianchi@docenti.aristotele.edu.it) è in stato non attivo; l'utente ha superato con successo la verifica del PIN temporaneo, connessione di rete e browser sono attivi, e si trova nella schermata di impostazione della nuova password.

##### Flusso di eventi

1. Chiara Bianchi si trova nella schermata di scelta della nuova password.
2. Chiara compila entrambi i campi con una password valida della lunghezza massima consentita di 64 caratteri:

| Input | Valore |
| --- | --- |
| Nuova password | Fiume2026!AbcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ12 |
| Conferma password | Fiume2026!AbcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ12 |

3. Chiara clicca sul pulsante di conferma.
4. Il Sistema verifica il formato e la corrispondenza delle due password inserite.

##### Oracolo

Il Sistema salva l'hash della nuova password (64 caratteri), imposta lo stato dell'account su attivo, invalida il PIN temporaneo, mostra un alert di conferma e reindirizza l'utente alla pagina di login.

---

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_TCS
- Versione documento: 0.2
- Sezione/pagine: [Sezione e pagine relative all'UC]
- Data della conversione: 2026-12-03
- Revisore della conversione: [Riferimento al revisore autorizzato]