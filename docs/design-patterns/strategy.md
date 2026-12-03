# Design Pattern 2: Strategy Pattern

| Attributo | Specifica |
| --- | --- |
| Nome Pattern | Strategy |
| Categoria GoF | Comportamentale (Object Behavioral — ereditarietà di specifica e delega) |
| Sottosistema Target | Gestione Svolgimento e Interazioni AI (Application Logic Layer) |
| Design Goals & Requisiti | DG_3, DG_5, DG_7, UC_GDE_1, UC_GDE_3, UC_GIP_1, RF_GIP_001, RF_GIP_002, RF_GIP_003, RF_GIP_004, RF_GIP_005, RNF_002, RNF_006, RNF_008, RNF_010, RNF_011 |

## Nome e scopo

- **Nome**: Strategy (Pattern Comportamentale – GoF).
- **Scopo**: Definire una famiglia di algoritmi corrispondenti alle policy pedagogiche implementabili (Validazione Pedagogica, Ruoli Vincolati e Riosservazione del Problema), incapsulare ciascuno di essi in una classe dedicata e renderli intercambiabili dinamicamente a runtime, separando la logica di valutazione educativa (policy) dal meccanismo di orchestrazione e interrogazione consolidata del modello linguistico (mechanism).

## Problema, motivazione e applicabilità

### Problema progettuale in FILO

Nel perimetro funzionale di FILO il docente configura un’esercitazione associandovi una o più policy educative selezionate dal catalogo (UC_GDE_1). Durante lo svolgimento dell’attività (UC_GDE_3 / UC_GIP_1), la Browser Extension intercetta nel DOM i prompt inviati dallo studente verso i servizi di GenAI supportati e li inoltra al sottosistema Gestione Svolgimento e Interazioni AI per verificarne la conformità prima della trasmissione.

In coerenza con il Report di Ricerca Pedagogica e con i vincoli architetturali della documentazione (intercettazione single-prompt lato client senza accesso alla cronologia pregressa della chat né upload di dispense), il catalogo operativo integra tre distinte logiche algoritmiche di valutazione, ciascuna caratterizzata da criteri di pre-filtro deterministico e regole di vincolo specifiche:

- **Validazione Pedagogica (P01 – UNESCO)**: analizza la struttura interna del prompt dello studente per individuare richieste single-shot orientate direttamente al prodotto finale, verificando deterministicamente se lo studente ha inserito un proprio tentativo iniziale (`verificaPresenzaBozza`) prima di chiedere supporto.
- **Ruoli Vincolati (P04 – Mollick & Mollick)**: verifica l’inquadramento relazionale assegnato all’AI, accertando la presenza esplicita di un ruolo maieutico guidato (AI-Tutor, AI-Coach, AI-Mentor, AI-Simulator, AI-Teammate) tramite `verificaAssegnazioneRuolo` affinché lo studente resti soggetto cognitivamente attivo.
- **Riosservazione del Problema (P05 – Stanford CTL)**: esegue un confronto incrociato tra la richiesta dello studente e gli obiettivi/vincoli dell’`AttivitàDidattica` (`verificaApproccioMetodologico`) per rilevare tentativi di aggirare il ragionamento metodologico chiedendo la sola risoluzione tecnica.

Implementare queste regole tramite catene condizionali (`if-else` o `switch` sul codice della policy) direttamente dentro la classe di controllo `InterazioneGenAIControl` renderebbe il flusso rigido, violerebbe il principio Open-Closed e costringerebbe a modificare il codice di controllo già validato ogni volta che una nuova policy viene aggiunta al catalogo.

### Motivazione e coerenza con l'architettura di FILO

La scelta del pattern Strategy rispetto ad alternative quali un servizio unico parametrizzato, Facade o Builder è giustificata dai seguenti criteri progettuali:

