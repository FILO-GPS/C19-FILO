# USE CASE: Visualizzazione Dashboard

| Campo | Valore |
| --- | --- |
| Identificativo | UC_GUI_3 |
| Data | 08/11/2026 |
| Nome | Visualizzazione Dashboard |
| Versione | 0.10.000 |
| Autore | Alfredo Esposito |
| Descrizione | L'Utente Registrato accede alla vista della dashboard. |
| Attore Principale | Utente Registrato<br>L'Utente Registrato interessato a consultare le informazioni e le funzionalità della propria dashboard. |
| Attori Secondari | N/A |
| Entry Condition | L'Utente Registrato ha effettuato l'accesso alla piattaforma. |
| Exit Condition On Success | Il Sistema mostra la dashboard personalizzata corrispondente all'Utente Registrato. |
| Exit Condition On Failure | Il Sistema non autorizza la visualizzazione dei contenuti a causa del mancato recupero dei dati del profilo. |
| Rilevanza/User Priority | Alta |
| Frequenza Stimata | 5600 visualizzazioni al giorno per istituto. |
| Extension Point | N/A |
| Generalization of | Visualizzazione Dashboard Gestore FILO,<br>Visualizzazione Dashboard Referente,<br>Visualizzazione Dashboard Docente,<br>Visualizzazione Dashboard Studente. |

## FLUSSO DI EVENTI PRINCIPALE (MAIN SCENARIO)

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 1 | Sistema | Il Sistema recupera dal database i dati relativi al profilo dell'Utente Registrato. |
| 2 | Attore | L'Utente Registrato visualizza le informazioni della propria dashboard e le funzionalità per il suo profilo. |

## FLUSSI DI EVENTI ALTERNATIVI / ERRORE

### I Scenario/Flusso di Eventi di Errore: Anomalia nella lettura dei dati da parte del Sistema

| Passo | Soggetto | Azione / Descrizione dell'evento |
| --- | --- | --- |
| 1.1 | Sistema | Il Sistema riscontra un'anomalia nella lettura dei dati dal database, mostrando un messaggio di errore a schermo. |

## SPECIAL REQUIREMENTS E NOTE

| Campo | Valore |
| --- | --- |
| Special Requirements | RNF_001, RNF_003, RNF_004, RNF_005, RNF_007, RNF_014 |
| Note | N/A |

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_RAD.pdf
- Versione documento: 1.2
- Sezione: 3.5.2
- Data della conversione: 2026-12-01
- Revisore della conversione: Alfredo Esposito