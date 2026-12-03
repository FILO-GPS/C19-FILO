# USE CASE: Creazione aula virtuale

| Campo                     | Valore                                                                                                         |
| ------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Identificativo            | UC_GUI_4                                                                                                       |
| Data                      | 02/12/2026                                                                                                     |
| Nome                      | Creazione aula virtuale                                                                                        |
| Versione                  | 0.80.000                                                                                                       |
| Autore                    | Angelo Verolla                                                                                                 |
| Descrizione               | Il referente d’istituto crea una nuova aula virtuale (classe)                                                  |
| Attore Principale         | Referente d'istituto (colui che ha il compito di creare classi all'interno dell'istituto)                      |
| Attori Secondari          | N/A                                                                                                            |
| Entry Condition           | Il Referente è autenticato e si trova nella dashboard per creare una nuova aula virtuale                       |
| Exit Condition On Success | L’aula virtuale è istanziata, viene fatta l’associazione studenti-docenti e la notifica di creazione è inviata |
| Exit Condition On Failure | L’aula virtuale non viene creata                                                                               |
| Rilevanza/User Priority   | Alta                                                                                                           |
| Frequenza Stimata         | 30/anno                                                                                                        |
| Extension Point           | N/A                                                                                                            |
| Generalization of         | N/A                                                                                                            |

## FLUSSO DI EVENTI PRINCIPALE (MAIN SCENARIO)

| Passo | Soggetto | Azione / Descrizione dell'evento                                                                                                                                                                                                                                                                  |
| ----- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Attore   | Il Referente seleziona la funzione di aggiunta dell’aula.                                                                                                                                                                                                                                         |
| 2     | Sistema  | Il Sistema mostra un modulo dove immettere classe e sezione dell’aula virtuale.                                                                                                                                                                                                                   |
| 3     | Attore   | Il Referente inserisce classe e sezione, dopodiché procede alla sezione successiva.                                                                                                                                                                                                               |
| 4     | Sistema  | Il Sistema verifica che classe e sezione siano compilati, validi (classe deve essere un numero da 1 a 5 e sezione deve essere una lettera) e che non siano già esistenti nel database. Dopodiché il Sistema mostra al Referente la pagina successiva dove inserire le e-mail degli studenti.      |
| 5     | Attore   | Il Referente inserisce le e-mail degli studenti e procede alla sezione successiva.                                                                                                                                                                                                                |
| 6     | Sistema  | Il Sistema verifica compilazione e validità delle e-mail studenti (ovvero che rispettino il formato nomeutente@dominio), dopodiché mostra al Referente la pagina successiva dove inserire le e-mail dei docenti.                                                                                  |
| 7     | Attore   | Il Referente inserisce le e-mail dei docenti e conferma la creazione dell’aula virtuale.                                                                                                                                                                                                          |
| 8     | Sistema  | Il Sistema verifica la compilazione e validità delle e-mail docenti (ovvero che rispettino il formato nomeutente@dominio), crea l’aula virtuale, mostra al Referente un messaggio di conferma attestante l’avvenuta creazione della classe e invia una notifica via e-mail agli utenti coinvolti. |

## FLUSSI DI EVENTI ALTERNATIVI / ERRORE

### I Scenario/Flusso di Eventi Alternativo: classe/sezione non compilati

| Passo | Soggetto | Azione / Descrizione dell'evento                                                                                                           |
| ----- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 4.1.1 | Sistema  | Il Sistema segnala al Referente tramite un messaggio d’errore che la classe e/o la sezione non sono compilati, impedendogli di proseguire. |

Il Flusso riprende dal passo 3.

### II Scenario/Flusso di Eventi Alternativo: classe/sezione non rispettano il formato richiesto

| Passo | Soggetto | Azione / Descrizione dell'evento                                                                                                                            |
| ----- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4.2.1 | Sistema  | Il Sistema segnala al Referente tramite un messaggio d’errore che la classe e/o la sezione non rispettano il formato richiesto, impedendogli di proseguire. |

Il Flusso riprende dal passo 3.

### III Scenario/Flusso di Eventi Alternativo: aula virtuale già esistente