- **Variabilità algoritmica reale ed estendibilità stateful in release future (DG_5, RNF_011)**: le policy di FILO non differiscono per una semplice stringa statica da inoltrare all’LLM, bensì per la logica algoritmica di verifica preliminare (ispezione strutturale del testo in P01, matching dei ruoli maieutici in P04, confronto con il contesto dell’attività in P05). Inoltre, l’architettura basata su `StrategiaPolicy` garantisce che l’introduzione nelle future release di policy algoritmiche stateful — ad esempio il Fading Algoritmico (P02), che calcola il decadimento dello scaffolding — avvenga per semplice aggiunta di classi concrete, evitando il collasso di un servizio parametrizzato in rami condizionali ad hoc.
- **Valutazione comparativa rispetto a Facade e Builder**: l’adozione di un pattern strutturale Facade duplicherebbe le responsabilità di orchestrazione già assegnate a `InterazioneGenAIControl` senza incapsulare la variabilità interna dei criteri pedagogici; analogamente, un pattern creazionale Builder risolverebbe solo l’assemblaggio testuale del payload verso il modello linguistico, ma non permetterebbe di incapsulare algoritmi decisionali autonomi capaci di validare localmente un prompt conforme senza invocare l’LLM.
- **Aderenza alle euristiche di Object Design**: la metodologia di progettazione ad oggetti associa esplicitamente il pattern Strategy alle condizioni «Policy and mechanisms should be decoupled» e «Must allow different algorithms to be interchanged at runtime», che descrivono fedelmente la selezione dinamica delle policy configurate dal docente per l’esercitazione corrente.
- **Copertura completa dell’albero decisionale single-prompt e rispetto dei tempi di risposta (RF_GIP_003 – RF_GIP_005, DG_7)**: l’esecuzione in due fasi (pre-valutazione locale nelle strategie + consolidamento in un’unica richiesta verso `LLMGateway`) consente di determinare la conformità del prompt (RF_GIP_003) oppure generare un alert socratico non bloccante (RF_GIP_004, RNF_002) con suggerimento unificato di riformulazione (RF_GIP_005) entro il limite di 2 secondi (DG_7).
- **Coordinamento e assenza di duplicazioni con il Design Pattern 1**: il pattern Strategy agisce esclusivamente sulla logica comportamentale del dominio pedagogico all’interno del sottosistema Gestione Svolgimento e Interazioni AI (Application Logic Layer), risultando direttamente complementare al pattern strutturale Object Adapter adottato nella Browser Extension (Interface Layer).

### Applicabilità

Nel perimetro funzionale di FILO, il pattern trova applicazione nel sottosistema Gestione Svolgimento e Interazioni AI appartenente all’Application Logic Layer, con l’obiettivo di selezionare ed eseguire dinamicamente a runtime le strategie di valutazione pedagogica single-prompt configurate dal docente sull’`AttivitàDidattica` corrente (Validazione Pedagogica, Ruoli Vincolati e Riosservazione del Problema).

Più in generale, la soluzione si applica ogni qualvolta un componente di orchestrazione debba applicare criteri decisionali o regole di dominio appartenenti a una stessa famiglia funzionale, intercambiabili dinamicamente a runtime in base alla configurazione corrente e destinati a essere estesi in futuro senza modificare il controllore esistente.

## Soluzione proposta

La soluzione applica il pattern Strategy nel sottosistema Gestione Svolgimento e Interazioni AI (Application Logic Layer) secondo un’architettura di valutazione in due fasi: ciascuna strategia incapsula l’algoritmo locale di verifica preliminare e produce un `EsitoStrategia` (indicando se il prompt è già conforme localmente oppure fornendo il proprio descrittore di vincoli pedagogici), mentre `InterazioneGenAIControl` orchestra le strategie attive e consolida gli eventuali vincoli raccolti in un’unica invocazione verso `LLMGateway`.

## Partecipanti e responsabilità

