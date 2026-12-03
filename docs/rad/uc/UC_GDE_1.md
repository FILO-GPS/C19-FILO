# USE CASE: Creazione di un’attività

| Campo | Valore |
| --- | --- |
| Identificativo | UC_GDE_1 |
| Data | 14/11/2026 |
| Nome | Creazione di un’attività |
| Versione | 0.30.000 |
| Autore | Erika Soriente |
| Descrizione | Il Docente configura e salva un'esercitazione nell'aula virtuale, impostando i parametri base e associandovi quesiti e policy. |
| Attore Principale | Docente<br>Creare un'attività didattica supportata da policy educative controllate. |
| Attori Secondari | N/A |
| Entry Condition | Il Docente è autenticato nella piattaforma e si trova nella dashboard dell'aula virtuale, pronto a creare un'attività. |
| Exit Condition On Success | L'esercitazione è stata istanziata, comprensiva di policy, in stato non ancora pubblicato. |
| Exit Condition On Failure | L'attività non è stata salvata e l'operazione è stata annullata o interrotta. |
| Rilevanza/User Priority | Alta |
| Frequenza Stimata | 4 creazioni al giorno per docente. |
| Extension Point | N/A |
| Generalization of | N/A |

## FLUSSO DI EVENTI PRINCIPALE (MAIN SCENARIO)

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 1 | Attore: | Il Docente seleziona l'opzione per creare una nuova attività. |
| 2 | Sistema: | Il Sistema mostra il modulo di creazione dell’attività comprensivo delle 3 sezioni (informazioni generali, quesiti – risposta aperta o risposta multipla – e policy applicabili). |
| 3 | Attore: | Il Docente compila i campi informativi (titolo, descrizione, obiettivi didattici, tempo limite) e conferma l’inserimento. |
| 4 | Sistema: | Il Sistema presenta le opzioni per aggiungere un quesito a risposta aperta o multipla. |
| 5 | Attore: | Il Docente seleziona l'opzione per aggiungere un quesito a risposta multipla. |
| 6 | Sistema: | Il Sistema mostra i campi di inserimento per la traccia e per due risposte (il minimo consentito) e la possibilità di aggiungere o eliminare le risposte. |
| 7 | Attore: | Il Docente inserisce i campi richiesti. |
| 8 | Attore: | Il Docente conferma l’inserimento. |
| 9 | Sistema: | Il Sistema verifica che i dati del quesito siano completi e rispettino i vincoli previsti per la tipologia selezionata. Aggiorna la configurazione dell'attività con i dati del quesito. |
| 10 | Sistema: | Il Sistema mostra l'elenco dei quesiti inseriti, consentendone l'aggiunta, la modifica o l'eliminazione. |
| 11 | Attore: | Il Docente conferma il completamento dell'inserimento dei quesiti. |
| 12 | Sistema: | Il Sistema verifica che l'attività contenga almeno un quesito e mostra il catalogo delle policy educative applicabili. |
| 13 | Attore: | Il Docente seleziona le policy educative desiderate e conferma la configurazione. |
| 14 | Sistema: | Il Sistema verifica la completezza e la validità della configurazione dell’attività e ne mostra un’anteprima al Docente. |
| 15 | Attore: | Il Docente esamina l’anteprima e conferma il salvataggio dell’attività. |
| 16 | Sistema: | Il Sistema istanzia l'attività in stato non pubblicato e reindirizza il docente alla dashboard generale dell'aula virtuale, mostrando un messaggio di successo. |

## FLUSSI DI EVENTI ALTERNATIVI / ERRORE

### I Scenario/Flusso di Eventi Alternativo: Inserimento di un quesito a risposta aperta

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 5.1a | Attore: | Il Docente seleziona l’opzione per aggiungere un quesito a risposta aperta. |
| 5.2a | Sistema: | Il Sistema mostra il campo per l'inserimento della traccia del quesito. |
| 5.3a | Attore: | Il Docente inserisce la traccia e conferma l’inserimento del quesito. |

Il flusso riprende al passo 9.

### II Scenario/Flusso di Eventi Alternativo: Aggiunta di ulteriori quesiti

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 11.1a | Attore: | Il Docente seleziona l’opzione per aggiungere un ulteriore quesito. |

Il flusso riprende al passo 4.

### III Scenario/Flusso di Eventi Alternativo: Eliminazione di un quesito

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 11.1b | Attore: | Il Docente seleziona l’opzione per eliminare un quesito inserito. |
| 11.2b | Sistema: | Il Sistema rimuove il quesito selezionato dalla configurazione dell'attività e aggiorna l'elenco dei quesiti. |

Il flusso riprende al passo 10.

### IV Scenario/Flusso di Eventi Alternativo: Modifica di un quesito inserito

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 11.1c | Attore: | Il Docente seleziona l'opzione per modificare un quesito inserito. |
| 11.2c | Sistema: | Il Sistema mostra i dati del quesito selezionato, consentendone la modifica. |
| 11.3c | Attore: | Il Docente apporta le modifiche desiderate e le conferma. |

