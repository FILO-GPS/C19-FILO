# Design Goals

| Priorità | ID | Descrizione | Categoria | RNF d’origine |
| --- | --- | --- | --- | --- |
| 1 | DG_1<br>Usabilità | Il Sistema deve adattare dinamicamente il layout visivo dell'interfaccia web alle differenti risoluzioni dello schermo, garantendo al contempo che l'alert socratico nell'estensione sia un overlay visivo non bloccante che non interrompa la sessione dell'utente. | End User | RNF_001<br>RNF_002 |
| 2 | DG_2<br>Security | Il Sistema deve garantire la riservatezza dei dati scolastici in conformità al GDPR, cifrare le password tramite algoritmi di hashing sicuri e assicurare che ogni utente acceda esclusivamente alle funzionalità previste dal proprio ruolo. | Dependability | RNF_005<br>RNF_016 |
| 3 | DG_3<br>Fault Tolerance | Il Sistema dovrà mantenere attivo il proprio funzionamento anche in presenza di anomalie di rete: l'invio del prompt alla GenAI deve essere sbloccato automaticamente senza interrompere la sessione dell'utente. | Dependability | RNF_006 |
| 4 | DG_4<br>Robustezza | Il Sistema deve gestire in modo controllato tutti gli input non validi o incompleti inseriti dagli utenti nei moduli della piattaforma, segnalandoli tramite notifiche d’errore. | Dependability | RNF_004 |
| 5 | DG_5<br>Modificabilità | Il Sistema deve presentare un'architettura modulare (separando piattaforma web, estensione browser e l'LLM Socratico) per consentire l'aggiunta di nuove policy educative o il supporto a nuovi servizi GenAI esterni senza impattare sulle componenti esistenti. | Maintenance | RNF_011<br>RNF_013 |
| 6 | DG_6<br>Affidabilità | Il Sistema può garantire l'integrità e la consistenza delle operazioni di salvataggio e recupero dei dati mediante transazioni atomiche sul database. | Dependability | RNF_003 |
| 7 | DG_7<br>Tempo di Risposta | Il Sistema può garantire il caricamento delle pagine web e l'analisi dei prompt da parte del motore di policy (con eventuale generazione dell'alert socratico) entro un tempo massimo di 2 secondi durante l'uso ordinario. | Performance | RNF_007<br>RNF_008 |
| 8 | DG_8<br>Concorrenza | Il Sistema può supportare l'accesso simultaneo di molteplici utenti senza degradare la qualità del servizio. | Performance | RNF_009 |
| 9 | DG_9<br>Deployment Cost | Il Sistema deve minimizzare i costi e la complessità di installazione negli istituti scolastici affidandosi a tecnologie web standard e alla distribuzione pacchettizzata dell'estensione browser. | Cost | RNF_014<br>RNF_015 |

## Trade-off

| ID | Trade-off | Descrizione |
| --- | --- | --- |
| TO_1 | Robustezza<br>Vs<br>Tempo di risposta | Al fine di garantire una maggiore robustezza, il Sistema effettuerà controlli più accurati sui dati inseriti dagli utenti, in particolare nella valutazione degli elaborati e nella configurazione delle attività. Tali controlli potrebbero impattare sui tempi di risposta, che potrebbero quindi superare il limite di 2 secondi. |
| TO_2 | Fault Tolerance<br>Vs<br>Affidabilità | Al fine di mantenere attive le funzionalità del Sistema in caso di anomalie di rete, il Sistema salverà i log temporanei dell’estensione (per limitare la perdita di dati) e lo sincronizzerà al ripristino della connessione. Il completamento definitivo delle operazioni resta però subordinato alla sincronizzazione, con un impatto residuo sull'affidabilità. |
| TO_3 | Modificabilità<br>Vs<br>Tempo di risposta | Al fine di garantire una maggiore modificabilità, il Sistema adotta un’architettura Three-Tier scomposta in sottosistemi modulari con interfacce ben definite. Questa struttura facilita l’aggiunta di nuove policy educative, il supporto a nuovi servizi GenAI e, grazie all’incapsulamento delle API nel sottoSistema LLM Gateway, la sostituzione flessibile del modello linguistico senza impattare sulla logica applicativa. Tuttavia, la comunicazione tra i diversi livelli e il passaggio dei dati attraverso più moduli disaccoppiati introduce un overhead di elaborazione e serializzazione che può rallentare il flusso di analisi dei prompt, rischiando di far superare la soglia massima di 2 secondi prevista per i tempi di risposta. |
| TO_4 | Deployment Cost<br>Vs<br>Concorrenza | Al fine di minimizzare i costi di infrastruttura ed esercizio, il Sistema è ospitato su istanze cloud di fascia base/condivisa, evitando architetture multi-nodo con auto-scaling o cluster dedicati. Tale contenimento dei costi limita le risorse computazionali disponibili e il numero massimo di connessioni simultanee al database, creando potenziali colli di bottiglia nella gestione della concorrenza durante i picchi di utilizzo contemporaneo di più classi. |
| TO_5 | Tempo di rilascio<br>Vs<br>Completezza funzionale | Al fine di garantire il rispetto delle scadenze di rilascio previste, il progetto privilegia l’implementazione e la validazione delle funzionalità a priorità alta, essenziali per il funzionamento core della didattica assistita e del monitoraggio socratico. Le funzionalità secondarie a priorità bassa o media vengono rinviate a iterazioni successive, privilegiando la puntualità della consegna rispetto alla completezza funzionale complessiva. |

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_SDD.pdf
- Versione documento: 0.9
- Sezione: 1.2
- Data della conversione: 2026-12-03
- Revisore della conversione: Alfredo Esposito