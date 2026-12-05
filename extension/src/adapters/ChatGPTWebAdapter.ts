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
  private currentSubmitCallbackWrapper: PromptSubmitCallback | null = null;

  constructor(domContext?: ChatGPTDOMContext) {
    this.domContext = domContext || new DefaultChatGPTDOMContext();
  }

  public registraListenerInvio(callback: PromptSubmitCallback): void {
    this.currentCallback = callback;
    const wrapper: PromptSubmitCallback = async (testo) => {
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
    };
    this.currentSubmitCallbackWrapper = wrapper;
    this.domContext.addSubmitListener(wrapper);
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
    if (this.currentSubmitCallbackWrapper) {
      this.domContext.removeSubmitListener(this.currentSubmitCallbackWrapper);
    }
    try {
      this.domContext.triggerSubmit();
    } finally {
      setTimeout(() => {
        if (this.currentSubmitCallbackWrapper) {
          this.domContext.addSubmitListener(this.currentSubmitCallbackWrapper);
        }
        this.bypassAttivo = false;
      }, 250);
    }
  }

  public sbloccaInvioOriginale(): void {
    this.invioSospeso = false;
    this.bypassAttivo = true;
    if (this.currentSubmitCallbackWrapper) {
      this.domContext.removeSubmitListener(this.currentSubmitCallbackWrapper);
    }
    try {
      this.domContext.triggerSubmit();
    } finally {
      setTimeout(() => {
        if (this.currentSubmitCallbackWrapper) {
          this.domContext.addSubmitListener(this.currentSubmitCallbackWrapper);
        }
        this.bypassAttivo = false;
      }, 250);
    }
  }

  public annullaSospensione(): void {
    this.invioSospeso = false;
    this.bypassAttivo = false;
    this.ultimoTestoIntercettato = '';
    this.domContext.setText('');
  }

  public rimuoviListener(): void {
    if (this.currentSubmitCallbackWrapper) {
      this.domContext.removeSubmitListener(this.currentSubmitCallbackWrapper);
      this.currentSubmitCallbackWrapper = null;
    }
    if (this.currentCallback) {
      this.currentCallback = null;
    }
  }
}
