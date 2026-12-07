# Category Partition e Test Case — UC_GDE_1 — Creazione di un’attività

- Use Case: UC_GDE_1
- Riferimento al Use Case: ../rad/uc/UC_GDE_1.md

## Category Partition

| Campo | Valore |
| --- | --- |
| PARAMETRI | Titolo, Descrizione, Obiettivi didattici, Tempo limite, Quesiti (tipologia, traccia, risposte), Policy educative. |
| OGGETTI DELL'AMBIENTE | Catalogo Policy, Database |

| CATEGORIE | SCELTE |
| --- | --- |
| Compilazione Titolo | CT1: mancante [error] |
| Compilazione Titolo | CT2: compilato |
| Compilazione Descrizione | CD1: mancante |
| Compilazione Descrizione | CD2: compilato |
| Compilazione Obiettivi didattici | CO1: mancante [error] |
| Compilazione Obiettivi didattici | CO2: compilato |
| Valore Tempo limite | TL1: mancante [error] |
| Valore Tempo limite | TL2: non numerico [error] |
| Valore Tempo limite | TL3: valore non positivo (valore ≤ 0) [error] |
| Valore Tempo limite | TL4: valore valido (valore ≥ 1) |
| Numero di quesiti | NQ1: nessun quesito (quesiti = 0) [error] |
| Numero di quesiti | NQ2: numero di quesiti valido (quesiti ≥ 1) |
| Tipologia di quesito | TQ1: quesito a risposta aperta |
| Tipologia di quesito | TQ2: quesito a risposta multipla [property multipla] |
| Compilazione traccia quesito | CTQ1: mancante [error] |
| Compilazione traccia quesito | CTQ2: compilata |
| Numero di risposte per quesito multiplo | NRQ1: numero di risposte per singolo quesito non valido (risposte ≤ 1, indipendente dalla compilazione) [if multipla] [error] |
| Numero di risposte per quesito multiplo | NRQ2: numero di risposte per singolo quesito valido (risposte ≥ 2, indipendente dalla compilazione) [if multipla] |
| Compilazione testo risposta | CRQ1: almeno un'opzione di risposta non compilata [if multipla] [error] |
| Compilazione testo risposta | CRQ2: tutte le opzioni di risposta sono compilate [if multipla] |
| Numero di policy selezionate | NP1: nessuna policy selezionata (policy = 0) |
| Numero di policy selezionate | NP2: almeno una policy selezionata (policy ≥ 1) |

## Test Frame e Oracolo

