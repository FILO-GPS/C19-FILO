# Category Partition e Test Case — UC_GDE_3 — Svolgimento Attività Didattica

- Use Case: UC_GDE_3
- Riferimento al Use Case: ../rad/uc/UC_GDE_3.md

## Category Partition

### 1.1 Avvio e Sblocco Attività Didattica (UC_GDE_3)

| Campo | Valore |
| --- | --- |
| PARAMETRI | Attività didattica selezionata, PIN di sblocco |
| OGGETTI DELL'AMBIENTE | AttivitàDidattica |

| CATEGORIE | SCELTE |
| --- | --- |
| Presenza / compilazione PIN | PP1: non compilato (vuoto) [error] |
| Presenza / compilazione PIN | PP2: compilato [property PinCompilato] |
| Formato sintattico PIN | FP1: sequenza numerica di lunghezza inferiore a 6 cifre [if PinCompilato] [error] |
| Formato sintattico PIN | FP2: sequenza numerica di lunghezza superiore a 6 cifre [if PinCompilato] [error] |
| Formato sintattico PIN | FP3: Presenza di almeno un carattere non numerico [if PinCompilato] [error] |
| Formato sintattico PIN | FP4: sequenza numerica di esattamente 6 cifre [if PinCompilato] [property PinFormatoOk] |
| Corrispondenza con PIN attività selezionata | CP1: non corrispondente al PIN associato all'attività didattica selezionata [if PinFormatoOk] [error] |
| Corrispondenza con PIN attività selezionata | CP2: corrispondente al PIN associato all’attività didattica selezionata [if PinFormatoOk] |

### 1.2 Compilazione e Consegna Elaborato (UC_GDE_3)

| Campo | Valore |
| --- | --- |
| PARAMETRI | Risposte ai quesiti (risposte), Comando di consegna (comandoConsegna) |
| OGGETTI DELL'AMBIENTE | Elaborato, Timer, Sessione |

| CATEGORIE | SCELTE |
| --- | --- |
| Continuità della sessione / rete | CS1: interrotta (chiusura browser / offline) [error] |
| Continuità della sessione / rete | CS2: attiva [property ConnessioneAttiva] |
| Posizione del timer rispetto al tempo limite | TM1: entro il tempo limite (tempo residuo > 0) [if ConnessioneAttiva] [property TempoAttivo] |
| Posizione del timer rispetto al tempo limite | TM2: esattamente allo scadere (tempo residuo = 0) [if ConnessioneAttiva] [property TempoScaduto] |
| Modalità di invio / comando consegna | MC1: invio esplicito ("Invia elaborato") [if TempoAttivo] [property InvioManuale] |
| Modalità di invio / comando consegna | MC2: nessun invio manuale (attesa scadenza) [if TempoScaduto] [property InvioAutomatico] |
| Grado di compilazione delle risposte (chiusa/aperta) | GC1: tutte le risposte compilate [if InvioManuale or InvioAutomatico] |
| Grado di compilazione delle risposte (chiusa/aperta) | GC2: risposte parzialmente compilate [if InvioManuale or InvioAutomatico] |
| Grado di compilazione delle risposte (chiusa/aperta) | GC3: nessuna risposta compilata (vuoto) [if InvioManuale or InvioAutomatico] |

### 1.3 Abbandono Volontario dell'Attività (UC_GDE_3)

| Campo | Valore |
| --- | --- |
| PARAMETRI | Comando di abbandono (comandoAbbandono), Scelta sull'alert di conferma (sceltaAlert) |
| OGGETTI DELL'AMBIENTE | Elaborato, Timer |

| CATEGORIE | SCELTE |
| --- | --- |
| Azione di richiesta abbandono | CA1: nessuna richiesta di abbandono |
| Azione di richiesta abbandono | CA2: richiesta di abbandono [property RichiestaAbbandono] |
| Posizione del timer rispetto al tempo limite | TM1: il tempo non scade prima della decisione dello Studente [if RichiestaAbbandono] [property TempoDisponibile] |
| Posizione del timer rispetto al tempo limite | TM2: il tempo scade prima della decisione dello Studente [if RichiestaAbbandono] |
| Esito della conferma modale (alert) | SA1: conferma dell’abbandono ("Abbandona") [if TempoDisponibile] |
| Esito della conferma modale (alert) | SA2: annullamento dell’abbandono ("Resta") [if TempoDisponibile] |

