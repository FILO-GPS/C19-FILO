import { AccountUtente, SessioneUtente } from '../generated/prisma/client';
import { prisma } from './prisma';

export type AccountAuthRecord = AccountUtente;
export type SessioneRecord = SessioneUtente;

export interface ISessioneStorage {
  findAccountByEmail(email: string): Promise<AccountAuthRecord | null>;
  upsertSessione(
    accountId: string,
    tokenSessione: string,
    scadenza: Date,
  ): Promise<SessioneRecord>;
  findSessioneByToken(
    tokenSessione: string,
  ): Promise<(SessioneRecord & { account: AccountAuthRecord }) | null>;
  disattivaSessioneByToken(tokenSessione: string): Promise<void>;
}

export class SessioneStorage implements ISessioneStorage {
  async findAccountByEmail(email: string): Promise<AccountAuthRecord | null> {
    const cleanEmail = email.trim();
    if (!cleanEmail) return null;
    return prisma.accountUtente.findUnique({
      where: { email: cleanEmail },
    });
  }

  async upsertSessione(
    accountId: string,
    tokenSessione: string,
    scadenza: Date,
  ): Promise<SessioneRecord> {
    return prisma.sessioneUtente.upsert({
      where: { accountId },
      update: {
        tokenSessione,
        scadenza,
        attiva: true,
        dataOraInizio: new Date(),
      },
      create: {
        accountId,
        tokenSessione,
        scadenza,
        attiva: true,
      },
    });
  }

  async findSessioneByToken(
    tokenSessione: string,
  ): Promise<(SessioneRecord & { account: AccountAuthRecord }) | null> {
    const cleanToken = tokenSessione.trim();
    if (!cleanToken) return null;
    const sessione = await prisma.sessioneUtente.findUnique({
      where: { tokenSessione: cleanToken },
      include: { account: true },
    });
    if (!sessione || !sessione.attiva || sessione.scadenza < new Date()) {
      return null;
    }
    return sessione;
  }

  async disattivaSessioneByToken(tokenSessione: string): Promise<void> {
    const cleanToken = tokenSessione.trim();
    if (!cleanToken) return;
    try {
      await prisma.sessioneUtente.update({
        where: { tokenSessione: cleanToken },
        data: { attiva: false },
      });
    } catch {
      // Ignore if session not found
    }
  }
}

export const sessioneStorage = new SessioneStorage();
