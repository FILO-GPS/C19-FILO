# Contratto di Interfaccia: Creazione Attività (Docente) ↔ Svolgimento e Consegna (`IMP-GDE-03`)

## 1. Riferimenti e Scopo

- **Task coinvolti:**
  - Creazione e rilascio delle attività didattiche — Sottosistema *Gestione Attività e Valutazione* (Docente)
  - `IMP-GDE-03` — Implementazione dello svolgimento e della consegna delle attività didattiche — Sottosistema *Gestione Attività e Valutazione* (Studente)
- **Use Case e Requisiti di riferimento:** `UC_GDE_1`, `UC_GDE_3`, `RF_GDE_001`–`RF_GDE_003`, `RF_GDE_009`, `RF_GDE_011`–`RF_GDE_014`.
- **Artefatti di riferimento:** `backend/prisma/schema.prisma`, `backend/src/model/index.ts`.
- **Scopo:** Stabilire il contratto dati su database, le invarianti di dominio e la separazione delle responsabilità tra la fase di configurazione/rilascio dell'`Attivita` (lato Docente) e la fase di accesso, svolgimento, salvataggio progressivo, abbandono e consegna dell'`Elaborato` (lato Studente), consentendo lo sviluppo parallelo e l'integrazione finale senza conflitti.

---

## 2. Contratto di Persistenza Condiviso (Prisma / PostgreSQL)

Lo schema di riferimento è `backend/prisma/schema.prisma`.

### 2.1 Responsabilità della Creazione Attività (Lato Docente)

