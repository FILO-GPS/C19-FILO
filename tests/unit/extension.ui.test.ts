import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { AlertSocraticoForm } from '../../extension/src/components/AlertSocraticoForm';

class FakeButton {
  public listeners: Record<string, (() => void)[]> = {};
  constructor(public id: string) {}
  addEventListener(event: string, fn: () => void) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(fn);
  }
  click() {
    if (this.listeners['click']) {
      this.listeners['click'].forEach((fn) => fn());
    }
  }
}

class FakeShadowRoot {
  public innerHTML = '';
  public buttons: Map<string, FakeButton> = new Map();

  getElementById(id: string): FakeButton | null {
    if (this.innerHTML.includes(`id="${id}"`)) {
      if (!this.buttons.has(id)) {
        this.buttons.set(id, new FakeButton(id));
      }
      return this.buttons.get(id) || null;
    }
    return null;
  }
}

class FakeContainer {
  public id = '';
  public style: Record<string, string> = {};
  public shadowRoot: FakeShadowRoot | null = null;

  attachShadow() {
    this.shadowRoot = new FakeShadowRoot();
    return this.shadowRoot;
  }
}

describe('AlertSocraticoForm Unit Tests', () => {
  let fakeBody: { appendChild: ReturnType<typeof vi.fn> };
  let fakeContainer: FakeContainer;

  beforeEach(() => {
    fakeContainer = new FakeContainer();
    fakeBody = { appendChild: vi.fn() };

    const fakeDocument = {
      createElement: vi.fn().mockImplementation((tag: string) => {
        if (tag === 'div') return fakeContainer;
        return {};
      }),
      body: fakeBody,
    };

    vi.stubGlobal('document', fakeDocument);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('crea l elemento container e lo appende al body con display: none', () => {
    new AlertSocraticoForm();

    expect(fakeContainer.id).toBe('filo-alert-socratico-root');
    expect(fakeContainer.style.position).toBe('fixed');
    expect(fakeContainer.style.display).toBe('none');
    expect(fakeBody.appendChild).toHaveBeenCalledWith(fakeContainer);
  });

  it('mostra() imposta l innerHTML del Shadow DOM e rende visibile l overlay (display: block)', () => {
    const form = new AlertSocraticoForm();
    const onScelta = vi.fn();

    form.mostra('Suggerimento di prova', onScelta);

    expect(fakeContainer.style.display).toBe('block');
    expect(fakeContainer.shadowRoot?.innerHTML).toContain(
      'Suggerimento di prova',
    );
    expect(fakeContainer.shadowRoot?.innerHTML).toContain('id="btn-accept"');
    expect(fakeContainer.shadowRoot?.innerHTML).toContain('id="btn-ignore"');
    expect(fakeContainer.shadowRoot?.innerHTML).toContain(
      'id="btn-reform-toggle"',
    );
  });

  it('mostra fallback di default se il suggerimento fornito e una stringa vuota', () => {
    const form = new AlertSocraticoForm();
    form.mostra('', vi.fn());

    expect(fakeContainer.shadowRoot?.innerHTML).toContain(
      'Riformula il prompt per promuovere l’apprendimento autonomo.',
    );
  });

  it('click su #btn-accept chiude l alert e invoca onScelta con ACCETTA_SUGGERIMENTO', () => {
    const form = new AlertSocraticoForm();
    const onScelta = vi.fn();

    form.mostra('Suggerimento test', onScelta);

    const btnAccept = fakeContainer.shadowRoot?.getElementById('btn-accept');
    expect(btnAccept).not.toBeNull();

    btnAccept?.click();

    expect(fakeContainer.style.display).toBe('none');
    expect(fakeContainer.shadowRoot?.innerHTML).toBe('');
    expect(onScelta).toHaveBeenCalledWith('ACCETTA_SUGGERIMENTO');
  });

  it('click su #btn-ignore chiude l alert e invoca onScelta con IGNORA_E_PROCEDI', () => {
    const form = new AlertSocraticoForm();
    const onScelta = vi.fn();

    form.mostra('Suggerimento test', onScelta);

    const btnIgnore = fakeContainer.shadowRoot?.getElementById('btn-ignore');
    expect(btnIgnore).not.toBeNull();

    btnIgnore?.click();

    expect(fakeContainer.style.display).toBe('none');
    expect(fakeContainer.shadowRoot?.innerHTML).toBe('');
    expect(onScelta).toHaveBeenCalledWith('IGNORA_E_PROCEDI');
  });

  it('click su #btn-reform-toggle chiude l alert e invoca onScelta con RIFORMULA_TU', () => {
    const form = new AlertSocraticoForm();
    const onScelta = vi.fn();

    form.mostra('Suggerimento test', onScelta);

    const btnReform =
      fakeContainer.shadowRoot?.getElementById('btn-reform-toggle');
    expect(btnReform).not.toBeNull();

    btnReform?.click();

    expect(fakeContainer.style.display).toBe('none');
    expect(fakeContainer.shadowRoot?.innerHTML).toBe('');
    expect(onScelta).toHaveBeenCalledWith('RIFORMULA_TU');
  });

  it('chiudi() nasconde l overlay e svuota il Shadow DOM', () => {
    const form = new AlertSocraticoForm();
    form.mostra('Suggerimento test', vi.fn());

    form.chiudi();

    expect(fakeContainer.style.display).toBe('none');
    expect(fakeContainer.shadowRoot?.innerHTML).toBe('');
  });
});