## Test Frame e Oracolo

### 1.1 Avvio e Sblocco Attività Didattica (UC_GDE_3)

| TEST FRAME | ORACOLO |
| --- | --- |
| PP1 | Il Sistema impedisce l’avvio dell’attività e segnala la mancata compilazione del campo obbligatorio PIN. |
| PP2-FP1 | Il Sistema impedisce l’avvio dell’attività e segnala che il PIN inserito non rispetta il formato richiesto (codice numerico di 6 cifre). |
| PP2-FP2 | Il Sistema impedisce l’avvio dell’attività e segnala che il PIN inserito non rispetta il formato richiesto (codice numerico di 6 cifre). |
| PP2-FP3 | Il Sistema impedisce l’avvio dell’attività e segnala che il PIN inserito non rispetta il formato richiesto (codice numerico di 6 cifre). |
| PP2-FP4-CP1 | Il Sistema mostra il messaggio d’errore relativo al PIN errato, non avvia l’attività e richiede un nuovo inserimento. |
| PP2-FP4-CP2 | Il Sistema sblocca l’attività, istanzia l’Elaborato in stato InCompilazione, avvia il timer del tempo massimo e mostra i quesiti allo Studente. |

### 1.2 Compilazione e Consegna Elaborato (UC_GDE_3)

| TEST FRAME | ORACOLO |
| --- | --- |
| CS1 | Il Sistema mantiene salvato sul database lo stato corrente dell’Elaborato (InCompilazione) con le risposte inserite fino all’interruzione, consentendo la successiva ripresa. |
| CS2-TM1-MC1-GC1 | Il Sistema salva l’Elaborato completo (tutte le risposte compilate), arresta il timer, aggiorna lo stato dell’Elaborato in Consegnato e lo rende visibile al Docente per la valutazione. |
| CS2-TM1-MC1-GC2 | Il Sistema salva l’Elaborato parzialmente completo (risposte parzialmente compilate), arresta il timer, aggiorna lo stato dell’Elaborato in Consegnato e lo rende visibile al Docente per la valutazione |
| CS2-TM1-MC1-GC3 | Il Sistema salva l’Elaborato vuoto (nessuna risposta compilata), arresta il timer, aggiorna lo stato dell’Elaborato in Consegnato e lo rende visibile al Docente per la valutazione. |
| CS2-TM2-MC2-GC1 | Il Sistema disabilita l’editing delle risposte, mostra a schermo l’avviso "Tempo scaduto", invia automaticamente l’Elaborato completo (tutte le risposte compilate) e aggiorna lo stato in Consegnato e lo rende visibile al Docente per la valutazione. |
| CS2-TM2-MC2-GC2 | Il Sistema disabilita l’editing delle risposte, mostra a schermo l’avviso “Tempo scaduto”, invia automaticamente l’Elaborato parzialmente completo (risposte parzialmente compilate) e aggiorna lo stato in Consegnato e lo rende visibile al Docente per la valutazione. |
| CS2-TM2-MC2-GC3 | Il Sistema disabilita l’editing delle risposte, mostra a schermo l’avviso "Tempo scaduto", invia automaticamente l’Elaborato vuoto (nessuna risposta compilata) e aggiorna lo stato in Consegnato e lo rende visibile al Docente per la valutazione. |

### 1.3 Abbandono Volontario dell'Attività (UC_GDE_3)