La tabella seguente associa i ruoli canonici del pattern GoF alle classi e interfacce di FILO definite nel RAD e nell’SDD:

| Ruolo nel Pattern | Classe / Interfaccia in FILO | Tipologia / Sottosistema | Responsabilità |
| --- | --- | --- | --- |
| Context | `InterazioneGenAIControl` | «control»<br>Gestione Svolgimento e Interazioni AI | Orchestratore del flusso UC_GIP_1. Mantiene la mappa interna `registroStrategie`, risolve e imposta dinamicamente la strategia tramite `setStrategia()`, raccoglie gli `EsitoStrategia` delle policy attive, consolida in un’unica chiamata verso `LLMGateway` gli eventuali vincoli da verificare semanticamente e registra l’esito in `RegistroInterazioniAI`. |
| Strategy | `StrategiaPolicy` | «interface»<br>Gestione Svolgimento e Interazioni AI | Specifica il contratto comune `valutaConformita(prompt, attivita) : EsitoStrategia` condiviso da tutte le policy educative valutabili su singolo prompt, mantenendo le strategie completamente disaccoppiate dal gateway LLM. |
| ConcreteStrategy | `ValidazionePedagogicaStrategy`,<br>`RuoliVincolatiStrategy`,<br>`RiosservazioneProblemaStrategy` | Classi concrete<br>Gestione Svolgimento e Interazioni AI | Realizzano i tre algoritmi pedagogici: eseguono verifiche deterministiche locali sul prompt e sul contesto dell’`AttivitàDidattica` e producono un `EsitoStrategia` contenente l’esito locale o il `descrittoreVincoli` specifico della policy. |
| Client / Configurator | `InterazioneGenAIControl`<br>(con `AttivitàDidattica` e `PolicyEducativa`) | «control» / «entity»<br>Gestione Svolgimento e Interazioni AI | Legge la configurazione didattica impostata dal docente (UC_GDE_1) e seleziona a runtime le ConcreteStrategy dalla mappa interna `registroStrategie` in base alle `PolicyEducativa` attive sull’esercitazione. |
| Collaboratori e Value Objects | `LLMGateway`,<br>`EsitoStrategia`,<br>`EsitoAnalisiPrompt`,<br>`Prompt`, `RegistroInterazioniAI` | «boundary» (LLM Gateway),<br>«datatype» e «entity» | `LLMGateway` incapsula la comunicazione tecnica verso le Gemini API ricevendo i vincoli consolidati dal Control; `EsitoStrategia` trasporta il risultato parziale della singola strategia; `EsitoAnalisiPrompt`, `Prompt` e `RegistroInterazioniAI` gestiscono l’esito finale e lo storico dello studente. |

## Collaborazioni a runtime

1. Durante lo svolgimento di un’attività (UC_GIP_1), `ExtensionSessionController` (nella Browser Extension) intercetta il tentativo di invio del prompt nel DOM tramite `GenAIPlatformAdapter` e lo trasmette via HTTPS al sottosistema Gestione Svolgimento e Interazioni AI gestito da `InterazioneGenAIControl`.
2. `InterazioneGenAIControl` recupera dallo Storage l’entità `AttivitàDidattica` in corso e l’elenco delle `PolicyEducativa` selezionate dal docente (UC_GDE_1).
3. **Fase 1 (Valutazione locale per strategia)**: per ciascuna policy attiva, `InterazioneGenAIControl` risolve l’istanza concreta di `StrategiaPolicy` tramite `risolviStrategia(policy)` (interrogando la mappa interna `registroStrategie`), la imposta tramite `setStrategia(strategia)` e invoca `strategiaCorrente.valutaConformita(prompt, attivita)`. La ConcreteStrategy esegue i propri controlli deterministici e restituisce un `EsitoStrategia`.
4. **Fase 2 (Consolidamento ed eventuale analisi semantica)**: `InterazioneGenAIControl` aggrega gli `EsitoStrategia` raccolti. Se tutte le strategie attive confermano la conformità locale (`conformeLocalmente == true`), il prompt viene validato immediatamente senza invocare il modello esterno; se invece una o più strategie richiedono verifica semantica (`richiedeAnalisiLLM == true`), il Control consolida i rispettivi `descrittoreVincoli` ed effettua un’unica chiamata a `LLMGateway.valutaConCriteri(...)`, ottenendo un singolo `EsitoAnalisiPrompt` coerente con tutte le policy attive.
5. Se il prompt risulta conforme (RF_GIP_003), `InterazioneGenAIControl` salva il record in `RegistroInterazioniAI` e autorizza l’invio verso la GenAI esterna (`sbloccaInvioOriginale()` lato adapter); in caso contrario (RF_GIP_004), restituisce a `ExtensionSessionController` l’`EsitoAnalisiPrompt` per visualizzare `AlertSocraticoForm` in overlay non bloccante e applicare la scelta dello studente tramite `GenAIPlatformAdapter` (`sostituisciEInviaPrompt()`, `sbloccaInvioOriginale()` o `annullaSospensione()`).

