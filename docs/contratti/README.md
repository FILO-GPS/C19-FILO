
# Interfacce software condivise

## Finalità

La definizione delle interfacce software consente lo sviluppo concorrente delle componenti applicative e dei relativi Unit Test, riducendo il rischio di incompatibilità tra contributi.

Questa directory costituisce un supporto al coordinamento tecnico e non rappresenta un nuovo artefatto progettuale obbligatorio.

Le interfacce devono essere coerenti con gli artefatti di analisi e progettazione approvati. Se le informazioni sono già presenti nei modelli, nelle interfacce TypeScript o in altri artefatti, è sufficiente referenziarle senza duplicarle.

## Quando concordare le interfacce

Durante PRE-02, i TM concordano gli aspetti condivisi che possono influenzare il lavoro di più sviluppatori:

- Schema dati e responsabilità di persistenza.
- Servizi comuni e relativi responsabili.
- Dati scambiati tra sottosistemi.
- Modalità di comunicazione tra frontend, backend e Browser Extension.
- Principali dipendenze tra funzionalità.
- Responsabilità sulle componenti e sui file condivisi.

Durante il planning dei singoli task, i TM interessati raffinano le interfacce specifiche della funzionalità e concordano le unità software da verificare.

Non è necessario definire tutte le firme dei metodi durante PRE-02. Le informazioni necessarie al tester devono essere disponibili prima della scrittura dei test delle unità interessate.

## Informazioni da concordare

Ove pertinenti, individuare:

- Riferimenti a task, UC e RF/RNF.
- Responsabile della componente o del servizio.
- Unità software, operazioni esposte e percorso dei moduli.
- Parametri, tipi e valori restituiti.
- Precondizioni, postcondizioni e comportamento osservabile.
- Condizioni di errore.
- Dipendenze e modalità di isolamento nei test.

Documentare in questa directory le interfacce rilevanti per più funzionalità, quando non siano già sufficientemente definite negli artefatti o nel codice.

Le decisioni specifiche della singola coppia IMP/TST possono essere registrate direttamente nei rispettivi task YouTrack.

Non introdurre duplicazioni documentali. Le modifiche alle interfacce condivise devono essere concordate con i TM interessati e approvate dai PM.

## Contratti disponibili

- [Contratto Interfacce Condivise — Reportistica Individuale (GRP ↔ GIP / GDE)](./GRP_GIP_GDE_Report_Individuale.md)
- [Contratto Interfacce Condivise — Autenticazione, Primo Accesso e Gestione Sessioni (UC_GUI_1 e UC_GUI_2)](./GUI_Autenticazione_Primo_Accesso_Login.md)


## Tracciabilità dello Unit Testing

La Category Partition, i test frame, i test case e gli oracoli approvati costituiscono la base per la realizzazione degli Unit Test.

Il tester individua le unità software effettivamente verificabili, senza derivare i risultati attesi dalla struttura interna del codice applicativo.

Garantire la tracciabilità mediante riferimenti nei task YouTrack, nei file di test o nelle Pull Request.

È possibile utilizzare la seguente struttura, adattandola alle esigenze del task:

| UC | Frame | Test Case ID | Unità/metodo | Dipendenze simulate | Oracolo (riferimento) | File/test ID | Copertura unitaria | Esito |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | | |

Non è necessario mantenere la stessa tabella in più documenti.

Un test case può richiedere più Unit Test. Un test parametrizzato può verificare più casi, purché rimangano identificabili.

Distinguere la copertura completa o parziale del comportamento a livello unitario dai comportamenti non verificabili a tale livello.

Utilizzare:

- PASS: test eseguito con esito conforme all'atteso.
- FAIL: test eseguito con comportamento non conforme all'atteso.
- NOT RUN: test non ancora eseguito.
- BLOCKED: esecuzione impedita da una condizione tecnica, da motivare.

Non simulare l'unità software oggetto di verifica.

Il TST versiona i test e gli attesi iniziali prima di consultare i corpi delle unità oggetto di verifica o revisionare il contributo IMP.

Registrare gli esiti ottenuti sulle unità reali e aggiornarli dopo eventuali correzioni, indicando il commit verificato.

Eventuali ambiguità o errori negli oracoli devono essere discussi con gli autori e i PM. Non modificare unilateralmente gli attesi.
