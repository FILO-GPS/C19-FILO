import { GenAIPlatformAdapter } from './GenAIPlatformAdapter';
import { PromptSubmitCallback } from '../types';
import {
  ChatGPTDOMContext,
  DefaultChatGPTDOMContext,
} from './ChatGPTDOMContext';

export class ChatGPTWebAdapter implements GenAIPlatformAdapter {
  private domContext: ChatGPTDOMContext;
  private invioSospeso = false;
  private bypassAttivo = false;
  private ultimoTestoIntercettato = '';
  private currentCallback: PromptSubmitCallback | null = null;

  constructor(domContext?: ChatGPTDOMContext) {
    this.domContext = domContext || new DefaultChatGPTDOMContext();
  }

  public registraListenerInvio(callback: PromptSubmitCallback): void {
    this.currentCallback = callback;
    this.domContext.addSubmitListener(async (testo) => {
      if (this.bypassAttivo) {
        return;
      }
      if (this.invioSospeso) {
        return;
      }
      this.invioSospeso = true;
      this.ultimoTestoIntercettato = testo;
      try {
        await callback(testo);
      } catch {
        this.sbloccaInvioOriginale();
      }
    });
  }

  public estraiTestoPrompt(): string {
    const textarea = this.domContext.findTextArea();
    if (!textarea) return '';
    if ('value' in textarea) {
      return (textarea as HTMLTextAreaElement).value;
    }
    return textarea.textContent || '';
  }

  public sostituisciEInviaPrompt(nuovoTesto: string): void {
    this.invioSospeso = false;
    this.domContext.setText(nuovoTesto);
    this.bypassAttivo = true;
    try {
      this.domContext.triggerSubmit();
    } finally {
      setTimeout(() => {
        this.bypassAttivo = false;
      }, 300);
    }
  }

  public sbloccaInvioOriginale(): void {
    this.invioSospeso = false;
    this.bypassAttivo = true;
    try {
      this.domContext.triggerSubmit();
    } finally {
      setTimeout(() => {
        this.bypassAttivo = false;
      }, 300);
    }
  }

  public annullaSospensione(): void {
    this.invioSospeso = false;
    this.bypassAttivo = false;
    this.ultimoTestoIntercettato = '';
  }

  public rimuoviListener(): void {
    if (this.currentCallback) {
      this.domContext.removeSubmitListener(this.currentCallback);
      this.currentCallback = null;
    }
  }
}
