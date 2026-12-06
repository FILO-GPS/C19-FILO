import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { ChatGPTWebAdapter } from '../../extension/src/adapters/ChatGPTWebAdapter';
import { ChatGPTDOMContext } from '../../extension/src/adapters/ChatGPTDOMContext';
import { PromptSubmitCallback } from '../../extension/src/types';

describe('ChatGPTWebAdapter Unit Tests', () => {
  let mockDOMContext: {
    findTextArea: ReturnType<typeof vi.fn>;
    findSubmitButton: ReturnType<typeof vi.fn>;
    addSubmitListener: ReturnType<typeof vi.fn>;
    removeSubmitListener: ReturnType<typeof vi.fn>;
    setText: ReturnType<typeof vi.fn>;
    triggerSubmit: ReturnType<typeof vi.fn>;
  };

  let capturedDOMCallback: PromptSubmitCallback | null = null;

  beforeEach(() => {
    vi.useFakeTimers();
    capturedDOMCallback = null;

    mockDOMContext = {
      findTextArea: vi.fn(),
      findSubmitButton: vi.fn(),
      addSubmitListener: vi.fn((cb: PromptSubmitCallback) => {
        capturedDOMCallback = cb;
      }),
      removeSubmitListener: vi.fn(),
      setText: vi.fn(),
      triggerSubmit: vi.fn(),
    };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const createAdapter = () => {
    return new ChatGPTWebAdapter(
      mockDOMContext as unknown as ChatGPTDOMContext,
    );
  };

  it('registraListenerInvio passa un wrapper al DOMContext', () => {
    const adapter = createAdapter();
    const userCb = vi.fn();

    adapter.registraListenerInvio(userCb);

    expect(mockDOMContext.addSubmitListener).toHaveBeenCalledTimes(1);
    expect(capturedDOMCallback).not.toBeNull();
  });

  it('intercetta il testo e invoca il callback utente impostando invioSospeso', async () => {
    const adapter = createAdapter();
    const userCb = vi.fn().mockResolvedValue(undefined);

    adapter.registraListenerInvio(userCb);
    await capturedDOMCallback!('Testo intercettato');

    expect(userCb).toHaveBeenCalledWith('Testo intercettato');
  });

  it('previene invii concorrenti quando invioSospeso o bypassAttivo sono true', async () => {
    const adapter = createAdapter();
    const userCb = vi
      .fn()
      .mockImplementation(() => new Promise((r) => setTimeout(r, 1000)));

    adapter.registraListenerInvio(userCb);

    // Primo invio: attiva invioSospeso
    const p1 = capturedDOMCallback!('Primo prompt');

    // Secondo invio simultaneo: deve essere bloccato da invioSospeso
    await capturedDOMCallback!('Secondo prompt simultaneo');

    expect(userCb).toHaveBeenCalledTimes(1);
    expect(userCb).toHaveBeenCalledWith('Primo prompt');

    vi.advanceTimersByTime(1000);
    await p1;
  });

  it('sostituisciEInviaPrompt imposta il nuovo testo, attiva bypass e attiva triggerSubmit', () => {
    const adapter = createAdapter();
    const userCb = vi.fn();
    adapter.registraListenerInvio(userCb);

    adapter.sostituisciEInviaPrompt('Prompt socratico suggerito');

    expect(mockDOMContext.setText).toHaveBeenCalledWith(
      'Prompt socratico suggerito',
    );
    expect(mockDOMContext.removeSubmitListener).toHaveBeenCalledWith(
      capturedDOMCallback,
    );
    expect(mockDOMContext.triggerSubmit).toHaveBeenCalledTimes(1);

    // Dopo 250ms di timeout del bypass, il listener viene ripristinato
    vi.advanceTimersByTime(250);
    expect(mockDOMContext.addSubmitListener).toHaveBeenCalledTimes(2);
  });

  it('sbloccaInvioOriginale rilascia il prompt bloccato senza modificare il testo', () => {
    const adapter = createAdapter();
    const userCb = vi.fn();
    adapter.registraListenerInvio(userCb);

    adapter.sbloccaInvioOriginale();

    expect(mockDOMContext.setText).not.toHaveBeenCalled();
    expect(mockDOMContext.triggerSubmit).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(250);
    expect(mockDOMContext.addSubmitListener).toHaveBeenCalledTimes(2);
  });

  it('annullaSospensione resetta lo stato e azzera la textarea', () => {
    const adapter = createAdapter();
    const userCb = vi.fn();
    adapter.registraListenerInvio(userCb);

    adapter.annullaSospensione();

    expect(mockDOMContext.setText).toHaveBeenCalledWith('');
  });

  it('estraiTestoPrompt recupera il valore dalla textarea se presente', () => {
    const adapter = createAdapter();
    mockDOMContext.findTextArea.mockReturnValueOnce({
      value: 'Testo da textarea',
    });

    expect(adapter.estraiTestoPrompt()).toBe('Testo da textarea');
  });

  it('estraiTestoPrompt recupera il contentEditabile se non e un elemento form', () => {
    const adapter = createAdapter();
    mockDOMContext.findTextArea.mockReturnValueOnce({
      textContent: 'Testo div contenteditable',
    });

    expect(adapter.estraiTestoPrompt()).toBe('Testo div contenteditable');
  });

  it('estraiTestoPrompt restituisce stringa vuota se nessun elemento e trovato', () => {
    const adapter = createAdapter();
    mockDOMContext.findTextArea.mockReturnValueOnce(null);

    expect(adapter.estraiTestoPrompt()).toBe('');
  });

  it('rimuoviListener rimuove il wrapper dal DOMContext', () => {
    const adapter = createAdapter();
    const userCb = vi.fn();
    adapter.registraListenerInvio(userCb);

    adapter.rimuoviListener();

    expect(mockDOMContext.removeSubmitListener).toHaveBeenCalledWith(
      capturedDOMCallback,
    );
  });
});