| TEST FRAME | ORACOLO |
| --- | --- |
| CA1 | Nessuna finestra modale di conferma abbandono viene visualizzata e lo Studente prosegue regolarmente lo svolgimento dell’attività con Elaborato in stato InCompilazione. |
| CA2-TM2 | Il Sistema interrompe la procedura di abbandono e chiude l’eventuale alert di conferma, disabilita l’editing delle risposte, mostra a schermo l’avviso “Tempo Scaduto”, esegue l’invio dell’Elaborato salvato, aggiorna lo stato in Consegnato e lo rende visibile al Docente per la valutazione. |
| CA2-TM1-SA1 | Il Sistema mostra l’alert di conferma dell’abbandono e, alla conferma dello Studente (“Abbandona”), interrompe l’attività, salva lo stato delle interazioni effettuate, aggiorna lo stato dell’Elaborato in Abbandonato e reindirizza lo Studente all’aula virtuale della propria classe. |
| CA2-TM1-SA2 | Il Sistema mostra l’alert di conferma dell’abbandono e, all’annullamento dello Studente (“Resta”), chiude la finestra modale di conferma e consente allo Studente di proseguire regolarmente lo svolgimento dell’attività con l’Elaborato in stato InCompilazione |

## Test Case

### TEST CASE ID: TC_1.1

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.1 |
| TEST FRAME | PP1 |

#### Pre-condizione

Lo Studente è autenticato sulla piattaforma FILO, si trova nell’aula virtuale della propria classe ed è disponibile l’attività didattica rilasciata “Analisi del testo: Il fu Mattia Pascal” (PIN associato: 482910).

#### Flusso di eventi

1. Marco, studente autenticato, seleziona l’attività didattica “Analisi del testo: Il fu Mattia Pascal”.
2. Il Sistema mostra il form per l’inserimento del PIN di sblocco.
3. Marco inserisce i seguenti dati:

| Input | Valore |
| --- | --- |
| PIN di sblocco | (vuoto) |

4. Marco clicca sul pulsante “Avvia attività”.
5. Il Sistema verifica la compilazione del campo PIN.

#### Oracolo

Il Sistema impedisce l’avvio dell’attività e segnala la mancata compilazione del campo obbligatorio PIN.

### TEST CASE ID: TC_1.2

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.2 |
| TEST FRAME | PP2-FP1 |

#### Pre-condizione

Lo Studente è autenticato sulla piattaforma FILO, si trova nell’aula virtuale della propria classe ed è disponibile l’attività didattica rilasciata “Analisi del testo: Il fu Mattia Pascal” (PIN associato: 482910).

#### Flusso di eventi

1. Marco, studente autenticato, seleziona l’attività didattica “Analisi del testo: Il fu Mattia Pascal”.
2. Il Sistema mostra il form per l’inserimento del PIN di sblocco.
3. Marco inserisce i seguenti dati:

| Input | Valore |
| --- | --- |
| PIN di sblocco | 48291 |

4. Marco clicca sul pulsante “Avvia attività”.
5. Il Sistema verifica il formato sintattico del PIN inserito.

#### Oracolo

Il Sistema impedisce l’avvio dell’attività e segnala che il PIN inserito non rispetta il formato richiesto (codice numerico di 6 cifre).

### TEST CASE ID: TC_1.3

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.3 |
| TEST FRAME | PP2-FP2 |

#### Pre-condizione

Lo Studente è autenticato sulla piattaforma FILO, si trova nell’aula virtuale della propria classe ed è disponibile l’attività didattica rilasciata “Analisi del testo: Il fu Mattia Pascal” (PIN associato: 482910).

#### Flusso di eventi

1. Marco, studente autenticato, seleziona l’attività didattica “Analisi del testo: Il fu Mattia Pascal”.
2. Il Sistema mostra il form per l’inserimento del PIN di sblocco.
3. Marco inserisce i seguenti dati:

| Input | Valore |
| --- | --- |
| PIN di sblocco | 4829105 |

4. Marco clicca sul pulsante “Avvia attività”.
5. Il Sistema verifica il formato sintattico del PIN inserito.

#### Oracolo

Il Sistema impedisce l’avvio dell’attività e segnala che il PIN inserito non rispetta il formato richiesto (codice numerico di 6 cifre).

### TEST CASE ID: TC_1.4

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.4 |
| TEST FRAME | PP2-FP3 |