| TEST FRAME | ORACOLO |
| --- | --- |
| CT1-CD1-CO2-TL4-NQ2-TQ1-CTQ2-NP1 | Il Sistema rileva in fase di verifica della configurazione che il campo obbligatorio Titolo non è stato compilato, impedisce il proseguimento dell'operazione e segnala l'errore al Docente. |
| CT2-CD1-CO1-TL4-NQ2-TQ1-CTQ2-NP1 | Il Sistema rileva in fase di verifica della configurazione che il campo obbligatorio Obiettivi didattici non è stato compilato, impedisce il proseguimento dell'operazione e segnala l'errore al Docente. |
| CT2-CD1-CO2-TL1-NQ2-TQ1-CTQ2-NP1 | Il Sistema rileva in fase di verifica della configurazione che il campo obbligatorio Tempo limite non è stato compilato, impedisce il proseguimento dell'operazione e segnala l'errore al Docente. |
| CT2-CD1-CO2-TL2-NQ2-TQ1-CTQ2-NP1 | Il Sistema rileva in fase di verifica della configurazione che il Tempo limite inserito non è un valore numerico, impedisce il proseguimento dell'operazione e segnala la violazione della regola di validazione. |
| CT2-CD1-CO2-TL3-NQ2-TQ1-CTQ2-NP1 | Il Sistema rileva in fase di verifica della configurazione che il Tempo limite inserito non è un valore positivo (≤ 0), impedisce il proseguimento dell'operazione e segnala la violazione della regola di validazione. |
| CT2-CD1-CO2-TL4-NQ1 | Il Sistema rileva al termine dell'inserimento dei quesiti che l'attività non contiene alcun quesito, impedisce il proseguimento alla sezione delle policy e segnala al Docente la necessità di inserire almeno un quesito. |
| CT2-CD1-CO2-TL4-TQ1-CTQ1 | Il Sistema rileva alla conferma del quesito che la traccia del quesito non è stata compilata, impedisce la registrazione del quesito nella configurazione dell'attività e segnala l'errore al Docente. |
| CT2-CD1-CO2-TL4-TQ2-CTQ2-NRQ1-CRQ2 | Il Sistema rileva alla conferma del quesito che il quesito a risposta multipla ha un numero di opzioni di risposta predisposte non valido (≤ 1, indipendentemente dalla loro compilazione), impedisce la registrazione del quesito e segnala il mancato rispetto del numero minimo di risposte. |
| CT2-CD1-CO2-TL4-TQ2-CTQ2-NRQ2-CRQ1 | Il Sistema rileva alla conferma del quesito che almeno un'opzione di risposta del quesito a risposta multipla non è stata compilata, impedisce la registrazione del quesito e segnala l'anomalia al Docente. |
| CT2-CD1-CO2-TL4-NQ2-TQ1-CTQ2-NP1 | Il Sistema mostra l'anteprima dell'attività (senza descrizione, con quesito a risposta aperta e senza policy selezionate) e, alla conferma del Docente, istanzia l'attività in stato non pubblicato salvandola con tutti i dati inseriti, rendendola visibile esclusivamente al Docente che l'ha creata, reindirizza alla dashboard generale dell'aula virtuale e mostra un messaggio di successo. |
| CT2-CD1-CO2-TL4-NQ2-TQ1-CTQ2-NP2 | Il Sistema mostra l'anteprima dell'attività (senza descrizione, con quesito a risposta aperta e con almeno una policy selezionata) e, alla conferma del Docente, istanzia l'attività in stato non pubblicato salvandola con tutti i dati inseriti, rendendola visibile esclusivamente al Docente che l'ha creata, reindirizza alla dashboard generale dell'aula virtuale e mostra un messaggio di successo. |
| CT2-CD2-CO2-TL4-NQ2-TQ1-CTQ2-NP1 | Il Sistema mostra l'anteprima dell'attività (comprensiva di descrizione, con quesito a risposta aperta e senza policy selezionate) e, alla conferma del Docente, istanzia l'attività in stato non pubblicato salvandola con tutti i dati inseriti, rendendola visibile esclusivamente al Docente che l'ha creata, reindirizza alla dashboard generale dell'aula virtuale e mostra un messaggio di successo. |
| CT2-CD2-CO2-TL4-NQ2-TQ1-CTQ2-NP2 | Il Sistema mostra l'anteprima dell'attività (comprensiva di descrizione, con quesito a risposta aperta e con almeno una policy selezionata) e, alla conferma del Docente, istanzia l'attività in stato non pubblicato salvandola con tutti i dati inseriti, rendendola visibile esclusivamente al Docente che l'ha creata, reindirizza alla dashboard generale dell'aula virtuale e mostra un messaggio di successo. |
| CT2-CD1-CO2-TL4-NQ2-TQ2-CTQ2-NRQ2-CRQ2-NP1 | Il Sistema mostra l'anteprima dell'attività (senza descrizione, con quesito a risposta multipla e senza policy selezionate) e, alla conferma del Docente, istanzia l'attività in stato non pubblicato salvandola con tutti i dati inseriti, rendendola visibile esclusivamente al Docente che l'ha creata, reindirizza alla dashboard generale dell'aula virtuale e mostra un messaggio di successo. |
| CT2-CD1-CO2-TL4-NQ2-TQ2-CTQ2-NRQ2-CRQ2-NP2 | Il Sistema mostra l'anteprima dell'attività (senza descrizione, con quesito a risposta multipla e con almeno una policy selezionata) e, alla conferma del Docente, istanzia l'attività in stato non pubblicato salvandola con tutti i dati inseriti, rendendola visibile esclusivamente al Docente che l'ha creata, reindirizza alla dashboard generale dell'aula virtuale e mostra un messaggio di successo. |
| CT2-CD2-CO2-TL4-NQ2-TQ2-CTQ2-NRQ2-CRQ2-NP1 | Il Sistema mostra l'anteprima dell'attività (comprensiva di descrizione, con quesito a risposta multipla e senza policy selezionate) e, alla conferma del Docente, istanzia l'attività in stato non pubblicato salvandola con tutti i dati inseriti, rendendola visibile esclusivamente al Docente che l'ha creata, reindirizza alla dashboard generale dell'aula virtuale e mostra un messaggio di successo. |
| CT2-CD2-CO2-TL4-NQ2-TQ2-CTQ2-NRQ2-CRQ2-NP2 | Il Sistema mostra l'anteprima dell'attività (comprensiva di descrizione, con quesito a risposta multipla e con almeno una policy selezionata) e, alla conferma del Docente, istanzia l'attività in stato non pubblicato salvandola con tutti i dati inseriti, rendendola visibile esclusivamente al Docente che l'ha creata, reindirizza alla dashboard generale dell'aula virtuale e mostra un messaggio di successo. |

