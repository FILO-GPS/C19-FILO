
# Workflow di implementazione — FILO

## Principi e responsabilità — prima release

YouTrack è la fonte per assegnazioni, priorità, scadenze, stato e tempo. I PM definiscono scope, dipendenze e governance.

Per gli UC con CP esistente, l'autore UC/CP è TST, distinto dall'IMP.

IMP realizza tutti i layer pertinenti (frontend, API, control/model, storage specifico), eccetto GIP, per il quale è prevista una suddivisione tra backend ed extension.

TST realizza gli Unit Test derivati dalla CP e dai test case esistenti.

I task tecnici o relativi a funzionalità senza CP hanno criteri di verifica espliciti e non richiedono nuove CP.

Nessun nuovo test di integrazione o di sistema è richiesto per la prima release. Mantenere lo smoke test infrastrutturale del database già presente.

L'utilizzo degli agenti è facoltativo. Gli agenti non eseguono operazioni Git di scrittura.

## Avvio e allineamento tecnico

### PRE-01 — Preparazione degli artefatti

Caricare e verificare gli artefatti approvati secondo `docs/README.md`.

Non modificare autonomamente requisiti, modelli o risultati attesi durante la conversione.

### PRE-02 — Allineamento tecnico

Concordare gli aspetti necessari allo sviluppo concorrente:

- Responsabili delle componenti e dei servizi condivisi.
- Schema dati, associazioni e principali vincoli.
- Interfacce tra sottosistemi.
- Dati scambiati tra le componenti.
- Modalità di comunicazione tra frontend, backend ed extension.
- Principali esigenze di testabilità.
- Responsabilità sui file e sulle configurazioni condivise.

Riutilizzare le informazioni già presenti negli artefatti approvati.

Documentare le decisioni aggiuntive nei task YouTrack oppure, quando rilevanti per più funzionalità, in `docs/contratti/`.

Vedere [interfacce software condivise](contratti/README.md).

Non è necessario definire durante PRE-02 tutte le firme dei metodi delle singole funzionalità.

### PRE-03 — Model, DB e Storage di base

Realizzare schema Prisma, migrazioni, seed e componenti di persistenza condivise, secondo gli artefatti e le decisioni approvate.

Il responsabile dello schema coordina le eventuali modifiche successive.

I singoli IMP realizzano le operazioni di persistenza specifiche delle funzionalità assegnate.

Non duplicare servizi condivisi né modificare unilateralmente lo schema dati.

## Task e pianificazione

I PM definiscono per ogni task:

- ID e obiettivo.
- RF/RNF/UC pertinenti.
- Percorsi e versioni degli artefatti.
- Ambito autorizzato ed esclusioni.
- Dipendenze.
- Criteri di completamento.
- Frame e test case pertinenti, ove previsti.
- Assegnatario e reviewer.

Ogni TM propone un piano manualmente o mediante Cline Plan, ne verifica la correttezza, lo approva e lo registra nel proprio task YouTrack.

Durante il planning della funzionalità, i TM interessati concordano le interfacce specifiche, le unità software da verificare e le dipendenze da isolare nei test.

Il tester pianifica sulla base delle specifiche, degli oracoli approvati e delle interfacce concordate, senza consultare i corpi delle unità oggetto di verifica.

Cambi significativi di ambito, architettura, dipendenze, modelli, schema dati o interfacce condivise richiedono approvazione dei PM.

Plan e Act dell'IMP possono condividere la stessa sessione. Tester e revisore utilizzano sessioni indipendenti.

## Gestione delle dipendenze

IMP e TST procedono in parallelo dopo il soddisfacimento dei rispettivi prerequisiti.

Non subordinare l'avvio della scrittura dei test al completamento dell'implementazione applicativa.

L'esecuzione effettiva dei test richiede invece la disponibilità delle unità software reali.

In YouTrack:

- `parent for` / `subtask of`: decomposizione del lavoro.
- `depends on`: precedenza temporale tra attività.
- `relates to`: coordinamento e correlazione tra attività che possono procedere concorrentemente.

Una dipendenza tecnica tra componenti non implica necessariamente una precedenza temporale tra i relativi task.

Se una dipendenza non è ancora disponibile:

- Concordare l'interfaccia necessaria.
- Procedere con le parti non bloccate.
- Utilizzare mock o stub per isolare le dipendenze durante lo Unit Testing.
- Segnalare tempestivamente eventuali impedimenti effettivi.

Non consegnare mock o implementazioni fittizie come sostituti delle funzionalità applicative richieste.

Prima del merge finale devono essere disponibili le dipendenze applicative necessarie alla funzionalità inclusa nel perimetro concordato.

