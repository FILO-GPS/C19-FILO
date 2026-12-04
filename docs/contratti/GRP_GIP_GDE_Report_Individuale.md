# Contratto Interfacce Condivise — Reportistica Individuale (GRP ↔ GIP / GDE)

## 1. Riferimenti e Scopo

- **Task coinvolti:**
  - `IMP-GRP-01` — Implementazione della reportistica individuale (Responsabile: Sottosistema *Gestione Reportistica*)
  - `IMP-GIP-01` — Implementazione del backend AI e del tracciamento delle interazioni (Responsabile: Sottosistema *Gestione Svolgimento e Interazioni AI* — Erika Soriente)
  - Valutazione degli elaborati (`UC_GDE_2` / `RF_GDE_007`, `RF_GDE_008`, `RF_GDE_010` — Sottosistema *Gestione Attività e Valutazione*)
- **Requisiti e Use Case:** `RF_GRP_001`, `RF_GRP_004`, `RF_GIP_009`, `RF_GDE_008`, `UC_GDE_2`, `UC_GIP_1`, `RNF_003`, `RNF_004`, `RNF_005`, `RNF_016`.
- **Artefatti architetturali di riferimento:** `docs/sdd/architecture.md` (§ Decomposizione in Sottosistemi), `backend/prisma/schema.prisma`.
- **Scopo:** Definire il contratto dati su database e le interfacce applicative tra tracciamento interazioni AI (`GIP`), generazione/consultazione report individuale (`GRP`) e valutazione elaborati (`GDE`), consentendo lo sviluppo concorrente senza duplicazione di logica.

---

## 2. Contratto di Persistenza Condiviso (Prisma / PostgreSQL)

Lo schema di riferimento è `backend/prisma/schema.prisma` (non sono richieste modifiche né nuove migrazioni).

### 2.1 Responsabilità di Scrittura — `IMP-GIP-01` (Tracciamento Interazioni)

1. **Inizializzazione contenitore `ReportAI`:**
   - Poiché `RegistroInterazioniAI.reportId` è una chiave esterna obbligatoria verso `ReportAI.id`, alla prima interazione AI tracciata per uno studente su un determinato `Elaborato`, `IMP-GIP-01` esegue un `upsert` su `ReportAI` identificato da `elaboratoId`:
     - `contenutoReport`: `""` (stringa vuota, demandata al calcolo di `GRP`)
     - `percentualeAI`: `0` (valore iniziale, demandato al calcolo di `GRP`)
     - `visualizzatoDalDocente`: `false`
     - `scaricato`: `false`
2. **Registrazione singola interazione (`RegistroInterazioniAI` + `Prompt`):**
   - Per ogni prompt intercettato/valutato durante lo svolgimento dell'elaborato, `IMP-GIP-01` crea un record in `RegistroInterazioniAI` collegato a `reportId` con:
     - `servizioAI`: nome del servizio AI rilevato (default `"ChatGPT"`)
     - `esitoInterazione`: valore dell'enum `EsitoInterazione` (`CONFORME`, `NON_CONFORME_SUGGERIMENTO_ACCETTATO`, `NON_CONFORME_IGNORATO`, `NON_CONFORME_RIFORMULATO`, `SBLOCCATO_ANOMALIA`)
     - `sceltaSocratica`: valore dell'enum `SceltaSocratica` (`ACCETTA_SUGGERIMENTO`, `IGNORA_E_PROCEDI`, `RIFORMULA_TU`) oppure `null` se l'interazione è risultata `CONFORME` o `SBLOCCATO_ANOMALIA`
     - `timestamp`: data/ora effettiva dell'evento
   - Contestualmente crea il record `Prompt` associato (`registroId`) con `testoOriginale` e, se presente, `testoRiformulato`.
3. **Divieto di sovrascrittura logica report:** `IMP-GIP-01` non calcola `percentualeAI` né genera `contenutoReport`.

### 2.2 Responsabilità di Lettura e Aggiornamento — `IMP-GRP-01` (Reportistica Individuale)

1. **Gestione assenza di utilizzo AI (`ReportAI` assente o 0 interazioni):**
   - Se lo studente non ha effettuato alcuna interazione con strumenti GenAI durante l'attività, il record `ReportAI` potrebbe non esistere ancora su DB.
   - `IMP-GRP-01` gestisce questo caso tramite `upsert` su `ReportAI` (per `elaboratoId`), producendo un report valido con `0` interazioni, `percentualeAI = 0`, sintesi testuale coerente (*"Nel report non risultano interazioni con strumenti di IA durante l'attività."*) e `visualizzatoDalDocente = true`.
2. **Calcolo e persistenza del report (`ReportAI` presente con interazioni):**
   - `IMP-GRP-01` legge `Elaborato`, `ReportAI` e tutte le `RegistroInterazioniAI` (ordinate per `timestamp` ascendente) con il relativo `Prompt`.
   - Elabora le statistiche aggregate per `EsitoInterazione` e `SceltaSocratica`, calcola `percentualeAI` e genera `contenutoReport`.
   - Aggiorna il record `ReportAI` persistendo `contenutoReport`, `percentualeAI` e impostando `visualizzatoDalDocente = true`.

---

