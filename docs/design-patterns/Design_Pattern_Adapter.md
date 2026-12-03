# Design Pattern — Sottosistema Browser Extension

**Specifica progettuale del pattern strutturale Adapter per la Prima Release del Sistema FILO**

| Attributo | Specifica |
| :--- | :--- |
| **Nome Pattern** | Adapter (Wrapper) |
| **Categoria GoF** | Strutturale (Object Adapter — composizione e delega) |
| **Sottosistema Target** | Browser Extension (Interface Layer) — Prima Release (ChatGPT Web) |
| **Design Goals** | `DG_3` (Fault Tolerance), `DG_5` (Modificabilità), `DG_7` (Tempi di risposta) |
| **Requisiti Funzionali** | `RF_GIP_002`, `RF_GIP_003`, `RF_GIP_004`, `RF_GIP_005`, `RF_GIP_006`, `RF_GIP_007`, `RF_GIP_008` |
| **Requisiti Non Funzionali** | `RNF_002`, `RNF_006`, `RNF_008`, `RNF_011`, `RNF_012`, `RNF_013`, `RNF_015` |

---

## 1. Nome e scopo

- **Nome e classificazione:** Adapter (Wrapper) — Design Pattern Strutturale.
- **Scopo:** Adattare l’interfaccia web della piattaforma di AI generativa esterna (ChatGPT Web nella prima release) all’interfaccia attesa dal controller della Browser Extension di FILO, consentendo la collaborazione tra componenti con interfacce incompatibili. L’applicazione del pattern permette di disaccoppiare il controller dai dettagli specifici della piattaforma esterna, facilitando la manutenzione dell’estensione e la futura integrazione di ulteriori servizi di AI generativa.

### Riferimenti
- **System Design Document:** AV, FV, CV, ES, AE, ARu
- **Requirements Analysis Document:** AV, FV, CV, ES, AE, ARu

---

## 2. Problema, motivazione e applicabilità

### Problema progettuale
Il nucleo operativo del Sistema FILO risiede nel monitoraggio contestuale e non bloccante delle interazioni degli studenti con i servizi esterni di AI generativa durante lo svolgimento delle attività didattiche, come definito dal caso d'uso `UC_GIP_1`. Come delineato nell'architettura del Sistema, tale responsabilità è affidata lato client al sottosistema **Browser Extension**, il quale deve operare direttamente all'interno della pagina web della piattaforma GenAI target (ChatGPT Web nella prima release) attraverso le seguenti operazioni:

- riconoscere il servizio attivo e intercettare gli eventi del Document Object Model (DOM) relativi alla digitazione e all'invio del prompt prima che la richiesta venga inoltrata ai server della GenAI, in conformità a `RF_GIP_002` e `RNF_013`;
- sospendere temporaneamente la trasmissione dei dati verso la GenAI per consentire al back-end di effettuare la verifica di conformità del prompt e, soltanto in caso di esito negativo della verifica rispetto alle policy educative configurate dal docente, mostrare l’overlay visivo non bloccante dell’alert socratico, coerentemente con `UC_GIP_1`, `RF_GIP_004` e `RNF_002`;
- intervenire nuovamente sul DOM della pagina ospite per gestire i quattro esiti previsti dai flussi di `UC_GIP_1` senza bloccare la risposta dell’AI (`RF_GIP_007`): sostituire il testo originale con il suggerimento socratico accettato dallo studente ed eseguire automaticamente l’invio del nuovo prompt senza richiedere ulteriori azioni manuali (`RF_GIP_005`), sbloccare la trasmissione della richiesta originale in caso di prompt conforme alle policy (`RF_GIP_003`), rifiuto dell’alert (`RF_GIP_006`), oppure ripristinare l’ascolto in caso di riformulazione manuale (`RF_GIP_008`).

