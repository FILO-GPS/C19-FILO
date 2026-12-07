# Contratto di Interfaccia e Integrazione: Creazione, Configurazione e Rilascio Attività Didattica (`IMP-GDE-01`) ↔ Svolgimento (`IMP-GDE-03`)

## 1. Metadati e Riferimenti

- **Task Coinvolti:**
  - `IMP-GDE-01` — Creazione, configurazione, salvataggio e rilascio delle attività didattiche (Docente).
  - `IMP-GDE-03` — Svolgimento dell'attività da parte dello studente (Consumatore dei dati prodotti da `IMP-GDE-01`).
  - **Coordinamento:** `IMP-GIP-001` (Consultazione e associazione Policy Educative e Gateway AI).
- **Use Case di Riferimento:** `UC_GDE_1`, `UC_GDE_3`, `UC_GIP_1`.
- **Requisiti Funzionali:** `RF_GDE_001`, `RF_GDE_002`, `RF_GDE_005`, `RF_GDE_006`, `RF_GIP_001`.
- **Artefatti di Riferimento:** `backend/prisma/schema.prisma`, `backend/src/model/gde.ts`, `backend/src/model/svolgimento-repository.ts`, `frontend/lib/api/svolgimento.ts`.
- **Scopo:** Definire il contratto di persistenza, la struttura JSON dei quesiti, il ciclo di vita dell'attività, la gestione del PIN di rilascio, l'associazione delle policy e i flussi di errore per garantire la compatibilità al 100% tra docente e studente.
- **Ambito e Esclusioni:**
  - *Incluso:* Modelli, validazioni, contratti API backend e DTO condivisi per creazione, bozza, rilascio e consumo in svolgimento.
  - *Escluso:* Svolgimento e valutazione elaborati (`IMP-GDE-02`), analisi prompt (`IMP-GIP`), modifiche su attività già rilasciate, Unit Test assegnati al TST.

---

## 2. Modello Dati e Invarianti di Persistenza (Prisma / PostgreSQL)

### 2.1 Tabella `AttivitaDidattica`
- **`id`**: `String @id @default(uuid())`
- **`titolo`**: `String` — Obbligatorio, non vuoto.
- **`descrizione`**: `String?` — Opzionale.
- **`obiettiviDidattici`**: `String` — Obbligatorio.
- **`tempoLimite`**: `Int` — Obbligatorio, intero positivo (`> 0`), in minuti.
- **`pubblicata`**: `Boolean @default(false)` — `false` in bozza, `true` al rilascio.
- **`stato`**: `StatoAttivita @default(NON_PUBBLICATA)` — Enum (`NON_PUBBLICATA`, `RILASCIATA`).
- **`quesiti`**: `Json @default("[]")` — Array JSON dei quesiti.
- **`aulaId`**: `String` — FK verso `AulaVirtuale`.
- **`docenteId`**: `String` — FK verso `AccountUtente` (`DOCENTE`).

### 2.2 Tabella `PinAttivita` e Policy
- **`PinAttivita.codice`**: `String @unique @db.VarChar(6)` — Stringa di 6 cifre numeriche (`/^\d{6}$/`).
- **`AttivitaPolicy`**: Tabella di join (`attivitaId`, `policyId`) che collega `AttivitaDidattica` a `PolicyEducativa`.

---

## 3. Contratto Strutturale del JSON `quesiti`

Il campo `quesiti` memorizza un array JSON conforme a `QuesitoAttivita[]`:
- **Risposta Aperta:** `{ id: string, tipologia: 'RISPOSTA_APERTA', traccia: string }`.
- **Risposta Multipla:** `{ id: string, tipologia: 'RISPOSTA_MULTIPLA', traccia: string, opzioni: string[], indiceRispostaCorretta?: number }`.

### Sanitizzazione lato Studente (`IMP-GDE-03`):
Il backend rimuove `indiceRispostaCorretta` tramite `SvolgimentoRepository.sanitizzaQuesiti` prima di inviare i quesiti al client studente (`QuesitoStudenteDTO`). Le risposte salvate usano `RispostaQuesito` (`quesitoId`, `valore: string | number`).

---

## 4. Ciclo di Vita e Rilascio PIN

1. **Stati:** `NON_PUBBLICATA` (in bozza, visibile solo al docente, modificabile) e `RILASCIATA` (`pubblicata: true`, visibile nell'aula studente, immutabile su quesiti e PIN).
2. **Rilascio (`RF_GDE_002`):** Richiede validazione di titolo, obiettivi, tempo limite $>0$ e almeno un quesito. Genera un record `PinAttivita` a 6 cifre numeriche.
3. **Strategia Lazy dell'Elaborato:** Il rilascio **non** pre-genera record in `Elaborato`. L'elaborato viene creato on-demand al primo inserimento corretto del PIN da parte dello studente.

---

## 5. Policy Educative e Servizi Condivisi

- **Policy:** Associazione tramite `AttivitaPolicy` per abilitare la consultazione e il monitoraggio AI (`IMP-GIP`).
- **Errori e Guardie:** Utilizzo di `authGuard` per ruoli Docente e Studente. Eccezioni standard: `GDEValidationError` (HTTP 400), `GDEContextError` (HTTP 404/403), `GDEStateTransitionError` (HTTP 409).

---

## 6. Checklist di Accettazione Cross-Modulo
1. [ ] Creazione in bozza (`NON_PUBBLICATA`, invisibile allo studente).
2. [ ] Validazione campi obbligatori e quesiti (blocco con errore 400 se incompleti).
3. [ ] Rilascio con generazione PIN a 6 cifre (`RILASCIATA`, visibile nello studente).
4. [ ] Sblocco lazy dell'elaborato con PIN corretto e avvio timer.
5. [ ] Sanitizzazione quesiti (assenza di `indiceRispostaCorretta` nel payload studente).
6. [ ] Salvataggio progressivo, consegna e visibilità al docente per la valutazione (`IMP-GDE-02`).
