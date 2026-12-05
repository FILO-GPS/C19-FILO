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
  private listeners: Map<
    PromptSubmitCallback,
    { keydownHandler: (e: Event) => void; clickHandler: (e: Event) => void }
  > = new Map();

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

    const keydownHandler = (e: Event) => {
      const ke = e as KeyboardEvent;
      if (ke.key === 'Enter' && !ke.shiftKey && !ke.isComposing) {
        const target = ke.target as HTMLElement | null;
        if (
          target &&
          target.closest(
            '#prompt-textarea, textarea, div[contenteditable="true"]',
          )
        ) {
          handler(ke);
        }
      }
    };

    const clickHandler = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        target.closest(
          'button[data-testid="send-button"], button[aria-label*="Invia"], button[aria-label*="Send"], form button[type="submit"]',
        )
      ) {
        handler(e);
      }
    };

    document.addEventListener('keydown', keydownHandler, true);
    document.addEventListener('click', clickHandler, true);

    this.listeners.set(callback, { keydownHandler, clickHandler });
  }

  public removeSubmitListener(callback: PromptSubmitCallback): void {
    const handlers = this.listeners.get(callback);
    if (handlers) {
      document.removeEventListener('keydown', handlers.keydownHandler, true);
      document.removeEventListener('click', handlers.clickHandler, true);
      this.listeners.delete(callback);
    }
  }

  public setText(text: string): void {
    const textarea = this.findTextArea();
    if (textarea) {
      if ('value' in textarea) {
        if (text === '') {
          const nativeSetter = Object.getOwnPropertyDescriptor(
            HTMLTextAreaElement.prototype,
            'value',
          )?.set;
          if (nativeSetter) {
            nativeSetter.call(textarea, '');
          } else {
            (textarea as HTMLTextAreaElement).value = '';
          }
          textarea.focus();
          textarea.dispatchEvent(new Event('input', { bubbles: true }));
        } else {
          const nativeSetter = Object.getOwnPropertyDescriptor(
            HTMLTextAreaElement.prototype,
            'value',
          )?.set;
          if (nativeSetter) {
            nativeSetter.call(textarea, text);
          } else {
            (textarea as HTMLTextAreaElement).value = text;
          }
          textarea.dispatchEvent(new Event('input', { bubbles: true }));
        }
      } else {
        textarea.focus();
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(textarea);
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
        }
        let inserted = false;
        try {
          if (text === '') {
            inserted =
              typeof document.execCommand === 'function' &&
              document.execCommand('delete', false);
          } else {
            inserted =
              typeof document.execCommand === 'function' &&
              document.execCommand('insertText', false, text);
          }
        } catch {
          inserted = false;
        }
        if (!inserted || text === '') {
          textarea.innerHTML = '';
          if (text !== '') {
            const p = document.createElement('p');
            p.textContent = text;
            textarea.appendChild(p);
          }
          textarea.dispatchEvent(
            new InputEvent('input', {
              bubbles: true,
              inputType: text === '' ? 'deleteContentBackward' : 'insertText',
              data: text,
            }),
          );
        }
      }
    }
  }

  public triggerSubmit(): void {
    const doSubmit = () => {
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
    };

    setTimeout(doSubmit, 60);
  }
}
