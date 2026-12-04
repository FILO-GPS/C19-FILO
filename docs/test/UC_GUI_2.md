# Category Partition e Test Case — UC_GUI_2 — Effettua Login

- Use Case: UC_GUI_2
- Riferimento al Use Case: ../rad/uc/UC_GUI_2.md

## Category Partition

| Campo | Valore |
| --- | --- |
| PARAMETRI | E-mail, Password, Azione utente |
| OGGETTI DELL'AMBIENTE | Database, Connessione di rete, Browser |

| CATEGORIE | SCELTE |
| --- | --- |
| Azione richiesta | AR1 conferma login [property: TentativoDiLogin] |
| Azione richiesta | AR2 annullamento operazione [single] |
| Compilazione campo e-mail | CE1: Campo vuoto [if TentativoDiLogin] [error] |
| Compilazione campo e-mail | CE2: Campo compilato [if TentativoDiLogin] [property: EmailCompilata] |
| Formato sintattico e-mail | FE1 formato non conforme a nome.cognome@tipoutente.dominio [if EmailCompilata] [error] |
| Formato sintattico e-mail | FE2 formato conforme a nome.cognome@tipoutente.dominio [if EmailCompilata] [property: FormatoEmailValido] |
| Compilazione campo password | CP1: Campo vuoto [if TentativoDiLogin] [error] |
| Compilazione campo password | CP2: Campo compilato [if TentativoDiLogin] [property: PasswordCompilata] |
| Lunghezza password | LP1 1 ≤ L < 8 [if PasswordCompilata] [error] |
| Lunghezza password | LP2 L = 8 [if PasswordCompilata] [property: LunghezzaPasswordValida] |
| Lunghezza password | LP3 8 < L < 64[if PasswordCompilata] [property: LunghezzaPasswordValida] |
| Lunghezza password | LP4 L = 64[if PasswordCompilata] [property: LunghezzaPasswordValida] |
| Lunghezza password | LP5 L > 64[if PasswordCompilata] [error] |
| Esistenza account | EA1 inesistente nel database [if FormatoEmailValido AND LunghezzaPasswordValida] [error] |
| Esistenza account | EA2 esiste nel database [if FormatoEmailValido AND LunghezzaPasswordValida][property: AccountEsistente] |
| Corrispondenza hash password | CH1 non corrisponde [if AccountEsistente] [error] |
| Corrispondenza hash password | CH2 corrisponde [if AccountEsistente] |
| Stato connessione di rete | CR1 perdita di connessione [error] |
| Stato connessione di rete | CR2 connessione attiva |
| Stato del browser | SB1 chiusura improvvisa [error] |
| Stato del browser | SB2 finestra aperta e attiva |

## Test Frame e Oracolo

| TEST FRAME | ORACOLO |
| --- | --- |
| AR2-CR2-SB2 | Il Sistema annulla l'operazione di autenticazione e reindirizza l'Utente Registrato alla schermata iniziale. |
| AR1-CE1-CP2-LP3-CR2-SB2 | Il Sistema impedisce il proseguimento dell'operazione di login e mostra un messaggio di errore accanto al campo e-mail richiedendone la compilazione. Successivamente, il Sistema consente all'Utente Registrato di completare i dati mancanti ed effettuare un nuovo tentativo di login. |
| AR1-CE2-FE1-CP2-LP3-CR2-SB2 | Il Sistema impedisce il proseguimento dell'operazione di login e mostra un messaggio di errore che segnala il formato sintattico non valido dell'indirizzo e-mail. Successivamente, il Sistema consente all'Utente Registrato di correggere i dati inseriti ed effettuare un nuovo tentativo. |
| AR1-CE2-FE2-CP1-CR2-SB2 | Il Sistema impedisce il proseguimento dell'operazione di login e mostra un messaggio di errore accanto al campo password richiedendone l'inserimento. Successivamente, il Sistema consente all'Utente Registrato di completare i dati mancanti ed effettuare un nuovo tentativo di login. |
| AR1-CE2-FE2-CP2-LP1-CR2-SB2 | Il Sistema impedisce il proseguimento dell'operazione di login e mostra un messaggio di errore che indica che la password deve contenere almeno 8 caratteri. Successivamente, il Sistema consente all'Utente Registrato di correggere i dati inseriti ed effettuare un nuovo tentativo. |
| AR1-CE2-FE2-CP2-LP5-CR2-SB2 | Il Sistema impedisce il proseguimento dell'operazione di login e mostra un messaggio di errore che indica che la password non può superare i 64 caratteri.Successivamente, il Sistema consente all'Utente Registrato di correggere i dati inseriti ed effettuare un nuovo tentativo. |
| AR1-CE2-FE2-CP2-LP3-EA1-CR2-SB2 | Il Sistema verifica le credenziali nel database, rileva che l'account non esiste e mostra un messaggio di errore di credenziali non valide mantenendo l'utente nella pagina di login. Successivamente, il Sistema consente all'Utente Registrato di correggere i dati inseriti ed effettuare un nuovo tentativo. |
| AR1-CE2-FE2-CP2-LP3-EA2-CH1-CR2-SB2 | Il Sistema confronta l'hash della password inserita con quello salvato nel database, rileva la mancata corrispondenza e mostra un messaggio di errore di credenziali non valide. Successivamente, il Sistema consente all'Utente Registrato di correggere i dati inseriti ed effettuare un nuovo tentativo. |
| CR1 | A causa della perdita di connessione di rete, il processo di autenticazione si interrompe prima del completamento e il Sistema non avvia alcuna sessione per l'Utente Registrato. |
| SB1 | La sessione di navigazione si interrompe prima del completamento dell'autenticazione; nessuna sessione viene persistita e alla riapertura l'Utente Registrato risulta non autenticato. |
| AR1-CE2-FE2-CP2-LP2-EA2-CH2-CR2-SB2 | Il Sistema autentica l'Utente Registrato, crea una sessione attiva e lo reindirizza alla Dashboard principale del proprio profilo. |
| AR1-CE2-FE2-CP2-LP3-EA2-CH2-CR2-SB2 | Il Sistema autentica l'Utente Registrato, crea una sessione attiva e lo reindirizza alla Dashboard principale del proprio profilo. |
| AR1-CE2-FE2-CP2-LP4-EA2-CH2-CR2-SB2 | Il Sistema autentica l'Utente Registrato, crea una sessione attiva e lo reindirizza alla Dashboard principale del proprio profilo. |

