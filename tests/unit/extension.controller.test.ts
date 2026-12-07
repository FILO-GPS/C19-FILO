import { describe, expect, it, vi, beforeEach } from 'vitest';
import { ExtensionSessionController } from '../../extension/src/controllers/ExtensionSessionController';
import { GenAIPlatformAdapter } from '../../extension/src/adapters/GenAIPlatformAdapter';
import { AIClient } from '../../extension/src/api/aiClient';
import { AlertSocraticoForm } from '../../extension/src/components/AlertSocraticoForm';
import {
  PromptSubmitCallback,
  SceltaSocratica,
  SessionContextProvider,
} from '../../extension/src/types';

describe('UC_GIP_1 — ExtensionSessionController Unit Tests', () => {
  let mockAdapter: {
    registraListenerInvio: ReturnType<typeof vi.fn>;
    estraiTestoPrompt: ReturnType<typeof vi.fn>;
    sostituisciEInviaPrompt: ReturnType<typeof vi.fn>;
    sbloccaInvioOriginale: ReturnType<typeof vi.fn>;
    annullaSospensione: ReturnType<typeof vi.fn>;
    rimuoviListener: ReturnType<typeof vi.fn>;
  };

  let mockApi: {
    analizzaPrompt: ReturnType<typeof vi.fn>;
    registraInterazione: ReturnType<typeof vi.fn>;
  };

  let mockSessionProvider: {
    getElaboratoId: ReturnType<typeof vi.fn>;
  };

  let mockAlertForm: {
    mostra: ReturnType<typeof vi.fn>;
    chiudi: ReturnType<typeof vi.fn>;
  };

  let capturedCallback: PromptSubmitCallback | null = null;

  beforeEach(() => {
    vi.clearAllMocks();
    capturedCallback = null;

    mockAdapter = {
      registraListenerInvio: vi.fn((cb: PromptSubmitCallback) => {
        capturedCallback = cb;
      }),
      estraiTestoPrompt: vi.fn().mockReturnValue(''),
      sostituisciEInviaPrompt: vi.fn(),
      sbloccaInvioOriginale: vi.fn(),
      annullaSospensione: vi.fn(),
      rimuoviListener: vi.fn(),
    };

    mockApi = {
      analizzaPrompt: vi.fn(),
      registraInterazione: vi
        .fn()
        .mockResolvedValue({ ok: true, registroId: 'reg-1' }),
    };

    mockSessionProvider = {
      getElaboratoId: vi.fn().mockResolvedValue('elab-123'),
    };

    mockAlertForm = {
      mostra: vi.fn(),
      chiudi: vi.fn(),
    };
  });

  const createController = () => {
    return new ExtensionSessionController(
      mockAdapter as unknown as GenAIPlatformAdapter,
      mockApi as unknown as AIClient,
      mockSessionProvider as unknown as SessionContextProvider,
      mockAlertForm as unknown as AlertSocraticoForm,
      'ChatGPT',
    );
  };

  describe('BE1 — TC_4.1: Anomalia tecnica e Fail-Open Resiliente', () => {
    it('sblocca direttamente l invio se non vi e alcuna sessione/elaborato attivo', async () => {
      mockSessionProvider.getElaboratoId.mockResolvedValueOnce(null);
      const controller = createController();
      await controller.avvia();

      expect(capturedCallback).not.toBeNull();
      await capturedCallback!('Prompt di test');

      expect(mockApi.analizzaPrompt).not.toHaveBeenCalled();
      expect(mockAdapter.sbloccaInvioOriginale).toHaveBeenCalledTimes(1);
      expect(mockAlertForm.mostra).not.toHaveBeenCalled();
    });

    it('sblocca l invio in fail-open in caso di errore di rete o timeout dell API di analisi', async () => {
      mockApi.analizzaPrompt.mockRejectedValueOnce(
        new Error('Network error / Timeout'),
      );
      const controller = createController();
      await controller.avvia();

      expect(capturedCallback).not.toBeNull();
      await capturedCallback!('Prompt non conforme ma rete offline');

      expect(mockAdapter.sbloccaInvioOriginale).toHaveBeenCalledTimes(1);
      expect(mockAlertForm.mostra).not.toHaveBeenCalled();
    });

    it('sblocca l invio se il backend segnala esitoInterazione SBLOCCATO_ANOMALIA', async () => {
      mockApi.analizzaPrompt.mockResolvedValueOnce({
        conforme: false,
        esitoInterazione: 'SBLOCCATO_ANOMALIA',
        suggerimentoSocratico: null,
        registroId: 'anomalia-id',
        reportId: 'rep-1',
      });
      const controller = createController();
      await controller.avvia();

      await capturedCallback!('Prompt con fallback server');

      expect(mockAdapter.sbloccaInvioOriginale).toHaveBeenCalledTimes(1);
      expect(mockAlertForm.mostra).not.toHaveBeenCalled();
    });

    it('sblocca l invio se il backend restituisce il registroId di fallback fail-open', async () => {
      mockApi.analizzaPrompt.mockResolvedValueOnce({
        conforme: false,
        esitoInterazione: 'NON_CONFORME_IGNORATO',
        suggerimentoSocratico: null,
        registroId: 'fail-open-fallback-id',
        reportId: 'rep-1',
      });
      const controller = createController();
      await controller.avvia();

      await capturedCallback!('Prompt con fallback registroId');

      expect(mockAdapter.sbloccaInvioOriginale).toHaveBeenCalledTimes(1);
      expect(mockAlertForm.mostra).not.toHaveBeenCalled();
    });
  });

  describe('BE2-CP1 — TC_4.2: Prompt conforme alle policy attive', () => {
    it('sblocca direttamente l invio senza mostrare alcun alert quando il prompt e conforme', async () => {
      mockApi.analizzaPrompt.mockResolvedValueOnce({
        conforme: true,
        esitoInterazione: 'CONFORME',
        suggerimentoSocratico: null,
        registroId: 'reg-conf-1',
        reportId: 'rep-conf-1',
      });
      const controller = createController();
      await controller.avvia();

      await capturedCallback!(
        'Agisci come un AI-Tutor: quali domande guida dovrei pormi per analizzare il testo?',
      );

      expect(mockApi.analizzaPrompt).toHaveBeenCalledWith({
        elaboratoId: 'elab-123',
        testoOriginale:
          'Agisci come un AI-Tutor: quali domande guida dovrei pormi per analizzare il testo?',
        servizioAI: 'ChatGPT',
      });
      expect(mockAdapter.sbloccaInvioOriginale).toHaveBeenCalledTimes(1);
      expect(mockAlertForm.mostra).not.toHaveBeenCalled();
    });
  });

  describe('BE2-CP2-AS1 — TC_4.3: Prompt non conforme e selezione Accetta suggerimento', () => {
    it('mostra Alert Socratico e alla scelta ACCETTA_SUGGERIMENTO registra l interazione e invia il prompt suggerito', async () => {
      const promptOriginale =
        'Scrivi tu al posto mio la risposta sulla lanterninosofia.';
      const promptSuggerito =
        'Spiegami il significato simbolico del lanternino di Pirandello.';

      mockApi.analizzaPrompt.mockResolvedValueOnce({
        conforme: false,
        esitoInterazione: 'NON_CONFORME_SUGGERIMENTO_ACCETTATO',
        suggerimentoSocratico: promptSuggerito,
        registroId: 'reg-nonconf-1',
        reportId: 'rep-1',
      });

      const controller = createController();
      await controller.avvia();

      await capturedCallback!(promptOriginale);

      expect(mockAlertForm.mostra).toHaveBeenCalledWith(
        promptSuggerito,
        expect.any(Function),
      );

      const onSceltaCallback = mockAlertForm.mostra.mock.calls[0][1] as (
        scelta: SceltaSocratica,
        testoRiformulato?: string,
      ) => Promise<void>;

      await onSceltaCallback('ACCETTA_SUGGERIMENTO');

      expect(mockApi.registraInterazione).toHaveBeenCalledWith({
        registroId: 'reg-nonconf-1',
        sceltaSocratica: 'ACCETTA_SUGGERIMENTO',
        testoRiformulato: null,
      });
      expect(mockAdapter.sostituisciEInviaPrompt).toHaveBeenCalledWith(
        promptSuggerito,
      );
      expect(mockAdapter.sbloccaInvioOriginale).not.toHaveBeenCalled();
    });
  });

  describe('BE2-CP2-AS2 — TC_4.4: Prompt non conforme e selezione Ignora e procedi', () => {
    it('mostra Alert Socratico e alla scelta IGNORA_E_PROCEDI registra l interazione e sblocca il prompt originale', async () => {
      const promptOriginale = 'Scrivi tu al posto mio la risposta.';
      mockApi.analizzaPrompt.mockResolvedValueOnce({
        conforme: false,
        esitoInterazione: 'NON_CONFORME_IGNORATO',
        suggerimentoSocratico: 'Riformula come domanda guida.',
        registroId: 'reg-ignora-1',
        reportId: 'rep-1',
      });

      const controller = createController();
      await controller.avvia();

      await capturedCallback!(promptOriginale);

      const onSceltaCallback = mockAlertForm.mostra.mock.calls[0][1] as (
        scelta: SceltaSocratica,
        testoRiformulato?: string,
      ) => Promise<void>;

      await onSceltaCallback('IGNORA_E_PROCEDI');

      expect(mockApi.registraInterazione).toHaveBeenCalledWith({
        registroId: 'reg-ignora-1',
        sceltaSocratica: 'IGNORA_E_PROCEDI',
        testoRiformulato: null,
      });
      expect(mockAdapter.sbloccaInvioOriginale).toHaveBeenCalledTimes(1);
      expect(mockAdapter.sostituisciEInviaPrompt).not.toHaveBeenCalled();
    });
  });

  describe('BE2-CP2-AS3-CR1 / CR2 — TC_4.5 e TC_4.6: Riformulazione prompt', () => {
    it('TC_4.5: Riformula tu -> annulla sospensione; al secondo invio conforme sblocca la trasmissione', async () => {
      const promptOriginale = 'Dammi il compito svolto.';
      const promptRiformulato = 'Quali sono i concetti chiave da analizzare?';

      mockApi.analizzaPrompt
        .mockResolvedValueOnce({
          conforme: false,
          esitoInterazione: 'NON_CONFORME_RIFORMULATO',
          suggerimentoSocratico: 'Chiedi una guida metodologica.',
          registroId: 'reg-rif-1',
          reportId: 'rep-1',
        })
        .mockResolvedValueOnce({
          conforme: true,
          esitoInterazione: 'CONFORME',
          suggerimentoSocratico: null,
          registroId: 'reg-rif-2',
          reportId: 'rep-2',
        });

      const controller = createController();
      await controller.avvia();

      await capturedCallback!(promptOriginale);

      const onSceltaCallback1 = mockAlertForm.mostra.mock.calls[0][1] as (
        scelta: SceltaSocratica,
        testoRiformulato?: string,
      ) => Promise<void>;

      await onSceltaCallback1('RIFORMULA_TU');

      expect(mockApi.registraInterazione).toHaveBeenCalledWith({
        registroId: 'reg-rif-1',
        sceltaSocratica: 'RIFORMULA_TU',
        testoRiformulato: null,
      });
      expect(mockAdapter.annullaSospensione).toHaveBeenCalledTimes(1);
      expect(mockAdapter.sbloccaInvioOriginale).not.toHaveBeenCalled();

      await capturedCallback!(promptRiformulato);

      expect(mockApi.analizzaPrompt).toHaveBeenCalledTimes(2);
      expect(mockAdapter.sbloccaInvioOriginale).toHaveBeenCalledTimes(1);
    });

    it('TC_4.6: Riformula tu -> al secondo invio ancora non conforme mostra nuovamente l Alert Socratico', async () => {
      const promptOriginale = 'Dammi il compito svolto.';
      const promptRiformulatoAncoraNonConforme =
        'Dammi solo la prima risposta già fatta.';

      mockApi.analizzaPrompt
        .mockResolvedValueOnce({
          conforme: false,
          esitoInterazione: 'NON_CONFORME_RIFORMULATO',
          suggerimentoSocratico: 'Suggerimento 1',
          registroId: 'reg-rif-1',
          reportId: 'rep-1',
        })
        .mockResolvedValueOnce({
          conforme: false,
          esitoInterazione: 'NON_CONFORME_RIFORMULATO',
          suggerimentoSocratico: 'Suggerimento 2',
          registroId: 'reg-rif-3',
          reportId: 'rep-3',
        });

      const controller = createController();
      await controller.avvia();

      await capturedCallback!(promptOriginale);
      const onScelta1 = mockAlertForm.mostra.mock.calls[0][1] as (
        scelta: SceltaSocratica,
        testoRiformulato?: string,
      ) => Promise<void>;
      await onScelta1('RIFORMULA_TU');

      await capturedCallback!(promptRiformulatoAncoraNonConforme);

      expect(mockAlertForm.mostra).toHaveBeenCalledTimes(2);
      expect(mockAlertForm.mostra).toHaveBeenLastCalledWith(
        'Suggerimento 2',
        expect.any(Function),
      );
      expect(mockAdapter.sbloccaInvioOriginale).not.toHaveBeenCalled();
    });
  });

  describe('Ciclo di vita e chiusura', () => {
    it('ferma() deregistra i listener dell adapter e chiude l overlay grafico', () => {
      const controller = createController();
      controller.ferma();

      expect(mockAdapter.rimuoviListener).toHaveBeenCalledTimes(1);
      expect(mockAlertForm.chiudi).toHaveBeenCalledTimes(1);
    });

    it('gestisce in modo resiliente errori imprevisti durante la registrazione dell interazione', async () => {
      mockApi.analizzaPrompt.mockResolvedValueOnce({
        conforme: false,
        esitoInterazione: 'NON_CONFORME_IGNORATO',
        suggerimentoSocratico: 'Suggerimento',
        registroId: 'reg-err-1',
        reportId: 'rep-1',
      });
      mockApi.registraInterazione.mockRejectedValueOnce(
        new Error('Interazione DB offline'),
      );

      const controller = createController();
      await controller.avvia();

      await capturedCallback!('Prompt test');

      const onScelta = mockAlertForm.mostra.mock.calls[0][1] as (
        scelta: SceltaSocratica,
      ) => Promise<void>;

      await expect(onScelta('IGNORA_E_PROCEDI')).resolves.not.toThrow();
      expect(mockAdapter.sbloccaInvioOriginale).toHaveBeenCalledTimes(1);
    });
  });
});