## Test Case

### TEST CASE ID: TC_GDE_1.1

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_GDE_1.1 |
| TEST FRAME | CT1-CD1-CO2-TL4-NQ2-TQ1-CTQ2-NP1 |

#### Pre-condizione

Il Docente Massimo Corrado è autenticato nella piattaforma FILO e si trova nella dashboard dell'aula virtuale della classe 4ªD, pronto a creare una nuova attività.

#### Flusso di eventi

1. Massimo seleziona l'opzione per creare una nuova attività.
2. Nella sezione delle informazioni generali lascia vuoto il campo Titolo, lascia vuoto il campo opzionale Descrizione, inserisce nel campo Obiettivi didattici "Saper identificare agente ossidante e riducente" e nel campo Tempo limite "30" (minuti), quindi conferma l'inserimento.
3. Seleziona l'opzione per aggiungere un quesito a risposta aperta, inserisce come traccia "Spiega in poche parole cosa significa bilanciare una reazione chimica." e conferma il quesito.
4. Conferma il completamento dell'inserimento dei quesiti.
5. Nel catalogo delle policy educative non seleziona alcuna policy e clicca sul pulsante di conferma per procedere verso l'anteprima dell'attività.

#### Oracolo

Il Sistema rileva in fase di verifica della configurazione che il campo obbligatorio Titolo non è stato compilato, impedisce il proseguimento dell'operazione e segnala l'errore al Docente.

### TEST CASE ID: TC_GDE_1.2

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_GDE_1.2 |
| TEST FRAME | CT2-CD1-CO1-TL4-NQ2-TQ1-CTQ2-NP1 |

#### Pre-condizione

Il Docente Massimo Corrado è autenticato nella piattaforma FILO e si trova nella dashboard dell'aula virtuale della classe 4ªD, pronto a creare una nuova attività.

#### Flusso di eventi

1. Massimo seleziona l'opzione per creare una nuova attività.
2. Nella sezione delle informazioni generali inserisce nel campo Titolo "Bilanciamento Reazioni", lascia vuoto il campo opzionale Descrizione, lascia vuoto il campo Obiettivi didattici e inserisce nel campo Tempo limite "30" (minuti), quindi conferma l'inserimento.
3. Seleziona l'opzione per aggiungere un quesito a risposta aperta, inserisce come traccia "Spiega in poche parole cosa significa bilanciare una reazione chimica." e conferma il quesito.
4. Conferma il completamento dell'inserimento dei quesiti.
5. Nel catalogo delle policy educative non seleziona alcuna policy e clicca sul pulsante di conferma per procedere verso l'anteprima dell'attività.

#### Oracolo

Il Sistema rileva in fase di verifica della configurazione che il campo obbligatorio Obiettivi didattici non è stato compilato, impedisce il proseguimento dell'operazione e segnala l'errore al Docente.

### TEST CASE ID: TC_GDE_1.3

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_GDE_1.3 |
| TEST FRAME | CT2-CD1-CO2-TL1-NQ2-TQ1-CTQ2-NP1 |

#### Pre-condizione

Il Docente Massimo Corrado è autenticato nella piattaforma FILO e si trova nella dashboard dell'aula virtuale della classe 4ªD, pronto a creare una nuova attività.

#### Flusso di eventi

1. Massimo seleziona l'opzione per creare una nuova attività.
2. Nella sezione delle informazioni generali inserisce nel campo Titolo "Bilanciamento Reazioni", lascia vuoto il campo opzionale Descrizione, inserisce nel campo Obiettivi didattici "Saper identificare agente ossidante e riducente" e lascia vuoto il campo Tempo limite, quindi conferma l'inserimento.
3. Seleziona l'opzione per aggiungere un quesito a risposta aperta, inserisce come traccia "Spiega in poche parole cosa significa bilanciare una reazione chimica." e conferma il quesito.
4. Conferma il completamento dell'inserimento dei quesiti.
5. Nel catalogo delle policy educative non seleziona alcuna policy e clicca sul pulsante di conferma per procedere verso l'anteprima dell'attività.

#### Oracolo

Il Sistema rileva in fase di verifica della configurazione che il campo obbligatorio Tempo limite non è stato compilato, impedisce il proseguimento dell'operazione e segnala l'errore al Docente.

### TEST CASE ID: TC_GDE_1.4

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_GDE_1.4 |
| TEST FRAME | CT2-CD1-CO2-TL2-NQ2-TQ1-CTQ2-NP1 |

#### Pre-condizione