## Test Case

### TEST CASE ID: TC_2.1

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.1 |
| TEST FRAME | AR2-CR2-SB2 |

#### Pre-condizione

La connessione di rete è attiva e l'Utente Registrato si trova nella schermata di login.

#### Flusso di eventi

1. L'Utente Registrato decide di annullare l'operazione di autenticazione e clicca sul pulsante di annullamento.

#### Oracolo

Il Sistema annulla l'operazione di autenticazione e reindirizza l'Utente Registrato alla schermata iniziale.

### TEST CASE ID: TC_2.2

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.2 |
| TEST FRAME | AR1-CE1-CP2-LP3-CR2-SB2 |

#### Pre-condizione

La connessione di rete è attiva e l'Utente Registrato si trova nella schermata di login.

#### Flusso di eventi

1. L'Utente Registrato inserisce nel form di login i seguenti input:
   | Input | Valore |
   | --- | --- |
   | E-mail | |
   | Password | Password123! |
2. L'Utente Registrato clicca sul pulsante "Accedi".
3. Il Sistema verifica che il campo e-mail sia stato compilato.

#### Oracolo

Il Sistema impedisce il proseguimento dell'operazione di login e mostra un messaggio di errore accanto al campo e-mail richiedendone la compilazione. Successivamente, il Sistema consente all'Utente Registrato di completare i dati mancanti ed effettuare un nuovo tentativo di login.

### TEST CASE ID: TC_2.3

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.3 |
| TEST FRAME | AR1-CE2-FE1-CP2-LP3-CR2-SB2 |

#### Pre-condizione

La connessione di rete è attiva e l'Utente Registrato si trova nella schermata di login.

#### Flusso di eventi

1. L'Utente Registrato inserisce nel form di login i seguenti input:
   | Input | Valore |
   | --- | --- |
   | E-mail | mario.rossi@liceo |
   | Password | Password123! |
2. L'Utente Registrato clicca sul pulsante "Accedi".
3. Il Sistema verifica il formato sintattico dell'indirizzo e-mail inserito.

#### Oracolo

Il Sistema impedisce il proseguimento dell'operazione di login e mostra un messaggio di errore che segnala il formato sintattico non valido dell'indirizzo e-mail. Successivamente, il Sistema consente all'Utente Registrato di correggere i dati inseriti ed effettuare un nuovo tentativo.

### TEST CASE ID: TC_2.4

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.4 |
| TEST FRAME | AR1-CE2-FE2-CP1-CR2-SB2 |

#### Pre-condizione

La connessione di rete è attiva e l'Utente Registrato si trova nella schermata di login.

#### Flusso di eventi

1. L'Utente Registrato inserisce nel form di login i seguenti input:
   | Input | Valore |
   | --- | --- |
   | E-mail | mario.rossi@studente.liceo.it |
   | Password | |