I PM coordinano l'ordine di integrazione dei branch funzionali e risolvono eventuali dipendenze circolari attraverso una revisione delle responsabilità, delle interfacce o della pianificazione.

## Branch e PR — UC con IMP/TST

### 1. Creazione del branch funzionale

Usare gli ID reali YouTrack, non gli alias del catalogo.

Il coordinatore IMP, individuato dai PM e indicato nel task padre su YouTrack, crea e pubblica il branch funzionale a partire da main aggiornato.

Verificare che il working tree sia pulito prima di cambiare branch.

```bash
git status
git switch main
git pull --ff-only origin main
git switch -c feature/ID-PADRE-slug
git push -u origin feature/ID-PADRE-slug
```

### 2. Creazione dei branch operativi

Ogni autore, incluso il coordinatore, crea il proprio branch di contributo a partire dal riferimento funzionale comune.

```bash
git fetch origin
git switch --no-track -c feature/ID-TASK-slug origin/feature/ID-PADRE-slug
```

Per il contributo TST è possibile adottare il prefisso `test/`, mantenendo l'ID del task.

Ciascun TM lavora sul proprio branch, evitando modifiche ai file di competenza altrui non concordate.

### 3. Sviluppo concorrente

IMP realizza il codice applicativo previsto nel task e corregge i relativi difetti.

TST realizza i test in `tests/unit/` e le fixture, i mock e gli stub autorizzati.

Il TST:

- Utilizza la CP, i test frame e i test case approvati.
- Individua le unità software effettivamente verificabili.
- Utilizza le interfacce concordate.
- Non consulta i corpi delle unità o la chat IMP durante la progettazione e la scrittura iniziale dei test.
- Versiona i test e gli attesi iniziali mediante commit e push prima di consultare i corpi o revisionare il contributo IMP.
- Garantisce la tracciabilità tra frame, test case, unità, test ed esiti.

Se le unità non sono ancora disponibili, il TST può scrivere i test a partire dalle interfacce concordate.

Distinguere:

- PASS: comportamento verificato conforme all'atteso.
- FAIL: comportamento verificato non conforme all'atteso.
- NOT RUN: test non ancora eseguito.
- BLOCKED: esecuzione impedita da una condizione tecnica, da motivare.

L'assenza del modulo da verificare non costituisce un FAIL funzionale.

Non è obbligatorio ottenere un RED prima dell'implementazione.

### 4. Pull Request di contributo

Effettuare personalmente commit e push con riferimento all'ID del task.

Aprire la Pull Request verso il branch funzionale:

- Base: `feature/ID-PADRE-slug`
- Compare: branch operativo IMP o TST.

Non aprire le PR di contributo direttamente verso main.

È possibile utilizzare Draft PR durante lo sviluppo.

Il TST revisiona il contributo IMP dopo avere versionato i test e gli attesi iniziali.

L'IMP revisiona il contributo TST.

Eventuali revisioni agentiche vengono effettuate in sessioni indipendenti.

Per GIP, individuare esplicitamente le coppie IMP/TST relative a backend ed extension, evitando duplicazioni non necessarie dei test frame.

Nessuno approva il proprio contributo.

Registrare i rilievi, le verifiche effettuate e i riferimenti alle PR.

### 5. Raccolta dei contributi

Il coordinatore integra nel branch funzionale i contributi che hanno superato la review incrociata.

Normalmente integra prima il codice applicativo e successivamente i test già sviluppati in maniera indipendente.

Le PR intermedie non sono soggette al gate CI previsto per main.

Dichiarare pertanto i controlli realmente eseguiti e motivare quelli non ancora eseguibili.

Il coordinatore non approva il proprio contributo, ma può integrarlo dopo la review positiva di un altro TM.

Preferire merge commit per le PR di contributo, quando disponibili, e mantenere i branch operativi fino al merge finale.

Non effettuare modifiche applicative o di testing direttamente sul branch funzionale.

### 6. Esecuzione dei test e correzioni

Il TST esegue i test sulle unità reali dopo che i contributi necessari sono stati raccolti.

È possibile eseguire le verifiche:

- Sul branch funzionale aggiornato in una copia locale.
- Sul proprio branch operativo sincronizzato con il branch funzionale.

Esempio di sincronizzazione del branch operativo:

```bash
git status
git fetch origin
git merge origin/feature/ID-PADRE-slug
```

Effettuare la sincronizzazione con working tree pulito.

Eseguire:

```bash
npm test
```

Registrare gli esiti, il mapping dei test e il commit verificato.

In caso di fallimento:

- IMP corregge i difetti del codice applicativo.
- TST corregge eventuali difetti tecnici dei test.
- Eventuali modifiche agli oracoli o alle specifiche richiedono motivazione e approvazione dei PM.

Non modificare gli attesi per adattarli al comportamento osservato.

