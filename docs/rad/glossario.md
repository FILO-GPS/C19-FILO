# Glossario

| Termine | Definizione |
| --- | --- |
| AI Generativa (GenAI) | Sistemi di intelligenza artificiale in grado di generare contenuti testuali o multimediali a partire da un prompt dell'utente (es. ChatGPT), monitorati dal Sistema FILO durante lo svolgimento delle attività didattiche. |
| AI Literacy | Insieme delle competenze cognitive, critiche ed etiche necessarie per comprendere, valutare e utilizzare in modo consapevole e responsabile gli strumenti di intelligenza artificiale. |
| Alert Socratico | Avviso educativo non bloccante mostrato tramite overlay visivo quando lo studente formula un prompt non conforme alle policy attive; stimola la riflessione critica e propone una riformulazione guidata offrendo tre opzioni (Accetta suggerimento, Ignora e procedi, Riformula tu). |
| Attività Didattica | Esercitazione creata e configurata dal Docente all'interno di un'aula virtuale, comprensiva di informazioni generali, quesiti (a risposta aperta o multipla), tempo limite, policy educative associate e PIN univoco di rilascio. Il ciclo di vita è composto da 3 stati: InConfigurazione, Non Pubblicata, Rilasciata. |
| Aula Virtuale | Spazio digitale corrispondente a una specifica classe e sezione scolastica, istanziato dal Referente d'Istituto e associato ai rispettivi docenti, studenti e attività didattiche. |
| Browser Extension (Estensione Browser) | Componente software lato client, pacchettizzato secondo lo standard Manifest V3 per browser basati su Chromium, incaricato di riconoscere i servizi di GenAI supportati, intercettare gli eventi del DOM relativi all'invio dei prompt e visualizzare l'alert socratico. |
| CheckStyle | Strumento di analisi statica del codice impiegato per verificare automaticamente il rispetto delle convenzioni di stile, leggibilità e formattazione del codice sorgente. |
| Docente | Utente didattico abilitato alla creazione, modifica e rilascio delle attività didattiche nelle proprie aule virtuali, alla selezione delle policy educative, alla consultazione dei report sull'uso dell'AI e alla valutazione degli elaborati. |
| DOM | Rappresentazione strutturata ad albero degli elementi di una pagina web, monitorata dalla browser extension per intercettare l'inserimento e l'invio dei prompt verso le piattaforme di GenAI. |
| Elaborato | Insieme delle risposte prodotte dallo studente durante lo svolgimento di un'attività didattica; attraversa un ciclo di vita articolato negli stati InCompilazione, Consegnato, Abbandonato e Valutato. |
| Feedback Non Bloccante | Modalità di intervento pedagogico che segnala allo studente un uso potenzialmente disadattivo dell'AI proponendo alternative formative, senza però impedire la prosecuzione dell'interazione né limitare l'autonomia decisionale dello studente. |
| FURPS+ | Modello di classificazione dei requisiti software adottato per organizzare i requisiti non funzionali del Sistema nelle categorie Usability, Reliability, Performance, Supportability, Implementation, Interface, Operations, Packaging e Legal. |
| GDPR | Regolamento (UE) 2016/679 sulla protezione dei dati personali. |
| Gestore FILO | Amministratore generale della piattaforma incaricato di registrare gli istituti scolastici aderenti al Sistema e di assegnare i relativi Referenti d'Istituto. |
| Hashing | Tecnica crittografica unidirezionale utilizzata per memorizzare in forma cifrata non reversibile le password degli utenti, garantendo la riservatezza delle credenziali in conformità al GDPR. |
| LLM | Modello linguistico di grandi dimensioni addestrato su vasti corpora testuali, alla base del funzionamento dei servizi di AI generativa e dell'analisi semantica dei prompt. |
| LLM Gateway | Componente di intermediazione architetturale che incapsula la comunicazione con il modello linguistico (LLM), gestendo la formattazione dei prompt tecnici e il parsing delle risposte strutturate. |
| Manifest V3 | Specifica architetturale standard per lo sviluppo e il packaging di estensioni installabili sui browser basati su Chromium (quali Google Chrome e Microsoft Edge). |
| Overlay Visivo | Elemento grafico sovrapposto dinamicamente all'interfaccia web del servizio di AI generativa esterno per mostrare l'alert socratico senza interrompere la sessione di navigazione dello studente. |
| PIN di Accesso / di Sblocco | Codice numerico univoco impiegato nel Sistema con due distinte finalità: il PIN temporaneo inviato via e-mail per verificare l'identità e attivare l'account al primo accesso, e il PIN di sblocco generato dal docente per consentire agli studenti l'avvio di un'attività rilasciata. |
| Policy Educativa | Regola o criterio pedagogico selezionabile dal Docente da un catalogo predefinito e associabile a un'esercitazione per orientare e valutare la conformità delle interazioni degli studenti con la GenAI (es. Validazione Pedagogica, Riosservazione del problema). |
| Prompt | Richiesta o istruzione testuale formulata dall'utente e inviata a un servizio di AI generativa per ottenere una risposta o un supporto. |
| Prompt Disadattivo | Richiesta inviata a un servizio di AI generativa che viola le policy educative attive per l'esercitazione in corso, ad esempio delegando integralmente all'AI la risoluzione dell'esercizio senza rielaborazione autonoma da parte dello studente. |
| Referente d'Istituto | Delegato scolastico designato dal Gestore FILO responsabile della creazione e gestione delle aule virtuali, dell'associazione di docenti e studenti alle classi e della consultazione dei report statistici aggregati d'istituto. |
| Report sull'uso dell'AI (Report AI) | Documento analitico o statistico generato dal Sistema a partire dalle interazioni tracciate con la GenAI; è consultabile ed esportabile in tre forme: report dettagliato di singolo studente, report quadrimestrale di classe e report aggregato d'istituto. |
| Riosservazione del Probelma | Policy educativa che invita lo Studente a riesaminare il testo e i dati del problema prima di chiedere supporto alla GenAI. |
| Studente | Utente didattico associato a un'aula virtuale che svolge le attività assegnate, può avvalersi di servizi di GenAI supportati sotto il monitoraggio dell'estensione browser e consulta le valutazioni ricevute. |
| Utente Didattico | Generalizzazione che raggruppa i ruoli direttamente coinvolti nei processi di insegnamento e apprendimento sulla piattaforma, ovvero Docente e Studente. |
| Utente Registrato | Generalizzazione che comprende tutti gli attori dotati di un account personale autenticato sulla piattaforma FILO (Gestore FILO, Referente d'Istituto e Utente Didattico). |
| Validazione Pedagogica | Policy educativa che richiede allo studente di esplicitare il proprio ragionamento o tentativo iniziale e di impostare vincoli formativi nel prompt (chiedendo indizi anziché la soluzione diretta) prima di interrogare l'AI generativa. |
| Ruoli Vincolati | Policy educativa che verifica l’inquadramento relazionale assegnato all’AI, accertando la presenza esplicita di un ruolo maieutico guidato (AI-Tutor, AI-Coach, AI-Mentor, AI-Simulator, AI-Teammate) affinché lo studente resti soggetto cognitivamente attivo. |

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_RAD.pdf
- Versione documento: 1.2
- Sezione: 4
- Data della conversione: 2026-12-03
- Revisore della conversione: ES