La piattaforma di AI generativa target (ChatGPT Web) è tuttavia un'applicazione web commerciale di terze parti, preesistente, esterna al perimetro di sviluppo di FILO e non modificabile. Essa espone una propria struttura gerarchica del DOM, selettori proprietari per il campo di immissione testo e il pulsante di invio, nonché meccanismi interni di gestione degli eventi client-side incompatibili con l'interfaccia astratta attesa dal controller dell'estensione. Accoppiare direttamente la logica dell'estensione alle specificità strutturali del DOM esterno renderebbe il modulo rigido, complesso da manutenere ed esposto a malfunzionamenti a ogni aggiornamento dell'interfaccia del fornitore esterno.

### Motivazione e coerenza con l'architettura di FILO
L'adozione del design pattern Adapter risponde in modo mirato ai requisiti e agli obiettivi di qualità stabiliti per il Sistema:

- **Adattamento e isolamento di un componente esterno non modificabile (`RNF_013`, `RNF_011`, `RNF_012`):** La Browser Extension, distribuita sui browser basati su Chromium (`RNF_012`), deve interfacciarsi con una web application commerciale preesistente (ChatGPT Web) la cui interfaccia DOM non può essere modificata. Incapsulando le operazioni a basso livello sul DOM dietro un contratto astratto uniforme, l'estensione isola il proprio controller client dalle dipendenze strutturali della pagina ospite, confinando gli interventi manutentivi in caso di variazioni di layout del fornitore esterno (`RNF_013`, `RNF_011`).
- **Tolleranza ai guasti e continuità operativa (`DG_3`, `RNF_006`):** Separare il flusso di orchestrazione e comunicazione HTTPS con i sottosistemi back-end (*Gestione Svolgimento e Interazioni AI* e *Gestione Autenticazione e Accessi*) dalle operazioni sul DOM consente di confinare i punti di fallimento tecnici del plugin. In caso di anomalia nell’interazione con il DOM della pagina esterna (rilevata dall’adapter tramite il mancato reperimento dei nodi di input o di invio oppure tramite eccezioni durante la cattura e l’inoltro degli eventi), l'estensione intercetta tempestivamente l'errore e attiva lo sblocco automatico dell’invio del prompt verso la GenAI, preservando la continuità della sessione di lavoro dello studente (`DG_3`, `RNF_006`).
- **Modificabilità e coordinamento architetturale (`DG_5`, `RNF_011`):** Come conseguenza naturale del disaccoppiamento basato su interfaccia astratta, l'eventuale integrazione di ulteriori servizi GenAI esterni nei rilasci futuri potrà avvenire aggiungendo nuove classi adattatrici conformi allo stesso contratto, senza richiedere modifiche al controller (`ExtensionSessionController`) che utilizza tale interfaccia (`DG_5`, `RNF_011`). Inoltre, operando esclusivamente nell'Interface Layer lato client sul DOM della web app esterna utilizzata dallo studente, questa soluzione risulta completamente disgiunta dal pattern adottato sul versante back-end (Application Logic Layer) per il sottosistema `LLM Gateway`, incaricato invece di incapsulare lato server la comunicazione con il provider LLM esterno.

### Applicabilità
Nel perimetro funzionale della prima release di FILO, il pattern trova applicazione nel sottosistema **Browser Extension** appartenente all'Interface Layer, con l'obiettivo di adattare l'interfaccia DOM nativa di ChatGPT Web (individuato nel RAD e nell’SDD come piattaforma GenAI commerciale di riferimento per la prima release) al contratto uniforme atteso dal controller client dell'estensione.

Più in generale, la soluzione si applica ogni qualvolta il sottosistema client debba collaborare con una web application di AI esterna già esistente e non modificabile la cui interfaccia DOM differisca da quella prevista dal motore di intercettazione di FILO.

---

## 3. Soluzione proposta

Per disaccoppiare il flusso di presentazione e supervisione client-side dai dettagli tecnici del DOM della pagina web ospite, si adotta la variante **Object Adapter**, fondata sulla combinazione di ereditarietà di specifica (realizzazione di un'interfaccia astratta) e composizione con delega (incapsulamento dell'oggetto DOM nativo). All'interno dell'Interface Layer, il controller dell'estensione interagisce esclusivamente con l'interfaccia astratta `GenAIPlatformAdapter`, delegando alla classe adattatrice concreta la traduzione delle operazioni verso l'oggetto esterno `ChatGPTDOMContext` (che espone l’interfaccia DOM nativa del browser per la pagina web ospite).

