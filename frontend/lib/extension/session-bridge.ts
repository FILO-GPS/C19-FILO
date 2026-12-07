import type { StatoElaborato } from './../api/svolgimento';

export interface SyncSessionParams {
  elaboratoId: string | null;
  stato: StatoElaborato | null;
}

const STORAGE_ACTIVE_ELABORATO_KEY = 'filo_elaborato_attivo_id';
const STORAGE_LEGACY_ACTIVE_ELABORATO_KEY = 'filo_active_elaborato_id';
const STORAGE_ACTIVE_SESSION_KEY = 'filo_active_session';
const DATA_ATTR_NAME = 'data-filo-elaborato-id';
const EVENT_NAME = 'filo:session-changed';

/**
 * Sincronizza lo stato della sessione attiva con il DOM (`document.documentElement`),
 * il `localStorage` (chiavi filo_elaborato_attivo_id e filo_active_session) ed emette
 * sia il CustomEvent interno sia il postMessage `FILO_ELABORATO_ATTIVO` per la Browser Extension.
 */
export function syncElaboratoSession(params: SyncSessionParams): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  const { elaboratoId, stato } = params;

  if (elaboratoId && stato === 'IN_COMPILAZIONE') {
    // 1. Imposta l'attributo su document.documentElement
    try {
      document.documentElement.setAttribute(DATA_ATTR_NAME, elaboratoId);
    } catch {
      // Ignora
    }

    // 2. Salva in localStorage (supportando entrambe le chiavi per retrocompatibilità con extension)
    try {
      localStorage.setItem(STORAGE_ACTIVE_ELABORATO_KEY, elaboratoId);
      localStorage.setItem(STORAGE_LEGACY_ACTIVE_ELABORATO_KEY, elaboratoId);
      localStorage.setItem(
        STORAGE_ACTIVE_SESSION_KEY,
        JSON.stringify({ elaboratoId, stato }),
      );
    } catch {
      // Ignora errori di localStorage (es. quota exceeded o restricted mode)
    }

    // 3. Dispatcha CustomEvent su window
    try {
      const event = new CustomEvent(EVENT_NAME, {
        detail: { elaboratoId, stato },
      });
      window.dispatchEvent(event);
    } catch {
      // Ignora errori di dispatch event
    }

    // 4. Invia window.postMessage per la Browser Extension in tempo reale
    try {
      window.postMessage(
        {
          type: 'FILO_ELABORATO_ATTIVO',
          elaboratoId,
        },
        '*',
      );
    } catch {
      // Ignora
    }
  } else {
    // Cleanup / reset in ogni altro stato (consegnato, abbandonato, scaduto, logout)
    try {
      document.documentElement.removeAttribute(DATA_ATTR_NAME);
    } catch {
      // Ignora
    }

    try {
      localStorage.removeItem(STORAGE_ACTIVE_ELABORATO_KEY);
      localStorage.removeItem(STORAGE_LEGACY_ACTIVE_ELABORATO_KEY);
      localStorage.removeItem(STORAGE_ACTIVE_SESSION_KEY);
    } catch {
      // Ignora
    }

    try {
      const event = new CustomEvent(EVENT_NAME, {
        detail: { elaboratoId: null, stato: null },
      });
      window.dispatchEvent(event);
    } catch {
      // Ignora
    }

    try {
      window.postMessage(
        {
          type: 'FILO_ELABORATO_ATTIVO',
          elaboratoId: null,
        },
        '*',
      );
    } catch {
      // Ignora
    }
  }
}