Il Docente Massimo Corrado è autenticato nella piattaforma FILO e si trova nella dashboard dell'aula virtuale della classe 4ªD, pronto a creare una nuova attività.

#### Flusso di eventi

1. Massimo seleziona l'opzione per creare una nuova attività.
2. Nella sezione delle informazioni generali inserisce nel campo Titolo "Bilanciamento Reazioni", lascia vuoto il campo opzionale Descrizione, inserisce nel campo Obiettivi didattici "Saper identificare agente ossidante e riducente" e inserisce nel campo Tempo limite il valore non numerico "trenta", quindi conferma l'inserimento.
3. Seleziona l'opzione per aggiungere un quesito a risposta aperta, inserisce come traccia "Spiega in poche parole cosa significa bilanciare una reazione chimica." e conferma il quesito.
4. Conferma il completamento dell'inserimento dei quesiti.
5. Nel catalogo delle policy educative non seleziona alcuna policy e clicca sul pulsante di conferma per procedere verso l'anteprima dell'attività.

#### Oracolo

Il Sistema rileva in fase di verifica della configurazione che il Tempo limite inserito non è un valore numerico, impedisce il proseguimento dell'operazione e segnala la violazione della regola di validazione.

### TEST CASE ID: TC_GDE_1.5

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_GDE_1.5 |
| TEST FRAME | CT2-CD1-CO2-TL3-NQ2-TQ1-CTQ2-NP1 |

#### Pre-condizione

Il Docente Massimo Corrado è autenticato nella piattaforma FILO e si trova nella dashboard dell'aula virtuale della classe 4ªD, pronto a creare una nuova attività.

#### Flusso di eventi

1. Massimo seleziona l'opzione per creare una nuova attività.
2. Nella sezione delle informazioni generali inserisce nel campo Titolo "Bilanciamento Reazioni", lascia vuoto il campo opzionale Descrizione, inserisce nel campo Obiettivi didattici "Saper identificare agente ossidante e riducente" e inserisce nel campo Tempo limite il valore non positivo "0", quindi conferma l'inserimento.
3. Seleziona l'opzione per aggiungere un quesito a risposta aperta, inserisce come traccia "Spiega in poche parole cosa significa bilanciare una reazione chimica." e conferma il quesito.
4. Conferma il completamento dell'inserimento dei quesiti.
5. Nel catalogo delle policy educative non seleziona alcuna policy e clicca sul pulsante di conferma per procedere verso l'anteprima dell'attività.

#### Oracolo

Il Sistema rileva in fase di verifica della configurazione che il Tempo limite inserito non è un valore positivo (≤ 0), impedisce il proseguimento dell'operazione e segnala la violazione della regola di validazione.

### TEST CASE ID: TC_GDE_1.6

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_GDE_1.6 |
| TEST FRAME | CT2-CD1-CO2-TL4-NQ1 |

#### Pre-condizione

Il Docente Massimo Corrado è autenticato nella piattaforma FILO e si trova nella dashboard dell'aula virtuale della classe 4ªD, pronto a creare una nuova attività.

#### Flusso di eventi

1. Massimo seleziona l'opzione per creare una nuova attività.
2. Nella sezione delle informazioni generali inserisce nel campo Titolo "Bilanciamento Reazioni", lascia vuoto il campo opzionale Descrizione, inserisce nel campo Obiettivi didattici "Saper identificare agente ossidante e riducente" e nel campo Tempo limite "30" (minuti), quindi conferma l'inserimento.
3. Nella sezione dedicata ai quesiti non aggiunge alcun quesito (numero di quesiti pari a 0) e clicca sul pulsante per confermare il completamento dell'inserimento dei quesiti.

#### Oracolo

Il Sistema rileva al termine dell'inserimento dei quesiti che l'attività non contiene alcun quesito, impedisce il proseguimento alla sezione delle policy e segnala al Docente la necessità di inserire almeno un quesito.

### TEST CASE ID: TC_GDE_1.7

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_GDE_1.7 |
| TEST FRAME | CT2-CD1-CO2-TL4-TQ1-CTQ1 |

#### Pre-condizione

Il Docente Massimo Corrado è autenticato nella piattaforma FILO e si trova nella dashboard dell'aula virtuale della classe 4ªD, pronto a creare una nuova attività.

#### Flusso di eventi

1. Massimo seleziona l'opzione per creare una nuova attività.
2. Nella sezione delle informazioni generali inserisce nel campo Titolo "Bilanciamento Reazioni", lascia vuoto il campo opzionale Descrizione, inserisce nel campo Obiettivi didattici "Saper identificare agente ossidante e riducente" e nel campo Tempo limite "30" (minuti), quindi conferma l'inserimento.
3. Seleziona l'opzione per aggiungere un quesito a risposta aperta.
4. Lascia vuoto il campo della traccia del quesito e clicca sul pulsante di conferma del quesito.

