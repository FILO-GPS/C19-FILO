import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { AIClient } from '../../extension/src/api/aiClient';
import { AnalisiRequest, InterazioneRequest } from '../../extension/src/types';

describe('AIClient Unit Tests', () => {
  const baseUrl = 'http://localhost:3000';
  let client: AIClient;

  beforeEach(() => {
    client = new AIClient(baseUrl, 2000);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  describe('analizzaPrompt', () => {
    it('invia una richiesta POST corretta a /api/ai/analisi con header no-store', async () => {
      const mockResponse = {
        conforme: true,
        esitoInterazione: 'CONFORME',
        suggerimentoSocratico: null,
        registroId: 'reg-1',
        reportId: 'rep-1',
      };

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      });
      vi.stubGlobal('fetch', mockFetch);

      const request: AnalisiRequest = {
        elaboratoId: 'elab-100',
        testoOriginale: 'Come posso strutturare l saggio?',
        servizioAI: 'ChatGPT',
      };

      const result = await client.analizzaPrompt(request);

      expect(mockFetch).toHaveBeenCalledTimes(1);
      const [url, options] = mockFetch.mock.calls[0];
      expect(url).toBe('http://localhost:3000/api/ai/analisi');
      expect(options.method).toBe('POST');
      expect(options.headers).toEqual({
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      });
      expect(options.cache).toBe('no-store');
      expect(JSON.parse(options.body)).toEqual(request);
      expect(result).toEqual(mockResponse);
    });

    it('lancia un errore se il server risponde con status non-ok (es. HTTP 500)', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      });
      vi.stubGlobal('fetch', mockFetch);

      const request: AnalisiRequest = {
        elaboratoId: 'elab-100',
        testoOriginale: 'Test',
      };

      await expect(client.analizzaPrompt(request)).rejects.toThrow(
        'HTTP error! status: 500',
      );
    });

    it('annulla la richiesta via AbortController se la risposta supera il timeout di 2000ms', async () => {
      vi.useFakeTimers();

      const mockFetch = vi.fn().mockImplementation((_url, options) => {
        return new Promise((_resolve, reject) => {
          const signal = options.signal as AbortSignal;
          signal.addEventListener('abort', () => {
            reject(new DOMException('The operation was aborted', 'AbortError'));
          });
        });
      });
      vi.stubGlobal('fetch', mockFetch);

      const request: AnalisiRequest = {
        elaboratoId: 'elab-100',
        testoOriginale: 'Test timeout',
      };

      const promise = client.analizzaPrompt(request);

      // Fai avanzare il timer oltre il timeoutMs (2000ms)
      vi.advanceTimersByTime(2001);

      await expect(promise).rejects.toThrow('The operation was aborted');
    });
  });

  describe('registraInterazione', () => {
    it('invia una richiesta POST corretta a /api/ai/interazione con la scelta socratica', async () => {
      const mockResponse = {
        ok: true,
        registroId: 'reg-1',
      };

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      });
      vi.stubGlobal('fetch', mockFetch);

      const request: InterazioneRequest = {
        registroId: 'reg-1',
        sceltaSocratica: 'ACCETTA_SUGGERIMENTO',
        testoRiformulato: null,
      };

      const result = await client.registraInterazione(request);

      expect(mockFetch).toHaveBeenCalledTimes(1);
      const [url, options] = mockFetch.mock.calls[0];
      expect(url).toBe('http://localhost:3000/api/ai/interazione');
      expect(options.method).toBe('POST');
      expect(options.headers).toEqual({
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      });
      expect(JSON.parse(options.body)).toEqual(request);
      expect(result).toEqual(mockResponse);
    });

    it('lancia un errore se la risposta HTTP e 404', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
      });
      vi.stubGlobal('fetch', mockFetch);

      const request: InterazioneRequest = {
        registroId: 'reg-inesistente',
        sceltaSocratica: 'IGNORA_E_PROCEDI',
      };

      await expect(client.registraInterazione(request)).rejects.toThrow(
        'HTTP error! status: 404',
      );
    });
  });
});
