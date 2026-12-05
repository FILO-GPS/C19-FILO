import { describe, expect, it, vi, afterEach } from 'vitest';
import { ChromeStorageSessionProvider } from '../../extension/src/storage/chromeSessionProvider';

interface MockChromeStorage {
  local: {
    get: (
      keys: string[],
      cb: (result: Record<string, unknown>) => void,
    ) => void;
    set: (items: Record<string, unknown>) => void;
  };
}

interface MockChrome {
  storage?: MockChromeStorage;
}

declare global {
  var chrome: MockChrome | undefined;
}

describe('Storage & WebApp Bridge Unit Tests', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('ChromeStorageSessionProvider', () => {
    it('legge filo_elaborato_attivo_id da chrome.storage.local se disponibile', async () => {
      const mockGet = vi.fn(
        (
          keys: string[],
          callback: (result: Record<string, unknown>) => void,
        ) => {
          expect(keys).toEqual(['filo_elaborato_attivo_id']);
          callback({ filo_elaborato_attivo_id: 'elab-chrome-123' });
        },
      );

      vi.stubGlobal('chrome', {
        storage: {
          local: {
            get: mockGet,
          },
        },
      });

      const provider = new ChromeStorageSessionProvider();
      const id = await provider.getElaboratoId();

      expect(id).toBe('elab-chrome-123');
      expect(mockGet).toHaveBeenCalledTimes(1);
    });

    it('restituisce null da chrome.storage.local se la chiave non e presente', async () => {
      const mockGet = vi.fn(
        (
          _keys: string[],
          callback: (result: Record<string, unknown>) => void,
        ) => {
          callback({});
        },
      );

      vi.stubGlobal('chrome', {
        storage: {
          local: {
            get: mockGet,
          },
        },
      });

      const provider = new ChromeStorageSessionProvider();
      const id = await provider.getElaboratoId();

      expect(id).toBeNull();
    });

    it('usa il fallback localStorage se chrome e undefined', async () => {
      vi.stubGlobal('chrome', undefined);

      const mockLocalStorage = {
        getItem: vi.fn().mockReturnValue('elab-local-456'),
      };
      vi.stubGlobal('localStorage', mockLocalStorage);

      const provider = new ChromeStorageSessionProvider();
      const id = await provider.getElaboratoId();

      expect(id).toBe('elab-local-456');
      expect(mockLocalStorage.getItem).toHaveBeenCalledWith(
        'filo_elaborato_attivo_id',
      );
    });

    it('restituisce null se sia chrome che localStorage non contengono la chiave', async () => {
      vi.stubGlobal('chrome', undefined);

      const mockLocalStorage = {
        getItem: vi.fn().mockReturnValue(null),
      };
      vi.stubGlobal('localStorage', mockLocalStorage);

      const provider = new ChromeStorageSessionProvider();
      const id = await provider.getElaboratoId();

      expect(id).toBeNull();
    });
  });

  describe('webapp-bridge integration', () => {
    it('sincronizza l elaborato attivo con chrome.storage al caricamento e su eventi storage / message', async () => {
      const eventListeners: Record<string, ((e: unknown) => void)[]> = {};

      const mockSet = vi.fn();
      vi.stubGlobal('chrome', {
        storage: {
          local: {
            set: mockSet,
          },
        },
      });

      const mockLocalStorage = {
        getItem: vi.fn((key: string) => {
          if (key === 'filo_elaborato_attivo_id') return 'elab-sync-789';
          return null;
        }),
      };
      vi.stubGlobal('localStorage', mockLocalStorage);

      const mockWindow = {
        addEventListener: vi.fn((event: string, cb: (e: unknown) => void) => {
          if (!eventListeners[event]) eventListeners[event] = [];
          eventListeners[event].push(cb);
        }),
      };
      vi.stubGlobal('window', mockWindow);

      // @ts-expect-error TS2306: webapp-bridge.ts is a script file without exports
      await import('../../extension/src/webapp-bridge');

      // 1. Verifico la sincronizzazione al caricamento iniziale del modulo
      expect(mockSet).toHaveBeenCalledWith({
        filo_elaborato_attivo_id: 'elab-sync-789',
      });

      // 2. Verifico l'evento window storage
      const storageHandler = eventListeners['storage']?.[0];
      expect(storageHandler).toBeDefined();
      mockSet.mockClear();
      storageHandler({ key: 'filo_elaborato_attivo_id' });
      expect(mockSet).toHaveBeenCalledWith({
        filo_elaborato_attivo_id: 'elab-sync-789',
      });

      // 3. Verifico l'evento window message FILO_ELABORATO_ATTIVO
      const messageHandler = eventListeners['message']?.[0];
      expect(messageHandler).toBeDefined();
      mockSet.mockClear();
      messageHandler({
        data: {
          type: 'FILO_ELABORATO_ATTIVO',
          elaboratoId: 'elab-msg-999',
        },
      });
      expect(mockSet).toHaveBeenCalledWith({
        filo_elaborato_attivo_id: 'elab-msg-999',
      });
    });
  });
});