### Partecipanti e responsabilità

| Ruolo GoF | Classe / Interfaccia FILO | Responsabilità principali |
| :--- | :--- | :--- |
| **Client** | `ExtensionSessionController` *(Interface Layer)* | Coordina esclusivamente il flusso di presentazione e intercettazione lato client nella Browser Extension (raffinamento progettuale lato client del flusso coordinato nel RAD da `InterazioneGenAIControl`, mentre `AlertSocraticoForm` mantiene il ruolo di Boundary per l'overlay visivo). Riceve l'adapter tramite iniezione nel costruttore, verifica la sessione tramite *Gestione Autenticazione e Accessi*, inoltra via HTTPS il prompt intercettato all'Application Logic Layer (*Gestione Svolgimento e Interazioni AI*), gestisce `AlertSocraticoForm`, comunica al sottosistema *Gestione Svolgimento e Interazioni AI* la scelta effettuata dallo studente in risposta all’alert socratico (per l’aggiornamento dello stato e il tracciamento delle interazioni previsto dall’SDD) e invoca `GenAIPlatformAdapter` in base all’esito. |
| **Target** | `GenAIPlatformAdapter` *(Interfaccia)* | Definisce il contratto astratto uniforme atteso da `ExtensionSessionController` per interagire con la pagina web GenAI, esponendo operazioni tipizzate e indipendenti dal DOM per intercettazione, estrazione, sostituzione con invio automatico, sblocco, annullamento sospensione e rimozione listener. |
| **Adapter** | `ChatGPTWebAdapter` *(Classe concreta — Release 1)* | Implementa `GenAIPlatformAdapter` adattando l'interfaccia web di ChatGPT. Mantiene un riferimento all'oggetto nativo `ChatGPTDOMContext` del browser e traduce ogni metodo dell'interfaccia Target in selettori CSS, listener DOM in capture e dispatch di eventi specifici di ChatGPT Web (in collaborazione con la LegacyClass `ChatGPTDOMContext`, realizza lato progettazione l'astrazione di frontiera `GenAIView` del RAD). |
| **LegacyClass** | `ChatGPTDOMContext` *(DOM nativo della pagina web ospite / ChatGPT Web)* | Rappresenta il Document Object Model nativo esposto dal runtime del browser per la web application commerciale ChatGPT. Fornisce le API standard (`querySelector`, `addEventListener`, `dispatchEvent`) e i nodi DOM proprietari dell'interfaccia esterna, non modificabili da FILO. |

### Specifica dei servizi dell'interfaccia Target (`GenAIPlatformAdapter`)

- `registraListenerInvio(callback: PromptSubmitCallback): void` — al momento della registrazione, aggancia i listener sugli eventi DOM di invio del prompt (pressione del tasto Invio o click sul pulsante di submit); al verificarsi di un tentativo di invio da parte dello studente, sospende la propagazione nativa dell’evento e invoca la funzione `callback` passandole come parametro il testo del prompt intercettato;
- `estraiTestoPrompt(): String` — recupera il contenuto testuale attualmente digitato dallo studente nell'area di input della pagina GenAI;
- `sostituisciEInviaPrompt(nuovoTesto: String): void` — sostituisce il testo presente nel campo di input della piattaforma AI con il prompt suggerito dall'alert socratico e scatena programmaticamente l'invio verso il servizio esterno senza ulteriori azioni manuali;
- `sbloccaInvioOriginale(): void` — non si limita a rimuovere lo stato di sospensione temporanea, ma provvede anche a rieseguire l’invio del prompt originale precedentemente intercettato senza apportarvi modifiche (in caso di prompt conforme, scelta `"Ignora e procedi"` o anomalia tecnica);
- `annullaSospensione(): void` — azzera lo stato di sospensione dell'adapter senza trasmettere il prompt precedente, riportando il componente in ascolto pulito quando lo studente sceglie `"Riformula tu"` e modifica manualmente il testo;
- `rimuoviListener(): void` — rimuove gli hook sugli eventi del DOM al termine dell'attività o alla disconnessione della sessione.

