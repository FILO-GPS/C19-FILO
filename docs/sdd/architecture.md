# Architettura Software del Sistema Proposto

## Panoramica

Il Sistema FILO adotta lo stile architetturale Three-Tier combinato con una decomposizione orizzontale per aree funzionali. Questa impostazione garantisce basso accoppiamento tra presentazione, logica di business e persistenza, favorendo la modificabilità e la manutenibilità dell'intero Sistema:

- **Interface Layer:** contiene gli oggetti Boundary responsabili dell'interazione con gli utenti finali e l'overlay grafico non bloccante dell'estensione browser.
- **Application Logic Layer:** contiene gli oggetti Control ed Entity che implementano la logica applicativa, organizzati in sottosistemi con responsabilità funzionali specifiche, individuati a partire dalle quattro macrocategorie del RAD (GUI, GDE, GIP e GRP).
- **Storage Layer:** si occupa esclusivamente della memorizzazione, dell'interrogazione e dell'integrità dei dati persistenti, disaccoppiando l'accesso al database dalla logica di business.

Sul piano tecnologico, per lo sviluppo della piattaforma web verrà utilizzato Next.js affiancato da Tailwind CSS, in quanto garantisce una serie di vantaggi in linea con i Design Goals individuati:

- **Interfaccia Reattiva e Responsiva:** consente, tramite l'uso combinato di componenti React e fogli di stile CSS, di realizzare viste dinamiche e adattabili alle diverse risoluzioni dello schermo senza richiedere installazioni aggiuntive sui client scolastici.
- **Prestazioni e Reattività:** ottimizza i tempi di caricamento delle pagine e la gestione delle richieste concorrenti durante le attività didattiche.

Per la componente dedicata al monitoraggio contestuale delle interazioni con i servizi di GenAI supportati, verrà sviluppata una Browser Extension conforme allo standard Manifest V3 (compilato mediante il build tool Vite) capace di intercettare gli eventi del DOM in modo non bloccante e tollerante ai guasti, comunicando con il back-end Next.js tramite richieste HTTPS.

Infine, per la gestione dei dati persistenti nello Storage Layer verrà utilizzato il RDBMS PostgreSQL, scelto per garantire il supporto ad accessi concorrenti multiutente, la sicurezza dei dati e l'esecuzione di transazioni atomiche sulle operazioni critiche.

## Decomposizione in Sottosistemi

Basandoci sullo stile architetturale Three-Tier, sulle caratteristiche del Sistema e sui requisiti funzionali analizzarti dal RAD, sono stati individuati i seguenti sottosistemi:

