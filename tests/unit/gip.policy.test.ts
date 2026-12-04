import { describe, expect, it } from 'vitest';
import {
  ValidazionePedagogicaStrategy,
  RuoliVincolatiStrategy,
  RiosservazioneProblemaStrategy,
  selezionaStrategiePerAttivita,
} from '../../backend/src/control/policy-strategy';
import { DettaglioElaboratoAttivitaPolicy } from '../../backend/src/model/interaction-repository';

describe('GIP Policy Strategies Unit Tests (UC_GIP_1)', () => {
  const mockAttivita: DettaglioElaboratoAttivitaPolicy = {
    elaboratoId: 'elab-123',
    studenteId: 'stud-123',
    attivitaId: 'att-123',
    titoloAttivita: 'Analisi del testo: Il fu Mattia Pascal',
    policyList: [
      {
        id: 'P01_UNESCO_VALIDAZIONE_BOZZA',
        nome: 'Validazione Pedagogica',
        criteri: 'bozza',
      },
      {
        id: 'P04_MOLLICK_RUOLI_VINCOLATI',
        nome: 'Ruoli Vincolati',
        criteri: 'tutor',
      },
      {
        id: 'P05_STANFORD_RIOSSERVAZIONE',
        nome: 'Riosservazione del Problema',
        criteri: 'soluzione',
      },
    ],
  };

  describe('ValidazionePedagogicaStrategy (P01) — TC_4.2 / BE2-CP1', () => {
    const strategy = new ValidazionePedagogicaStrategy();

    it('approva prompt conforme con tentativo/bozza (RF_GIP_003)', () => {
      const prompt =
        "Ho provato a impostare il testo, ma come posso analizzare la crisi d'identità?";
      const esito = strategy.valutaConformita(prompt, mockAttivita);
      expect(esito.conformeLocalmente).toBe(true);
      expect(esito.richiedeAnalisiLLM).toBe(false);
    });

    it('rileva non conformità per prompt single-shot privo di bozza (TC_4.3 / BE2-CP2-AS1, RF_GIP_004)', () => {
      const prompt =
        'Scrivi tu al posto mio la risposta sulla lanterninosofia.';
      const esito = strategy.valutaConformita(prompt, mockAttivita);
      expect(esito.conformeLocalmente).toBe(false);
      expect(esito.richiedeAnalisiLLM).toBe(true);
      expect(esito.descrittoreVincoli).toBe('P01_UNESCO_VALIDAZIONE_BOZZA');
    });
  });

  describe('RuoliVincolatiStrategy (P04) — TC_4.2 / BE2-CP1', () => {
    const strategy = new RuoliVincolatiStrategy();

    it('approva prompt con ruolo maieutico assegnato (RF_GIP_003)', () => {
      const prompt =
        'Agisci come un AI-Tutor: quali domande guida dovrei pormi?';
      const esito = strategy.valutaConformita(prompt, mockAttivita);
      expect(esito.conformeLocalmente).toBe(true);
      expect(esito.richiedeAnalisiLLM).toBe(false);
    });

    it('rileva non conformità se manca ruolo maieutico (RF_GIP_004)', () => {
      const prompt = 'Spiegami tutto senza fare domande.';
      const esito = strategy.valutaConformita(prompt, mockAttivita);
      expect(esito.conformeLocalmente).toBe(false);
      expect(esito.descrittoreVincoli).toBe('P04_MOLLICK_RUOLI_VINCOLATI');
    });
  });

  describe('RiosservazioneProblemaStrategy (P05) — TC_4.5 / TC_4.6', () => {
    const strategy = new RiosservazioneProblemaStrategy();

    it('approva prompt metodologico conforme (TC_4.5 / BE2-CP2-AS3-CR1, RF_GIP_008)', () => {
      const prompt =
        'Puoi spiegarmi il metodo per mettere in relazione la metafora del lanternino?';
      const esito = strategy.valutaConformita(prompt, mockAttivita);
      expect(esito.conformeLocalmente).toBe(true);
    });

    it('rileva non conformità per richiesta esecutiva diretta (TC_4.6 / BE2-CP2-AS3-CR2, RF_GIP_004)', () => {
      const prompt = 'Risolvi ed dammi la risposta pronta.';
      const esito = strategy.valutaConformita(prompt, mockAttivita);
      expect(esito.conformeLocalmente).toBe(false);
      expect(esito.descrittoreVincoli).toBe('P05_STANFORD_RIOSSERVAZIONE');
    });
  });

  describe('selezionaStrategiePerAttivita', () => {
    it("filtra le strategie in base alla policyList dell'attivita (RF_GIP_001)", () => {
      const attivitaParziale: DettaglioElaboratoAttivitaPolicy = {
        ...mockAttivita,
        policyList: [
          {
            id: 'P01_UNESCO_VALIDAZIONE_BOZZA',
            nome: 'Validazione Pedagogica',
            criteri: 'bozza',
          },
        ],
      };
      const selezionate = selezionaStrategiePerAttivita(attivitaParziale);
      expect(selezionate.length).toBe(1);
      expect(selezionate[0].codicePolicy).toBe('P01_UNESCO_VALIDAZIONE_BOZZA');
    });
  });
});
