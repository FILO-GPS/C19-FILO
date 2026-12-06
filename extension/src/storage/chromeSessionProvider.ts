import { SessionContextProvider } from '../types';

export class ChromeStorageSessionProvider implements SessionContextProvider {
  public async getElaboratoId(): Promise<string | null> {
    return new Promise((resolve) => {
      if (
        typeof chrome !== 'undefined' &&
        chrome.storage &&
        chrome.storage.local
      ) {
        chrome.storage.local.get(['filo_elaborato_attivo_id'], (result) => {
          resolve((result.filo_elaborato_attivo_id as string) || null);
        });
      } else {
        // Fallback for testing / non-extension context
        const val = localStorage.getItem('filo_elaborato_attivo_id');
        resolve(val || null);
      }
    });
  }
}