#### Oracolo

Il Sistema rileva alla conferma del quesito che la traccia del quesito non è stata compilata, impedisce la registrazione del quesito nella configurazione dell'attività e segnala l'errore al Docente.

### TEST CASE ID: TC_GDE_1.8

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_GDE_1.8 |
| TEST FRAME | CT2-CD1-CO2-TL4-TQ2-CTQ2-NRQ1-CRQ2 |

#### Pre-condizione

Il Docente Massimo Corrado è autenticato nella piattaforma FILO e si trova nella dashboard dell'aula virtuale della classe 4ªD, pronto a creare una nuova attività.

#### Flusso di eventi

1. Massimo seleziona l'opzione per creare una nuova attività.
2. Nella sezione delle informazioni generali inserisce nel campo Titolo "Fonti e pensiero critico", lascia vuoto il campo opzionale Descrizione, inserisce nel campo Obiettivi didattici "Valutare l'affidabilità delle fonti digitali" e nel campo Tempo limite "30" (minuti), quindi conferma l'inserimento.
3. Seleziona l'opzione per aggiungere un quesito a risposta multipla.
4. Inserisce nel campo traccia "Quale pratica aiuta a verificare una fonte?", seleziona l'opzione per eliminare una delle due risposte predefinite lasciando una sola opzione di risposta predisposta (risposte ≤ 1), la compila e clicca sul pulsante di conferma del quesito.

#### Oracolo

Il Sistema rileva alla conferma del quesito che il quesito a risposta multipla ha un numero di opzioni di risposta predisposte non valido (≤ 1, indipendentemente dalla loro compilazione), impedisce la registrazione del quesito e segnala il mancato rispetto del numero minimo di risposte.

### TEST CASE ID: TC_GDE_1.9

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_GDE_1.9 |
| TEST FRAME | CT2-CD1-CO2-TL4-TQ2-CTQ2-NRQ2-CRQ1 |

#### Pre-condizione

Il Docente Massimo Corrado è autenticato nella piattaforma FILO e si trova nella dashboard dell'aula virtuale della classe 4ªD, pronto a creare una nuova attività.

#### Flusso di eventi

1. Massimo seleziona l'opzione per creare una nuova attività.
2. Nella sezione delle informazioni generali inserisce nel campo Titolo "Fonti e pensiero critico", lascia vuoto il campo opzionale Descrizione, inserisce nel campo Obiettivi didattici "Valutare l'affidabilità delle fonti digitali" e nel campo Tempo limite "30" (minuti), quindi conferma l'inserimento.
3. Seleziona l'opzione per aggiungere un quesito a risposta multipla.
4. Inserisce nel campo traccia "Quale pratica aiuta a verificare una fonte?", compila la prima opzione di risposta con "Confrontarla con fonti indipendenti." ma lascia vuoto il campo della seconda opzione di risposta, quindi clicca sul pulsante di conferma del quesito.

#### Oracolo

Il Sistema rileva alla conferma del quesito che almeno un'opzione di risposta del quesito a risposta multipla non è stata compilata, impedisce la registrazione del quesito e segnala l'anomalia al Docente.

### TEST CASE ID: TC_GDE_1.10

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_GDE_1.10 |
| TEST FRAME | CT2-CD1-CO2-TL4-NQ2-TQ1-CTQ2-NP1 |

#### Pre-condizione

Il Docente Massimo Corrado è autenticato nella piattaforma FILO e si trova nella dashboard dell'aula virtuale della classe 4ªD, pronto a creare una nuova attività.

#### Flusso di eventi

1. Massimo seleziona l'opzione per creare una nuova attività.
2. Nella sezione delle informazioni generali inserisce nel campo Titolo "Bilanciamento Reazioni", lascia vuoto il campo opzionale Descrizione, inserisce nel campo Obiettivi didattici "Saper identificare agente ossidante e riducente" e nel campo Tempo limite "30" (minuti), quindi conferma l'inserimento.
3. Seleziona l'opzione per aggiungere un quesito a risposta aperta, inserisce come traccia "Spiega in poche parole cosa significa bilanciare una reazione chimica e quale legge fondamentale bisogna rispettare." e conferma il quesito.
4. Conferma il completamento dell'inserimento dei quesiti.
5. Nel catalogo delle policy educative non seleziona alcuna policy (policy = 0) e conferma la configurazione.
6. Esamina l'anteprima dell'attività mostrata dal Sistema e clicca sul pulsante per confermare il salvataggio.