### Relazioni e collaborazioni

- **Associazione (`Client --> Target`):** `ExtensionSessionController` mantiene un riferimento tipizzato esclusivamente all'interfaccia `GenAIPlatformAdapter` (iniettato al momento della costruzione), ignorando la classe concreta `ChatGPTWebAdapter` e la struttura del DOM esterno.
- **Realizzazione (`Adapter ..|> Target`):** `ChatGPTWebAdapter` realizza il contratto definito da `GenAIPlatformAdapter`.
- **Composizione / Delega (`Adapter --> LegacyClass`):** `ChatGPTWebAdapter` incapsula un riferimento all'istanza nativa `ChatGPTDOMContext` e delega ad essa l'esecuzione effettiva delle interrogazioni e delle mutazioni sul DOM.
- **Flusso collaborativo a runtime (`UC_GIP_1`):** All'apertura di ChatGPT Web durante un'attività attiva, il bootstrapper del Content Script istanzia `ChatGPTWebAdapter(domContext)`, lo inietta in `ExtensionSessionController` e avvia `registraListenerInvio()`. Quando lo studente tenta l'invio di un prompt, l'adapter arresta l'evento nativo, estrae il testo tramite `estraiTestoPrompt()` e invoca la callback del controller. Ricevuta la valutazione dal back-end (*Gestione Svolgimento e Interazioni AI*) ed eventuale risposta dello studente su `AlertSocraticoForm`, il controller coordina i tre esiti previsti da `UC_GIP_1`:
  1. chiude l’overlay (qualora visualizzato in caso di rifiuto `"Ignora e procedi"`) e chiama `sbloccaInvioOriginale()` se il prompt è conforme alle policy o se lo studente rifiuta il suggerimento;
  2. chiude l’overlay e chiama `sostituisciEInviaPrompt(promptSuggerito)` se lo studente sceglie `"Accetta suggerimento"`, delegando all’adapter l’aggiornamento del campo e l’invio automatico verso ChatGPT;
  3. chiude l'overlay e chiama `annullaSospensione()` se lo studente sceglie `"Riformula tu"`, ripristinando lo stato di ascolto affinché il nuovo prompt digitato manualmente venga intercettato.

### Diagramma UML della struttura

![Diagramma delle classi del pattern Object Adapter nel sottosistema Browser Extension](../modelli/pattern/DP_Adapter.png)

> *Figura 1 — Diagramma delle classi del pattern Object Adapter nel sottosistema Browser Extension.*

---

## 4. Modalità di implementazione

Nella prima release di FILO, la soluzione progettuale basata sul pattern Adapter verrà realizzata all'interno del sottosistema **Browser Extension**, eseguito sui browser basati su Chromium (`RNF_012`) e distribuito secondo lo standard Manifest V3 (`RNF_015`) mediante il build tool Vite:

