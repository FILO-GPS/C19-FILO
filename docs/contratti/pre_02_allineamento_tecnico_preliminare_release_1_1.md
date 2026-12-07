# PRE-02 – Allineamento Tecnico Preliminare (Release 1)

- **Task YouTrack:** `C19-70` (Padre: `C19-68` – Preparazione all'implementazione / `C19-67` – Prima Release)
- **Referente PRE-02:** Alfredo Esposito (`a.esposito457`)
- **Project Managers (Code Owners):** Martina De Lucia (`MartinaDeLucia`), Alessandra Raia (`alessraia`)
- **Artefatti di riferimento:**
  - `docs/originali/2026_C19_FILO_RAD.pdf` (v1.2, 30/11/2026)
  - `docs/originali/2026_C19_FILO_SDD.pdf` (v0.9, 24/11/2026)
  - `2026_C19_FILO_DPD.docx` (Adapter Extension & Strategy Policy)
  - `docs/setup-tecnico.md`, `docs/workflow.md`, `AGENTS.md`, `docs/contratti/README.md`

---

## 1. Perimetro Release 1 e Coppie Operative (IMP / TST)

In conformità al Trade-Off `TO_5` (SDD) e alla regola di governance stabilita in `docs/workflow.md` e `AGENTS.md` (**l'autore dello UC/CP ricopre il ruolo di `TST`, mentre l'altro membro della coppia ricopre il ruolo di `IMP`**), rientrano nel perimetro della Release 1 le funzionalità prioritarie **GUI (utenti didattici e aule)**, **GDE**, **GIP** e **GRP (report individuale)**.

Restano **esclusi** dalla Release 1: registrazione istituto e primo accesso Referente (`RF_GUI_001`–`004`, coperti tramite seed in `PRE-03`), modifica aule (`RF_GUI_010`), profilo personale (`RF_GUI_012`), modifica attività (`RF_GDE_004`) e report aggregati di classe/istituto (`RF_GRP_002`, `003`, `005`, `006`, `007`, `009`).

| Area / UC                       | Task Padre          | Implementazione (`IMP` — diverso da autore UC)     | Unit Testing (`TST` — autore UC/CP)                | RF / RNF Principali                                                       |
| :------------------------------ | :------------------ | :------------------------------------------------- | :------------------------------------------------- | :------------------------------------------------------------------------ |
| **Setup & Persistenza**         | `C19-68`            | `C19-71` (`PRE-03`) — **Alfredo** (`AE`)           | Smoke DB esistente (`postgres.test.ts`)            | Schema Prisma, migrazioni, seed                                           |
| **UC_GUI_1** Primo accesso      | `C19-72`            | `C19-73` (`IMP-GUI-01`) — **Angelo** (`AV`)        | `C19-74` (`TST-GUI-01`) — **f.ventriglia3** (`FV`) | `RF_GUI_005`, `RF_GUI_006`, `RNF_016`                                     |
| **UC_GUI_2** Login & Sessioni   | `C19-75`            | `C19-76` (`IMP-GUI-02`) — **Angelo** (`AV`)        | `C19-77` (`TST-GUI-02`) — **a.esposito457** (`AE`) | `RF_GUI_007`, `RF_GUI_008`, `RNF_005`, `RNF_016`                          |
| **UC_GUI_3** Dashboard          | `C19-78`            | `C19-79` (`IMP-GUI-03`) — **a.ruotolo23** (`ARu`)  | `C19-80` (`TST-GUI-03`) — **a.esposito457** (`AE`) | `RNF_001`, `RNF_005`                                                      |
| **UC_GUI_4** Creazione Aula     | `C19-81`            | `C19-82` (`IMP-GUI-04`) — **a.ruotolo23** (`ARu`)  | `C19-83` (`TST-GUI-04`) — **Angelo** (`AV`)        | `RF_GUI_009`, `RF_GUI_011`                                                |
| **UC_GDE_1** Creazione Attività | `C19-84`            | `C19-85` (`IMP-GDE-01`) — **a.ruotolo23** (`ARu`)  | `C19-86` (`TST-GDE-01`) — **e.soriente1** (`ES`)   | `RF_GDE_001`, `RF_GDE_002`, `RF_GIP_001`                                  |
| **UC_GDE_2** Valutazione        | `C19-87`            | `C19-88` (`IMP-GDE-02`) — **f.ventriglia3** (`FV`) | `C19-89` (`TST-GDE-02`) — **a.ruotolo23** (`ARu`)  | `RF_GDE_007`, `RF_GDE_008`, `RF_GDE_010`\*, `RF_GRP_004`                  |
| **UC_GDE_3** Svolgimento        | `C19-90`            | `C19-91` (`IMP-GDE-03`) — **e.soriente1** (`ES`)   | `C19-92` (`TST-GDE-03`) — **c.vollono3** (`CV`)    | `RF_GDE_003`, `RF_GDE_009`, `RF_GDE_011`–`014`                            |
| **UC_GIP_1** Backend AI         | `C19-93` / `C19-95` | `C19-94` (`IMP-GIP-01`) — **e.soriente1** (`ES`)   | `C19-96` (`TST-GIP-01`) — **c.vollono3** (`CV`)    | `RF_GIP_003`–`009`, `DG_3`, `DG_7`                                        |
| **UC_GIP_1** Extension MV3      | `C19-93` / `C19-97` | `C19-98` (`IMP-GIP-02`) — **f.ventriglia3** (`FV`) | `C19-99` (`TST-GIP-02`) — **c.vollono3** (`CV`)    | `RF_GIP_002`–`008`, `RNF_002`, `RNF_006`, `RNF_012`, `RNF_013`, `RNF_015` |
| **GRP** Report Individuale      | `C19-100`           | `C19-101` (`IMP-GRP-01`) — **c.vollono3** (`CV`)   | Task senza CP (criteri tecnici espliciti)          | `RF_GRP_001`, `RF_GRP_004`, `RF_GRP_008`\*                                |

---

## 2. Componenti e File Condivisi (Ownership)

Come stabilito in `.github/CODEOWNERS` e `docs/setup-tecnico.md`, i PM (`@alessraia`, `@MartinaDeLucia`) sono Code Owner su `main` e sui file di configurazione/dipendenze. In base alle assegnazioni `IMP` corrette, i referenti tecnici operativi per le componenti condivise sono:

| Componente / Modulo Condiviso          | Path nella repository                                                                   | Referente Operativo (`IMP`)              | Regole di modifica e coordinamento                                                                                                                                 |
| :------------------------------------- | :-------------------------------------------------------------------------------------- | :--------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Schema Prisma, Migrazioni & Seed**   | `backend/prisma/schema.prisma`, `backend/prisma/migrations/`, `scripts/`                | **Alfredo** (`C19-71`)                   | Unico referente per lo schema; variazioni successive richiedono migrazione approvata e avviso a tutti i TM. Non modificare `backend/src/generated/prisma/`.        |
| **Storage Base & PrismaClient**        | `backend/src/storage/`                                                                  | **Alfredo** (`C19-71`)                   | Espone l'istanza condivisa di `PrismaClient` (inizializzata con `@prisma/adapter-pg`). I singoli IMP implementano query di dominio senza duplicare la connessione. |
| **Autenticazione, Sessioni & RBAC**    | `backend/src/control/` (auth/session), `backend/app/api/auth/`                          | **Angelo** (`C19-76`)                    | Implementa login, sessioni e middleware/helper condivisi per verifica token e controllo ruoli (`RNF_005`).                                                         |
| **Servizio Invio E-mail**              | `backend/src/control/` (email service)                                                  | **Angelo** (`C19-73`)                    | Interfaccia condivisa usata da `UC_GUI_1` (invio PIN, `AV`) e `UC_GUI_4` (notifica creazione aula, `ARu`); deve essere isolabile nei test (niente SMTP reale).     |
| **Layout & Componenti UI Condivisi**   | `frontend/components/`, `frontend/app/layout.tsx`                                       | **a.ruotolo23** (`C19-79`)               | Componenti di navigazione e layout base per ruolo; i singoli IMP aggiungono le proprie viste senza alterare il shell condiviso senza accordo.                      |
| **LLM Gateway & Motore Policy**        | `backend/src/llm-gateway/`, `backend/src/control/` (`InterazioneGenAIControl`)          | **e.soriente1** (`C19-94`)               | Isola Gemini API con Pattern Strategy (`P01`, `P04`, `P05`); supporta obbligatoriamente `LLM_PROVIDER_MODE=mock`.                                                  |
| **Servizio Reportistica Individuale**  | `backend/src/control/` (report service)                                                 | **f.ventriglia3** (`C19-101`)            | Espone il recupero/generazione del `ReportAI` per elaborato usato anche da `IMP-GDE-02` (`f.ventriglia3`).                                                         |
| **Browser Extension (MV3)**            | `extension/manifest.config.ts`, `extension/src/`                                        | **f.ventriglia3** (`C19-98`)             | Implementa `ExtensionSessionController`, `GenAIPlatformAdapter`, `ChatGPTWebAdapter` e `AlertSocraticoForm` (Shadow DOM).                                          |
| **Configurazioni Root, CI & Lockfile** | `package.json`, `*/package.json`, `package-lock.json`, `vitest*.config.mts`, `.github/` | **PM** (`@alessraia`, `@MartinaDeLucia`) | Vietato installare dipendenze o alterare config di lint/test/CI senza approvazione PM.                                                                             |

---

## 3. Modello Dati Condiviso (PostgreSQL 16 + Prisma 7.10.1)

Schema logico concordato per `PRE-03` (`C19-71`) a partire dall'Object Model del RAD (Sez. 3.5.3) e dal DPD:

### 3.1 Entità persistenti e vincoli principali

| Entità                  | Attributi chiave                                                                                                                                               | Vincoli principali                                                                                                                                          | Note / Riferimenti                                                                                     |
| :---------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------- |
| `Istituto`              | `id`, `nome`, `codiceScuola`, `indirizzo`, `email`                                                                                                             | `codiceScuola` UNIQUE, NOT NULL                                                                                                                             | Popolato tramite **seed** in `PRE-03` (esclusa registrazione da UI in R1)                              |
| `AccountUtente`         | `id`, `email`, `passwordHash`, `nome`, `cognome`, `ruolo`, `attivo`, `istitutoId`                                                                              | `email` UNIQUE, NOT NULL; `ruolo` ENUM (`GESTORE_FILO`, `REFERENTE_ISTITUTO`, `DOCENTE`, `STUDENTE`); `attivo` DEFAULT `false`                              | Referente/Docenti/Studenti demo anche in seed; `passwordHash` valorizzato al primo accesso (`RNF_016`) |
| `PinAccesso`            | `id`, `accountUtenteId`, `codicePin`, `scadenza`, `tentativiFalliti`, `invalidato`                                                                             | `codicePin` 6 cifre numeriche; TTL 15 min; max 3 tentativi                                                                                                  | `UC_GUI_1` (Flusso Alt I e IV)                                                                         |
| `SessioneUtente`        | `id`, `accountUtenteId`, `tokenHash`, `scadenza`, `attiva`                                                                                                     | FK `accountUtenteId` NOT NULL                                                                                                                               | `UC_GUI_2` (Login/Logout)                                                                              |
| `AulaVirtuale`          | `id`, `istitutoId`, `classe`, `sezione`                                                                                                                        | `classe` INT (`1..5`); `sezione` CHAR(1); `UNIQUE(istitutoId, classe, sezione)`                                                                             | `UC_GUI_4`; associata M:N con `AccountUtente` (Docenti e Studenti)                                     |
| `PolicyEducativa`       | `id`, `codice`, `nome`, `descrizione`, `criteri`                                                                                                               | `codice` UNIQUE (`"P01"`, `"P04"`, `"P05"`)                                                                                                                 | Catalogo predefinito in **seed** (`PRE-03`), DPD Sez. 2                                                |
| `AttivitaDidattica`     | `id`, `aulaVirtualeId`, `docenteId`, `titolo`, `descrizione`, `obiettivi`, `tempoLimite`, `pubblicata`, `pinSblocco`                                           | `titolo`, `obiettivi` NOT NULL; `tempoLimite` INT > 0; `pubblicata` DEFAULT `false`; `pinSblocco` 6 cifre (nullable finché bozza, UNIQUE quando rilasciata) | `UC_GDE_1` / `UC_GDE_3`; associata M:N (`1..n`) con `PolicyEducativa`                                  |
| `Quesito`               | `id`, `attivitaId`, `ordine`, `tipo`, `traccia`, `opzioni`                                                                                                     | `tipo` ENUM (`APERTA`, `MULTIPLA`); min 2 opzioni se `MULTIPLA`; almeno 1 quesito per attività                                                              | `UC_GDE_1`                                                                                             |
| `Elaborato`             | `id`, `attivitaId`, `studenteId`, `stato`, `risposte`, `inizioSvolgimento`, `dataConsegna`, `reportVisualizzato`                                               | `UNIQUE(attivitaId, studenteId)`; `stato` ENUM (`IN_SVOLGIMENTO`, `CONSEGNATO`, `ABBANDONATO`, `VALUTATO`); `reportVisualizzato` DEFAULT `false`            | `UC_GDE_3` e `UC_GDE_2` (`reportVisualizzato` sblocca la valutazione)                                  |
| `ValutazioneElaborato`  | `id`, `elaboratoId`, `docenteId`, `voto`, `commento`, `analisiUsoAI`, `correzioni`, `isBozza`                                                                  | `elaboratoId` UNIQUE (1:1); `voto` DECIMAL (`0.00..10.00`); `commento` <= 500 char; `analisiUsoAI` <= 1000 char; `correzioni` <= 2000 char                  | `UC_GDE_2` (Flussi Alt IV, V, VI)                                                                      |
| `RegistroInterazioniAI` | `id`, `elaboratoId`, `piattaformaGenAI`, `testoOriginale`, `conforme`, `alertMostrato`, `promptRiformulato`, `sceltaSocratica`, `policyCoinvolte`, `createdAt` | `sceltaSocratica` ENUM (`NESSUN_ALERT`, `ACCETTA_SUGGERIMENTO`, `IGNORA_E_PROCEDI`, `RIFORMULA_TU`)                                                         | `UC_GIP_1` (`RF_GIP_009`), `RF_GRP_001`                                                                |

### 3.2 Associazioni principali

- **`Istituto` (1) — (N) `AccountUtente` / `AulaVirtuale`**: appartenenza organizzativa.
- **`AulaVirtuale` (N) — (M) `AccountUtente`**: associazione di docenti e studenti alle classi (`UC_GUI_4`).
- **`AulaVirtuale` (1) — (N) `AttivitaDidattica`**: esercitazioni assegnate alla classe (`UC_GDE_1`).
- **`AttivitaDidattica` (N) — (M) `PolicyEducativa`**: configurazione delle policy pedagogiche attive (`"P01"`, `"P04"`, `"P05"`).
- **`AttivitaDidattica` (1) — (N) `Elaborato` — (1) `AccountUtente` (Studente)**: istanza individuale dello svolgimento (`UC_GDE_3`).
- **`Elaborato` (1) — (0..1) `ValutazioneElaborato`**: esito inserito dal docente (`UC_GDE_2`).
- **`Elaborato` (1) — (N) `RegistroInterazioniAI`**: storico cronologico dei prompt intercettati durante lo svolgimento (`UC_GIP_1` / `GRP`).

---

## 4. Interfacce tra Sottosistemi e Comunicazione

### 4.1 Architettura e Canali di Comunicazione (SDD Sez. 3.2–3.3)

- **Web Client (`frontend/`, `:3000`) ↔ Backend API (`backend/app/api/`, `:3001`):**
  - Comunicazione REST over HTTPS/JSON.
  - Autenticazione tramite token JWT di sessione (`SessioneUtente`), verificato nei Route Handler prima di delegare ai `Control`.
- **Browser Extension (`extension/`, MV3/Vite) ↔ Backend API (`/api/gip/*`):**
  - Il Content Script su ChatGPT Web (`ChatGPTWebAdapter` + `ExtensionSessionController`) invoca gli endpoint `/api/gip/*` via HTTPS `fetch` con header `Authorization: Bearer <token>`.
  - **Sincronizzazione contesto attività (`IMP-GDE-03` [`ES`] ↔ `IMP-GIP-02` [`FV`]):** Quando lo studente avvia un'attività (`stato = IN_SVOLGIMENTO`), il Web Client espone/sincronizza `{ token, elaboratoId, attivitaId }` verso l'estensione (oppure l'estensione interroga `GET /api/gde/sessione-attiva`). Se non risulta alcuna attività in svolgimento, l'estensione opera in pass-through senza intercettare.
  - **Regola Fail-Open obbligatoria (`DG_3`, `RNF_006`, `DG_7`, `RNF_008`):** Timeout client di **2000 ms** sulle chiamate verso `/api/gip/analizza-prompt` e blocco `try/catch` con timer di guardia in `ChatGPTWebAdapter`: in caso di errore di rete, timeout o status `5xx`, l'adapter invoca automaticamente `sbloccaInvioOriginale()` inoltrando il prompt originale verso ChatGPT senza bloccare lo studente.
- **Formato standard errori HTTP (tutti gli endpoint `/api/*`):**
  ```json
  {
    "error": "CODICE_ERRORE_DOMINIO",
    "message": "Messaggio leggibile per UI/log",
    "details": {}
  }
  ```

### 4.2 Contratti principali tra Sottosistemi

| Flusso / UC                                  | Canale / Modulo                                                   | Endpoint / Firma concordata                                                                                                                                        | Input principale                                                                             | Output / Risposta                                                                                                      |
| :------------------------------------------- | :---------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------- |
| **Primo Accesso (`UC_GUI_1`)**               | FE → `Gestione Autenticazione` (`AV`)                             | `POST /api/auth/primo-accesso/richiedi-pin`<br>`POST /api/auth/primo-accesso/completa`                                                                             | `{ email }` / `{ email, pin, nuovaPassword, confermaPassword }`                              | `200 OK` (invio PIN 6 cifre TTL 15m) / `200 OK` (account attivo)                                                       |
| **Login / Logout (`UC_GUI_2`)**              | FE → `Gestione Autenticazione` (`AV`)                             | `POST /api/auth/login`<br>`POST /api/auth/logout`<br>`GET /api/auth/me`                                                                                            | `{ email, password }`                                                                        | `200 OK` `{ token, user: { id, email, nome, cognome, ruolo } }`                                                        |
| **Creazione Aula (`UC_GUI_4`)**              | FE → `Gestione Istituti e Aule` (`ARu`)                           | `POST /api/gui/aule`                                                                                                                                               | `{ classe, sezione, emailStudenti[], emailDocenti[] }`                                       | `201 Created` `{ aulaId, utentiCreati, notificheInviate }`                                                             |
| **Creazione/Rilascio Attività (`UC_GDE_1`)** | FE → `Gestione Attività` (`ARu`)                                  | `POST /api/gde/attivita`<br>`POST /api/gde/attivita/:id/rilascia`                                                                                                  | `{ aulaVirtualeId, titolo, descrizione, obiettivi, tempoLimite, quesiti[], policyCodici[] }` | `201 Created` `{ id, pubblicata: false }` / `200 OK` `{ id, pubblicata: true, pinSblocco }`                            |
| **Svolgimento & Consegna (`UC_GDE_3`)**      | FE → `Gestione Svolgimento` (`ES`)                                | `POST /api/gde/attivita/:id/avvia`<br>`PATCH /api/gde/elaborati/:id/risposte`<br>`POST /api/gde/elaborati/:id/consegna`<br>`POST /api/gde/elaborati/:id/abbandona` | `{ pinSblocco }` / `{ risposte }`                                                            | `200 OK` `{ elaboratoId, inizioSvolgimento, tempoLimite }` / `{ stato }`                                               |
| **Analisi Prompt (`UC_GIP_1`)**              | Extension (`FV`) → `Gestione Svolgimento e Interazioni AI` (`ES`) | `POST /api/gip/analizza-prompt`                                                                                                                                    | `{ elaboratoId, attivitaId, testoPrompt, piattaforma }`                                      | `200 OK` (`EsitoAnalisiPrompt`): `{ interazioneId, conforme, alertSocratico?, promptRiformulato?, policyCoinvolte[] }` |
| **Scelta Socratica (`UC_GIP_1`)**            | Extension (`FV`) → `Gestione Svolgimento e Interazioni AI` (`ES`) | `POST /api/gip/scelta-socratica`                                                                                                                                   | `{ interazioneId, scelta }` (`ACCETTA_SUGGERIMENTO` \| `IGNORA_E_PROCEDI` \| `RIFORMULA_TU`) | `200 OK` `{ ok: true }`                                                                                                |
| **Valutazione LLM (Interno BE)**             | `InterazioneGenAIControl` → `LLMGateway` (`ES`)                   | `valutaConCriteri(testoPrompt, contestoAttivita, istruzioniPolicy): Promise<RispostaLLM>`                                                                          | Prompt + obiettivi attività + descrittori consolidati (`P01`/`P04`/`P05`)                    | `{ conforme: boolean, alertSocratico?: string, promptRiformulato?: string }`                                           |
| **Report Individuale (`GRP` / `UC_GDE_2`)**  | `Gestione Valutazione` / FE → `Gestione Reportistica` (`FV`)      | `GET /api/grp/elaborati/:elaboratoId/report` (e servizio interno)                                                                                                  | `elaboratoId` (ruolo `DOCENTE` autorizzato)                                                  | `200 OK` `ReportAI` + flag `reportVisualizzato = true` su `Elaborato`                                                  |
| **Valutazione Elaborato (`UC_GDE_2`)**       | FE → `Gestione Attività e Valutazione` (`FV`)                     | `POST /api/gde/elaborati/:elaboratoId/valutazione`                                                                                                                 | `{ voto, commento, analisiUsoAI, correzioni?, isBozza }`                                     | `200 OK` `{ valutazioneId, statoElaborato }` (403/409 se `reportVisualizzato == false`)                                |

---

## 5. Dipendenze tra Funzionalità

### 5.1 Dipendenze bloccanti (impediscono l'avvio della persistenza o l'integrazione)

| Task / Funzionalità                                 | Dipende da                                | Motivo del blocco                                                                                                                     | Referente sblocco             |
| :-------------------------------------------------- | :---------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------ | :---------------------------- |
| `PRE-03` (`C19-71`)                                 | `PRE-01` (`C19-69`) + `PRE-02` (`C19-70`) | Richiede entità e vincoli condivisi prima di generare migrazioni e seed                                                               | **a.esposito457** / Team      |
| Tutti gli `IMP-*` (lato persistenza)                | `PRE-03` (`C19-71`)                       | Necessitano dello schema Prisma migrato, del `PrismaClient` condiviso e dei dati seed (Istituto, Referente, Policy `P01`/`P04`/`P05`) | **Angelo** (`C19-71`)         |
| `IMP-GUI-03` (`C19-79`, `ARu`) e flussi autenticati | `IMP-GUI-02` (`C19-76`, `AV`)             | Necessitano della sessione utente attiva e del middleware di autorizzazione per ruolo                                                 | **Angelo** (`C19-76`)         |
| `IMP-GDE-02` (`C19-88`, `FV`)                       | `IMP-GRP-01` (`C19-101`, `CV`)            | `UC_GDE_2` vincola la valutazione alla preventiva visualizzazione del `ReportAI` generato dal servizio di reportistica                | **f.ventriglia3** (`C19-101`) |

### 5.2 Dipendenze di solo coordinamento (sviluppo concorrente con mock/contratti)

| Funzionalità coinvolte                                          | Punto di contatto                                             | Accordo per lavorare in parallelo                                                                                                                                                                                                       |
| :-------------------------------------------------------------- | :------------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tutti i `TST-*`** rispetto ai rispettivi `IMP-*`              | Firme pubbliche e interfacce concordate                       | Come da `docs/workflow.md`, i TST scrivono e versionano i test in `tests/unit/` usando mock/stub prima ancora del completamento degli IMP.                                                                                              |
| `IMP-GUI-04` (`ARu`) ↔ `IMP-GUI-01` (`AV`)                      | `AccountUtente` (`attivo = false`) + `E-mailService`          | `ARu` crea gli account didattici inattivi; `AV` espone il servizio e-mail condiviso usato per PIN e notifiche aula.                                                                                                                     |
| `IMP-GDE-01` (`ARu`) ↔ `IMP-GIP-01` (`ES`)                      | Codici `PolicyEducativa` (`"P01"`, `"P04"`, `"P05"`)          | Entrambi leggono le policy dal seed condiviso usando `codice` come chiave logica.                                                                                                                                                       |
| `IMP-GDE-03` (`ES`) ↔ `IMP-GIP-01` (`ES`) / `IMP-GIP-02` (`FV`) | `Elaborato` (`stato = IN_SVOLGIMENTO`, `elaboratoId`)         | L'extension monitora solo in presenza di `elaboratoId` attivo; altrimenti opera in pass-through.                                                                                                                                        |
| `IMP-GIP-01` (`ES`) ↔ `IMP-GRP-01` (`FV`)                       | Tabella `RegistroInterazioniAI`                               | `ES` popola tutti i campi tracciati (`conforme`, `sceltaSocratica`, `policyCoinvolte`); `FV` sviluppa il generatore report su fixture mock di `RegistroInterazioniAI`.                                                                  |
| `TST-GIP-01` (`CV`) ↔ `TST-GIP-02` (`CV`)                       | Test frame di `UC_GIP_1` (`BE1`, `BE2-CP1`, `BE2-CP2-AS1..3`) | Entrambi i task di test sono in capo a `c.vollono3` (autore di `UC_GIP_1`): mantenere due suite distinte per backend (`InterazioneGenAIControl` + `StrategiaPolicy`) ed extension (`ExtensionSessionController` + `ChatGPTWebAdapter`). |

---

## 6. Configurazione Testing Condivisa

- **Framework & Runner:** Vitest `5.1.2` con `@vitest/coverage-v8` (`vitest.config.mts`).
- **Perimetro Release 1:** Solo Unit Test in `tests/unit/**/*.test.ts` derivati dalle Category Partition esistenti (`npm test`). Mantenere invariato lo smoke test infrastrutturale `tests/integration/postgres.test.ts` (`npm run test:integration` su `filo_test`); nessun nuovo test di integrazione o E2E è richiesto.
- **Isolamento dipendenze:**
  - `LLM_PROVIDER_MODE=mock` forzato in Vitest (nessuna chiamata reale a Gemini API).
  - Nessun accesso a PostgreSQL o SMTP nei test unitari: simulare `Storage`, `E-mailService`, `ChatGPTDOMContext` e `fetch`.
  - Simulazione deterministica del tempo (`vi.useFakeTimers()`) per TTL PIN 15 minuti (`UC_GUI_1`) e timer attività (`UC_GDE_3`).
- **Nota ambiente DOM (`vitest.config.mts`):** Attualmente configurato con `environment: 'node'`. Per i test unitari di `ChatGPTWebAdapter` (`TST-GIP-02`, `CV`) o componenti UI (`TST-GUI-03`, `AE`), utilizzare stub/mock tipizzati dell'interfaccia `ChatGPTDOMContext` in Node oppure concordare con i PM l'eventuale aggiunta di `jsdom` nel `package.json` root prima di modificare `vitest.config.mts`.

---

## 7. Criticità / Azioni Richieste ai PM (`@alessraia`, `@MartinaDeLucia`)

- [ ] **Riallineamento assegnatari `IMP` / `TST` su YouTrack (`C19-73`..`C19-99`):** Confermare e invertire su YouTrack i campi `Assignee` e `Contributors` per tutte le coppie `IMP`/`TST` della Release 1 (attualmente risultano assegnati gli autori degli UC agli `IMP` anziché ai `TST`, in violazione di `docs/workflow.md` e `AGENTS.md`).
- [ ] **Ambiente DOM in Vitest:** Confermare se restare su `environment: 'node'` mockando `ChatGPTDOMContext` / hook UI oppure autorizzare l'aggiunta di `jsdom` nella root per `TST-GIP-02` (`C19-99`) e `TST-GUI-03` (`C19-80`).
- [ ] **Conferma requisiti condizionali in R1:** Confermare l'inclusione definitiva in Release 1 di `RF_GDE_010` (salvataggio bozza valutazione in `C19-88`), `RF_GDE_008` (consultazione valutazione studente in `C19-88`) e `RF_GRP_008` (export report singolo studente in `C19-101`).
- [ ] **Passaggio sessione Web App → Browser Extension:** Confermare la modalità scelta da `IMP-GIP-02` (`f.ventriglia3`) per trasmettere il token JWT dall'applicazione web all'estensione su `chatgpt.com` (es. bridge content-script sul dominio della web app FILO oppure login dedicato nel popup dell'estensione), evitando esposizione di segreti.