- **Web Client:** si occupa di realizzare l'interfaccia utente responsiva della piattaforma web per i quattro ruoli del Sistema (Gestore FILO, Referente d'Istituto, Docente e Studente), gestendo la presentazione delle dashboard e delle notifiche di Sistema. Operando esclusivamente come livello di presentazione, non espone servizi ad altri sottosistemi, ma interagisce direttamente con i sottosistemi applicativi Gestione Autenticazione e Accessi, Gestione Istituti e Aule, Gestione Attività e Valutazione, Gestione Svolgimento e Interazioni AI e Gestione Reportistica per invocare le rispettive funzionalità.
- **Browser Extension:** si occupa di operare lato client sui browser per riconoscere i servizi di AI generativa supportati, intercettare gli eventi del DOM relativi all'invio dei prompt e mostrare l'overlay visivo non bloccante dell'alert socratico, operando esclusivamente come livello di presentazione senza esporre servizi verso altri moduli e dipendendo unicamente da Gestione Svolgimento e Interazioni AI per delegare l’analisi dei prompt intercettati e delle interazioni dello studente.
- **Gestione Autenticazione e Accessi:** si occupa di gestire l'identità e la sicurezza degli utenti, comprendendo l'attivazione degli account al primo accesso tramite PIN temporaneo, l'autenticazione (login), la gestione delle sessioni, il controllo degli accessi basato sui ruoli e l'invio delle comunicazioni di servizio tramite e-mail. Espone servizi di autenticazione, verifica dei permessi, gestione delle sessioni e invio di notifiche e-mail sia al Web Client, alla Browser Extension, sia ai sottosistemi applicativi Gestione Istituti e Aule e Gestione Attività e Valutazione; per la persistenza dei dati di account e sessioni si appoggia allo Storage.
- **Gestione Istituti e Aule:** si occupa di gestire la struttura organizzativa scolastica, includendo la registrazione degli istituti scolastici da parte del Gestore FILO, la creazione e modifica delle aule virtuali e l'associazione di docenti e studenti alle rispettive classi (funzionalità per il Referente D’Istituto). Mette a disposizione del Web Client i servizi per l'amministrazione degli istituti e delle classi, dipendendo da Gestione Autenticazione e Accessi (per l'accesso agli account e l'inoltro delle relative comunicazioni via e-mail) e dallo Storage per il salvataggio e il recupero della struttura scolastica.
- **Gestione Attività e Valutazione:** si occupa di gestire il ciclo di vita didattico asincrono curato dal docente, comprendendo la creazione e configurazione delle attività didattiche, l'associazione delle policy educative, il rilascio delle esercitazioni tramite codice PIN univoco e la valutazione finale degli elaborati. Espone verso il Web Client i servizi di configurazione, rilascio e valutazione delle esercitazioni, utilizzando a sua volta i servizi di Gestione Autenticazione e Accessi (per la verifica dei permessi), di Gestione Reportistica (per recuperare il report sull'uso dell'AI durante la correzione degli elaborati) e dello Storage.
- **Gestione Svolgimento e Interazioni AI:** si occupa di gestire il ciclo di vita delle esercitazioni in svolgimento dello studente e di orchestrare il flusso di supervisione delle interazioni con la GenAI. In particolare, recupera le policy educative associate all'attività corrente, coordina la verifica di conformità dei prompt intercettati, gestisce il ciclo di vita dell'eventuale alert socratico (recependo la decisione dello studente tra accettazione del suggerimento, riformulazione manuale o invio originale) e registra lo storico delle interazioni. Offre al Web Client i servizi per l'accesso tramite PIN, lo svolgimento cronometrato e la consegna delle attività, ed espone alla Browser Extension i servizi di verifica pedagogica dei prompt e tracciamento delle interazioni; per operare dipende da LLM Gateway (per l'analisi semantica delle richieste) e dallo Storage (per il recupero delle policy e il salvataggio di elaborati e storico).
- **Gestione Reportistica:** si occupa di elaborare i dati tracciati delle interazioni AI per generare, filtrare ed esportare i report dettagliati per singolo studente, i report quadrimestrali di classe e i report aggregati a livello d'istituto, garantendo la conformità ai vincoli di riservatezza, anonimizzazione e autorizzazione previsti per ciascun ruolo. Espone servizi di elaborazione, consultazione filtrata ed esportazione dei report sia al Web Client (per docenti e referenti d'istituto), sia a Gestione Attività e Valutazione (a supporto della fase di correzione), appoggiandosi allo Storage per l'interrogazione dei dati storici tracciati.
- **LLM Gateway:** si occupa di incapsulare e isolare l'integrazione tecnica verso il servizio LLM esterno, disaccoppiando la logica di dominio dai dettagli del provider. Gestisce esclusivamente la costruzione del payload e dei system prompt tecnici a partire dai parametri ricevuti, l'invocazione delle API e il parsing delle risposte del modello in un formato dati interno. Espone unicamente a Gestione Svolgimento e Interazioni AI il servizio di analisi dei prompt rispetto alle policy educative e di generazione dei suggerimenti socratici, senza dipendere da altri sottosistemi interni né dallo Storage.
- **Storage:** si occupa dell'interfacciamento esclusivo con il RDBMS, gestendo la memorizzazione, l'interrogazione e l'integrità transazionale dei dati persistenti e disaccoppiando tutti i sottosistemi applicativi dallo schema fisico della base di dati verso tutti i sottosistemi dell'Application Logic Layer che gestiscono dati persistenti (Gestione Autenticazione e Accessi, Gestione Istituti e Aule, Gestione Attività e Valutazione, Gestione Svolgimento e Interazioni AI e Gestione Reportistica), fungendo esclusivamente da fornitore di servizi senza dipendere da alcun altro sottosistema applicativo.

## Diagramma Architetturale

Come già descritto nella Panoramica, il seguente Diagramma Architetturale organizza i sottosistemi individuati su tre livelli distinti secondo lo stile Three-Tier:

- **Interface Layer:** raggruppa i moduli client (Web Client e Browser Extension) responsabili della presentazione dell'interfaccia grafica e dell'intercettazione degli eventi utente.
- **Application Logic Layer:** raggruppa i moduli che implementano la logica applicativa e di orchestrazione (Gestione Autenticazione e Accessi, Gestione Istituti e Aule, Gestione Attività e Valutazione, Gestione Svolgimento e Interazioni AI, Gestione Reportistica e LLM Gateway).
- **Storage Layer:** contiene il modulo Storage, che espone i servizi di accesso ai dati persistenti e disaccoppia i sottosistemi applicativi dal RDBMS PostgreSQL.

## Mapping Hardware/Software

Il Sistema si presenta con due componenti di interfaccia: una browser extension, che mostra le informazioni sull’attività corrente e gli alert socratici, e la dashboard della piattaforma, che offre funzionalità differenziate a seconda dell’attore che vi accede.

Per quanto riguarda il frontend, useremo Tailwind CSS + Next.js. La logica applicativa sarà ospitata su due server: Vercel e Render. Vercel conterrà Next.js (incapsulato in ambiente Node.js) per servire le pagine web. Node.js verrà usato anche in Render, che si occuperà della logica dei sottosistemi nominati in precedenza, il Gateway LLM (Gemini API) e la comunicazione col database.

La gestione dei dati persistenti sarà demandata al RDBMS PostgreSQL, che offre nativamente meccanismi legati a sicurezza e controllo degli accessi.

## Riferimento all'artefatto originale

- Documento: 2026_C19_FILO_SDD.pdf
- Versione documento: 0.9
- Sezione: 3 (3.1, 3.2, 3.2.2, 3.3)
- Data della conversione: 2026-12-03
- Revisore della conversione: Alfredo Esposito