#### Pre-condizione

Lo Studente è autenticato sulla piattaforma FILO, si trova nell’aula virtuale della propria classe ed è disponibile l’attività didattica rilasciata “Analisi del testo: Il fu Mattia Pascal” (PIN associato: 482910).

#### Flusso di eventi

1. Marco, studente autenticato, seleziona l’attività didattica “Analisi del testo: Il fu Mattia Pascal”.
2. Il Sistema mostra il form per l’inserimento del PIN di sblocco.
3. Marco inserisce i seguenti dati:

| Input | Valore |
| --- | --- |
| PIN di sblocco | 48A91B |

4. Marco clicca sul pulsante “Avvia attività”.
5. Il Sistema verifica il formato sintattico del PIN inserito.

#### Oracolo

Il Sistema impedisce l’avvio dell’attività e segnala che il PIN inserito non rispetta il formato richiesto (codice numerico di 6 cifre).

### TEST CASE ID: TC_1.5

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.5 |
| TEST FRAME | PP2-FP4-CP1 |

#### Pre-condizione

Lo Studente è autenticato sulla piattaforma FILO, si trova nell’aula virtuale della propria classe ed è disponibile l’attività didattica rilasciata “Analisi del testo: Il fu Mattia Pascal” (PIN associato: 482910).

#### Flusso di eventi

1. Marco, studente autenticato, seleziona l’attività didattica “Analisi del testo: Il fu Mattia Pascal”.
2. Il Sistema mostra il form per l’inserimento del PIN di sblocco.
3. Marco inserisce i seguenti dati:

| Input | Valore |
| --- | --- |
| PIN di sblocco | 193847 |

4. Marco clicca sul pulsante “Avvia attività”.
5. Il Sistema verifica il formato del PIN e confronta il codice inserito con il PIN associato all’attività didattica selezionata.

#### Oracolo

Il Sistema mostra il messaggio d’errore relativo al PIN errato, non avvia l’attività e richiede un nuovo inserimento.

### TEST CASE ID: TC_1.6

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_1.6 |
| TEST FRAME | PP2-FP4-CP2 |

#### Pre-condizione

Lo Studente è autenticato sulla piattaforma FILO, si trova nell’aula virtuale della propria classe ed è disponibile l’attività didattica rilasciata “Analisi del testo: Il fu Mattia Pascal” (PIN associato: 482910).

#### Flusso di eventi

1. Marco, studente autenticato, seleziona l’attività didattica “Analisi del testo: Il fu Mattia Pascal”.
2. Il Sistema mostra il form per l’inserimento del PIN di sblocco.
3. Marco inserisce i seguenti dati:

| Input | Valore |
| --- | --- |
| PIN di sblocco | 482910 |

4. Marco clicca sul pulsante “Avvia attività”.
5. Il Sistema verifica il formato del PIN e riscontra la corrispondenza con il PIN associato all’attività didattica selezionata.

#### Oracolo

Il Sistema sblocca l’attività, istanzia l’Elaborato in stato InCompilazione, avvia il timer del tempo massimo e mostra i quesiti allo Studente.

### TEST CASE ID: TC_2.1

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.1 |
| TEST FRAME | CS1 |

#### Pre-condizione

Lo Studente ha sbloccato l’attività didattica “Analisi del testo: Il fu Mattia Pascal” (composta da 3 quesiti), ha l’Elaborato in stato InCompilazione e il timer attivo (tempo residuo: 22 minuti).

#### Flusso di eventi

1. Giulia, studentessa autenticata, sta svolgendo l’attività didattica con connessione attiva e ha già compilato e salvato progressivamente le risposte ai primi due quesiti:

| Input | Valore |
| --- | --- |
| Risposta quesito 1 | Il tema centrale è la crisi d’identità di Adriano Meis. |
| Risposta quesito 2 | La lanterninosofia spiega la percezione soggettiva della realtà. |
| Risposta quesito 3 | (non ancora compilata) |

2. Durante la digitazione della terza risposta, la connessione di rete si interrompe improvvisamente.
3. Il Sistema rileva l’interruzione della sessione.