#### Oracolo

Il Sistema mostra l'anteprima dell'attività (senza descrizione, con quesito a risposta aperta e senza policy selezionate) e, alla conferma del Docente, istanzia l'attività in stato non pubblicato salvandola con tutti i dati inseriti, rendendola visibile esclusivamente al Docente che l'ha creata, reindirizza alla dashboard generale dell'aula virtuale e mostra un messaggio di successo.

### TEST CASE ID: TC_GDE_1.11

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_GDE_1.11 |
| TEST FRAME | CT2-CD1-CO2-TL4-NQ2-TQ1-CTQ2-NP2 |

#### Pre-condizione

Il Docente Massimo Corrado è autenticato nella piattaforma FILO e si trova nella dashboard dell'aula virtuale della classe 4ªD, pronto a creare una nuova attività.

#### Flusso di eventi

1. Massimo seleziona l'opzione per creare una nuova attività.
2. Nella sezione delle informazioni generali inserisce nel campo Titolo "Bilanciamento Reazioni", lascia vuoto il campo opzionale Descrizione, inserisce nel campo Obiettivi didattici "Saper identificare agente ossidante e riducente" e nel campo Tempo limite "30" (minuti), quindi conferma l'inserimento.
3. Seleziona l'opzione per aggiungere un quesito a risposta aperta, inserisce come traccia "Spiega in poche parole cosa significa bilanciare una reazione chimica e quale legge fondamentale bisogna rispettare." e conferma il quesito.
4. Conferma il completamento dell'inserimento dei quesiti.
5. Nel catalogo delle policy educative seleziona la policy "Riosservazione del Problema" (policy ≥ 1) e conferma la configurazione.
6. Esamina l'anteprima dell'attività mostrata dal Sistema e clicca sul pulsante per confermare il salvataggio.

#### Oracolo

Il Sistema mostra l'anteprima dell'attività (senza descrizione, con quesito a risposta aperta e con almeno una policy selezionata) e, alla conferma del Docente, istanzia l'attività in stato non pubblicato salvandola con tutti i dati inseriti, rendendola visibile esclusivamente al Docente che l'ha creata, reindirizza alla dashboard generale dell'aula virtuale e mostra un messaggio di successo.

### TEST CASE ID: TC_GDE_1.12

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_GDE_1.12 |
| TEST FRAME | CT2-CD2-CO2-TL4-NQ2-TQ1-CTQ2-NP1 |

#### Pre-condizione

Il Docente Massimo Corrado è autenticato nella piattaforma FILO e si trova nella dashboard dell'aula virtuale della classe 4ªD, pronto a creare una nuova attività.

#### Flusso di eventi

1. Massimo seleziona l'opzione per creare una nuova attività.
2. Nella sezione delle informazioni generali inserisce nel campo Titolo "Bilanciamento Reazioni", nel campo Descrizione "Esercizi sulle reazioni di ossidoriduzione", nel campo Obiettivi didattici "Saper identificare agente ossidante e riducente" e nel campo Tempo limite "30" (minuti), quindi conferma l'inserimento.
3. Seleziona l'opzione per aggiungere un quesito a risposta aperta, inserisce come traccia "Spiega in poche parole cosa significa bilanciare una reazione chimica e quale legge fondamentale bisogna rispettare." e conferma il quesito.
4. Conferma il completamento dell'inserimento dei quesiti.
5. Nel catalogo delle policy educative non seleziona alcuna policy (policy = 0) e conferma la configurazione.
6. Esamina l'anteprima dell'attività mostrata dal Sistema e clicca sul pulsante per confermare il salvataggio.

#### Oracolo

Il Sistema mostra l'anteprima dell'attività (comprensiva di descrizione, con quesito a risposta aperta e senza policy selezionate) e, alla conferma del Docente, istanzia l'attività in stato non pubblicato salvandola con tutti i dati inseriti, rendendola visibile esclusivamente al Docente che l'ha creata, reindirizza alla dashboard generale dell'aula virtuale e mostra un messaggio di successo.

### TEST CASE ID: TC_GDE_1.13

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_GDE_1.13 |
| TEST FRAME | CT2-CD2-CO2-TL4-NQ2-TQ1-CTQ2-NP2 |

#### Pre-condizione

Il Docente Massimo Corrado è autenticato nella piattaforma FILO e si trova nella dashboard dell'aula virtuale della classe 4ªD, pronto a creare una nuova attività.

#### Flusso di eventi

