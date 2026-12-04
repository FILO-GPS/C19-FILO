# USE CASE: Effettua Login

| Campo | Valore |
| --- | --- |
| Identificativo | UC_GUI_2 |
| Data | 13/11/2026 |
| Nome | Effettua Login |
| Versione | 0.60.000 |
| Autore | Alfredo Esposito |
| Descrizione | L'Utente Registrato effettua l'accesso alla piattaforma web inserendo le proprie credenziali. |
| Attore Principale | Utente Registrato<br>L’Utente Registrato interessato ad accedere al Sistema per controllare le proprie attività. |
| Attori Secondari | N/A |
| Entry Condition | L’Utente Registrato ha già effettuato il primo accesso ed è intenzionato ad eseguire il login. |
| Exit Condition On Success | Il Sistema autorizza l'accesso e l’Utente Registrato entra nella piattaforma, visualizzando la dashboard. |
| Exit Condition On Failure | Il Sistema non autorizza l’Utente Registrato. |
| Rilevanza/User Priority | Alta |
| Frequenza Stimata | 1750 al giorno per istituto |
| Extension Point | N/A |
| Generalization of | N/A |

## FLUSSO DI EVENTI PRINCIPALE (MAIN SCENARIO)

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 1 | Attore | L'Utente Registrato seleziona l'opzione di accesso. |
| 2 | Sistema | Il Sistema mostra la pagina di login, con i campi (E-mail e Password) da compilare. |
| 3 | Attore | L'Utente Registrato inserisce le proprie credenziali (E-mail e Password) e seleziona l’opzione di login. |
| 4 | Sistema | Il Sistema verifica che tutti i campi obbligatori (E-mail e Password) siano stati compilati correttamente. |
| 5 | Sistema | Il Sistema esegue un controllo incrociato con le informazioni presenti nel database per verificarne la corrispondenza delle credenziali inserite. |
| 6 | Sistema | Il Sistema autorizza il tentativo di accesso. |
| 7 | Sistema | Include (UC_GUI_3 Visualizzazione Dashboard) |

## FLUSSI DI EVENTI ALTERNATIVI / ERRORE

### I Scenario/Flusso di Eventi Alternativo: Credenziali errate

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 5.1 | Sistema | Il Sistema esegue un controllo incrociato con le informazioni presenti nel database. Non trovando corrispondenza, mostra un messaggio di errore all'utente segnalando l'invalidità delle credenziali inserite, non esegue l'operazione di accesso e consente un nuovo tentativo di login. |

Il Flusso riprende dal passo 3.

### II Scenario/Flusso di Eventi Alternativo: Campi non compilati

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 4.1a | Sistema | Il Sistema segnala all'Utente Registrato tramite un messaggio d’errore che uno o più campi obbligatori non sono compilati, impedendogli di proseguire. |

Il Flusso riprende dal passo 3.

### III Scenario/Flusso di Eventi Alternativo: Formato e-mail non valido

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 4.1b | Sistema | Il Sistema segnala all'Utente Registrato tramite un messaggio d’errore che il campo "e-mail" non rispetta il formato richiesto (e-mail non nel formato nome.cognome@tipoutente.dominio), impedendogli di proseguire. |

Il Flusso riprende dal passo 3.

### IV Scenario/Flusso di Eventi Alternativo: Lunghezza Password non valida

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 4.1c | Sistema | Il Sistema segnala all'Utente Registrato tramite un messaggio d'errore che il campo "password" non rispetta la lunghezza predefinita (compresa tra 8 e 64), impedendogli di proseguire. |

Il Flusso riprende dal passo 3.

### V Scenario/Flusso di Eventi Alternativo: Annullamento operazione

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 3.1 | Attore | L'Utente Registrato seleziona l'opzione di annullamento del login. |
| 3.2 | Sistema | Il Sistema reindirizza l'Utente Registrato alla pagina principale. |

### I Scenario/Flusso di Eventi di Errore: Interruzione di connessione o chiusura browser

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
|  | Sistema | In caso di chiusura improvvisa del browser o perdita di connessione, il Sistema interrompe il processo di autenticazione. |

## SPECIAL REQUIREMENTS E NOTE

| Campo | Valore |
| --- | --- |
| Special Requirements | RNF_001, RNF_004, RNF_005, RNF_007, RNF_014, RNF_016 |
| Note | N/A |

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_RAD.pdf
- Versione documento: 1.2
- Sezione: 3.5.2
- Data della conversione: 2026-12-01
- Revisore della conversione: Alfredo Esposito