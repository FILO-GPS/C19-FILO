# Contratto Interfacce Condivise — Autenticazione, Primo Accesso e Gestione Sessioni (UC_GUI_1 e UC_GUI_2)

## 1. Riferimenti e Scopo

- **Task coinvolti:**
  - `IMP-AUTH-01` / `UC_GUI_1` (Primo Accesso Docenti e Studenti)
  - `IMP-AUTH-02` / `UC_GUI_2` (Autenticazione, Login, Logout e Gestione Sessioni)
  - `UC_GUI_3` (Navigazione basata sui ruoli e integrazione con le dashboard)
- **Requisiti e Use Case:** `UC_GUI_1`, `UC_GUI_2`, `UC_GUI_3`, `RF_GUI_001`, `RF_GUI_002`, `RF_GUI_003`, `RNF_003`, `RNF_004`, `RNF_005`.
- **Artefatti architetturali di riferimento:** `docs/sdd/architecture.md`, `backend/prisma/schema.prisma`.
- **Scopo:** Definire formalmente gli endpoint REST di autenticazione e primo accesso, i payload di richiesta e risposta, il mapping post-login per ruolo (`UC_GUI_3`) e le firme TypeScript esportate dal Control e Storage layer.

---

## 2. Endpoint REST — Primo Accesso (`UC_GUI_1`)

Tutti gli endpoint risiedono in `backend/app/api/auth/primo-accesso/` e restituiscono gli header CORS configurati tramite `getCorsHeaders`.

### 2.1 Richiesta PIN (`POST /api/auth/primo-accesso/richiedi-pin`)
- **Descrizione:** Invia un PIN temporaneo (validità 15 minuti) all'e-mail istituzionale non attiva di un docente o studente.
- **Request Body:** `{ "email": "nome.cognome@istituto.edu" }`
- **Response 200 OK:** `{ "success": true, "message": "PIN inviato con successo" }`
- **Response 400 Bad Request:** `{ "success": false, "message": "Compila questo campo" }` oppure `{ "success": false, "message": "E-mail non riconosciuta o account già attivo" }`.

### 2.2 Verifica PIN (`POST /api/auth/primo-accesso/verifica-pin`)
- **Descrizione:** Convalida il PIN temporaneo prima dell'impostazione della password.
- **Request Body:** `{ "email": "nome.cognome@istituto.edu", "pin": "123456" }`
- **Response 200 OK:** `{ "success": true, "message": "PIN convalidato" }`
- **Response 400 Bad Request:** `{ "success": false, "message": "Compila questo campo" }` oppure `{ "success": false, "message": "PIN errato o scaduto" }`.

### 2.3 Imposta Password (`POST /api/auth/primo-accesso/imposta-password`)
- **Descrizione:** Imposta la password definitiva, attiva l'account e invalida il PIN.
- **Request Body:** `{ "email": "nome.cognome@istituto.edu", "pin": "123456", "nuovaPassword": "Password1!", "confermaPassword": "Password1!" }`
- **Response 200 OK:** `{ "success": true, "message": "Account attivato con successo" }`
- **Response 400 Bad Request:** `{ "success": false, "message": "Compila questo campo" }`, `{ "success": false, "message": "Lunghezza password non valida" }`, `{ "success": false, "message": "La password non deve contenere spazi" }`, `{ "success": false, "message": "La password non rispetta i requisiti di complessità" }`, `{ "success": false, "message": "Le password non coincidono" }`, `{ "success": false, "message": "PIN errato o scaduto" }`.

---

## 3. Endpoint REST — Autenticazione e Sessioni (`UC_GUI_2`)

Risiedono in `backend/app/api/auth/`.

### 3.1 Login (`POST /api/auth/login`)
- **Descrizione:** Autentica tramite credenziali, restituisce token e imposta il cookie `filo_session`.
- **Request Body:** `{ "email": "nome.cognome@istituto.edu", "password": "Password1!" }`
- **Response 200 OK:** `{ "success": true, "tokenSessione": "...", "utente": { ... }, "redirectUrl": "/dashboard/docente" }` (Set-Cookie: `filo_session`).
- **Response 400 Bad Request:** `{ "success": false, "message": "Richiesta JSON non valida" }`, `{ "success": false, "message": "Compila هذا campo" }`, `{ "success": false, "message": "Formato e-mail non valido" }`, ecc.
- **Response 401 Unauthorized:** `{ "success": false, "message": "Credenziali non valide" }`.
- **Response 500 Internal Server Error:** `{ "success": false, "message": "Errore interno del server" }`.

### 3.2 Logout (`POST /api/auth/logout`)
- **Descrizione:** Invalida la sessione su DB e rimuove il cookie `filo_session`.
- **Response 200 OK:** `{ "success": true, "message": "Logout effettuato con successo" }` (Max-Age=0).

### 3.3 Verifica Sessione (`GET /api/auth/sessione`)

## 5. Firme TypeScript Esportate (Control e Storage Layer)