- **Definizione del contratto `GenAIPlatformAdapter`:** All'interno del modulo `adapters/` dell'estensione viene definita l'interfaccia `GenAIPlatformAdapter`, che standardizza le firme tipizzate dei metodi di intercettazione (`registraListenerInvio`), estrazione (`estraiTestoPrompt`), riscrittura con invio automatico (`sostituisciEInviaPrompt`), sblocco (`sbloccaInvioOriginale`), ripristino stato (`annullaSospensione`) e pulizia (`rimuoviListener`).
- **Inizializzazione e Dependency Injection nel Content Script:** Per preservare la totale indipendenza di `ExtensionSessionController` dalla classe adattatrice concreta, l'istanziazione viene demandata al modulo di avvio (entry point / bootstrapper) del Content Script configurato nel `manifest.json` e compilato tramite Vite. All'inizializzazione della pagina target, il bootstrapper istanzia `ChatGPTWebAdapter(domContext)` e lo passa al costruttore di `ExtensionSessionController` mediante Constructor Dependency Injection, consentendo al controller di operare esclusivamente sul tipo astratto `GenAIPlatformAdapter`.
- **Realizzazione concreta `ChatGPTWebAdapter` per la prima release:** Viene implementata la classe concreta `ChatGPTWebAdapter`, attivata automaticamente tramite il file manifest dell'estensione sugli URL della piattaforma ChatGPT Web:
  - **Intercettazione non distruttiva (`registraListenerInvio`):** L'adapter registra listener sugli eventi DOM `keydown` (pressione del tasto Invio senza combinazione di ritorno a capo) e `click` sul pulsante di invio in fase di capture. L’adapter mantiene lo stato interno tramite i flag `invioSospeso` (inizializzato a `false`, indica la presenza di un prompt attualmente trattenuto in attesa di verifica) e `bypassAttivo` (inizializzato a `false`, abilita il passaggio diretto dell’evento nativo). Al primo tentativo di invio dello studente (con `invioSospeso == false` e `bypassAttivo == false`), l’adapter arresta la propagazione nativa dell’evento, imposta `invioSospeso = true` e notifica la callback del controller prima che la web app ospite inoltri la richiesta.
  - **Riscrittura e invio automatico (`sostituisciEInviaPrompt`):** Qualora lo studente accetti il suggerimento proposto dall'overlay socratico (`AlertSocraticoForm` montato come componente UI dell'estensione all’interno di un container isolato tramite Shadow DOM rispetto agli stili della pagina ospite), l'adapter individua l'area di input di ChatGPT, sostituisce il contenuto testuale con il prompt riformulato e genera gli eventi DOM di input necessari a sincronizzare lo stato interno dell'interfaccia web. Subito dopo, abilita temporaneamente il bypass del blocco e attiva programmaticamente il pulsante di invio di ChatGPT, completando la trasmissione automatica senza richiedere ulteriori azioni allo studente.
  - **Sblocco dell'invio originale e ripristino stato (`sbloccaInvioOriginale` / `annullaSospensione`):** In caso di prompt conforme alle policy, di scelta dell'opzione `"Ignora e procedi"` da parte dello studente (`RF_GIP_006`), oppure di errore di rete o timeout nella comunicazione HTTPS verso il server Node.js su Render, l'adapter azzera `invioSospeso = false`, attiva temporaneamente `bypassAttivo = true` e scatena l’evento di submit sul pulsante di invio di ChatGPT (ripristinando subito dopo `bypassAttivo = false`), così da inoltrare il prompt originale senza che l’evento venga nuovamente intercettato dall’adapter stesso e senza bloccare la risposta dell’AI (`RF_GIP_007`); in presenza di disconnessione temporanea dal back-end, le interazioni non trasmesse vengono memorizzate localmente dall’estensione e sincronizzate automaticamente al ripristino della connettività, mentre in caso di guasto interno dell’estensione (comportamento *fail-open* previsto da `DG_3`) — sia qualora l’anomalia avvenga in fase di intercettazione iniziale sia qualora si verifichi dopo che il prompt è già stato sospeso (`invioSospeso == true`, ad esempio per eccezioni del controller, timeout interno o mancata renderizzazione dell’overlay) — un blocco `try/catch` con timer di guardia invoca automaticamente `sbloccaInvioOriginale()` per rilasciare il prompt trattenuto e far proseguire direttamente l’invio verso la GenAI senza blocco per lo studente (pur senza possibilità di tracciamento). Qualora lo studente scelga invece `"Riformula tu"`, il controller invoca `annullaSospensione()` per resettare lo stato interno dell'adapter senza inviare il vecchio testo, predisponendo l'intercettazione del nuovo prompt.
- **Predisposizione per rilasci futuri:** L'associazione tra il dominio web attivo e la classe adattatrice istanziata dal bootstrapper del Content Script costituisce un punto di estensione isolato: l'integrazione di ulteriori servizi di AI generativa nei rilasci successivi richiederà l'implementazione di una nuova classe conforme a `GenAIPlatformAdapter`, la registrazione della relativa regola di selezione (mapping `dominio -> adapter`) nel bootstrapper del Content Script e l'aggiornamento del file manifest secondo lo standard Manifest V3, senza alcuna modifica a `ExtensionSessionController` né alle interfacce esposte dai sottosistemi back-end.

---

## 5. Conseguenze