| Passo | Soggetto | Azione / Descrizione dell'evento                                                                                                                                             |
| ----- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4.3.1 | Sistema  | Il sistema segnala al referente tramite un messaggio d’errore che l’aula virtuale con classe e sezione inseriti sono già esistenti nel database, impedendogli di proseguire. |

Il Flusso riprende dal passo 3.

### IV Scenario/Flusso di Eventi Alternativo: nessuna e-mail studente inserita

| Passo | Soggetto | Azione / Descrizione dell'evento                                                                                                            |
| ----- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 6.1.1 | Sistema  | Il Sistema segnala al Referente tramite un messaggio d’errore che non è stata inserita nessuna e-mail studente, impedendogli di proseguire. |

Il Flusso riprende dal passo 5.

### V Scenario/Flusso di Eventi Alternativo: e-mail di uno o più studenti non corretta

| Passo | Soggetto | Azione / Descrizione dell'evento                                                                                                                                                  |
| ----- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 6.2.1 | Sistema  | Il Sistema segnala al Referente tramite un messaggio d’errore che una o più e-mail degli studenti non rispettano il formato mail (nomeutente@dominio) impedendogli di proseguire. |

Il Flusso riprende dal passo 5.

### VI Scenario/Flusso di Eventi Alternativo: nessuna e-mail docente inserita

| Passo | Soggetto | Azione / Descrizione dell'evento                                                                                                          |
| ----- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 8.1.1 | Sistema  | Il Sistema segnala al Referente tramite un messaggio d’errore che non è stata inserita nessuna e-mail docente, impedendogli di proseguire |

Il Flusso riprende dal passo 7.

### VII Scenario/Flusso di Eventi Alternativo: e-mail di uno o più docenti non corretta

| Passo | Soggetto | Azione / Descrizione dell'evento                                                                                                                                               |
| ----- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 8.2.1 | Sistema  | Il Sistema segnala al Referente tramite un messaggio d’errore che una o più e-mail dei docenti non rispettano il formato mail (nomeutente@dominio) impedendogli di proseguire. |

Il Flusso riprende dal passo 7.

### VIII Scenario/Flusso di Eventi Alternativo: Annullamento creazione

| Passo               | Soggetto | Azione / Descrizione dell'evento                                                                                                      |
| ------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 3.1.1, 5.1.1, 7.1.1 | Attore   | Il Referente decide di annullare la creazione dell’aula.                                                                              |
| 3.1.2, 5.1.2, 7.1.2 | Sistema  | Il Sistema chiede al Referente di confermare l’annullamento.                                                                          |
| 3.1.3, 5.1.3, 7.1.3 | Attore   | Il Referente conferma l’annullamento della creazione dell’aula.                                                                       |
| 3.1.4, 5.1.4, 7.1.4 | Sistema  | Il Sistema segnala al Referente che la creazione dell’aula è stata annullata.                                                         |
| 3.2.1, 5.2.1, 7.2.1 | Attore   | Il Referente non conferma l’annullamento della creazione dell’aula                                                                    |
| 3.2.2, 5.2.2, 7.2.2 | Sistema  | Il sistema consente al referente di proseguire l'operazione dalla schermata precedentemente visualizzata, mantenendo i dati inseriti. |

### I Scenario/Flusso di Eventi di Errore: Chiusura accidentale del browser/perdita di connessione

| Passo | Soggetto | Azione / Descrizione dell'evento                                                                                                                 |
| ----- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
|       | Sistema  | In caso di chiusura accidentale del browser o perdita di connessione ad Internet, il Sistema chiude la sessione e annulla la creazione dell’aula |

## SPECIAL REQUIREMENTS E NOTE

| Campo                | Valore                                                                 |
| -------------------- | ---------------------------------------------------------------------- |
| Special Requirements | RNF_001, RNF_003, RNF_004, RNF_005, RNF_006, RNF_007, RNF_012, RNF_014 |
| Note                 | N/A                                                                    |

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_RAD.docx
- Versione documento: 1.2
- Sezione/pagine: Sezione 3.5.2 - Use case Model, pp.56-59
- Data della conversione: 2026-12-01
- Revisore della conversione: Angelo Verolla
