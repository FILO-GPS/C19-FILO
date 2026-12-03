# USE CASE: Effettua Primo Accesso Utente Didattico

| Campo | Valore |
| --- | --- |
| Identificativo | UC_GUI_1 |
| Data | 13/11/2026 |
| Nome | Effettua Primo accesso Utente Didattico |
| Versione | 0.50.000 |
| Autore | Francesco Ventriglia |
| Descrizione | L’utente didattico effettua il primo accesso alla piattaforma FILO inserendo e-mail e istituendo una nuova password. |
| Attore Principale | Utente Didattico<br>L’Utente Didattico esegue il primo accesso alla piattaforma. |
| Attori Secondari | N/A |
| Entry Condition | Il Referente d’Istituto ha inserito l’e-mail istituzionale dell’Utente Didattico nel Sistema e lo ha associato a un’aula virtuale. L’Utente Didattico si trova nella schermata di accesso. |
| Exit Condition On Success | L’account dell’Utente Didattico risulta attivo e può eseguire il login. |
| Exit Condition On Failure | L’account dell’Utente Didattico risulta non attivo. |
| Rilevanza/User Priority | Alta |
| Frequenza Stimata | 4 al giorno per istituto |
| Extension Point | N/A |
| Generalization of | N/A |

## FLUSSO DI EVENTI PRINCIPALE (MAIN SCENARIO)

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 1 | Attore: | L’Utente Didattico seleziona l’opzione “Primo accesso”. |
| 2 | Sistema: | Il Sistema mostra la schermata di primo accesso richiedendo l’inserimento dell’e-mail istituzionale. |
| 3 | Attore: | L’Utente Didattico inserisce la propria e-mail e conferma. |
| 4 | Sistema: | Il Sistema verifica la completezza e la validità dell’ e-mail (che sia già presente in piattaforma, il campo risulti compilato e rispetti il formato standard[nome.cognome@tipoutente.dominio]). |
| 5 | Sistema: | Il Sistema verifica che l’e-mail non sia associata a un account attivato. |
| 6 | Sistema: | Il Sistema invia un PIN temporaneo all'indirizzo e-mail e mostra la schermata in cui inserirlo. |
| 7 | Attore: | L’Utente Didattico inserisce il PIN temporaneo (codice numerico di 6 cifre) ricevuto via e-mail. |
| 8 | Sistema: | Il Sistema verifica la completezza e la validità del PIN (che coincida con quello inviato via e-mail), che rispetti il formato previsto (codice numerico di 6 cifre) e mostra la schermata per impostare la propria password, prevedendo i due campi "Nuova password" e "Conferma password". |
| 9 | Attore: | L’Utente Didattico compila i campi “nuova password” e “conferma password”, per poi confermare. |
| 10 | Sistema: | Il Sistema verifica che i campi “nuova password” e “conferma password” sono stati compilati, che rispettino i vincoli imposti (lunghezza compresa tra 8 e 64 caratteri, assenza di spazi, almeno una lettera maiuscola, almeno una lettera minuscola, almeno un numero e almeno un carattere speciale), e che coincidono. |
| 11 | Sistema: | Il Sistema salva la nuova password scelta dall’Utente Didattico. |
| 12 | Sistema: | Il Sistema salva le informazioni inserite e attiva l’account, poi mostra un alert di conferma e reindirizza l’utente alla schermata di login. |

## FLUSSI DI EVENTI ALTERNATIVI / ERRORE

### I Scenario/Flusso di Eventi Alternativo: Reinvio del PIN dopo e-mail smarrita o non ricevuta

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 7.1 | Attore: | L’Utente Didattico, non avendo ricevuto l'e-mail o avendola smarrita, seleziona l'opzione "Invia di nuovo il PIN". |
| 7.2 | Sistema: | Il Sistema invalida l'eventuale PIN precedente, genera un nuovo PIN temporaneo, lo invia all'indirizzo e-mail istituzionale dell’utente didattico e mostra a schermo un messaggio di conferma dell'avvenuto rinvio. |

Il Flusso riprende dal passo 7.

### II Scenario/Flusso di Eventi Alternativo: L’utente didattico seleziona l’opzione “Annulla”

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 3.1,7.1 | Attore: | L’Utente Didattico seleziona l'opzione "Annulla" per interrompere volontariamente l'attivazione. |
| 3.2,7.2 | Sistema: | Il Sistema interrompe la procedura, non salva alcuna password e reindirizza l'utente alla schermata di login principale. |

Il Flusso riprende dal passo 2.

### III Scenario/Flusso di Eventi Alternativo: L’e-mail risulta errata, già attivata o non rispetta il formato

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 4.1 | Sistema: | Se l'e-mail inserita non è presente nel database, appartiene a un account già attivata oppure non rispetto il formato nome.cognome@tipoutente.dominio, il Sistema mostra il messaggio di errore "E-mail non riconosciuta o account già attivo". |

Il Flusso riprende dal passo 3.

### IV Scenario/Flusso di Eventi Alternativo: Il PIN risulta errato, scaduto o non rispetta il formato

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 8.1 | Sistema: | Il PIN inserito risulta errato, il suo tempo di validità è scaduto (15 minuti) o non rispetta il formato richiesto (codice numerico di 6 cifre), il Sistema mostra l'errore "PIN errato o scaduto". Svuota il campo e richiede un nuovo inserimento. Dopo 3 tentativi falliti, il PIN viene invalidato. |

Il Flusso riprende dal passo 7.

### V Scenario/Flusso di Eventi Alternativo: La password non è conforme al formato o non coincide

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 10.1 | Sistema: | Se le password non coincidono o non rispettano il formato (lunghezza compresa tra 8 e 64 caratteri, assenza di spazi, almeno una lettera maiuscola, almeno una lettera minuscola, almeno un numero e almeno un carattere speciale), il Sistema mostra un messaggio di errore e richiede l'inserimento di nuovi valori. |

### I Scenario/Flusso di Eventi di Errore: Interruzione di connessione o chiusura browser

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
|  | Sistema: | In caso di chiusura accidentale del browser o disconnessione, il Sistema interrompe immediatamente la procedura di autenticazione in corso, annulla l'operazione di accesso e non crea alcuna sessione utente. |

## SPECIAL REQUIREMENTS E NOTE

| Campo | Valore |
| --- | --- |
| Special Requirements | RNF_016 |
| Note | N/A |

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_RAD.pdf
- Versione documento: 1.2
- Sezione/pagine: 3.5.2 Use Case Model, pag 49-52
- Data della conversione: 2026-12-02
- Revisore della conversione: Francesco Ventriglia
