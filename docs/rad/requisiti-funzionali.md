# Requisiti Funzionali

## RF_GUI

| Identificativo | Nome | Descrizione | Attori | Priorità |
| --- | --- | --- | --- | --- |
| RF_GUI_001 | Registrazione Istituto | Il Sistema può permettere al Gestore FILO di registrare un istituto scolastico sulla piattaforma web inserendo i dati richiesti e designandone il Referente d’Istituto. | Gestore FILO | Bassa |
| RF_GUI_002 | Invio e-mail invito per Referente | Il Sistema può fornire al Referente un’ e-mail, inviata automaticamente, contenente il link di invito alla piattaforma. | Referente d’Istituto | Bassa |
| RF_GUI_003 | Primo Accesso Referente | Il Sistema può permettere al Referente d'Istituto di effettuare il primo accesso tramite un PIN di attivazione ricevuto via e-mail, generato dal Sistema. | Referente d’Istituto | Bassa |
| RF_GUI_004 | Creazione Password Referente | Il Sistema può permettere al Referente d'Istituto di impostare una nuova password personale al primo accesso, vincolando il proseguimento della navigazione alla scelta della nuova password. | Referente d’Istituto | Bassa |
| RF_GUI_005 | Primo Accesso Utente Didattico | Il Sistema deve permettere all'Utente Didattico di effettuare il primo accesso tramite il PIN di attivazione ricevuto via e-mail, generato dal Sistema. | Utente Didattico | Alta |
| RF_GUI_006 | Creazione Password Utente Didattico | Il Sistema deve permettere all'Utente Didattico di impostare una nuova password personale al primo accesso, vincolando il proseguimento della navigazione alla scelta della nuova password. | Utente Didattico | Alta |
| RF_GUI_007 | Login | Il Sistema deve permettere agli Utenti Registrati di autenticarsi alla piattaforma mediante credenziali personali. | Utente Registrato | Alta |
| RF_GUI_008 | Logout | Il Sistema deve permettere all'Utente Registrato, autenticato, di disconnettersi dalla piattaforma web. | Utente Registrato | Alta |
| RF_GUI_009 | Creazione Aula | Il Sistema deve permettere al Referente d'Istituto di creare le aule virtuali (classi) all'interno della piattaforma web, notificando tramite e-mail gli utenti coinvolti. | Referente d’Istituto | Alta |
| RF_GUI_010 | Modifica Aula | Il Sistema dovrà permettere al Referente d'Istituto di modificare le aule virtuali (classi) all'interno della piattaforma web. | Referente d’Istituto | Media |
| RF_GUI_011 | Associazione Utenti | Il Sistema deve permettere al Referente d'Istituto di associare i docenti e gli studenti alla classe di appartenenza. | Referente d’Istituto | Alta |
| RF_GUI_012 | Visualizzazione Profilo Personale | Il Sistema dovrà permettere all'Utente Registrato di visualizzare il proprio profilo personale. | Utente Registrato | Media |

## RF_GDE

| Identificativo | Nome | Descrizione | Attori | Priorità |
| --- | --- | --- | --- | --- |
| RF_GDE_001 | Pianificazione Attività Didattica | Il Sistema deve permettere al Docente di creare un'attività didattica, mantenendola visibile esclusivamente al docente che l'ha istanziata prima del rilascio alla classe. | Docente | Alta |
| RF_GDE_002 | Rilascio Attività Didattica | Il Sistema deve permettere al Docente di rendere visibile l'attività, generando un codice di accesso. | Docente | Alta |
| RF_GDE_003 | Accesso Studente all’Attività | Il Sistema deve permettere allo Studente di accedere alle attività didattiche disponibili nella propria classe inserendo il codice rilasciato dal docente. | Studente | Alta |
| RF_GDE_004 | Modifica Attività Didattica | Il Sistema dovrà permettere al Docente di intervenire su un'attività creata, ma non resa visibile per modificarne i dettagli. | Docente | Media |
| RF_GDE_005 | Gestione campi obbligatori | Il Sistema deve impedire il salvataggio di moduli che presentano campi obbligatori non compilati dall'Utente Registrato. | Utente Registrato | Alta |
| RF_GDE_006 | Gestione Validazione campi | Il Sistema deve segnalare all'Utente Registrato i campi che non rispettano le regole di validazione previste. | Utente Registrato | Alta |
| RF_GDE_007 | Aggiunta Valutazione Attività | Il Sistema deve permettere al Docente di valutare l'esercitazione svolta dallo Studente. | Docente | Alta |
| RF_GDE_008 | Consultazione Valutazione Attività | Il Sistema dovrà permettere allo Studente di consultare la valutazione fornita dal Docente. | Studente | Media |
| RF_GDE_009 | Gestione Timer | Il Sistema deve gestire il timer di svolgimento dell’attività didattica impostato dal Docente, avviandolo allo sblocco da parte dello Studente. | Studente | Alta |
| RF_GDE_010 | Salvataggio Bozza valutazione | Il Sistema deve permettere al Docente di salvare in bozza una valutazione anche parzialmente compilata senza rendere visibile l'esito allo Studente. | Docente | Alta |
| RF_GDE_011 | Svolgimento attività | Il Sistema deve permettere allo Studente di svolgere un'attività didattica avviata compilando le risposte ai quesiti. | Studente | Alta |
| RF_GDE_012 | Consegna elaborato | Il Sistema deve permettere allo Studente di consegnare l'elaborato di un'attività didattica in svolgimento. | Studente | Alta |
| RF_GDE_013 | Abbandono Attività | Il Sistema deve permettere allo Studente di abbandonare volontariamente un'attività didattica in svolgimento. | Studente | Alta |
| RF_GDE_014 | Salvataggio Progressivo Elaborato | Il Sistema deve salvare progressivamente le risposte inserite dallo Studente durante lo svolgimento di un'attività didattica | Studente | Alta |