## Modalità di implementazione

In coerenza con lo stack tecnologico definito nell’SDD, la soluzione viene implementata all’interno del backend Node.js (TypeScript) ospitato su Render, nel modulo corrispondente al sottosistema Gestione Svolgimento e Interazioni AI:

- **Contratto TypeScript (`StrategiaPolicy` ed `EsitoStrategia`)**: viene definita l’interfaccia `StrategiaPolicy` con il metodo sincrono `valutaConformita(prompt: Prompt, attivita: AttivitaDidattica): EsitoStrategia`, totalmente disaccoppiato da `LLMGateway`. Il tipo `EsitoStrategia` espone i flag `conformeLocalmente` e `richiedeAnalisiLLM`, oltre al campo `descrittoreVincoli`.
- **`ValidazionePedagogicaStrategy` (P01)**: esegue `verificaPresenzaBozza(prompt.testoOriginale)` confrontando il testo con `indicatoriDelegaDiretta`. Se il prompt contiene già un tentativo argomentato dello studente, restituisce `conformeLocalmente = true`; in caso contrario, attiva `richiedeAnalisiLLM = true` valorizzando il descrittore per la verifica dello sforzo autonomo e dello scaffolding.
- **`RuoliVincolatiStrategy` (P04)**: esegue `verificaAssegnazioneRuolo(prompt.testoOriginale)` rispetto all’elenco `ruoliMaieuticiAmmessi`. In presenza di un ruolo socratico esplicito valida localmente il prompt; in assenza, emette il descrittore di vincolo affinché l’LLM riscriva il prompt assegnando un ruolo maieutico.
- **`RiosservazioneProblemaStrategy` (P05)**: esegue `verificaApproccioMetodologico(prompt.testoOriginale, attivita)` incrociando il prompt con descrizione e obiettivi dell’`AttivitàDidattica` per individuare richieste puramente esecutive ed emettere il vincolo di scomposizione metodologica.
- **Risoluzione dinamica interna (`registroStrategie`)**: `InterazioneGenAIControl` incapsula l’attributo privato `registroStrategie: Map<string, StrategiaPolicy>` indicizzato sul codice univoco dell’entità `PolicyEducativa` salvata su PostgreSQL (`"P01"`, `"P04"`, `"P05"`). Il metodo `risolviStrategia(policy)` interroga la mappa senza introdurre classi ausiliarie esterne né costrutti condizionali.
- **Consolidamento verso `LLMGateway` e Fault Tolerance (DG_3, DG_7)**: il metodo interno `consolidaValutazioneLLM()` di `InterazioneGenAIControl` accorpa i `descrittoreVincoli` di tutte le strategie che hanno richiesto verifica semantica in un’unica richiesta verso le Gemini API tramite `LLMGateway.valutaConCriteri()`, producendo un solo suggerimento di riformulazione coerente con tutte le policy attive e mantenendo la latenza entro la soglia di 2 secondi (DG_7 / RNF_008). In caso di timeout o errore di rete, l’eccezione viene catturata consentendo lo sblocco automatico del prompt lato Browser Extension (DG_3 / RNF_006).

