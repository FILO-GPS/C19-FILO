import { NextRequest } from 'next/server';
import {
  gestoreAutenticazioneControl,
  UtenteAutenticatoDTO,
} from './gestoreAutenticazioneControl';
import { RuoloUtente } from '../generated/prisma/client';

export class AuthError extends Error {
  constructor(
    message: string,
    public status: 401 | 403,
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

export function estraiTokenSessione(request: NextRequest): string | null {
  const cookieToken = request.cookies.get('filo_session')?.value;
  if (cookieToken?.trim()) {
    return cookieToken.trim();
  }

  const authHeader = request.headers.get('authorization');
  if (authHeader) {
    const parts = authHeader.split(' ');
    if (
      parts.length === 2 &&
      parts[0].toLowerCase() === 'bearer' &&
      parts[1].trim()
    ) {
      return parts[1].trim();
    }
  }

  return null;
}

export async function richiediAutenticazione(
  request: NextRequest,
): Promise<UtenteAutenticatoDTO> {
  const token = estraiTokenSessione(request);
  if (!token) {
    throw new AuthError('Token di sessione mancante', 401);
  }

  try {
    const res = await gestoreAutenticazioneControl.verificaSessione(token);
    if (!res.valido || !res.utente) {
      throw new AuthError('Sessione non valida o scaduta', 401);
    }
    return res.utente;
  } catch {
    throw new AuthError('Autenticazione fallita', 401);
  }
}

export async function richiediRuolo(
  request: NextRequest,
  ruoliConsentiti: RuoloUtente[],
): Promise<UtenteAutenticatoDTO> {
  const utente = await richiediAutenticazione(request);
  if (!ruoliConsentiti.includes(utente.ruolo)) {
    throw new AuthError('Accesso non autorizzato per il profilo utente', 403);
  }
  return utente;
}