#### Oracolo

Il Sistema mantiene salvato sul database lo stato corrente dell’Elaborato (InCompilazione) con le risposte inserite fino all’interruzione, consentendo la successiva ripresa.

### TEST CASE ID: TC_2.2

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.2 |
| TEST FRAME | CS2-TM1-MC1-GC1 |

#### Pre-condizione

Lo Studente ha sbloccato l’attività didattica “Analisi del testo: Il fu Mattia Pascal” (composta da 3 quesiti), ha la connessione attiva, l’Elaborato in stato InCompilazione e il timer entro il tempo limite (tempo residuo: 14 minuti).

#### Flusso di eventi

1. Giulia, studentessa autenticata, compila tutte e tre le risposte ai quesiti dell’attività:

| Input | Valore |
| --- | --- |
| Risposta quesito 1 | Il tema centrale è la crisi d’identità di Adriano Meis. |
| Risposta quesito 2 | La lanterninosofia spiega la percezione soggettiva della realtà. |
| Risposta quesito 3 | Il finale sancisce l’impossibilità di rientrare nella società. |

2. Entro lo scadere del timer, Giulia clicca sul pulsante “Invia elaborato”.
3. Il Sistema acquisisce la consegna dell’Elaborato completo.

#### Oracolo

Il Sistema salva l’Elaborato completo (tutte le risposte compilate), arresta il timer, aggiorna lo stato dell’Elaborato in Consegnato e lo rende visibile al Docente per la valutazione.

### TEST CASE ID: TC_2.3

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.3 |
| TEST FRAME | CS2-TM1-MC1-GC2 |

#### Pre-condizione

Lo Studente ha sbloccato l’attività didattica “Analisi del testo: Il fu Mattia Pascal” (composta da 3 quesiti), ha la connessione attiva, l’Elaborato in stato InCompilazione e il timer entro il tempo limite (tempo residuo: 8 minuti).

#### Flusso di eventi

1. Giulia, studentessa autenticata, compila solo le prime due risposte lasciando vuota la terza:

| Input | Valore |
| --- | --- |
| Risposta quesito 1 | Il tema centrale è la crisi d’identità di Adriano Meis. |
| Risposta quesito 2 | La lanterninosofia spiega la percezione soggettiva della realtà. |
| Risposta quesito 3 | (vuoto) |

2. Entro lo scadere del timer, Giulia clicca sul pulsante “Invia elaborato”.
3. Il Sistema acquisisce la consegna dell’Elaborato parzialmente compilato.

#### Oracolo

Il Sistema salva l’Elaborato parzialmente completo (risposte parzialmente compilate), arresta il timer, aggiorna lo stato dell’Elaborato in Consegnato e lo rende visibile al Docente per la valutazione.

### TEST CASE ID: TC_2.4

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.4 |
| TEST FRAME | CS2-TM1-MC1-GC3 |

#### Pre-condizione

Lo Studente ha sbloccato l’attività didattica “Analisi del testo: Il fu Mattia Pascal” (composta da 3 quesiti), ha la connessione attiva, l’Elaborato in stato InCompilazione e il timer entro il tempo limite (tempo residuo: 25 minuti).

#### Flusso di eventi

1. Giulia, studentessa autenticata, non inserisce alcuna risposta nei campi dei quesiti:

| Input | Valore |
| --- | --- |
| Risposta quesito 1 | (vuoto) |
| Risposta quesito 2 | (vuoto) |
| Risposta quesito 3 | (vuoto) |

2. Entro lo scadere del timer, Giulia clicca sul pulsante “Invia elaborato”.
3. Il Sistema acquisisce la consegna dell’Elaborato vuoto.

#### Oracolo

Il Sistema salva l’Elaborato vuoto (nessuna risposta compilata), arresta il timer, aggiorna lo stato dell’Elaborato in Consegnato e lo rende visibile al Docente per la valutazione.

### TEST CASE ID: TC_2.5

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.5 |
| TEST FRAME | CS2-TM2-MC2-GC1 |

