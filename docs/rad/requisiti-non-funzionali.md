# Requisiti Non Funzionali

## Usability

| Identificativo | Nome | Descrizione | Priorità |
| --- | --- | --- | --- |
| RNF_001 | Interfaccia Responsive Web | Il Sistema deve adattare dinamicamente il layout visivo dell'interfaccia web alle differenti risoluzioni dello schermo, senza sovrapposizioni di componenti visivi o perdita di informazioni. | High |
| RNF_002 | Feedback non Bloccante | Il Sistema deve mostrare un alert socratico mediante un elemento di overlay visivo non bloccante, consentendo allo Studente di accettare il suggerimento, ignorarlo o riformulare il prompt. | High |

## Reliability

| Identificativo | Nome | Descrizione | Priorità |
| --- | --- | --- | --- |
| RNF_003 | Affidabilità delle Operazioni | Il Sistema può garantire il corretto completamento delle operazioni di salvataggio e recupero dati, evitando che un'operazione interrotta lasci i dati in uno stato inconsistente. | Low |
| RNF_004 | Robustezza del Sistema | Il Sistema deve gestire le eccezioni derivanti da input non validi tramite notifiche di errore. | High |
| RNF_005 | Gestione dei Permessi | Il Sistema deve garantire che ogni Utente possa accedere solo alle operazioni relative ai propri permessi. | High |
| RNF_006 | Resilienza del Sistema | Il Sistema dovrà mantenere attivo il proprio funzionamento in caso di errore. | Medium |

## Performance

| Identificativo | Nome | Descrizione | Priorità |
| --- | --- | --- | --- |
| RNF_007 | Tempo di Risposta | Il Sistema può garantire un tempo di caricamento delle pagine web e di esecuzione standard veloce (entro 2 secondi) durante l'uso ordinario. | Low |
| RNF_008 | Tempestività del Feedback | Il Sistema può permettere l'invio del prompt al motore di policy e mostrare l'eventuale feedback socratico con un ritardo contenuto (entro 2 secondi). | Low |
| RNF_009 | Concorrenza degli Utenti | Il Sistema può garantire il corretto funzionamento anche in caso di molteplici utenti collegati contemporaneamente. | Low |

## Supportability

| Identificativo | Nome | Descrizione | Priorità |
| --- | --- | --- | --- |
| RNF_010 | Manutenibilità del Codice | Il Sistema deve comprendere un codice sorgente che rispetta le convenzioni di stile e formattazione verificate tramite CheckStyle. | High |
| RNF_011 | Struttura Modulare del Codice | Il Sistema deve presentare un codice sorgente organizzato in modo modulare per facilitare modifiche, correzioni e manutenzione futura. | High |
| RNF_012 | Portabilità | Il Sistema dovrà essere eseguibile sui principali web browser basati su Chromium, quali Google Chrome e Microsoft Edge. | Medium |

## Implementation / Interface

| Identificativo | Nome | Descrizione | Priorità |
| --- | --- | --- | --- |
| RNF_013 | Integrazione Estensione con Servizio AI Supportato | Il Sistema deve garantire che l'estensione browser intercetti gli eventi del DOM della pagina web del servizio di AI generativa supportato. | High |
| RNF_014 | Accesso alla Piattaforma | La piattaforma web del Sistema deve essere accessibile direttamente via browser senza richiedere l'installazione di software aggiuntivo sul client. | High |

## Packaging

| RNF_015 | Installazione del Sistema | L'estensione browser deve essere distribuita mediante un pacchetto installabile (estensione manifest V3) caricabile sui browser supportati. | High |

## Legal

| RNF_016 | Riservatezza e Gestione dei Dati Scolastici | Il Sistema dovrà garantire la riservatezza dei dati personali degli utenti in conformità al Regolamento UE 2016/679 (GDPR), memorizzando le password degli account esclusivamente sotto forma di hash, calcolato con algoritmi di hashing sicuri. | Medium |

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_RAD.pdf
- Versione documento: 1.2
- Sezione: 3.4
- Data della conversione: 2026-12-03
- Revisore della conversione: ES