2. L'Utente Registrato clicca sul pulsante "Accedi".
3. Il Sistema verifica che il campo password sia stato compilato.

#### Oracolo

Il Sistema impedisce il proseguimento dell'operazione di login e mostra un messaggio di errore accanto al campo password richiedendone l'inserimento. Successivamente, il Sistema consente all'Utente Registrato di completare i dati mancanti ed effettuare un nuovo tentativo di login.

### TEST CASE ID: TC_2.5

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.5 |
| TEST FRAME | AR1-CE2-FE2-CP2-LP1-CR2-SB2 |

#### Pre-condizione

La connessione di rete è attiva e l'Utente Registrato si trova nella schermata di login.

#### Flusso di eventi

1. L'Utente Registrato inserisce nel form di login i seguenti input:
   | Input | Valore |
   | --- | --- |
   | E-mail | mario.rossi@studente.liceo.it |
   | Password | Pass123 |
2. L'Utente Registrato clicca sul pulsante "Accedi".
3. Il Sistema verifica che la lunghezza della password inserita sia di almeno 8 caratteri.

#### Oracolo

Il Sistema impedisce il proseguimento dell'operazione di login e mostra un messaggio di errore che indica che la password deve contenere almeno 8 caratteri. Successivamente, il Sistema consente all'Utente Registrato di correggere i dati inseriti ed effettuare un nuovo tentativo.

### TEST CASE ID: TC_2.6

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.6 |
| TEST FRAME | AR1-CE2-FE2-CP2-LP5-CR2-SB2 |

#### Pre-condizione

La connessione di rete è attiva e l'Utente Registrato si trova nella schermata di login.

#### Flusso di eventi

1. L'Utente Registrato inserisce nel form di login i seguenti input:
   | Input | Valore |
   | --- | --- |
   | E-mail | mario.rossi@studente.liceo.it |
   | Password | aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa |
2. L'Utente Registrato clicca sul pulsante "Accedi".
3. Il Sistema verifica che la lunghezza della password inserita non superi i 64 caratteri.

#### Oracolo

Il Sistema impedisce il proseguimento dell'operazione di login e mostra un messaggio di errore che indica che la password non può superare i 64 caratteri. Successivamente, il Sistema consente all'Utente Registrato di correggere i dati inseriti ed effettuare un nuovo tentativo.

### TEST CASE ID: TC_2.7

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.7 |
| TEST FRAME | AR1-CE2-FE2-CP2-LP3-EA1-CR2-SB2 |

#### Pre-condizione

La connessione di rete è attiva, l'Utente Registrato si trova nella schermata di login e l'indirizzo e-mail inserito non è registrato nel database.

#### Flusso di eventi

1. L'Utente Registrato inserisce nel form di login i seguenti input:
   | Input | Valore |
   | --- | --- |
   | E-mail | utente.inesistente@studente.liceo.it |
   | Password | Password123! |
2. L'Utente Registrato clicca sul pulsante "Accedi".
3. Il Sistema verifica le credenziali nel database.

#### Oracolo

Il Sistema verifica le credenziali nel database, rileva che l'account non esiste e mostra un messaggio di errore di credenziali non valide mantenendo l'utente nella pagina di login. Successivamente, il Sistema consente all'Utente Registrato di correggere i dati inseriti ed effettuare un nuovo tentativo.

### TEST CASE ID: TC_2.8

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.8 |
| TEST FRAME | AR1-CE2-FE2-CP2-LP3-EA2-CH1-CR2-SB2 |

#### Pre-condizione

La connessione di rete è attiva, l'Utente Registrato si trova nella schermata di login, l'account associato all'e-mail esiste nel database e la password registrata per tale account è diversa da "PasswordErrata99!”.

#### Flusso di eventi

1. L'Utente Registrato inserisce nel form di login i seguenti input:
   | Input | Valore |
   | --- | --- |
   | E-mail | mario.rossi@studente.liceo.it |
   | Password | PasswordErrata99! |
2. L'Utente Registrato clicca sul pulsante "Accedi".
3. Il Sistema verifica le credenziali nel database confrontando l'hash della password.

#### Oracolo

Il Sistema confronta l'hash della password inserita con quello salvato nel database, rileva la mancata corrispondenza e mostra un messaggio di errore di credenziali non valide. Successivamente, il Sistema consente all'Utente Registrato di correggere i dati inseriti ed effettuare un nuovo tentativo.

### TEST CASE ID: TC_2.9

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.9 |
| TEST FRAME | CR1 |

#### Pre-condizione

La connessione di rete è inizialmente attiva e l'Utente Registrato si trova nella schermata di login.