#### Pre-condizione

Lo Studente ha sbloccato l’attività didattica “Analisi del testo: Il fu Mattia Pascal” (composta da 3 quesiti), ha la connessione attiva e l’Elaborato in stato InCompilazione con tutte le risposte già compilate.

#### Flusso di eventi

1. Giulia, studentessa autenticata, ha compilato tutti i quesiti senza cliccare su “Invia elaborato” prima della scadenza del timer:

| Input | Valore |
| --- | --- |
| Risposta quesito 1 | Il tema centrale è la crisi d’identità di Adriano Meis. |
| Risposta quesito 2 | La lanterninosofia spiega la percezione soggettiva della realtà. |
| Risposta quesito 3 | Il finale sancisce l’impossibilità di rientrare nella società. |

2. Il timer raggiunge lo zero (scadenza del tempo massimo).
3. Il Sistema attiva la procedura di consegna automatica.

#### Oracolo

Il Sistema disabilita l’editing delle risposte, mostra a schermo l’avviso "Tempo scaduto", invia automaticamente l’Elaborato completo (tutte le risposte compilate) e aggiorna lo stato in Consegnato e lo rende visibile al Docente per la valutazione.

### TEST CASE ID: TC_2.6

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.6 |
| TEST FRAME | CS2-TM2-MC2-GC2 |

#### Pre-condizione

Lo Studente ha sbloccato l’attività didattica “Analisi del testo: Il fu Mattia Pascal” (composta da 3 quesiti), ha la connessione attiva e l’Elaborato in stato InCompilazione con risposte parzialmente compilate.

#### Flusso di eventi

1. Giulia, studentessa autenticata, ha compilato solo la prima risposta quando il timer giunge allo scadere senza aver effettuato l’invio manuale:

| Input | Valore |
| --- | --- |
| Risposta quesito 1 | Il tema centrale è la crisi d’identità di Adriano Meis. |
| Risposta quesito 2 | (vuoto) |
| Risposta quesito 3 | (vuoto) |

2. Il timer raggiunge lo zero (scadenza del tempo massimo).
3. Il Sistema attiva la procedura di consegna automatica.

#### Oracolo

Il Sistema disabilita l’editing delle risposte, mostra a schermo l’avviso “Tempo scaduto”, invia automaticamente l’Elaborato parzialmente completo (risposte parzialmente compilate) e aggiorna lo stato in Consegnato e lo rende visibile al Docente per la valutazione.

### TEST CASE ID: TC_2.7

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_2.7 |
| TEST FRAME | CS2-TM2-MC2-GC3 |

#### Pre-condizione

Lo Studente ha sbloccato l’attività didattica “Analisi del testo: Il fu Mattia Pascal” (composta da 3 quesiti), ha la connessione attiva e l’Elaborato in stato InCompilazione senza alcuna risposta compilata.

#### Flusso di eventi

1. Giulia, studentessa autenticata, non ha compilato alcun quesito fino allo scadere del tempo massimo e non ha effettuato l’invio manuale:

| Input | Valore |
| --- | --- |
| Risposta quesito 1 | (vuoto) |
| Risposta quesito 2 | (vuoto) |
| Risposta quesito 3 | (vuoto) |

2. Il timer raggiunge lo zero (scadenza del tempo massimo).
3. Il Sistema attiva la procedura di consegna automatica.

#### Oracolo

Il Sistema disabilita l’editing delle risposte, mostra a schermo l’avviso "Tempo scaduto", invia automaticamente l’Elaborato vuoto (nessuna risposta compilata) e aggiorna lo stato in Consegnato e lo rende visibile al Docente per la valutazione.

### TEST CASE ID: TC_3.1

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_3.1 |
| TEST FRAME | CA1 |

#### Pre-condizione

Lo Studente ha sbloccato l’attività didattica “Analisi del testo: Il fu Mattia Pascal”, ha l’Elaborato in stato InCompilazione e il timer attivo entro il tempo limite (tempo residuo: 18 minuti).

#### Flusso di eventi

