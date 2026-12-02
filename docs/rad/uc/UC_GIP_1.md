# USE CASE: Interazione con AI Generativa Esterna

| Campo | Valore |
| --- | --- |
| Identificativo | UC_GIP_1 |
| Data | 09/11/2026 |
| Nome | Interazione con AI Generativa Esterna |
| Versione | 0.40.000 |
| Autore | Cristian Vollono |
| Descrizione | L’estensione browser intercetta e verifica i prompt inviati dallo Studente alla GenAI secondo le policy del Docente, mostra un eventuale alert socratico e traccia l’interazione. |
| Attore Principale | Studente<br>Interessi: Ottenere supporto pedagogico orientato all’apprendimento da parte dell’AI |
| Attori Secondari | GenAI<br>Interessi: Ricevere ed elaborare richieste di supporto dell’Utente |
| Entry Condition | Lo Studente invia un prompt ad una GenAI supportata durante lo svolgimento di un’attività. |
| Exit Condition On Success | Il prompt viene analizzato dall’estensione eventualmente riformulato tramite alert socratico, ed inviato alla GenAI. |
| Exit Condition On Failure | L’estensione non intercetta né analizza il prompt a causa di un’anomalia tecnica del plugin. |
| Rilevanza/User Priority | Alta |
| Frequenza Stimata | 18 volte al giorno per studente |
| Extension Point | N/A |
| Generalization of | N/A |

## FLUSSO DI EVENTI PRINCIPALE (MAIN SCENARIO)

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 1 | Attore: | Lo Studente apre la pagina di una GenAI, digita un prompt e lo invia. |
| 2 | Sistema: | L’estensione browser intercetta il prompt prima che raggiunga la GenAI, bloccando temporaneamente la trasmissione |
| 3 | Sistema: | Il Sistema verifica che il testo del prompt rispetti la policy impostata dal Docente. |
| 4 | Sistema: | Il Sistema memorizza l’interazione per la reportistica e autorizza l’invio del prompt alla GenAI. |
| 5 | Attore: | Lo Studente consulta la risposta della GenAI, e riprende lo svolgimento dell’attività sulla piattaforma web. |

## FLUSSI DI EVENTI ALTERNATIVI / ERRORE

### I Scenario/Flusso di Eventi Alternativo: Accettare l’Alert Socratico per Prompt non conforme

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 3.1a | Sistema: | Il Sistema riscontra che il prompt non rispetta la policy e mostra a schermo un alert socratico per suggerire una riformulazione con tre opzioni di interazione (“Accetta suggerimento”, “Ignora e procedi”, “Riformula tu”). |
| 3.2a | Attore: | Lo Studente valuta l’alert socratico e accetta il suggerimento. |
| 3.3a | Sistema: | Il Sistema rimuove l’alert da schermo, memorizza l’interazione e sostituisce nell’interfaccia della GenAI con il prompt suggerito, infine, invia il prompt. |

Il Flusso riprende dal passo 5.

### II Scenario/Flusso di Eventi Alternativo: Rifiutare l’Alert Socratico per Prompt non conforme

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 3.1b | Sistema: | Il Sistema riscontra che il prompt non rispetta la policy e mostra a schermo un alert socratico per suggerire una riformulazione con tre opzioni di interazione (“Accetta suggerimento”, “Ignora e procedi”, “Riformula tu”). |
| 3.2b | Attore: | Lo Studente valuta l’alert socratico e rifiuta il suggerimento. |
| 3.3b | Sistema: | Il Sistema rimuove l’alert da schermo, memorizza l’interazione e invia il prompt. |

Il Flusso riprende dal passo 5.

### III Scenario/Flusso di Eventi Alternativo: Riformula il prompt

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 3.1c | Sistema: | Il Sistema riscontra che il prompt non rispetta la policy e mostra a schermo un alert socratico per suggerire una riformulazione con tre opzioni di interazione (“Accetta suggerimento”, “Ignora e procedi”, “Riformula tu”). |
| 3.2c | Attore: | Lo Studente valuta l’alert socratico e sceglie l’opzione di riformulare il prompt. |
| 3.3c | Sistema: | Il Sistema rimuove l’alert da schermo, memorizza l’interazione e autorizza un nuovo invio del prompt. |
| 3.4c | Attore: | Lo Studente invia il prompt riformulato. |

Il Flusso riprende dal passo 2.

### I Scenario/Flusso di Eventi di Errore: Anomalia di funzionamento della browser extension

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
|  | Sistema: | In caso di malfunzionamento dell’estensione, il Sistema sblocca l’invio del prompt alla GenAI per non interrompere la sessione. |

## SPECIAL REQUIREMENTS E NOTE

| Campo | Valore |
| --- | --- |
| Special Requirements | RNF_002, RNF_003, RNF_006, RNF_008, RNF_012, RNF_013, RNF_015 |
| Note | L’estensione browser agisce a livello client e non blocca mai in modo definitivo la trasmissione dei dati, garantendo la continuità operativa. |

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_RAD.docx
- Versione documento: 1.2
- Sezione/pagine: 3.5.3/71-72-73-74
- Data della conversione: 2026-12-02
- Revisore della conversione: Cristian Vollono