1. Massimo seleziona l'opzione per creare una nuova attività.
2. Nella sezione delle informazioni generali inserisce nel campo Titolo "Bilanciamento Reazioni", nel campo Descrizione "Esercizi sulle reazioni di ossidoriduzione", nel campo Obiettivi didattici "Saper identificare agente ossidante e riducente" e nel campo Tempo limite "30" (minuti), quindi conferma l'inserimento.
3. Seleziona l'opzione per aggiungere un quesito a risposta aperta, inserisce come traccia "Spiega in poche parole cosa significa bilanciare una reazione chimica e quale legge fondamentale bisogna rispettare." e conferma il quesito.
4. Conferma il completamento dell'inserimento dei quesiti.
5. Nel catalogo delle policy educative seleziona le policy "Riosservazione del Problema" e "Validazione Pedagogica" (policy ≥ 1) e conferma la configurazione.
6. Esamina l'anteprima dell'attività mostrata dal Sistema e clicca sul pulsante per confermare il salvataggio.

#### Oracolo

Il Sistema mostra l'anteprima dell'attività (comprensiva di descrizione, con quesito a risposta aperta e con almeno una policy selezionata) e, alla conferma del Docente, istanzia l'attività in stato non pubblicato salvandola con tutti i dati inseriti, rendendola visibile esclusivamente al Docente che l'ha creata, reindirizza alla dashboard generale dell'aula virtuale e mostra un messaggio di successo.

### TEST CASE ID: TC_GDE_1.14

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_GDE_1.14 |
| TEST FRAME | CT2-CD1-CO2-TL4-NQ2-TQ2-CTQ2-NRQ2-CRQ2-NP1 |

#### Pre-condizione

Il Docente Massimo Corrado è autenticato nella piattaforma FILO e si trova nella dashboard dell'aula virtuale della classe 4ªD, pronto a creare una nuova attività.

#### Flusso di eventi

1. Massimo seleziona l'opzione per creare una nuova attività.
2. Nella sezione delle informazioni generali inserisce nel campo Titolo "Fonti e pensiero critico", lascia vuoto il campo opzionale Descrizione, inserisce nel campo Obiettivi didattici "Valutare l'affidabilità delle fonti digitali" e nel campo Tempo limite "30" (minuti), quindi conferma l'inserimento.
3. Seleziona l'opzione per aggiungere un quesito a risposta multipla.
4. Inserisce nel campo traccia "Quale pratica aiuta a verificare una fonte?", compila le due opzioni di risposta con "Confrontarla con fonti indipendenti." e "Fidarsi del primo risultato." e conferma il quesito.
5. Conferma il completamento dell'inserimento dei quesiti.
6. Nel catalogo delle policy educative non seleziona alcuna policy (policy = 0) e conferma la configurazione.
7. Esamina l'anteprima dell'attività mostrata dal Sistema e clicca sul pulsante per confermare il salvataggio.

#### Oracolo

Il Sistema mostra l'anteprima dell'attività (senza descrizione, con quesito a risposta multipla e senza policy selezionate) e, alla conferma del Docente, istanzia l'attività in stato non pubblicato salvandola con tutti i dati inseriti, rendendola visibile esclusivamente al Docente che l'ha creata, reindirizza alla dashboard generale dell'aula virtuale e mostra un messaggio di successo.

### TEST CASE ID: TC_GDE_1.15

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_GDE_1.15 |
| TEST FRAME | CT2-CD1-CO2-TL4-NQ2-TQ2-CTQ2-NRQ2-CRQ2-NP2 |

#### Pre-condizione

Il Docente Massimo Corrado è autenticato nella piattaforma FILO e si trova nella dashboard dell'aula virtuale della classe 4ªD, pronto a creare una nuova attività.

#### Flusso di eventi

1. Massimo seleziona l'opzione per creare una nuova attività.
2. Nella sezione delle informazioni generali inserisce nel campo Titolo "Fonti e pensiero critico", lascia vuoto il campo opzionale Descrizione, inserisce nel campo Obiettivi didattici "Valutare l'affidabilità delle fonti digitali" e nel campo Tempo limite "30" (minuti), quindi conferma l'inserimento.
3. Seleziona l'opzione per aggiungere un quesito a risposta multipla.
4. Inserisce nel campo traccia "Quale pratica aiuta a verificare una fonte?", compila le due opzioni di risposta con "Confrontarla con fonti indipendenti." e "Fidarsi del primo risultato." e conferma il quesito.
5. Conferma il completamento dell'inserimento dei quesiti.
6. Nel catalogo delle policy educative seleziona la policy "Ruoli Vincolati" (policy ≥ 1) e conferma la configurazione.
7. Esamina l'anteprima dell'attività mostrata dal Sistema e clicca sul pulsante per confermare il salvataggio.