1. Luca, studente autenticato, sta visualizzando la schermata di svolgimento dell’attività didattica.
2. Luca non seleziona il comando di abbandono e continua a lavorare sui quesiti.
3. Il Sistema mantiene attiva la schermata di svolgimento dell’attività.

#### Oracolo

Nessuna finestra modale di conferma abbandono viene visualizzata e lo Studente prosegue regolarmente lo svolgimento dell’attività con Elaborato in stato InCompilazione.

### TEST CASE ID: TC_3.2

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_3.2 |
| TEST FRAME | CA2-TM2 |

#### Pre-condizione

Lo Studente ha sbloccato l’attività didattica “Analisi del testo: Il fu Mattia Pascal”, ha l’Elaborato in stato InCompilazione (con 1 risposta salvata) e il timer prossimo alla scadenza (tempo residuo: 3 secondi).

#### Flusso di eventi

1. Luca, studente autenticato, clicca sul pulsante “Abbandona attività”.
2. Il Sistema visualizza l’alert di conferma dell’abbandono con le opzioni “Abbandona” e “Resta”.
3. Prima che Luca selezioni una delle due opzioni sull’alert, il timer raggiunge lo zero.
4. Il Sistema rileva lo scadere del tempo massimo mentre la finestra modale di conferma è ancora aperta.

#### Oracolo

Il Sistema interrompe la procedura di abbandono e chiude l’eventuale alert di conferma, disabilita l’editing delle risposte, mostra a schermo l’avviso “Tempo Scaduto”, esegue l’invio dell’Elaborato salvato, aggiorna lo stato in Consegnato e lo rende visibile al Docente per la valutazione.

### TEST CASE ID: TC_3.3

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_3.3 |
| TEST FRAME | CA2-TM1-SA1 |

#### Pre-condizione

Lo Studente ha sbloccato l’attività didattica “Analisi del testo: Il fu Mattia Pascal”, ha l’Elaborato in stato InCompilazione e il timer attivo entro il tempo limite (tempo residuo: 15 minuti).

#### Flusso di eventi

1. Luca, studente autenticato, clicca sul pulsante “Abbandona attività”.
2. Il Sistema mostra l’alert di conferma dell’abbandono.
3. Entro il tempo limite disponibile, Luca seleziona l’opzione “Abbandona” sull’alert di conferma.
4. Il Sistema registra la conferma dell’abbandono da parte dello Studente.

#### Oracolo

Il Sistema mostra l’alert di conferma dell’abbandono e, alla conferma dello Studente (“Abbandona”), interrompe l’attività, salva lo stato delle interazioni effettuate, aggiorna lo stato dell’Elaborato in Abbandonato e reindirizza lo Studente all’aula virtuale della propria classe.

### TEST CASE ID: TC_3.4

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_3.4 |
| TEST FRAME | CA2-TM1-SA2 |

#### Pre-condizione

Lo Studente ha sbloccato l’attività didattica “Analisi del testo: Il fu Mattia Pascal”, ha l’Elaborato in stato InCompilazione e il timer attivo entro il tempo limite (tempo residuo: 15 minuti).

#### Flusso di eventi

1. Luca, studente autenticato, clicca per errore sul pulsante “Abbandona attività”.
2. Il Sistema mostra l’alert di conferma dell’abbandono.
3. Entro il tempo limite disponibile, Luca seleziona l’opzione “Resta” sull’alert di conferma.
4. Il Sistema registra l’annullamento della richiesta di abbandono.

#### Oracolo

Il Sistema mostra l’alert di conferma dell’abbandono e, all’annullamento dello Studente (“Resta”), chiude la finestra modale di conferma e consente allo Studente di proseguire regolarmente lo svolgimento dell’attività con l’Elaborato in stato InCompilazione.

## Riferimento all'artefatto originale

- Documento: [Nome del documento TCS approvato]
- Versione documento: [Versione]
- Sezione/pagine: 1.1, 1.2, 1.3 / [Pagine relative all'UC]
- Data della conversione: 2026-12-02
- Revisore della conversione: Cristian Vollono
