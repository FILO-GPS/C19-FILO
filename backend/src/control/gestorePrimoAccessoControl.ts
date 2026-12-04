import { primoAccessoStorage } from '../storage/primoAccessoStorage';
import { emailService } from '../storage/emailService';
import { VINCOLI_DOMINIO } from '../model';
import crypto from 'crypto';

export class GestorePrimoAccessoControl {
  constructor(
    private storage = primoAccessoStorage,
    private mailer = emailService,
  ) {}

  async richiediPin(
    email: string,
  ): Promise<{ success: boolean; message: string }> {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      throw new Error('Compila questo campo');
    }
    if (
      !VINCOLI_DOMINIO.EMAIL_ISTITUZIONALE_REGEX.test(cleanEmail) ||
      cleanEmail.includes(' ')
    ) {
      throw new Error('E-mail non riconosciuta o account già attivo');
    }

    const account = await this.storage.findAccountByEmail(cleanEmail);
    if (
      !account ||
      account.statoAttivazione ||
      (account.ruolo !== 'DOCENTE' && account.ruolo !== 'STUDENTE')
    ) {
      throw new Error('E-mail non riconosciuta o account già attivo');
    }

    const pin = Math.floor(100000 + Math.random() * 900000).toString();
    const scadenza = new Date(
      Date.now() + VINCOLI_DOMINIO.PIN_ACCESSO_SCADENZA_MINUTI * 60 * 1000,
    );

    await this.storage.upsertPin(account.id, pin, scadenza);
    await this.storage.resetTentativi(account.id);
    await this.mailer.inviaEmailPin(cleanEmail, pin);

    return { success: true, message: 'PIN inviato con successo' };
  }

  async verificaPin(
    email: string,
    pin: string,
  ): Promise<{ success: boolean; message: string }> {
    const cleanPin = pin.trim();
    if (!cleanPin) {
      throw new Error('Compila questo campo');
    }
    if (!VINCOLI_DOMINIO.PIN_REGEX.test(cleanPin)) {
      if (email) {
        const acc = await this.storage.findAccountByEmail(email.trim());
        if (acc) await this.storage.incrementTentativi(acc.id);
      }
      throw new Error('PIN errato o scaduto');
    }

    const account = await this.storage.findAccountByEmail(email.trim());
    if (!account || !account.pinAccesso || account.pinAccesso.invalidato) {
      throw new Error('PIN errato o scaduto');
    }

    if (
      account.pinAccesso.scadenza < new Date() ||
      account.tentativiFalliti >= VINCOLI_DOMINIO.PIN_MAX_TENTATIVI
    ) {
      await this.storage.incrementTentativi(account.id);
      throw new Error('PIN errato o scaduto');
    }

    if (account.pinAccesso.pin !== cleanPin) {
      await this.storage.incrementTentativi(account.id);
      throw new Error('PIN errato o scaduto');
    }

    return { success: true, message: 'PIN convalidato' };
  }

  async impostaPassword(
    email: string,
    pin: string,
    nuovaPassword: string,
    confermaPassword: string,
  ): Promise<{ success: boolean; message: string }> {
    if (!nuovaPassword) {
      throw new Error('Compila questo campo');
    }
    if (
      nuovaPassword.length < VINCOLI_DOMINIO.PASSWORD_MIN_LENGTH ||
      nuovaPassword.length > VINCOLI_DOMINIO.PASSWORD_MAX_LENGTH
    ) {
      throw new Error('Lunghezza password non valida');
    }
    if (/\s/.test(nuovaPassword)) {
      throw new Error('La password non deve contenere spazi');
    }
    if (
      !/[A-Z]/.test(nuovaPassword) ||
      !/[a-z]/.test(nuovaPassword) ||
      !/[0-9]/.test(nuovaPassword) ||
      !/[^A-Za-z0-9]/.test(nuovaPassword)
    ) {
      throw new Error('La password non rispetta i requisiti di complessità');
    }
    if (!confermaPassword) {
      throw new Error('Compila questo campo');
    }
    if (nuovaPassword !== confermaPassword) {
      throw new Error('Le password non coincidono');
    }

    const account = await this.storage.findAccountByEmail(email.trim());
    if (
      !account ||
      !account.pinAccesso ||
      account.pinAccesso.invalidato ||
      account.pinAccesso.pin !== pin.trim()
    ) {
      throw new Error('PIN errato o scaduto');
    }
    if (
      account.pinAccesso.scadenza < new Date() ||
      account.tentativiFalliti >= VINCOLI_DOMINIO.PIN_MAX_TENTATIVI
    ) {
      throw new Error('PIN errato o scaduto');
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(nuovaPassword, salt, 64).toString('hex');
    const passwordHash = `${salt}:${hash}`;

    await this.storage.activateAccountAndInvalidatePin(
      account.id,
      passwordHash,
    );
    await this.mailer.inviaNotificaAttivazione(account.email);

    return { success: true, message: 'Account attivato con successo' };
  }
}

export const gestorePrimoAccessoControl = new GestorePrimoAccessoControl();
