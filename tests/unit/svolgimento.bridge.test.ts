import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { syncElaboratoSession } from '../../frontend/lib/extension/session-bridge';

describe('Session Bridge Unit Tests (Browser Extension Integration)', () => {
  let localStorageMock: Record<string, string>;
  let attributesMock: Map<string, string>;
  let dispatchEventSpy: ReturnType<typeof vi.fn>;
  let postMessageSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    localStorageMock = {};
    attributesMock = new Map();
    dispatchEventSpy = vi.fn();
    postMessageSpy = vi.fn();

    vi.stubGlobal('localStorage', {
      setItem: vi.fn((key, val) => {
        localStorageMock[key] = val;
      }),
      getItem: vi.fn((key) => localStorageMock[key] || null),
      removeItem: vi.fn((key) => {
        delete localStorageMock[key];
      }),
    });

    vi.stubGlobal('document', {
      documentElement: {
        setAttribute: vi.fn((k, v) => attributesMock.set(k, v)),
        getAttribute: vi.fn((k) => attributesMock.get(k) || null),
        removeAttribute: vi.fn((k) => attributesMock.delete(k)),
      },
    });

    vi.stubGlobal('window', {
      dispatchEvent: dispatchEventSpy,
      postMessage: postMessageSpy,
    });

    vi.stubGlobal(
      'CustomEvent',
      class CustomEvent {
        public type: string;
        public detail: unknown;
        constructor(type: string, options?: { detail?: unknown }) {
          this.type = type;
          this.detail = options?.detail;
        }
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sincronizza correttamente la sessione attiva quando lo stato è IN_COMPILAZIONE', () => {
    syncElaboratoSession({ elaboratoId: 'elab-123', stato: 'IN_COMPILAZIONE' });

    expect(attributesMock.get('data-filo-elaborato-id')).toBe('elab-123');
    expect(localStorageMock['filo_elaborato_attivo_id']).toBe('elab-123');
    expect(localStorageMock['filo_active_elaborato_id']).toBe('elab-123');
    expect(JSON.parse(localStorageMock['filo_active_session'])).toEqual({
      elaboratoId: 'elab-123',
      stato: 'IN_COMPILAZIONE',
    });
    expect(dispatchEventSpy).toHaveBeenCalled();
    expect(postMessageSpy).toHaveBeenCalledWith(
      { type: 'FILO_ELABORATO_ATTIVO', elaboratoId: 'elab-123' },
      '*',
    );
  });

  it('esegue il cleanup completo quando lo stato non è IN_COMPILAZIONE (es. CONSEGNATO o logout)', () => {
    // Prima imposta una sessione attiva
    syncElaboratoSession({ elaboratoId: 'elab-123', stato: 'IN_COMPILAZIONE' });
    expect(attributesMock.get('data-filo-elaborato-id')).toBe('elab-123');

    // Poi effettua il cleanup con CONSEGNATO
    syncElaboratoSession({ elaboratoId: 'elab-123', stato: 'CONSEGNATO' });

    expect(attributesMock.has('data-filo-elaborato-id')).toBe(false);
    expect(localStorageMock['filo_elaborato_attivo_id']).toBeUndefined();
    expect(localStorageMock['filo_active_elaborato_id']).toBeUndefined();
    expect(localStorageMock['filo_active_session']).toBeUndefined();
    expect(postMessageSpy).toHaveBeenCalledWith(
      { type: 'FILO_ELABORATO_ATTIVO', elaboratoId: null },
      '*',
    );
  });
});