#### Oracolo

Il Sistema mostra l'anteprima dell'attività (senza descrizione, con quesito a risposta multipla e con almeno una policy selezionata) e, alla conferma del Docente, istanzia l'attività in stato non pubblicato salvandola con tutti i dati inseriti, rendendola visibile esclusivamente al Docente che l'ha creata, reindirizza alla dashboard generale dell'aula virtuale e mostra un messaggio di successo.

### TEST CASE ID: TC_GDE_1.16

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_GDE_1.16 |
| TEST FRAME | CT2-CD2-CO2-TL4-NQ2-TQ2-CTQ2-NRQ2-CRQ2-NP1 |

#### Pre-condizione

Il Docente Massimo Corrado è autenticato nella piattaforma FILO e si trova nella dashboard dell'aula virtuale della classe 4ªD, pronto a creare una nuova attività.

#### Flusso di eventi

1. Massimo seleziona l'opzione per creare una nuova attività.
2. Nella sezione delle informazioni generali inserisce nel campo Titolo "Fonti e pensiero critico", nel campo Descrizione "Esercitazione sull'analisi critica delle fonti online", nel campo Obiettivi didattici "Valutare l'affidabilità delle fonti digitali" e nel campo Tempo limite "30" (minuti), quindi conferma l'inserimento.
3. Seleziona l'opzione per aggiungere un quesito a risposta multipla.
4. Inserisce nel campo traccia "Quale pratica aiuta a verificare una fonte?", compila le due opzioni di risposta con "Confrontarla con fonti indipendenti." e "Fidarsi del primo risultato." e conferma il quesito.
5. Conferma il completamento dell'inserimento dei quesiti.
6. Nel catalogo delle policy educative non seleziona alcuna policy (policy = 0) e conferma la configurazione.
7. Esamina l'anteprima dell'attività mostrata dal Sistema e clicca sul pulsante per confermare il salvataggio.

#### Oracolo

Il Sistema mostra l'anteprima dell'attività (comprensiva di descrizione, con quesito a risposta multipla e senza policy selezionate) e, alla conferma del Docente, istanzia l'attività in stato non pubblicato salvandola con tutti i dati inseriti, rendendola visibile esclusivamente al Docente che l'ha creata, reindirizza alla dashboard generale dell'aula virtuale e mostra un messaggio di successo.

### TEST CASE ID: TC_GDE_1.17

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_GDE_1.17 |
| TEST FRAME | CT2-CD2-CO2-TL4-NQ2-TQ2-CTQ2-NRQ2-CRQ2-NP2 |

#### Pre-condizione

Il Docente Massimo Corrado è autenticato nella piattaforma FILO e si trova nella dashboard dell'aula virtuale della classe 4ªD, pronto a creare una nuova attività.

#### Flusso di eventi

1. Massimo seleziona l'opzione per creare una nuova attività.
2. Nella sezione delle informazioni generali inserisce nel campo Titolo "Fonti e pensiero critico", nel campo Descrizione "Esercitazione sull'analisi critica delle fonti online", nel campo Obiettivi didattici "Valutare l'affidabilità delle fonti digitali" e nel campo Tempo limite "30" (minuti), quindi conferma l'inserimento.
3. Seleziona l'opzione per aggiungere un quesito a risposta multipla.
4. Inserisce nel campo traccia "Quale pratica aiuta a verificare una fonte?", compila le due opzioni di risposta con "Confrontarla con fonti indipendenti." e "Fidarsi del primo risultato." e conferma il quesito.
5. Conferma il completamento dell'inserimento dei quesiti.
6. Nel catalogo delle policy educative seleziona le policy "Riosservazione del Problema", "Validazione Pedagogica" e "Ruoli Vincolati" (policy ≥ 1) e conferma la configurazione.
7. Esamina l'anteprima dell'attività mostrata dal Sistema e clicca sul pulsante per confermare il salvataggio.

#### Oracolo

Il Sistema mostra l'anteprima dell'attività (comprensiva di descrizione, con quesito a risposta multipla e con almeno una policy selezionata) e, alla conferma del Docente, istanzia l'attività in stato non pubblicato salvandola con tutti i dati inseriti, rendendola visibile esclusivamente al Docente che l'ha creata, reindirizza alla dashboard generale dell'aula virtuale e mostra un messaggio di successo.

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_TCS.pdf
- Versione documento: 1.2
- Sezione/pagine: 2.2.1/ 79-94
- Data della conversione: 2026-12-07
- Revisore della conversione: ES