## Conseguenze

### Benefici attesi

| Beneficio architetturale | Impatto sul Sistema FILO |
| --- | --- |
| Estendibilità incrementale del catalogo pedagogico (DG_5) | L’architettura basata su `StrategiaPolicy` consente di integrare anche le policy del Report di Ricerca Pedagogica escluse dal perimetro nelle release future — in particolare Fading Algoritmico (P02) (con tracciamento stateful multi-turno in `RegistroInterazioniAI`) e Delimitazione del Contesto (P06) — aggiungendo nuove classi concrete e registrandole in `registroStrategie` senza modificare `InterazioneGenAIControl` né la Browser Extension. |
| Coerenza con l’architettura Three-Tier e disaccoppiamento dal Gateway | Le strategie non dipendono da `LLMGateway`; i criteri educativi restano confinati nella logica di dominio del sottosistema Gestione Svolgimento e Interazioni AI, mentre il gateway resta focalizzato esclusivamente sull’integrazione tecnica con il provider LLM. |
| Efficienza delle chiamate LLM e coerenza dell’Alert Socratico (DG_7) | L’esecuzione in due fasi evita chiamate ridondanti verso le Gemini API (0 chiamate se i pre-controlli locali validano già il prompt, al massimo 1 chiamata consolidata anche con più policy attive) e garantisce un’unica riformulazione socratica non contraddittoria per lo studente. |
| Configurabilità dinamica, testabilità e manutenibilità (RNF_010, RNF_011) | Ogni attività può attivare a runtime una combinazione arbitraria delle policy disponibili senza catene `if-else` nel Control, e ciascuna strategia può essere sottoposta a test di unità in isolamento come funzione deterministica pura senza dover simulare il provider LLM. |

### Compromessi (Trade-Offs) introdotti

| Compromesso (Trade-Off) | Impatto e mitigazione nel Sistema FILO |
| --- | --- |
| Incremento del numero di classi e value object | La scomposizione in `StrategiaPolicy`, nelle tre strategie concrete e nel tipo `EsitoStrategia` aumenta il numero di elementi nel modello a oggetti rispetto a una gestione centralizzata. L’incapsulamento della mappa `registroStrategie` direttamente in `InterazioneGenAIControl` limita l’introduzione di componenti aggiuntivi non strettamente necessari. |
| Accoppiamento informativo dell’interfaccia `StrategiaPolicy` | La firma `valutaConformita(prompt, attivita)` espone entrambi gli oggetti di dominio a tutte le strategie, anche quando una specifica strategia (es. `RuoliVincolatiStrategy`) ispeziona principalmente il testo del `Prompt` senza utilizzare tutti gli attributi di `AttivitàDidattica`. |
| Overhead di coordinamento in caso di policy multiple (DG_5 vs DG_7) | L’iterazione su più strategie e il consolidamento dei descrittori di vincolo introducono un lieve sovraccarico di coordinamento nel Control, ampiamente mitigato dal short-circuit dei pre-controlli locali e dall’accorpamento in un’unica invocazione verso `LLMGateway`. |

## Riferimenti

- Statement of Work (SOW): AR & MDL.
- Requirements Analysis Document (RAD): AE, AV, ES, ARu, CV & FV.
- System Design Document (SDD): AE, AV, ES, ARu, CV & FV.
- Report Ricerca Pedagogica: ES & ARu.

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_DPD.pdf
- Versione documento: 1.0
- Sezione: 2
- Data della conversione: 2026-12-03
- Revisore della conversione: ES