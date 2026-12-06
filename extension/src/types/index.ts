export type EsitoInterazione =
  | 'CONFORME'
  | 'NON_CONFORME_IGNORATO'
  | 'NON_CONFORME_SUGGERIMENTO_ACCETTATO'
  | 'NON_CONFORME_RIFORMULATO'
  | 'SBLOCCATO_ANOMALIA';

export type SceltaSocratica =
  'ACCETTA_SUGGERIMENTO' | 'RIFORMULA_TU' | 'IGNORA_E_PROCEDI';

export interface AnalisiRequest {
  elaboratoId: string;
  testoOriginale: string;
  servizioAI?: string;
}

export interface AnalisiResponse {
  conforme: boolean;
  esitoInterazione: EsitoInterazione;
  suggerimentoSocratico: string | null;
  registroId: string;
  reportId: string;
}

export interface InterazioneRequest {
  registroId: string;
  sceltaSocratica: SceltaSocratica;
  testoRiformulato?: string | null;
}

export interface InterazioneResponse {
  ok: boolean;
  registroId: string;
}

export type PromptSubmitCallback = (testo: string) => Promise<void>;

export interface SessionContextProvider {
  getElaboratoId(): Promise<string | null>;
}