Il flusso riprende al passo 9.

### V Scenario/Flusso di Eventi Alternativo: Aggiunta di una risposta a un quesito a risposta multipla

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 8.1a | Attore: | Il Docente seleziona l’opzione per aggiungere un’ulteriore risposta. |
| 8.2a | Sistema: | Il Sistema aggiunge un campo per l’inserimento della risposta. |

Il flusso riprende al passo 7.

### VI Scenario/Flusso di Eventi Alternativo: Eliminazione di una risposta a un quesito a risposta multipla

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 8.1b | Attore: | Il Docente seleziona l’opzione per eliminare una risposta. |
| 8.2b | Sistema: | Il Sistema rimuove la risposta selezionata e aggiorna i campi del quesito. |

Il flusso riprende al passo 8.

### VII Scenario/Flusso di Eventi Alternativo: Ritorno al modulo di configurazione

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 15.1a | Attore: | Il Docente revisiona l'anteprima e seleziona l’opzione per tornare al modulo di configurazione. |
| 15.2a | Sistema: | Il Sistema mostra nuovamente il modulo di configurazione, mantenendo i dati precedentemente inseriti. |
| 15.3a | Attore: | Il Docente apporta le modifiche desiderate alle informazioni generali, ai quesiti o alle policy educative, utilizzando le operazioni di configurazione previste, e richiede una nuova anteprima. |

Il flusso riprende al passo 14.

### VIII Scenario/Flusso di Eventi Alternativo: Annullamento dell’operazione

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 3.1a, 5.1b, 7.1a, 8.1c, 11.1d, 13.1a, 15.1b | Attore: | Il Docente seleziona l’opzione per annullare l’operazione in corso. |
| 3.2a, 5.2b, 7.2a, 8.2c, 11.2d, 13.2a, 15.2b | Sistema: | Il Sistema sospende l’operazione e mostra a schermo un alert di conferma per l’annullamento. |
| 3.3a, 5.3b, 7.3a, 8.3c, 11.3d, 13.3a, 15.3b | Attore: | Il Docente valuta l'alert e conferma l’abbandono. |
| 3.4a, 5.4b, 7.4a, 8.4c, 11.4d, 13.4a, 15.4b | Sistema: | Interrompe definitivamente l'operazione di creazione e reindirizza il Docente alla dashboard dell'aula virtuale. |
| 3.3b, 5.3c, 7.3b, 8.3d, 11.3e, 13.3b, 15.3c | Attore: | Il Docente valuta l'alert e decide di non confermare l'annullamento. |
| 3.4b, 5.4c, 7.4b, 8.4d, 11.4e, 13.4b, 15.4c | Sistema: | Il Sistema chiude la richiesta di conferma e consente al Docente di proseguire l'operazione dalla schermata precedentemente visualizzata, mantenendo i dati inseriti. |

### IX Scenario/Flusso di Eventi Alternativo: Dati del quesito incompleti o non validi

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 9.1b | Sistema: | Il Sistema rileva che i dati del quesito sono incompleti o non rispettano i vincoli previsti per la tipologia selezionata, incluso il numero minimo di risposte per i quesiti a risposta multipla. Impedisce la registrazione o l'aggiornamento del quesito nella configurazione dell'attività e segnala al Docente le anomalie riscontrate. |
| 9.2b | Attore: | Il Docente corregge i dati segnalati. |

Il flusso riprende al passo 8.

### X Scenario/Flusso di Eventi Alternativo: Assenza di quesiti nell’attività

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 12.1a | Sistema: | Il Sistema rileva che l'attività non contiene alcun quesito e impedisce il proseguimento dell'operazione, segnalando al Docente la necessità di inserirne almeno uno. |
| 12.2a | Attore: | Il Docente seleziona l'opzione per aggiungere un quesito. |

Il flusso riprende al passo 4.

### XI Scenario/Flusso di Eventi Alternativo: Configurazione dell'attività incompleta o non valida

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 14.1a | Sistema: | Il Sistema rileva la presenza di dati obbligatori mancanti (Titolo, Obiettivi didattici e/o Tempo limite) o non validi nella configurazione dell'attività (Tempo limite non numerico o con valore negativo/nullo) e ne segnala le anomalie al Docente, impedendo il proseguimento dell'operazione. |
| 14.2a | Attore: | Il Docente corregge i dati segnalati e richiede nuovamente la visualizzazione dell'anteprima. |

Il flusso riprende al passo 14.

### I Scenario/Flusso di Eventi di Errore: Interruzione di connessione o chiusura browser

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
|  | Sistema: | In caso di chiusura improvvisa del browser o perdita di connessione, il Sistema interrompe il processo di creazione. |

## SPECIAL REQUIREMENTS E NOTE

| Campo | Valore |
| --- | --- |
| Special Requirements | RNF_001, RNF_004, RNF_005, RNF_007, RNF_014 |
| Note | N/A |

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_RAD.pdf
- Versione documento: 1.2
- Sezione: 3.5.2
- Data della conversione: 2026-12-03
- Revisore della conversione: ES