Le correzioni devono confluire nel branch funzionale attraverso nuove PR di contributo e le relative review.

Se è stato utilizzato squash merge per integrare un contributo, creare un nuovo branch di correzione a partire dal branch funzionale aggiornato, evitando di riproporre modifiche già integrate.

In caso di conflitti, coordinarsi con gli autori interessati. Non effettuare force push.

Ripetere le verifiche dopo le correzioni.

### 7. Pull Request finale verso main

Il coordinatore, dopo avere raccolto i contributi, aggiorna il branch funzionale rispetto a main.

```bash
git status
git fetch origin
git switch feature/ID-PADRE-slug
git pull --ff-only origin feature/ID-PADRE-slug
git merge origin/main
```

Risolvere eventuali conflitti in accordo con gli autori delle componenti interessate.

Se l'aggiornamento introduce modifiche rilevanti per la funzionalità, ripetere le review pertinenti.

Il coordinatore pubblica il branch funzionale aggiornato:

```bash
git push origin feature/ID-PADRE-slug
```

Il TST aggiorna la propria copia locale del branch funzionale:

```bash
git switch feature/ID-PADRE-slug
git pull --ff-only origin feature/ID-PADRE-slug
npm test
```

Se il branch funzionale non è ancora presente in locale, crearlo a partire dal corrispondente riferimento remoto.

Il TST registra gli esiti con riferimento al commit verificato. Il TST e il coordinatore devono effettuare le verifiche finali sullo stesso commit.

Il coordinatore esegue:

```bash
npm run verify
```

Il comando comprende anche lo smoke test infrastrutturale del database e richiede l'ambiente di test configurato.

Dopo il superamento delle verifiche, aprire la PR finale:

- Base: `main`
- Compare: `feature/ID-PADRE-slug`

La PR deve contenere il codice applicativo e i relativi Unit Test pertinenti.

Referenziare:

- Task padre e task figli.
- PR di contributo e relative review.
- Artefatti e versioni pertinenti.
- Evidenze del testing e commit verificato.
- Esiti delle verifiche locali.
- Eventuali limitazioni o variazioni approvate.

Non duplicare informazioni già disponibili nei task YouTrack o nelle PR di contributo: utilizzare riferimenti univoci.

Un PM diverso dall'autore approva e integra la PR solo dopo:

- Superamento del check `FILO checks`.
- Verifica della presenza dei contributi e dei test previsti.
- Risoluzione delle conversazioni.
- Aggiornamento del branch secondo le protezioni di main.
- Disponibilità delle dipendenze applicative necessarie.
- Verifica delle evidenze e della tracciabilità.

Eventuali frame non riconducibili allo Unit Testing devono essere segnalati ai PM e non dichiarati coperti.

Se mancano contributi o verifiche richieste dal perimetro concordato, non integrare la funzionalità salvo revisione esplicita e motivata del perimetro da parte dei PM, nel rispetto delle protezioni di main.

### 8. Chiusura dei task e rimozione dei branch

I TM aggiornano lo stato dei rispettivi task durante lo svolgimento delle attività.

Dopo l'integrazione nel branch funzionale, i contributi rimangono in attesa di integrazione finale.

Chiudere i task figli e il task padre dello UC soltanto dopo il merge finale in main.

Aggiornare la matrice di tracciabilità e registrare i collegamenti alle PR.

Eliminare i branch integrati dopo avere verificato la presenza dei relativi contributi in main.

Non forzare l'eliminazione di branch squashati senza avere accertato l'effettiva integrazione delle modifiche.

Il merge attesta il completamento delle verifiche previste dal workflow, non la validazione dell'intero sistema.

## Task autonomi — preparazione, DB e funzionalità senza CP

Per attività che modificano la repository:

- Branch dedicato a partire da main.
- Piano e criteri tecnici espliciti.
- Implementazione e verifiche pertinenti.
- Review umana.
- PR diretta verso main.
- CI verde, approvazione e merge PM.

Utilizzare `chore/<id>-<slug>`, `feature/<id>-<slug>` o `fix/<id>-<slug>` secondo la natura del task.

Per attività collettive non di codice, registrare decisioni ed evidenze nel task YouTrack. Se sono necessarie modifiche alla repository, individuare un referente per la relativa PR.

Non inventare UC, Category Partition o test frame.

Eventuali Unit Test aggiuntivi possono essere concordati senza introdurre necessariamente un task TST autonomo.

Nessuna operazione Git di scrittura da parte degli agenti.

## Prompt operativi Cline

Installare Cline, aprire la root del clone, scegliere un modello Gemini effettivamente disponibile e utilizzare la propria chiave personale.

Abilitare le regole `AGENTS.md` e `.clinerules/workflow.md`.

