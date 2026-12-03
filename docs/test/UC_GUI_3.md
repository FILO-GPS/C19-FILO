# Category Partition e Test Case — UC_GUI_3 — Visualizzazione Dashboard

- Use Case: UC_GUI_3
- Riferimento al Use Case: ../rad/uc/UC_GUI_3.md

## Category Partition

| Campo | Valore |
| --- | --- |
| PARAMETRI | N/A |
| OGGETTI DELL'AMBIENTE | Profilo Utente Registrato, Database |

| CATEGORIE | SCELTE |
| --- | --- |
| Ruolo Utente Registrato | RU1 Gestore FILO |
| Ruolo Utente Registrato | RU2 Referente d’Istituto |
| Ruolo Utente Registrato | RU3 Docente |
| Ruolo Utente Registrato | RU4 Studente |
| Esito recupero dati | RD1 dati non recuperati [error] |
| Esito recupero dati | RD2 dati recuperati |

## Test Frame e Oracolo

| TEST FRAME | ORACOLO |
| --- | --- |
| RD1 | Il Sistema non riesce a recuperare i dati dal database a causa di un errore di lettura e mostra nella Dashboard un messaggio di errore e non consente di visualizzarne i contenuti. |
| RU1-RD2 | Il Sistema recupera correttamente i dati dal database e mostra le informazioni e le funzionalità relative allo specifico profilo del Gestore FILO. |
| RU2-RD2 | Il Sistema recupera correttamente i dati dal database e mostra le informazioni e le funzionalità relative allo specifico profilo del Referente d'Istituto. |
| RU3-RD2 | Il Sistema recupera correttamente i dati dal database e mostra le informazioni e le funzionalità relative allo specifico profilo del Docente. |
| RU4-RD2 | Il Sistema recupera correttamente i dati dal database e mostra le informazioni e le funzionalità relative allo specifico profilo dello Studente. |

## Test Case

### TEST CASE ID: TC_3.1

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_3.1 |
| TEST FRAME | RD1 |

#### Pre-condizione

L'Utente Registrato possiede una sessione attiva e valida, ma si verifica un errore di lettura nel database.

#### Flusso di eventi

1. L'Utente Registrato accede alla Dashboard al termine dell'autenticazione
2. Il Sistema tenta di recuperare i dati del profilo dal database, riscontrando un errore di lettura.

#### Oracolo

Il Sistema non riesce a recuperare i dati dal database a causa di un errore di lettura e mostra nella Dashboard un messaggio di errore e non consente di visualizzarne i contenuti.

### TEST CASE ID: TC_3.2

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_3.2 |
| TEST FRAME | RU1-RD2 |

#### Pre-condizione

L'Utente Registrato è autenticato con ruolo Gestore FILO e il database è raggiungibile e operativo.

#### Flusso di eventi

1. Il Gestore FILO accede alla Dashboard al termine dell'autenticazione.
2. Il Sistema recupera dal database i dati e le funzionalità relative allo specifico profilo del Gestore FILO.

#### Oracolo

Il Sistema recupera correttamente i dati dal database e mostra le informazioni e le funzionalità relative allo specifico profilo del Gestore FILO.

### TEST CASE ID: TC_3.3

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_3.3 |
| TEST FRAME | RU2-RD2 |

#### Pre-condizione

L'Utente Registrato è autenticato con ruolo Referente d'Istituto e il database è raggiungibile e operativo.

#### Flusso di eventi

1. Il Referente d'Istituto accede alla Dashboard al termine dell'autenticazione.
2. Il Sistema recupera dal database i dati e le funzionalità relative allo specifico profilo del Referente d'Istituto.

#### Oracolo

Il Sistema recupera correttamente i dati dal database e mostra le informazioni e le funzionalità relative allo specifico profilo del Referente d'Istituto.

### TEST CASE ID: TC_3.4

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_3.4 |
| TEST FRAME | RU3-RD2 |

#### Pre-condizione

L'Utente Registrato è autenticato con ruolo Docente e il database è raggiungibile e operativo.

#### Flusso di eventi

1. Il Docente accede alla Dashboard al termine dell'autenticazione.
2. Il Sistema recupera dal database i dati e le funzionalità relative allo specifico profilo del Docente.

#### Oracolo

Il Sistema recupera correttamente i dati dal database e mostra le informazioni e le funzionalità relative allo specifico profilo del Docente.

### TEST CASE ID: TC_3.5

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_3.5 |
| TEST FRAME | RU4-RD2 |

#### Pre-condizione

L'Utente Registrato è autenticato con ruolo Studente e il database è raggiungibile e operativo.

#### Flusso di eventi

1. Lo Studente accede alla Dashboard al termine dell'autenticazione.
2. Il Sistema recupera dal database i dati e le funzionalità relative allo specifico profilo dello Studente.

#### Oracolo

Il Sistema recupera correttamente i dati dal database e mostra le informazioni e le funzionalità relative allo specifico profilo dello Studente.

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_TCS.pdf
- Versione documento: 1.0
- Sezione/pagine: 1.3
- Data della conversione: 2026-12-03
- Revisore della conversione: Alfredo Esposito