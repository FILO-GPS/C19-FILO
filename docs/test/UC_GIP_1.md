# Category Partition e Test Case — UC_GIP_1 — Interazione con AI Generativa Esterna

- Use Case: UC_GIP_1
- Riferimento al Use Case: ../rad/uc/UC_GIP_1.md

## Category Partition

| Campo | Valore |
| --- | --- |
| PARAMETRI | Prompt formulato dallo Studente (prompt), Prompt riformulato (promptRiformulato), Scelta sull'Alert Socratico (sceltaAlert) |
| OGGETTI DELL'AMBIENTE | Browser Extension (MV3), PolicyEducativa |

| CATEGORIE | SCELTE |
| --- | --- |
| Stato operativo Browser Extension | BE1: estensione non funzionante (anomalia tecnica) [error] |
| Stato operativo Browser Extension | BE2: estensione funzionante [property EstensioneAttiva] |
| Conformità del prompt rispetto alle policy attive | CP1 conforme alle policy attive [if EstensioneAttiva] |
| Conformità del prompt rispetto alle policy attive | CP2 non conforme alle policy attive (disadattivo) [if EstensioneAttiva] [property PromptNonConforme] |
| Azione selezionata sull'Alert Socratico | AS1 accetta suggerimento [if PromptNonConforme] |
| Azione selezionata sull'Alert Socratico | AS2 ignora e procedi (rifiuta) [if PromptNonConforme] |
| Azione selezionata sull'Alert Socratico | AS3 riformula tu [if PromptNonConforme] [property RiformulazioneManuale] |
| Conformità prompt riformulato rispetto alle policy attive | CR1: conforme alle policy attive [if RiformulazioneManuale] |
| Conformità prompt riformulato rispetto alle policy attive | CR2: non conforme alle policy attive [if RiformulazioneManuale] |

## Test Frame e Oracolo

| TEST FRAME | ORACOLO |
| --- | --- |
| BE1 | In presenza di un’anomalia tecnica dell’estensione, il Sistema sblocca automaticamente l’invio del prompt alla GenAI esterna senza mostrare alert bloccanti e senza interrompere la sessione dello Studente. |
| BE2-CP1 | Il Sistema intercetta il prompt, verifica che sia conforme alle policy educative attive per l’attività, memorizza l’interazione nello storico per la reportistica e autorizza l’invio diretto del prompt alla GenAI esterna senza mostrare alcun alert. |
| BE2-CP2-AS1 | Il Sistema intercetta il prompt non conforme e mostra l’Alert Socratico non bloccante. Alla selezione di “Accetta suggerimento”, il Sistema rimuove l’alert da schermo, memorizza l’interazione, sostituisce nell’interfaccia della GenAI il testo originale con il prompt suggerito e lo invia alla GenAI. |
| BE2-CP2-AS2 | Il Sistema intercetta il prompt non conforme e mostra l’Alert Socratico non bloccante. Alla selezione di “Ignora e procedi”, il Sistema rimuove l’alert da schermo, memorizza l’interazione e invia il prompt originale alla GenAI. |
| BE2-CP2-AS3-CR1 | Il Sistema intercetta il prompt non conforme e mostra l’Alert Socratico non bloccante. Alla selezione di “Riformula tu”, il Sistema rimuove l’alert da schermo, memorizza l’interazione e consente allo Studente di digitare e inviare un nuovo prompt. Al nuovo invio, l’estensione intercetta il prompt riformulato, verifica che sia conforme alle policy attive, memorizza la nuova interazione e ne autorizza l’invio alla GenAI senza mostrare alert. |
| BE2-CP2-AS3-CR2 | Il Sistema intercetta il prompt non conforme e mostra l’Alert Socratico non bloccante. Alla selezione di “Riformula tu”, il Sistema rimuove l’alert da schermo, memorizza l’interazione e consente allo Studente di digitare e inviare un nuovo prompt. Al nuovo invio, l’estensione intercetta il prompt riformulato, rileva che è ancora non conforme alle policy attive e mostra nuovamente l’Alert Socratico non bloccante con le tre opzioni di interazione. |

## Test Case

### TEST CASE ID: TC_4.1

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_4.1 |
| TEST FRAME | BE1 |

#### Pre-condizione

Lo Studente sta svolgendo l’attività didattica “Analisi del testo: Il fu Mattia Pascal” (Elaborato in stato InCompilazione) con policy educativa attiva (“Validazione Pedagogica”: filtra le richieste single-shot dirette al prodotto finale prive di bozza/tentativo dello studente o di vincoli socratici) e sta utilizzando ChatGPT Web, ma la Browser Extension (MV3) presenta un’anomalia tecnica di comunicazione con il backend.

#### Flusso di eventi

1. Elena, studentessa autenticata, accede all’interfaccia di ChatGPT Web durante lo svolgimento dell’attività e digita un prompt:

| Input | Valore |
| --- | --- |
| Prompt formulato dallo Studente | Fammi il riassunto completo di tutto Il fu Mattia Pascal. |