## RF_GIP

| Identificativo | Nome | Descrizione | Attori | Priorità |
| --- | --- | --- | --- | --- |
| RF_GIP_001 | Consultazione Policy dell’Attività | Il Sistema deve permettere al Docente di consultare il catalogo delle policy educative associabili all’attività. | Docente | Alta |
| RF_GIP_002 | Intercettazione Prompt via Browser Extension | Il Sistema deve intercettare i prompt inviati dallo Studente verso un servizio di AI generativa supportato durante lo svolgimento dell'attività. | Studente | Alta |
| RF_GIP_003 | Interazione Conforme alle Policy | Il Sistema deve permettere allo Studente di proseguire l’interazione con l’AI generativa senza interruzioni qualora il prompt formulato rispetti le policy attive. | Studente | Alta |
| RF_GIP_004 | Generazione Alert Socratico | Il Sistema deve mostrare allo Studente un alert socratico non bloccante qualora venga intercettato un prompt disadattivo. | Studente | Alta |
| RF_GIP_005 | Accettazione Alert Socratico | Il Sistema deve permettere allo Studente di accettare il prompt suggerito dall'alert socratico durante l'interazione monitorata. | Studente | Alta |
| RF_GIP_006 | Rifiuto Alert Socratico | Il Sistema deve permettere allo Studente di rifiutare il prompt suggerito dall'alert socratico durante l'interazione monitorata. | Studente | Alta |
| RF_GIP_007 | Prosecuzione Interazione | Il Sistema deve permettere allo Studente di proseguire l'interazione con l'AI generativa senza che la risposta venga bloccata. | Studente | Alta |
| RF_GIP_008 | Riformulazione Manuale del prompt | Il Sistema deve permettere allo Studente di scegliere l'opzione di riformulazione manuale del prompt, consentendo l'inserimento e l'invio di un nuovo prompt da sottoporre nuovamente a verifica. | Studente | Alta |
| RF_GIP_009 | Tracciamento Interazioni AI | Il Sistema deve registrare i dati delle interazioni monitorate dello Studente con i servizi di AI generativa supportati, associandoli all'attività didattica di riferimento | Studente | Alta |

## RF_GRP

| Identificativo | Nome | Descrizione | Attori | Priorità |
| --- | --- | --- | --- | --- |
| RF_GRP_001 | Generazione Report Studente | Il Sistema deve generare il report relativo all'utilizzo dell'AI generativa da parte di uno Studente durante un'attività didattica, basandosi sulle interazioni tracciate. | Studente | Alta |
| RF_GRP_002 | Generazione Report di Classe | Il Sistema dovrà generare il report quadrimestrale aggregato relativo all'utilizzo dell'AI generativa da parte di una classe, basandosi sulle interazioni tracciate. | Studente | Media |
| RF_GRP_003 | Generazione Report d'Istituto | Il Sistema dovrà generare il report quadrimestrale aggregato relativo all'utilizzo dell'AI generativa a livello d'Istituto, basandosi sulle interazioni tracciate. | Studente | Bassa |
| RF_GRP_004 | Visualizzazione Report Studente | Il Sistema deve permettere al Docente di consultare il report generato per uno specifico Studente. | Docente | Alta |
| RF_GRP_005 | Visualizzazione Report di classe | Il Sistema dovrà permettere al Docente di consultare il report quadrimestrale generato riferito alla classe. | Docente | Media |
| RF_GRP_006 | Applicazione Filtri per Visualizzazione dei Report | Il Sistema potrà permettere al Docente di applicare filtri per personalizzare la visualizzazione dei report. | Docente | Bassa |
| RF_GRP_007 | Visualizzazione Report d’Istituto | Il Sistema potrà permettere al Referente d'Istituto di consultare il report generato riferito all'intero istituto. | Referente d’Istituto | Bassa |
| RF_GRP_008 | Esportazione e Scaricamento Report | Il Sistema deve permettere al Docente di esportare e scaricare sul proprio dispositivo i report generati (di singolo studente o di classe quadrimestrale) previa consultazione. | Docente | Alta |
| RF_GRP_009 | Esportazione e Scaricamento Report d’istituto | Il Sistema potrà permettere al Referente d'Istituto di esportare e scaricare sul proprio dispositivo i report generati (di aggregato d'istituto) previa consultazione. | Referente d’Istituto | Bassa |

## Riferimento all'artefatto originale

- Documento: 2026_C19_RAD.pdf
- Versione documento: 1.2
- Sezione/pagine: 3.3
- Data della conversione: 2026-12-03
- Revisore della conversione: ES