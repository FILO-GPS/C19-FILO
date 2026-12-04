import { PromptSubmitCallback } from '../types';

export interface ChatGPTDOMContext {
  findTextArea(): HTMLTextAreaElement | HTMLElement | null;
  findSubmitButton(): HTMLButtonElement | HTMLElement | null;
  addSubmitListener(callback: PromptSubmitCallback): void;
  removeSubmitListener(callback: PromptSubmitCallback): void;
  setText(text: string): void;
  triggerSubmit(): void;
}

export class DefaultChatGPTDOMContext implements ChatGPTDOMContext {
  private listeners: Map<PromptSubmitCallback, (e: Event) => void> = new Map();

  public findTextArea(): HTMLTextAreaElement | HTMLElement | null {
    return (
      document.querySelector('textarea#prompt-textarea') ||
      document.querySelector('div[contenteditable="true"]') ||
      document.querySelector('textarea')
    );
  }

  public findSubmitButton(): HTMLButtonElement | HTMLElement | null {
    return (
      document.querySelector('button[data-testid="send-button"]') ||
      document.querySelector('button[aria-label*="Invia"]') ||
      document.querySelector('button[aria-label*="Send"]') ||
      document.querySelector('form button[type="submit"]')
    );
  }

  public addSubmitListener(callback: PromptSubmitCallback): void {
    const handler = async (e: Event) => {
      const textarea = this.findTextArea();
      let text = '';
      if (textarea) {
        if ('value' in textarea) {
          text = (textarea as HTMLTextAreaElement).value;
        } else if (textarea.textContent) {
          text = textarea.textContent;
        }
      }
      if (text.trim().length > 0) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        await callback(text);
      }
    };

    const textarea = this.findTextArea();
    if (textarea) {
      textarea.addEventListener(
        'keydown',
        (e: Event) => {
          const ke = e as KeyboardEvent;
          if (ke.key === 'Enter' && !ke.shiftKey) {
            handler(ke);
          }
        },
        true,
      );
    }

    const submitBtn = this.findSubmitButton();
    if (submitBtn) {
      submitBtn.addEventListener('click', handler, true);
    }

    this.listeners.set(callback, handler);
  }

  public removeSubmitListener(callback: PromptSubmitCallback): void {
    const handler = this.listeners.get(callback);
    if (handler) {
      const submitBtn = this.findSubmitButton();
      if (submitBtn) {
        submitBtn.removeEventListener('click', handler, true);
      }
      this.listeners.delete(callback);
    }
  }

  public setText(text: string): void {
    const textarea = this.findTextArea();
    if (textarea) {
      if ('value' in textarea) {
        (textarea as HTMLTextAreaElement).value = text;
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
      } else {
        textarea.textContent = text;
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
  }

  public triggerSubmit(): void {
    const submitBtn = this.findSubmitButton();
    if (submitBtn) {
      submitBtn.click();
    } else {
      const textarea = this.findTextArea();
      if (textarea) {
        const enterEvent = new KeyboardEvent('keydown', {
          key: 'Enter',
          code: 'Enter',
          keyCode: 13,
          which: 13,
          bubbles: true,
          cancelable: true,
        });
        textarea.dispatchEvent(enterEvent);
      }
    }
  }
}