## 3. Interfaccia Applicativa Esposta da `GRP`

### 3.1 Modulo e Percorso
- **Control Layer:** `backend/src/control/report.control.ts` (esportato anche da `backend/src/control/index.ts` se presente)
- **HTTP Boundary (Web Client):** `backend/app/api/elaborati/[elaboratoId]/report/route.ts` (`GET`)

### 3.2 Tipi e DTO Condivisi

```typescript
import type {
  EsitoInterazione,
  RuoloUtente,
  SceltaSocratica,
  StatoElaborato,
} from '../model';

export interface ContestoUtenteAutenticato {
  id: string;
  ruolo: RuoloUtente;
  istitutoId: string | null;
}

export interface DettaglioInterazioneReportDTO {
  id: string;
  servizioAI: string;
  esitoInterazione: EsitoInterazione;
  sceltaSocratica: SceltaSocratica | null;
  timestamp: string; // ISO-8601
  testoOriginale: string;
  testoRiformulato: string | null;
}

export interface MetricheUtilizzoAIDTO {
  totaleInterazioni: number;
  interazioniConformi: number;
  interazioniNonConformi: number;
  suggerimentiAccettati: number;
  suggerimentiIgnorati: number;
  promptRiformulati: number;
  sbloccatiPerAnomalia: number;
  percentualeAI: number; // range [0, 100]
}

export interface ReportIndividualeDTO {
  reportId: string;
  elaboratoId: string;
  statoElaborato: StatoElaborato;
  visualizzatoDalDocente: boolean;
  scaricato: boolean;
  studente: {
    id: string;
    nome: string;
    cognome: string;
  };
  attivita: {
    id: string;
    titolo: string;
  };
  aula: {
    id: string;
    classe: number;
    sezione: string;
  };
  contenutoReport: string;
  metriche: MetricheUtilizzoAIDTO;
  interazioni: DettaglioInterazioneReportDTO[];
  aggiornatoAt: string; // ISO-8601
}
```

### 3.3 Operazioni Esposte da `ReportControl`

#### Operazione 1: `generaOConsultaReportIndividuale(elaboratoId: string, utente: ContestoUtenteAutenticato): Promise<ReportIndividualeDTO>`
- **Utilizzatori:** Endpoint HTTP `GET /api/elaborati/[elaboratoId]/report` (Web Client) e sottosistema *Gestione Attività e Valutazione* (`UC_GDE_2`, passi 4–5).
- **Precondizioni:**
  - `elaboratoId` è un UUID v4 valido.
  - `utente` è autenticato con ruolo `DOCENTE` ed è associato all'`AulaVirtuale` dell'attività (`AulaDocente`).
- **Postcondizioni:**
  - Il record `ReportAI` associato a `elaboratoId` esiste, contiene `percentualeAI` e `contenutoReport` aggiornati rispetto alle interazioni tracciate, e ha `visualizzatoDalDocente = true`.
  - Restituisce `ReportIndividualeDTO` completo delle interazioni ordinate cronologicamente.

#### Operazione 2: `verificaPresaVisioneReport(elaboratoId: string): Promise<boolean>`
- **Utilizzatori:** Sottosistema *Gestione Attività e Valutazione* (`UC_GDE_2`, passo 7 e Flusso Alternativo II — blocco della valutazione prima della presa visione del report).
- **Precondizioni:** `elaboratoId` è un UUID v4 valido.
- **Postcondizioni:** Restituisce `true` se esiste un record `ReportAI` per `elaboratoId` con `visualizzatoDalDocente === true`, `false` altrimenti (senza alterare lo stato del record).

---

## 4. Condizioni di Errore

| Codice Errore / HTTP | Condizione | Comportamento Atteso |
| --- | --- | --- |
| `400 Bad Request` | `elaboratoId` non è un UUID valido | Rifiuto immediato della richiesta con messaggio descrittivo (`RNF_004`). |
| `401 Unauthorized` | Sessione assente, scaduta o non valida | Rifiuto accesso prima dell'invocazione del control (`RNF_005`). |
| `403 Forbidden` | Utente con ruolo diverso da `DOCENTE` oppure docente non associato all'aula dell'attività (`AulaDocente`) | Accesso negato a tutela della riservatezza dei dati scolastici (`RNF_005`, `RNF_016`). |
| `404 Not Found` | Nessun `Elaborato` trovato per `elaboratoId` | Notifica errore applicativo senza lasciare stati inconsistenti (`RNF_003`, `RNF_004`). |
| `500 Internal Server Error` | Errore imprevisto dello Storage Layer | Incapsulamento tramite `StorageError` senza esporre dettagli interni del DB. |

---

## 5. Modalità di Isolamento nei Test (Unit Testing)

- **Unit Test (`tests/unit/`):** `ReportControl` riceve l'interfaccia del repository di reportistica tramite dependency injection (con implementazione Prisma di default), permettendo ai test unitari di iniettare uno stub/mock in memoria senza dipendere da PostgreSQL o dai servizi di `IMP-GIP-01`.
- **Dati sintetici:** Le verifiche unitarie utilizzano fixture sintetiche conformi a `ReportIndividualeDTO` e agli enum di `backend/src/model/index.ts`.