Auto-approve:

- None di default.
- Solo Read files può essere attivato previo accordo PM per pianificatore IMP, implementatore e revisore, in workspace non sensibile.
- Per TST, anche durante Plan, mantenere sempre None.
- Edit, Execute commands, Fetch web content e MCP sempre disattivati.
- Approvare singolarmente le operazioni pertinenti.

Se Approve/Reject appare senza descrizione, non autorizzare. Utilizzare Developer: Reload Window e Resume Task.

I file in `agents/` sono istruzioni di ruolo da richiamare esplicitamente nel prompt, non modalità native di Cline.

Utilizzare Plan per pianificatore e revisore; Act per implementatore e tester, nel rispetto del piano o dell'ambito approvato.

### Pianificatore — Plan

«Leggi AGENTS.md e agents/pianificatore.md.
Task: [testo e riferimenti].
Specifica: [artefatti pertinenti].
Proponi il piano senza modificare file.
Attendi l'approvazione.»

### Implementatore — Act

«Leggi AGENTS.md e agents/implementatore.md.
Piano approvato: [piano].
Implementa esclusivamente le componenti comprese nell'ambito autorizzato.
Riporta modifiche, verifiche ed eventuali criticità.»

### Tester — sessione indipendente, Act

«Leggi AGENTS.md e agents/tester.md.
Specifiche: [UC, CP, test case, oracoli e interfacce concordate].
Implementa gli Unit Test assegnati senza consultare i corpi delle unità oggetto di verifica o la chat IMP.
Traccia unità, oracoli, test ed esiti.
Non modificare il codice applicativo.»

### Revisore — sessione indipendente, Plan

«Leggi AGENTS.md e agents/revisore.md.
Task e specifiche: [riferimenti].
Ambito della review: [contributo da revisionare].
Diff: [riferimento o contenuto autorizzato].
Restituisci i rilievi senza modificare file.»

Non consegnare segreti o documenti contenenti dati personali al modello.

`.clineignore` riduce il rischio di letture accidentali ma non costituisce una sandbox.

Verificare ogni comando. Non concedere autorizzazioni di scrittura Git né accesso a servizi esterni non necessari.

Concordare un limite ragionevole di tempo e, se applicabile, costo per il task assistito.

Dopo tre tentativi sullo stesso problema, oppure al raggiungimento del limite concordato, interrompere il ciclo agentico e intervenire manualmente.

Nessuna spesa senza autorizzazione.

## Definition of Done

### Contributo IMP

- Piano approvato.
- Ambito e artefatti rispettati.
- Codice applicativo previsto implementato.
- Verifiche locali pertinenti eseguite.
- Review incrociata completata.
- Difetti applicativi risolti.
- Contributo raccolto nel branch funzionale.

### Contributo TST

- Test frame e test case esistenti recepiti.
- Unità software da verificare individuate.
- Test e oracoli iniziali versionati indipendentemente.
- Unit Test implementati e dipendenze isolate.
- Tracciabilità ed esiti documentati.
- Eventuali limitazioni segnalate ai PM.
- Review incrociata completata.
- Contributo raccolto nel branch funzionale.
- Test pertinenti eseguiti sulle unità reali.

### UC padre

- Tutti i contributi previsti presenti e revisionati.
- Test pertinenti superati.
- Evidenze di testing aggiornate rispetto al codice da integrare.
- PR finale contenente codice applicativo e test.
- CI verde.
- Approvazione e merge PM.
- Task figli e padre chiusi dopo il merge finale.

### Task autonomo

- Criteri tecnici soddisfatti.
- Verifiche pertinenti documentate.
- PR, CI, review e merge se il task modifica la repository.
- YouTrack aggiornato.

### Criteri comuni

Ogni autore comprende e sa spiegare le proprie modifiche.

Gli artefatti sono aggiornati in presenza di variazioni autorizzate.

Nessuna dipendenza o credenziale non autorizzata.

Fonti, eventuale riuso e assistenza IA dichiarati.

Evidenze attribuibili ai singoli TM.

Vedere [governance](governance.md).

## Monitoraggio PM

Monitorare, attraverso YouTrack e i riferimenti alle PR:

- Utilizzo degli agenti e tentativi.
- PR approvate al primo giro.
- Giri di revisione.
- Test case e frame coperti a livello unitario.
- Primo esito CI.
- Difetti rilevati dopo il merge.
- Modifiche ai modelli.

Distinguere copertura completa, parziale e fuori livello unitario.

Gli indicatori servono a migliorare il processo e non costituiscono punteggi personali.

Le label GitHub `task-agente`, `fase:piano`, `fase:implementazione` e `fase:test` sono facoltative e non attivano automaticamente alcun LLM.
