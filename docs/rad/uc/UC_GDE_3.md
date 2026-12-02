# USE CASE: Svolgimento Attività Didattica

| Campo | Valore |
| --- | --- |
| Identificativo | UC_GDE_3 |
| Data | 13/11/2026 |
| Nome | Svolgimento Attività Didattica |
| Versione | 0.60.000 |
| Autore | Cristian Vollono |
| Descrizione | Uno Studente accede a un’attività assegnata tramite il PIN di accesso dato dal Docente, la avvia e la svolge in classe sulla piattaforma web del Sistema avvalendosi, eventualmente, di una GenAI esterna monitorata dal Sistema entro un tempo massimo prestabilito dal Docente. |
| Attore Principale | Studente<br>Interessi: Accedere alle attività della propria classe, svolgere l’attività in autonomia o con supporto AI entro il tempo massimo previsto e confermare l’elaborato finale. |
| Attori Secondari | N/A |
| Entry Condition | Lo Studente ha effettuato l’accesso alla piattaforma web ed è associato all’aula virtuale della propria classe. Il Docente ha rilasciato l’attività e fornito il PIN di sblocco. |
| Exit Condition On Success | L’attività viene completata e consegnata con successo alla piattaforma web prima o allo scadere del tempo limite. |
| Exit Condition On Failure | L’attività non viene avviata a causa di un codice errato o l’interazione viene interrotta volontariamente dallo Studente. |
| Rilevanza/User Priority | Alta |
| Frequenza Stimata | 2 attività al giorno per studente |
| Extension Point | <Uso AI Generativa Esterna, UC_GIP_1> |
| Generalization of | N/A |

## FLUSSO DI EVENTI PRINCIPALE (MAIN SCENARIO)

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 1 | Attore: | Lo Studente seleziona l’opzione per accedere alla sezione dedicata all’aula virtuale della sua classe. |
| 2 | Sistema: | Il Sistema recupera i dati dell’aula virtuale e mostra l’elenco di attività disponibili. |
| 3 | Attore: | Lo Studente seleziona l’attività da svolgere. |
| 4 | Sistema | Il Sistema richiede l’inserimento del PIN di sblocco (codice numerico a 6 cifre) fornito dal docente. |
| 5 | Attore: | Lo Studente inserisce il PIN di sblocco e conferma l’operazione di avvio. |
| 6 | Sistema | Il Sistema verifica la presenza del PIN di sblocco e la validità, sblocca l’attività, avvia il timer del tempo massimo di svolgimento e ne presenta il contenuto allo Studente. |
| 7 | Attore: | Lo Studente svolge l’attività compilando le proprie risposte sulla piattaforma web. |
| 8 | Attore | Lo Studente consegna l’attività entro il tempo massimo di consegna designato dal Docente. |
| 9 | Sistema: | Il Sistema salva l’elaborato, arresta il timer, aggiorna lo stato dell’attività come “Consegnata” e rende il lavoro visibile al Docente per la valutazione. |

## FLUSSI DI EVENTI ALTERNATIVI / ERRORE

### I Scenario/Flusso di Eventi Alternativo: PIN di accesso errato

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 6.1 | Sistema: | Il Sistema riscontra che il PIN inserito non corrisponde a quello fornito dal Docente, mostra un messaggio d’errore e richiede un nuovo inserimento. |

Il Flusso riprende dal passo 5.

### II Scenario/Flusso di Eventi Alternativo: Abbandono volontario dell’attività

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 7.1a | Attore: | Lo Studente seleziona l’opzione per abbandonare la sessione prima dello scadere del timer. |
| 7.2a | Sistema: | Il Sistema mostra a schermo un alert di conferma per l’abbandono. |
| 7.3a | Attore: | Lo Studente valuta l’alert e conferma l’abbandono. |
| 7.4a | Sistema: | Il Sistema interrompe l’attività, salva lo stato delle interazioni effettuate e marca l’attività come “Abbandonata” e reindirizza lo Studente alla sezione dedicata all’aula virtuale della sua classe. |
| 7.3b | Attore: | Lo Studente valuta l’alert e annulla l’abbandono. |
| 7.4b | Sistema: | Il Sistema chiude la richiesta di conferma e consente allo Studente di proseguire l’attività. |

### III Scenario/Flusso di Eventi Alternativo: Scadenza del tempo massimo dell’attività

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 8.1 | Sistema: | Il Sistema verifica che il tempo massimo impostato dal docente è scaduto, disabilita l’editing delle risposte e mostra a schermo l’avviso “Tempo scaduto”. |
| 8.2 | Sistema: | Il Sistema esegue automaticamente l’invio delle risposte salvate, aggiorna lo stato dell’attività come “Consegnata”. Infine, rende il lavoro visibile al Docente per la valutazione |

### I Scenario/Flusso di Eventi di Errore: Interruzione della sessione

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
|  | Sistema: | In caso di chiusura accidentale del browser o disconnessione, il Sistema mantiene salvato lo stato attuale e consente allo Studente di riprendere lo svolgimento. |

## SPECIAL REQUIREMENTS E NOTE

| Campo | Valore |
| --- | --- |
| Special Requirements | RNF_001, RNF_003, RNF_004, RNF_005, RNF_007, RNF_009, RNF_012, RNF_014 |
| Note | Lo Studente svolge l’attività via interfaccia web senza eseguire upload di file o documenti esterni. |

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_RAD.docx
- Versione documento: 1.2
- Sezione/pagine: 3.5.3/69-70-71
- Data della conversione: 2026-12-02
- Revisore della conversione: Cristian Vollono