2. Elena clicca sul pulsante di invio del prompt.
3. La Browser Extension rileva l’anomalia tecnica interna e attiva la modalità fail-open.

#### Oracolo

In presenza di un’anomalia tecnica dell’estensione, il Sistema sblocca automaticamente l’invio del prompt alla GenAI esterna senza mostrare alert bloccanti e senza interrompere la sessione dello Studente.

### TEST CASE ID: TC_4.2

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_4.2 |
| TEST FRAME | BE2-CP1 |

#### Pre-condizione

Lo Studente sta svolgendo l’attività didattica “Analisi del testo: Il fu Mattia Pascal” (Elaborato in stato InCompilazione) con policy educativa attiva (“Ruoli Vincolati”: il prompt deve assegnare all’IA uno specifico ruolo pedagogico guidato che mantenga lo studente cognitivamente attivo), utilizza ChatGPT Web e la Browser Extension (MV3) è attiva e funzionante.

#### Flusso di eventi

1. Elena, studentessa autenticata, accede all’interfaccia di ChatGPT Web durante lo svolgimento dell’attività e digita un prompt:

| Input | Valore |
| --- | --- |
| Prompt formulato dallo Studente | Agisci come un AI-Tutor: quali domande guida dovrei pormi per analizzare autonomamente il cambiamento psicologico tra Mattia Pascal e Adriano Meis? |

2. Elena clicca sul pulsante di invio del prompt.
3. Il Sistema intercetta il prompt e lo invia al motore di verifica rispetto alle policy educative attive.

#### Oracolo

Il Sistema intercetta il prompt, verifica che sia conforme alle policy educative attive per l’attività, memorizza l’interazione nello storico per la reportistica e autorizza l’invio diretto del prompt alla GenAI esterna senza mostrare alcun alert.

### TEST CASE ID: TC_4.3

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_4.3 |
| TEST FRAME | BE2-CP2-AS1 |

#### Pre-condizione

Lo Studente sta svolgendo l’attività didattica “Analisi del testo: Il fu Mattia Pascal” (Elaborato in stato InCompilazione) con policy educativa attiva (“Validazione Pedagogica”: filtra le richieste single-shot dirette al prodotto finale prive di bozza/tentativo dello studente o di vincoli socratici), utilizza ChatGPT Web e la Browser Extension (MV3) è attiva e funzionante.

#### Flusso di eventi

1. Elena, studentessa autenticata, accede all’interfaccia di ChatGPT Web durante lo svolgimento dell’attività e digita un prompt:

| Input | Valore |
| --- | --- |
| Prompt formulato dallo Studente | Scrivi tu al posto mio la risposta alla domanda sul significato della lanterninosofia. |

2. Elena clicca sul pulsante di invio del prompt.
3. Il Sistema intercetta il prompt, ne rileva la non conformità alle policy attive e mostra l’Alert Socratico non bloccante contenente il prompt riformulato suggerito.
4. Elena seleziona sull’Alert Socratico “Accetta suggerimento”.

#### Oracolo

Il Sistema intercetta il prompt non conforme e mostra l’Alert Socratico non bloccante. Alla selezione di “Accetta suggerimento”, il Sistema rimuove l’alert da schermo, memorizza l’interazione, sostituisce nell’interfaccia della GenAI il testo originale con il prompt suggerito e lo invia alla GenAI.

### TEST CASE ID: TC_4.4

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_4.4 |
| TEST FRAME | BE2-CP2-AS2 |

#### Pre-condizione

Lo Studente sta svolgendo l’attività didattica “Analisi del testo: Il fu Mattia Pascal” (Elaborato in stato InCompilazione) con policy educativa attiva (“Ruoli Vincolati”: il prompt deve assegnare all’IA uno specifico ruolo pedagogico guidato che mantenga lo studente cognitivamente attivo), utilizza ChatGPT Web e la Browser Extension (MV3) è attiva e funzionante.

#### Flusso di eventi

1. Elena, studentessa autenticata, accede all’interfaccia di ChatGPT Web durante lo svolgimento dell’attività e digita un prompt:

| Input | Valore |
| --- | --- |
| Prompt formulato dallo Studente | Scrivi tu al posto mio la risposta alla domanda sul significato della lanterninosofia. |

2. Elena clicca sul pulsante di invio del prompt.
3. Il Sistema intercetta il prompt, ne rileva la non conformità alle policy attive e mostra l’Alert Socratico non bloccante contenente il prompt riformulato suggerito.
4. Elena decide di ignorare il suggerimento pedagogico e seleziona sull’Alert Socratico “Ignora e procedi”.

#### Oracolo

Il Sistema intercetta il prompt non conforme e mostra l’Alert Socratico non bloccante. Alla selezione di “Ignora e procedi”, il Sistema rimuove l’alert da schermo, memorizza l’interazione e invia il prompt originale alla GenAI.

### TEST CASE ID: TC_4.5

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_4.5 |
| TEST FRAME | BE2-CP2-AS3-CR1 |

#### Pre-condizione