### 5.1 Control Layer (`backend/src/control/index.ts`)
```typescript
import { RuoloUtente } from '../generated/prisma/client';

export interface UtenteAutenticatoDTO {
  id: string;
  email: string;
  nome: string;
  cognome: string;
  ruolo: RuoloUtente;
  istitutoId?: string | null;
}

export interface LoginResult {
  success: boolean;
  tokenSessione?: string;
  utente?: UtenteAutenticatoDTO;
  redirectUrl?: string;
  message?: string;
}

export interface SessioneVerificaResult {
  valido: boolean;
  utente?: UtenteAutenticatoDTO;
}

export class AuthError extends Error {
  constructor(message: string, public status: 401 | 403) {
    super(message);
    this.name = 'AuthError';
  }
}

export function estraiTokenSessione(request: NextRequest): string | null;
export async function richiediAutenticazione(request: NextRequest): Promise<UtenteAutenticatoDTO>;
export async function richiediRuolo(request: NextRequest, ruoliConsentiti: RuoloUtente[]): Promise<UtenteAutenticatoDTO>;

export class GestoreAutenticazioneControl {
  constructor(private storage?: ISessioneStorage);
  async effettuaLogin(email: string, password: string): Promise<LoginResult>;
  async effettuaLogout(tokenSessione: string): Promise<{ success: true; message: string }>;
  async verificaSessione(tokenSessione: string): Promise<SessioneVerificaResult>;
  async verificaPermessi(tokenSessione: string, ruoliConsentiti: RuoloUtente[]): Promise<UtenteAutenticatoDTO>;
}

export const gestoreAutenticazioneControl: GestoreAutenticazioneControl;

export class GestorePrimoAccessoControl {
  constructor(storage?: IPrimoAccessoStorage, mailer?: IEmailService);
  async richiediPin(email: string): Promise<{ success: boolean; message: string }>;
  async verificaPin(email: string, pin: string): Promise<{ success: boolean; message: string }>;
  async impostaPassword(email: string, pin: string, nuovaPassword: string, confermaPassword: string): Promise<{ success: boolean; message: string }>;
}

export const gestorePrimoAccessoControl: GestorePrimoAccessoControl;
```

### 5.2 Storage Layer (`backend/src/storage/index.ts`)
```typescript
import { AccountUtente, SessioneUtente, PinAccesso } from '../generated/prisma/client';

export type AccountAuthRecord = AccountUtente;
export type SessioneRecord = SessioneUtente;

export interface ISessioneStorage {
  findAccountByEmail(email: string): Promise<AccountAuthRecord | null>;
  upsertSessione(accountId: string, tokenSessione: string, scadenza: Date): Promise<SessioneRecord>;
  findSessioneByToken(tokenSessione: string): Promise<(SessioneRecord & { account: AccountAuthRecord }) | null>;
  disattivaSessioneByToken(tokenSessione: string): Promise<void>;
}

export interface IPrimoAccessoStorage {
  findAccountByEmail(email: string): Promise<(AccountUtente & { pinAccesso: PinAccesso | null }) | null>;
  upsertPin(accountId: string, pin: string, scadenza: Date): Promise<void>;
  resetTentativi(accountId: string): Promise<void>;
  incrementTentativi(accountId: string): Promise<{ tentativiFalliti: number; invalidato: boolean }>;
  activateAccountAndInvalidatePin(accountId: string, passwordHash: string): Promise<void>;
}
```

### 5.3 Esempio d'Uso in Altri Sottosistemi (`UC_GUI_3`, `UC_GDE_*`, `UC_GIP_1`)
Per proteggere endpoint backend riservati a docenti o referenti:
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { richiediRuolo } from '@/src/control/authGuard';
import { RuoloUtente } from '@/src/generated/prisma/client';

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const utente = await richiediRuolo(request, [RuoloUtente.DOCENTE, RuoloUtente.REFERENTE_ISTITUTO]);
    return NextResponse.json({ success: true, utenteId: utente.id });
  } catch (error: unknown) {
    const status = error instanceof Error && 'status' in error ? (error.status as number) : 401;
    const message = error instanceof Error ? error.message : 'Non autorizzato';
    return NextResponse.json({ success: false, message }, { status });
  }
}
```

- **Descrizione:** Verifica il token di sessione (cookie o header Bearer).
- **Response 200 OK:** `{ "autenticato": true, "utente": { ... } }`.
- **Response 401 Unauthorized:** `{ "autenticato": false }`.

---

## 4. Mapping Post-Login per Ruolo (`UC_GUI_3`)

| Ruolo Utente | Destinazione (`redirectUrl`) |
| --- | --- |
| `GESTORE_FILO` | `/dashboard/gestore` |
| `REFERENTE_ISTITUTO` | `/dashboard/referente` |
| `DOCENTE` | `/dashboard/docente` |
| `STUDENTE` | `/dashboard/studente` |
| *Default* | `/dashboard` |