1. **Creazione e configurazione (`IN_CONFIGURAZIONE`):**
   - Il modulo docente crea il record `Attivita` collegato all'`AulaVirtuale` di destinazione e le eventuali associazioni `AttivitaPolicy`, impostando lo stato iniziale dell'`Attivita` a `IN_CONFIGURAZIONE` (secondo il casing esatto dell'enum `StatoAttivita` in `schema.prisma`).
2. **Rilascio dell'attività (`RILASCIATA`):**
   - Quando il docente pubblica/rilascia l'attività, lo stato transita da `IN_CONFIGURAZIONE` a `RILASCIATA`.
   - Prima di portare l'attività in stato `RILASCIATA`, il modulo docente garantisce che siano validati e persistiti:
     - `titolo` (non vuoto);
     - `codicePin` (stringa di esattamente 6 cifre numeriche conforme a `VINCOLI_DOMINIO.PIN_REGEX`);
     - `tempoLimiteMinuti` (intero positivo obbligatorio, `> 0`);
     - `quesiti` (array JSON non vuoto conforme a `QuesitoAttivita[]`).
3. **Strategia Lazy (Divieto di pre-generazione `Elaborato`):**
   - La creazione o il rilascio di un'`Attivita` **non** crea record nella tabella `Elaborato`. Nessun elaborato viene pre-inizializzato per gli studenti dell'aula al momento del rilascio.

### 2.2 Responsabilità di `IMP-GDE-03` (Svolgimento e Consegna — Lato Studente)

1. **Visibilità delle attività nell'Aula Virtuale:**
   - `IMP-GDE-03` espone allo studente esclusivamente le `Attivita` appartenenti alla propria `AulaVirtuale` che si trovano nello stato `RILASCIATA`. Le attività in stato `IN_CONFIGURAZIONE` sono completamente invisibili allo studente.
2. **Creazione Lazy dell'`Elaborato`:**
   - Al primo inserimento valido del `codicePin` da parte di uno studente su un'`Attivita` in stato `RILASCIATA`, `IMP-GDE-03` crea in transazione il record `Elaborato` per la coppia `(attivitaId, studenteId)` nello stato iniziale `IN_COMPILAZIONE`, inizializzando le risposte a `[]` e registrando il timestamp di avvio sessione.
3. **Gestione esclusiva del ciclo di vita dell'`Elaborato`:**
   - Una volta creato l'`Elaborato`, `IMP-GDE-03` gestisce in autonomia il salvataggio progressivo delle risposte (`RispostaQuesito[]`), la ripresa dopo interruzioni accidentali, la consegna (volontaria o automatica a scadenza) e l'abbandono volontario, senza mai modificare i campi dell'entità `Attivita`.

---

## 3. Struttura JSON Condivisa (Quesiti e Risposte)

Entrambi i moduli utilizzano i tipi già definiti ed esportati in `backend/src/model/index.ts`:

```typescript
export type TipologiaQuesito = 'RISPOSTA_APERTA' | 'RISPOSTA_MULTIPLA';

export interface QuesitoRispostaAperta {
  id: string;
  tipologia: 'RISPOSTA_APERTA';
  traccia: string;
}

export interface QuesitoRispostaMultipla {
  id: string;
  tipologia: 'RISPOSTA_MULTIPLA';
  traccia: string;
  opzioni: string[];
  indiceRispostaCorretta?: number;
}

export type QuesitoAttivita = QuesitoRispostaAperta | QuesitoRispostaMultipla;

export interface RispostaQuesito {
  quesitoId: string;
  valore: string | number;
}
```

### Invarianti e Regole di Sicurezza sul Payload JSON

1. **Identificativo `id` dei quesiti:** Il modulo docente assegna a ogni quesito un `id` string univoco e stabile (es. UUID) all'interno dell'array `quesiti`. `IMP-GDE-03` utilizza tale `id` come chiave di collegamento in `RispostaQuesito.quesitoId`.
2. **Quesiti a risposta multipla:** Il modulo docente valorizza `opzioni` con almeno 2 alternative non vuote e, ove previsto, `indiceRispostaCorretta` come indice intero `0-based` (`0 <= indiceRispostaCorretta < opzioni.length`).
3. **Sanitizzazione lato client studente (`IMP-GDE-03`):** Prima di restituire i quesiti al frontend dello studente durante lo svolgimento, `IMP-GDE-03` **rimuove** la proprietà `indiceRispostaCorretta` da ogni `QuesitoRispostaMultipla` affinché la soluzione non sia ispezionabile dal browser.
4. **Formato delle risposte (`RispostaQuesito`):**
   - Per `RISPOSTA_APERTA`: `valore` è di tipo `string`.
   - Per `RISPOSTA_MULTIPLA`: `valore` è di tipo `number` (indice `0-based` dell'opzione scelta dallo studente).

---

## 4. Ciclo di Vita degli Stati, PIN e Timer

### 4.1 Matrice Stati dell'`Attivita`

| Stato `Attivita` | Gestito da | Visibile allo Studente | Accesso con PIN / Creazione `Elaborato` | Modificabilità lato Docente |
| :--- | :--- | :---: | :--- | :--- |
| `IN_CONFIGURAZIONE` | Creazione Attività (Docente) | No | Non consentito | Sì (modifica libera di titolo, PIN, timer, quesiti) |
| `RILASCIATA` | Creazione Attività (Docente) | Sì | Consentito (creazione *lazy* di `Elaborato` in `IN_COMPILAZIONE`) | **Immutabile** su `quesiti`, `codicePin` e `tempoLimiteMinuti` |

### 4.2 Regole sul PIN dell'Attività (`VINCOLI_DOMINIO`)

- **Formato:** 6 cifre numeriche, validato tramite `VINCOLI_DOMINIO.PIN_LENGTH` (`6`) e `VINCOLI_DOMINIO.PIN_REGEX` (`/^\d{6}$/`).
- **Distinzione dal PIN di primo accesso utente:** Le costanti `VINCOLI_DOMINIO.PIN_ACCESSO_SCADENZA_MINUTI` (`15`) e `VINCOLI_DOMINIO.PIN_MAX_TENTATIVI` (`3`) si applicano **esclusivamente** al PIN di attivazione/primo accesso dell'account utente e **non** al PIN dell'attività didattica.
- **Validità e tentativi:** Il PIN di un'`Attivita` in stato `RILASCIATA` **non ha scadenza temporale** e **non ha un numero massimo di tentativi**. Se lo studente inserisce un PIN errato, `IMP-GDE-03` rifiuta l'accesso con errore di validazione (`400 Bad Request`) permettendo nuovi tentativi senza bloccare lo studente.

### 4.3 Regole su `tempoLimiteMinuti`

- **Dominio:** Intero positivo strettamente maggiore di zero (`Number.isInteger(tempoLimiteMinuti) && tempoLimiteMinuti > 0`), obbligatorio al rilascio dell'`Attivita`.
- **Calcolo scadenza:** Il countdown è individuale per ciascun `Elaborato` e decorre dal timestamp di avvio sessione (`avviatoAt`) fino a `avviatoAt + tempoLimiteMinuti * 60_000` millisecondi.

---

## 5. Strategia di Sviluppo Parallelo e Integrazione Finale

1. **Seed e Fixture Condivise (`backend/prisma/seed.ts`):**
   - Per sviluppare e verificare i due moduli in parallelo senza dipendenze bloccanti, `seed.ts` espone almeno un'`Attivita` in stato `IN_CONFIGURAZIONE` e almeno un'`Attivita` in stato `RILASCIATA` (con `codicePin` a 6 cifre, `tempoLimiteMinuti > 0` e quesiti misti `RISPOSTA_APERTA` e `RISPOSTA_MULTIPLA`).
2. **Checklist di Integrazione Finale:**
   - Un'`Attivita` creata in `IN_CONFIGURAZIONE` non compare nell'elenco attività dello studente (`GET /api/attivita`).
   - Appena portata in `RILASCIATA`, l'`Attivita` compare immediatamente nell'aula virtuale dello studente.
   - L'inserimento del `codicePin` corretto crea al volo l'`Elaborato` in `IN_COMPILAZIONE` e avvia il timer; l'inserimento di un PIN errato consente tentativi successivi senza blocco.
   - I quesiti ricevuti dal client studente non contengono `indiceRispostaCorretta` e le risposte salvate rispettano la struttura `RispostaQuesito[]` attesa dalla fase di valutazione docente (`UC_GDE_2`).