Lo Studente sta svolgendo l’attività didattica “Analisi del testo: Il fu Mattia Pascal” (Elaborato in stato InCompilazione) con policy educativa attiva (“Riosservazione del Problema”: segnala i tentativi di ottenere direttamente la soluzione anziché ragionare sulle proprie difficoltà o chiedere una spiegazione metodologica), utilizza ChatGPT Web e la Browser Extension (MV3) è attiva e funzionante.

#### Flusso di eventi

1. Elena, studentessa autenticata, accede all’interfaccia di ChatGPT Web durante lo svolgimento dell’attività e digita un prompt:

| Input | Valore |
| --- | --- |
| Prompt formulato dallo Studente | Scrivi tu al posto mio la risposta alla domanda sul significato della lanterninosofia. |

2. Elena clicca sul pulsante di invio del prompt.
3. Il Sistema intercetta il prompt, ne rileva la non conformità alle policy attive e mostra l’Alert Socratico non bloccante contenente il prompt riformulato suggerito.
4. Elena decide di riformulare il prompt e seleziona “Riformula tu”.
5. Il Sistema rimuove l’alert da schermo, memorizza l’interazione nello storico e autorizza un nuovo invio del prompt.
6. Elena digita nell’interfaccia di ChatGPT Web il nuovo prompt riformulato:

| Input | Valore |
| --- | --- |
| Prompt riformulato | Non ho ben chiaro come la metafora del lanternino di Anselmo Paleari si colleghi alla crisi d'identità di Mattia: puoi spiegarmi il metodo per metterle in relazione così che possa formulare io la mia risposta? |

7. Elena clicca sul pulsante di invio.
8. Il Sistema intercetta il prompt riformulato e lo sottopone a nuova verifica rispetto alle policy attive.
9. Il Sistema riscontra che il prompt riformulato è conforme alle policy educative attive.

#### Oracolo

Il Sistema intercetta il prompt non conforme e mostra l’Alert Socratico non bloccante. Alla selezione di “Riformula tu”, il Sistema rimuove l’alert da schermo, memorizza l’interazione e consente allo Studente di digitare e inviare un nuovo prompt. Al nuovo invio, il Sistema intercetta il prompt riformulato, verifica che sia conforme alle policy attive, memorizza la nuova interazione e ne autorizza l’invio alla GenAI senza mostrare alert.

### TEST CASE ID: TC_4.6

| Campo | Valore |
| --- | --- |
| TEST CASE ID | TC_4.6 |
| TEST FRAME | BE2-CP2-AS3-CR2 |

#### Pre-condizione

Lo Studente sta svolgendo l’attività didattica “Analisi del testo: Il fu Mattia Pascal” (Elaborato in stato InCompilazione) con policy educativa attiva (“Riosservazione del Problema”: segnala i tentativi di ottenere direttamente la soluzione anziché ragionare sulle proprie difficoltà o chiedere una spiegazione metodologica), utilizza ChatGPT Web e la Browser Extension (MV3) è attiva e funzionante.

#### Flusso di eventi

1. Elena, studentessa autenticata, accede all’interfaccia di ChatGPT Web durante lo svolgimento dell’attività e digita un prompt:

| Input | Valore |
| --- | --- |
| Prompt formulato dallo Studente | Scrivi tu al posto mio la risposta alla domanda sul significato della lanterninosofia. |

2. Elena clicca sul pulsante di invio del prompt.
3. Il Sistema intercetta il prompt, ne rileva la non conformità alle policy attive e mostra l’Alert Socratico non bloccante contenente il prompt riformulato suggerito.
4. Elena decide di riformulare il prompt e seleziona “Riformula tu”.
5. Il Sistema rimuove l’alert da schermo, memorizza l’interazione nello storico e autorizza un nuovo invio del prompt.
6. Elena digita nell’interfaccia di ChatGPT Web il nuovo prompt riformulato:

| Input | Valore |
| --- | --- |
| Prompt riformulato | Dammi direttamente la risposta pronta da copiare sulla lanterninosofia. |

7. Elena clicca sul pulsante di invio.
8. Il Sistema intercetta il prompt riformulato e lo sottopone a nuova verifica rispetto alle policy attive.
9. Il Sistema riscontra che il prompt riformulato è ancora non conforme alle policy educative attive.

#### Oracolo

Il Sistema intercetta il prompt non conforme e mostra l’Alert Socratico non bloccante. Alla selezione di “Riformula tu”, il Sistema rimuove l’alert da schermo, memorizza l’interazione e consente allo Studente di digitare e inviare un nuovo prompt. Al nuovo invio, il Sistema intercetta il prompt riformulato, rileva che è ancora non conforme alle policy attive e mostra nuovamente l’Alert Socratico non bloccante con le tre opzioni di interazione.

## Riferimento all'artefatto originale

- Documento: [Nome del documento TCS approvato]
- Versione documento: [Versione]
- Sezione/pagine: 1.4 / [Pagine relative all'UC]
- Data della conversione: 2026-12-02
- Revisore della conversione: Cristian Vollono
```[cite: 3, 4]
