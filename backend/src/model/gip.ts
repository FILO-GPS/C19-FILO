import { EsitoInterazione, SceltaSocratica } from '../generated/prisma/client';

export { EsitoInterazione, SceltaSocratica };

export interface PromptRichiestaAnalisiDTO {
  testoOriginale: string;
  testoRiformulato?: string | null;
}

export interface ContestoAttivitaPolicyDTO {
  attivitaId: string;
  elaboratoId: string;
  policyIds: string[];
  tempoLimiteMinuti: number;
}

export interface EsitoPedagogicoDTO {
  esitoInterazione: EsitoInterazione;
  sceltaSocratica: SceltaSocratica | null;
  messaggioFeedback?: string;
  bloccato: boolean;
}

export interface SuggerimentoSocraticoDTO {
  testoSuggerimento: string;
  sceltaRichiesta: SceltaSocratica[];
}

export interface DecisioneStudenteDTO {
  elaboratoId: string;
  registroId: string;
  sceltaSocratica: SceltaSocratica;
  testoRiformulato?: string | null;
}

export class GIPValidationError extends Error {
  constructor(
    message: string,
    public readonly code: string = 'GIP_VALIDATION_ERROR',
  ) {
    super(message);
    this.name = 'GIPValidationError';
  }
}

export class GIPContextError extends Error {
  constructor(
    message: string,
    public readonly code: string = 'GIP_CONTEXT_ERROR',
  ) {
    super(message);
    this.name = 'GIPContextError';
  }
}

export class GIPRecoverableError extends Error {
  constructor(
    message: string,
    public readonly code: string = 'GIP_RECOVERABLE_ERROR',
  ) {
    super(message);
    this.name = 'GIPRecoverableError';
  }
}
