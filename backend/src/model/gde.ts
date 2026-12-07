import { StatoElaborato, StatoAttivita } from '../generated/prisma/client';
import { RispostaQuesito } from './index';

export { StatoElaborato, StatoAttivita };
export type { RispostaQuesito };

export interface QuesitoStudenteDTO {
  id: string;
  tipologia: 'RISPOSTA_APERTA' | 'RISPOSTA_MULTIPLA';
  traccia: string;
  opzioni?: string[];
}

export interface RiepilogoAttivitaStudenteDTO {
  attivitaId: string;
  titolo: string;
  descrizione: string | null;
  obiettiviDidattici: string;
  tempoLimiteMinuti: number;
  statoAttivita: string;
  elaboratoId: string | null;
  statoElaborato: StatoElaborato | null;
  avviatoAt: string | null;
  consegnatoAt: string | null;
  aulaId: string;
}

export interface PolicyEducativaDTO {
  id: string;
  nome: string;
  descrizione: string;
  criteri: string;
}

export interface SvolgimentoSessioneDTO {
  elaboratoId: string;
  attivitaId: string;
  titoloAttivita: string;
  descrizione: string | null;
  stato: StatoElaborato;
  quesiti: QuesitoStudenteDTO[];
  risposte: RispostaQuesito[];
  tempoLimiteMinuti: number;
  avviatoAt: string;
  scadenzaAt: string;
  tempoResiduoSecondi: number;
  consegnatoAt: string | null;
  policy: PolicyEducativaDTO[];
}

export interface SalvataggioProgressivoPayload {
  elaboratoId: string;
  studenteId: string;
  risposte: RispostaQuesito[];
}

export interface SalvataggioProgressoRispostaDTO {
  elaboratoId: string;
  stato: StatoElaborato;
  risposte: RispostaQuesito[];
  tempoResiduoSecondi: number;
  salvatoAt: string;
}

export interface ConsegnaAttivitaPayload {
  elaboratoId: string;
  studenteId: string;
  modalitaConsegna: 'VOLONTARIA' | 'SCADENZA_TEMPO';
}

export interface AbbandonoAttivitaPayload {
  elaboratoId: string;
  studenteId: string;
}

export class GDEValidationError extends Error {
  public readonly code: string;

  constructor(message: string, code: string = 'GDE_VALIDAZIONE_FALLITA') {
    super(message);
    this.name = 'GDEValidationError';
    this.code = code;
  }
}

export class GDEContextError extends Error {
  public readonly code: string;

  constructor(message: string, code: string = 'GDE_ERRORE_CONTESTO') {
    super(message);
    this.name = 'GDEContextError';
    this.code = code;
  }
}

export class GDEStateTransitionError extends Error {
  public readonly code: string;

  constructor(message: string, code: string = 'GDE_TRANSIZIONE_ILLEGALE') {
    super(message);
    this.name = 'GDEStateTransitionError';
    this.code = code;
  }
}