L'applicazione della variante **Object Adapter** all'interno del sottosistema **Browser Extension** produce i seguenti effetti architetturali, operativi e di compromesso sul Sistema FILO:

| Tipologia | Aspetto architetturale | Impatto sul Sistema FILO |
| :--- | :--- | :--- |
| **Beneficio** | Disaccoppiamento tra controller client e DOM esterno | Grazie all'iniezione dell'interfaccia `GenAIPlatformAdapter`, `ExtensionSessionController` è completamente isolato da `ChatGPTWebAdapter` e dal DOM nativo. Qualsiasi variazione nei selettori CSS o negli eventi di ChatGPT Web resta confinata nella classe adattatrice, senza impatti sul flusso applicativo né sul protocollo HTTPS verso il server Node.js. |
| **Beneficio** | Estendibilità verso nuove piattaforme GenAI | L'integrazione di ulteriori servizi di AI generativa nei rilasci successivi si riduce all'aggiunta di nuove classi adattatrici conformi a `GenAIPlatformAdapter` senza modificare `ExtensionSessionController`, soddisfacendo `DG_5` e `RNF_011`. |
| **Beneficio** | Isolamento dei guasti e resilienza operativa | La separazione netta delle responsabilità permette di intercettare localmente eventuali anomalie nella manipolazione del DOM e attivare tempestivamente il meccanismo di bypass previsto da `DG_3` e `RNF_006`, sbloccando l'invio del prompt. |
| **Beneficio** | Facilitazione dei test di unità | Nella verifica della prima release, `ExtensionSessionController` può essere testato in isolamento iniettando nel costruttore un'implementazione simulata (mock/stub) di `GenAIPlatformAdapter`, senza dipendere dal browser o dalla pagina reale. |
| **Compromesso** | Scelta di Object Adapter rispetto alle alternative | In linea con i principi di progettazione orientata agli oggetti (delega preferita all’ereditarietà di implementazione), rispetto a un accesso diretto al DOM nel controller (che aumenterebbe l’accoppiamento strutturale con la piattaforma esterna, rendendo più oneroso il soddisfacimento degli obiettivi di modularità e modificabilità fissati da `DG_5` e `RNF_011`) o a un Class Adapter basato su ereditarietà multipla (non supportata nell’ecosistema web/JavaScript e incompatibile con l’istanza `ChatGPTDOMContext` fornita a runtime dal browser), la composizione con delega preserva l’incapsulamento (riuso Black-Box) e garantisce flessibilità di configurazione a runtime al costo di un contenuto livello di indirezione aggiuntivo. |
| **Compromesso** | Dipendenza residua dai selettori e ri-pacchettizzamento | Sebbene l'impatto sia confinato, `ChatGPTWebAdapter` resta vincolato alla struttura DOM della web app di terze parti (`RNF_013`): eventuali modifiche rilevanti al layout di ChatGPT richiederanno di aggiornare la classe adattatrice e ri-pacchettizzare/distribuire una nuova versione dell’estensione Manifest V3 sui browser client (`RNF_015`). |
| **Compromesso** | Lieve overhead di delega a runtime | Distinguendo il costo intrinseco delle operazioni di interrogazione e manipolazione del DOM (necessarie indipendentemente dal pattern adottato) dall’overhead specifico introdotto dal livello di indirezione dell’adapter (chiamate polimorfiche tra `ExtensionSessionController` e `ChatGPTWebAdapter`), quest’ultimo aggiunge un numero contenuto di invocazioni locali in memoria prima dell’inoltro della richiesta, il cui impatto sul tempo complessivo di risposta (`DG_7`, `RNF_008`) resta comunque soggetto a verifica sperimentale durante la fase di testing. |
| **Compromesso** | Overhead iniziale di astrazione con una sola piattaforma supportata | Poiché la prima release integra esclusivamente ChatGPT Web, la definizione dell’interfaccia `GenAIPlatformAdapter` e dell’infrastruttura di iniezione introduce un lieve sforzo progettuale iniziale superiore rispetto a un’integrazione diretta sul DOM; tale investimento risulta tuttavia necessario per garantire la manutenibilità e l’evoluzione modulare richieste da `DG_5` e `RNF_011`. |