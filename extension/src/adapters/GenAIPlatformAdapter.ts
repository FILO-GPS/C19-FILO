import { PromptSubmitCallback } from '../types';

export interface GenAIPlatformAdapter {
  registraListenerInvio(callback: PromptSubmitCallback): void;
  estraiTestoPrompt(): string;
  sostituisciEInviaPrompt(nuovoTesto: string): void;
  sbloccaInvioOriginale(): void;
  annullaSospensione(): void;
  rimuoviListener(): void;
}