#### Flusso di eventi

1. L'Utente Registrato inserisce nel form di login i seguenti input:
   | Input | Valore |
   | --- | --- |
   | E-mail | mario.rossi@studente.liceo.it |
   | Password | Password123! |
2. L'Utente Registrato clicca sul pulsante "Accedi".
3. Prima che il processo di autenticazione venga completato, si verifica una perdita della connessione di rete.

#### Oracolo

A causa della perdita di connessione di rete, il processo di autenticazione si interrompe prima del completamento e il Sistema non avvia alcuna sessione per l'Utente Registrato.

### TEST CASE ID: TC_2.10

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.10 |
| TEST FRAME | SB1 |

#### Pre-condizione

La connessione di rete è attiva e l'Utente Registrato si trova nella schermata di login.

#### Flusso di eventi

1. L'Utente Registrato inserisce nel form di login i seguenti input:
   | Input | Valore |
   | --- | --- |
   | E-mail | mario.rossi@studente.liceo.it |
   | Password | Password123! |
2. L'Utente Registrato clicca sul pulsante "Accedi".
3. Prima che il processo di autenticazione venga completato, la finestra del browser viene chiusa improvvisamente.
4. L'Utente Registrato riapre il browser e accede nuovamente all'applicazione.

#### Oracolo

La sessione di navigazione si interrompe prima del completamento dell'autenticazione; nessuna sessione viene persistita e alla riapertura l'Utente Registrato risulta non autenticato.

### TEST CASE ID: TC_2.11

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.11 |
| TEST FRAME | AR1-CE2-FE2-CP2-LP2-EA2-CH2-CR2-SB2 |

#### Pre-condizione

La connessione di rete è attiva, l'Utente Registrato si trova nella schermata di login, l'account associato all'e-mail esiste nel database e la password registrata per tale account corrisponde a "Pass123!".

#### Flusso di eventi

1. L'Utente Registrato inserisce nel form di login i seguenti input:
   | Input | Valore |
   | --- | --- |
   | E-mail | mario.rossi@studente.unisa.it |
   | Password | Pass123! |
2. L'Utente Registrato clicca sul pulsante "Accedi".
3. Il Sistema verifica che l'account esista nel database e che l'hash della password (lunghezza pari a 8 caratteri) corrisponda.

#### Oracolo

Il Sistema autentica l'Utente Registrato, crea una sessione attiva e lo reindirizza alla Dashboard principale del proprio profilo.

### TEST CASE ID: TC_2.12

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.12 |
| TEST FRAME | AR1-CE2-FE2-CP2-LP3-EA2-CH2-CR2-SB2 |

#### Pre-condizione

La connessione di rete è attiva, l'Utente Registrato si trova nella schermata di login, l'account associato all'e-mail esiste nel database e la password registrata per tale account corrisponde a "PasswordSicura2026!".

#### Flusso di eventi

1. L'Utente Registrato inserisce nel form di login i seguenti input:
   | Input | Valore |
   | --- | --- |
   | E-mail | mario.rossi@studente.unisa.it |
   | Password | PasswordSicura2026! |
2. L'Utente Registrato clicca sul pulsante "Accedi".
3. Il Sistema verifica che l'account esista nel database e che l'hash della password (lunghezza compresa tra 8 e 64 caratteri) corrisponda.

#### Oracolo

Il Sistema autentica l'Utente Registrato, crea una sessione attiva e lo reindirizza alla Dashboard principale del proprio profilo.

### TEST CASE ID: TC_2.13

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.13 |
| TEST FRAME | AR1-CE2-FE2-CP2-LP4-EA2-CH2-CR2-SB2 |

#### Pre-condizione

La connessione di rete è attiva, l'Utente Registrato si trova nella schermata di login, l'account associato all'e-mail esiste nel database e la password registrata per tale account corrisponde a "Aa123!AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA".

#### Flusso di eventi

1. L'Utente Registrato inserisce nel form di login i seguenti input:
   | Input | Valore |
   | --- | --- |
   | E-mail | mario.rossi@studente.unisa.it |
   | Password | Aa123!AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA |
2. L'Utente Registrato clicca sul pulsante "Accedi".
3. Il Sistema verifica che l'account esista nel database e che l'hash della password (lunghezza pari a 64 caratteri) corrisponda.

#### Oracolo

Il Sistema autentica l'Utente Registrato, crea una sessione attiva e lo reindirizza alla Dashboard principale del proprio profilo.

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_TCS.pdf
- Versione documento: 1.0
- Sezione/pagine: 1.2
- Data della conversione: 2026-12-03
- Revisore della conversione: Alfredo Esposito