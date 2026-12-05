import crypto from 'crypto';
import { sessioneStorage, ISessioneStorage } from '../storage/sessioneStorage';
import { RuoloUtente } from '../generated/prisma/client';
import { VINCOLI_DOMINIO } from '../model';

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

export class GestoreAutenticazioneControl {
  constructor(private storage: ISessioneStorage = sessioneStorage) {}

  async effettuaLogin(email: string, password: string): Promise<LoginResult> {
    const cleanEmail = email?.trim() ?? '';
    if (!cleanEmail) {
      throw new Error('Compila questo campo');
    }

    if (
      !VINCOLI_DOMINIO.EMAIL_ISTITUZIONALE_REGEX.test(cleanEmail) ||
      cleanEmail.includes(' ')
    ) {
      throw new Error('Formato e-mail non valido');
    }

    if (password === undefined || password === null) {
      throw new Error('Compila questo campo');
    }
    const cleanPassword = String(password);
    if (!cleanPassword) {
      throw new Error('Compila questo campo');
    }
    if (cleanPassword.length < 8) {
      throw new Error('La password deve contenere almeno 8 caratteri');
    }
    if (cleanPassword.length > 64) {
      throw new Error('La password non può superare i 64 caratteri');
    }

    const account = await this.storage.findAccountByEmail(cleanEmail);
    if (!account || !account.statoAttivazione || !account.passwordHash) {
      throw new Error('Credenziali non valide');
    }

    const parts = account.passwordHash.split(':');
    if (parts.length !== 2) {
      throw new Error('Credenziali non valide');
    }
    const [salt, storedHash] = parts;

    let computedHashBuffer: Buffer;
    let storedHashBuffer: Buffer;
    try {
      computedHashBuffer = crypto.scryptSync(cleanPassword, salt, 64);
      storedHashBuffer = Buffer.from(storedHash, 'hex');
    } catch {
      throw new Error('Credenziali non valide');
    }

    if (
      computedHashBuffer.length !== storedHashBuffer.length ||
      !crypto.timingSafeEqual(computedHashBuffer, storedHashBuffer)
    ) {
      throw new Error('Credenziali non valide');
    }

    const tokenSessione = crypto.randomBytes(32).toString('hex');
    const scadenza = new Date(Date.now() + 8 * 60 * 60 * 1000); // 8 hours

    await this.storage.upsertSessione(account.id, tokenSessione, scadenza);

    let redirectUrl = '/dashboard';
    switch (account.ruolo) {
      case RuoloUtente.GESTORE_FILO:
        redirectUrl = '/dashboard/gestore';
        break;
      case RuoloUtente.REFERENTE_ISTITUTO:
        redirectUrl = '/dashboard/referente';
        break;
      case RuoloUtente.DOCENTE:
        redirectUrl = '/dashboard/docente';
        break;
      case RuoloUtente.STUDENTE:
        redirectUrl = '/dashboard/studente';
        break;
    }

    const utente: UtenteAutenticatoDTO = {
      id: account.id,
      email: account.email,
      nome: account.nome,
      cognome: account.cognome,
      ruolo: account.ruolo,
      istitutoId: account.istitutoId,
    };

    return {
      success: true,
      tokenSessione,
      utente,
      redirectUrl,
    };
  }

  async effettuaLogout(
    tokenSessione: string,
  ): Promise<{ success: true; message: string }> {
    const cleanToken = tokenSessione?.trim() ?? '';
    if (cleanToken) {
      await this.storage.disattivaSessioneByToken(cleanToken);
    }
    return { success: true, message: 'Logout effettuato con successo' };
  }

  async verificaSessione(
    tokenSessione: string,
  ): Promise<SessioneVerificaResult> {
    const cleanToken = tokenSessione?.trim() ?? '';
    if (!cleanToken) {
      return { valido: false };
    }
    const sessione = await this.storage.findSessioneByToken(cleanToken);
    if (!sessione || !sessione.attiva || sessione.scadenza < new Date()) {
      return { valido: false };
    }

    const utente: UtenteAutenticatoDTO = {
      id: sessione.account.id,
      email: sessione.account.email,
      nome: sessione.account.nome,
      cognome: sessione.account.cognome,
      ruolo: sessione.account.ruolo,
      istitutoId: sessione.account.istitutoId,
    };

    return {
      valido: true,
      utente,
    };
  }

  async verificaPermessi(
    tokenSessione: string,
    ruoliConsentiti: RuoloUtente[],
  ): Promise<UtenteAutenticatoDTO> {
    const res = await this.verificaSessione(tokenSessione);
    if (!res.valido || !res.utente) {
      throw new Error('Non autenticato');
    }
    if (!ruoliConsentiti.includes(res.utente.ruolo)) {
      throw new Error('Non autorizzato');
    }
    return res.utente;
  }
}

export const gestoreAutenticazioneControl = new GestoreAutenticazioneControl();
