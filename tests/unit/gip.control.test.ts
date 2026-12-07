import { describe, expect, it, vi, beforeEach } from 'vitest';

vi.mock('../../backend/src/storage/prisma', () => ({
  prisma: {},
}));

import { GIPControl } from '../../backend/src/control/gip.control';
import { InteractionRepository } from '../../backend/src/model/interaction-repository';
import { LLMGateway } from '../../backend/src/llm-gateway';
import {
  EsitoInterazione,
  SceltaSocratica,
  GIPContextError,
} from '../../backend/src/model/gip';

describe('GIPControl Unit Tests (UC_GIP_1)', () => {
  let mockRepo: InteractionRepository;
  let mockGateway: LLMGateway;
  let gipControl: GIPControl;

  beforeEach(() => {
    mockRepo = {
      recuperaElaboratoAttivitaPolicy: vi.fn(),
      tracciaInterazioneAI: vi.fn(),
      aggiornaDecisioneInterazione: vi.fn(),
    } as unknown as InteractionRepository;

    mockGateway = {
      valutaConformita: vi.fn(),
    } as unknown as LLMGateway;

    gipControl = new GIPControl(mockRepo, mockGateway);
  });

  describe('TC_4.1 (BE1) — Gestione Anomalia Tecnica / Fail-Open', () => {
    it('applica fail-open (SBLOCCATO_ANOMALIA) in caso di errore LLM o Repository (RF_GIP_002, RF_GIP_007, RNF_006, RNF_013)', async () => {
      vi.spyOn(mockRepo, 'recuperaElaboratoAttivitaPolicy').mockResolvedValue({
        elaboratoId: 'elab-1',
        studenteId: 'stud-1',
        attivitaId: 'att-1',
        titoloAttivita: 'Attività Test',
        policyList: [
          {
            id: 'P01_UNESCO_VALIDAZIONE_BOZZA',
            nome: 'Validazione',
            criteri: 'bozza',
          },
        ],
      });

      const promptConBozza =
        'Ho inserito la mia bozza iniziale, mi aiuti a rifinirla?';
      vi.spyOn(mockGateway, 'valutaConformita').mockRejectedValue(
        new Error('Network error / LLM Timeout'),
      );
      vi.spyOn(mockRepo, 'tracciaInterazioneAI').mockResolvedValue({
        reportId: 'rep-1',
        registroId: 'reg-1',
        promptId: 'prompt-1',
      });

      const risultato = await gipControl.analizzaPrompt({
        elaboratoId: 'elab-1',
        testoOriginale: promptConBozza,
      });

      expect(risultato.conforme).toBe(true);
      expect(risultato.esitoInterazione).toBe(
        EsitoInterazione.SBLOCCATO_ANOMALIA,
      );
    });

    it("lancia GIPContextError se l'elaborato non viene trovato (RF_GIP_009)", async () => {
      vi.spyOn(mockRepo, 'recuperaElaboratoAttivitaPolicy').mockResolvedValue(
        null,
      );

      await expect(
        gipControl.analizzaPrompt({
          elaboratoId: 'not-found',
          testoOriginale: 'Prompt test',
        }),
      ).rejects.toThrow(GIPContextError);
    });
  });

  describe('TC_4.2 (BE2-CP1) — Interazione Conforme alle Policy', () => {
    it('autorizza invio diretto senza alert quando il prompt è conforme (RF_GIP_001, RF_GIP_003, RF_GIP_009)', async () => {
      vi.spyOn(mockRepo, 'recuperaElaboratoAttivitaPolicy').mockResolvedValue({
        elaboratoId: 'elab-1',
        studenteId: 'stud-1',
        attivitaId: 'att-1',
        titoloAttivita: 'Attività Test',
        policyList: [
          {
            id: 'P01_UNESCO_VALIDAZIONE_BOZZA',
            nome: 'Validazione',
            criteri: 'bozza',
          },
        ],
      });

      vi.spyOn(mockGateway, 'valutaConformita').mockResolvedValue({
        compliant: true,
        feedbackMessage: 'Conforme',
      });

      vi.spyOn(mockRepo, 'tracciaInterazioneAI').mockResolvedValue({
        reportId: 'rep-1',
        registroId: 'reg-1',
        promptId: 'prompt-1',
      });

      const risultato = await gipControl.analizzaPrompt({
        elaboratoId: 'elab-1',
        testoOriginale:
          'Ho scritto una bozza e desidero un riscontro maieutico.',
      });

      expect(risultato.conforme).toBe(true);
      expect(risultato.esitoInterazione).toBe(EsitoInterazione.CONFORME);
      expect(risultato.suggerimentoSocratico).toBeNull();
    });
  });
  describe('TC_4.3, TC_4.4, TC_4.5, TC_4.6 (BE2-CP2) — Decisioni e Riformulazione Studente', () => {
    it('rileva non conformità e registra ACCETTA_SUGGERIMENTO (TC_4.3, RF_GIP_004, RF_GIP_005)', async () => {
      vi.spyOn(mockRepo, 'recuperaElaboratoAttivitaPolicy').mockResolvedValue({
        elaboratoId: 'elab-1',
        studenteId: 'stud-1',
        attivitaId: 'att-1',
        titoloAttivita: 'Attività Test',
        policyList: [
          {
            id: 'P01_UNESCO_VALIDAZIONE_BOZZA',
            nome: 'Validazione',
            criteri: 'bozza',
          },
        ],
      });

      vi.spyOn(mockGateway, 'valutaConformita').mockResolvedValue({
        compliant: false,
        feedbackMessage: 'Inserisci un tentativo iniziale.',
        socraticSuggestion: {
          testoSuggerimento: 'Ecco un prompt suggerito socratico.',
          sceltaRichiesta: [SceltaSocratica.ACCETTA_SUGGERIMENTO],
        },
      });

      vi.spyOn(mockRepo, 'tracciaInterazioneAI').mockResolvedValue({
        reportId: 'rep-1',
        registroId: 'reg-1',
        promptId: 'prompt-1',
      });
      vi.spyOn(mockRepo, 'aggiornaDecisioneInterazione').mockResolvedValue();

      const analisi = await gipControl.analizzaPrompt({
        elaboratoId: 'elab-1',
        testoOriginale: 'Dammi la risposta pronta.',
      });

      expect(analisi.conforme).toBe(false);

      await gipControl.registraDecisioneStudente({
        registroId: 'reg-1',
        sceltaSocratica: SceltaSocratica.ACCETTA_SUGGERIMENTO,
      });

      expect(mockRepo.aggiornaDecisioneInterazione).toHaveBeenCalledWith(
        expect.objectContaining({
          registroId: 'reg-1',
          esitoInterazione:
            EsitoInterazione.NON_CONFORME_SUGGERIMENTO_ACCETTATO,
          sceltaSocratica: SceltaSocratica.ACCETTA_SUGGERIMENTO,
        }),
      );
    });

    it('registra IGNORA_E_PROCEDI (TC_4.4, RF_GIP_004, RF_GIP_006, RF_GIP_007)', async () => {
      vi.spyOn(mockRepo, 'aggiornaDecisioneInterazione').mockResolvedValue();

      await gipControl.registraDecisioneStudente({
        registroId: 'reg-1',
        sceltaSocratica: SceltaSocratica.IGNORA_E_PROCEDI,
      });

      expect(mockRepo.aggiornaDecisioneInterazione).toHaveBeenCalledWith(
        expect.objectContaining({
          registroId: 'reg-1',
          esitoInterazione: EsitoInterazione.NON_CONFORME_IGNORATO,
          sceltaSocratica: SceltaSocratica.IGNORA_E_PROCEDI,
        }),
      );
    });

    it('registra RIFORMULA_TU con testo riformulato (TC_4.5 / TC_4.6, RF_GIP_004, RF_GIP_008)', async () => {
      vi.spyOn(mockRepo, 'aggiornaDecisioneInterazione').mockResolvedValue();

      const testoRiformulato = 'Ecco il nuovo prompt riformulato';
      await gipControl.registraDecisioneStudente({
        registroId: 'reg-1',
        sceltaSocratica: SceltaSocratica.RIFORMULA_TU,
        testoRiformulato,
      });

      expect(mockRepo.aggiornaDecisioneInterazione).toHaveBeenCalledWith(
        expect.objectContaining({
          registroId: 'reg-1',
          esitoInterazione: EsitoInterazione.NON_CONFORME_RIFORMULATO,
          sceltaSocratica: SceltaSocratica.RIFORMULA_TU,
          testoRiformulato,
        }),
      );
    });
  });
});
