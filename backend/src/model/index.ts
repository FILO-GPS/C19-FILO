export * from '../generated/prisma/client';

export * from './gip';
export * from './interaction-repository';

export const VINCOLI_DOMINIO = {
  PIN_LENGTH: 6,
  PIN_REGEX: /^\d{6}$/,
  PIN_ACCESSO_SCADENZA_MINUTI: 15,
  PIN_MAX_TENTATIVI: 3,
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 64,
  EMAIL_ISTITUZIONALE_REGEX: /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  CLASSE_MIN: 1,
  CLASSE_MAX: 5,
  SEZIONE_REGEX: /^[A-Z]$/i,
  VOTO_MIN: 0,
  VOTO_MAX: 10,
  MAX_COMMENTO_LENGTH: 500,
  MAX_ANALISI_AI_LENGTH: 1000,
  MAX_CORREZIONI_LENGTH: 2000,
} as const;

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
export * from './gde';
export * from './svolgimento-repository';
