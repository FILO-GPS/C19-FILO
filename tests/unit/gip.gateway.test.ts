import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import {
  createLLMGateway,
  MockLLMGateway,
  ProviderLLMGateway,
} from '../../backend/src/llm-gateway';
import { LLMGatewayError } from '../../backend/src/llm-gateway/types';

describe('LLM Gateway Unit Tests (UC_GIP_1)', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  describe('MockLLMGateway & createLLMGateway', () => {
    it('restituisce MockLLMGateway quando LLM_PROVIDER è mock o NODE_ENV è test (RF_GIP_003, RNF_006)', async () => {
      process.env.LLM_PROVIDER = 'mock';
      const gateway = createLLMGateway();
      expect(gateway instanceof MockLLMGateway).toBe(true);

      const res = await gateway.valutaConformita({
        promptText: 'Test prompt',
        activityPolicy: { attivitaId: 'a1', policyIds: ['p1'] },
      });
      expect(res.compliant).toBe(true);
    });

    it('lancia LLMGatewayError (CONFIG_ERROR) se manca GEMINI_API_KEY per il provider real', async () => {
      delete process.env.LLM_PROVIDER_MODE;
      process.env.LLM_GATEWAY_MODE = 'provider';
      delete process.env.GEMINI_API_KEY;
      delete process.env.LLM_API_KEY;
      delete process.env.OPENAI_API_KEY;

      const gateway = new ProviderLLMGateway();
      await expect(
        gateway.valutaConformita({
          promptText: 'Test',
          activityPolicy: { attivitaId: 'a1', policyIds: ['p1'] },
        }),
      ).rejects.toThrowError(LLMGatewayError);
    });
  });

  describe('ProviderLLMGateway (Isolamento fetch, zero rete reale)', () => {
    it('gestisce risposta JSON valida dal provider (TC_4.2 / BE2-CP1)', async () => {
      process.env.GEMINI_API_KEY = 'gemini-mock-key';

      const mockResponseData = {
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    compliant: true,
                    feedbackMessage: 'Prompt conforme alle policy.',
                  }),
                },
              ],
            },
          },
        ],
      };

      const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify(mockResponseData), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );

      const gateway = new ProviderLLMGateway();
      const res = await gateway.valutaConformita({
        promptText: 'Prompt valido con bozza',
        activityPolicy: { attivitaId: 'a1', policyIds: ['p1'] },
      });

      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(res.compliant).toBe(true);
      expect(res.feedbackMessage).toBe('Prompt conforme alle policy.');
    });

    it('gestisce risposta con fence markdown JSON (TC_4.3 / BE2-CP2)', async () => {
      process.env.GEMINI_API_KEY = 'gemini-mock-key';

      const markdownWrappedText =
        '```json\n{"compliant": false, "feedbackMessage": "Non conforme"}\n```';
      const mockResponseData = {
        candidates: [
          {
            content: {
              parts: [{ text: markdownWrappedText }],
            },
          },
        ],
      };

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify(mockResponseData), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );

      const gateway = new ProviderLLMGateway();
      const res = await gateway.valutaConformita({
        promptText: 'Prompt non conforme',
        activityPolicy: { attivitaId: 'a1', policyIds: ['p1'] },
      });

      expect(res.compliant).toBe(false);
      expect(res.feedbackMessage).toBe('Non conforme');
    });

    it('gestisce risposta malformata non JSON sollevando LLMGatewayError', async () => {
      process.env.LLM_PROVIDER = 'openai';
      process.env.OPENAI_API_KEY = 'sk-mock-key';

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response('Not a JSON response', {
          status: 200,
          headers: { 'Content-Type': 'text/plain' },
        }),
      );

      const gateway = new ProviderLLMGateway();
      await expect(
        gateway.valutaConformita({
          promptText: 'Test',
          activityPolicy: { attivitaId: 'a1', policyIds: ['p1'] },
        }),
      ).rejects.toThrow(LLMGatewayError);
    });

    it('gestisce errore HTTP del provider (es. 500 Internal Server Error)', async () => {
      process.env.LLM_PROVIDER = 'openai';
      process.env.OPENAI_API_KEY = 'sk-mock-key';

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response('API Error', {
          status: 500,
          statusText: 'Internal Server Error',
        }),
      );

      const gateway = new ProviderLLMGateway();
      await expect(
        gateway.valutaConformita({
          promptText: 'Test',
          activityPolicy: { attivitaId: 'a1', policyIds: ['p1'] },
        }),
      ).rejects.toThrow(LLMGatewayError);
    });

    it('gestisce timeout AbortError simulando timeout di rete', async () => {
      process.env.LLM_PROVIDER = 'openai';
      process.env.OPENAI_API_KEY = 'sk-mock-key';

      const abortError = new Error('The operation was aborted');
      abortError.name = 'AbortError';

      vi.spyOn(globalThis, 'fetch').mockRejectedValue(abortError);

      const gateway = new ProviderLLMGateway();
      await expect(
        gateway.valutaConformita({
          promptText: 'Test',
          activityPolicy: { attivitaId: 'a1', policyIds: ['p1'] },
        }),
      ).rejects.toThrow(LLMGatewayError);
    });
  });
});
