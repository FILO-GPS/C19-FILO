import { describe, it, expect } from 'vitest';
import { validateStep } from '../../frontend/components/docente/wizard/validation';
import type { AttivitaFormData } from '../../frontend/components/docente/wizard/types';

function buildValidFormData(
  overrides: Partial<AttivitaFormData> = {},
): AttivitaFormData {
  return {
    titolo: 'Laboratorio di Logica',
    descrizione: 'Esercizi sulle tavole di verità.',
    obiettivi: 'Comprendere i connettivi logici fondamentali.',
    tempoLimite: 30,
    aulaVirtualeId: 'aula-2b-id',
    quesiti: [
      {
        id: 'q-1',
        tipo: 'APERTA',
        traccia: 'Definisci la tavola di verità dell’implicazione materiale.',
        ordine: 1,
      },
    ],
    policyCodici: ['P01'],
    ...overrides,
  };
}

describe('TST-GDE-01: Unit Testing - Wizard validateStep (frontend/components/docente/wizard/validation.ts)', () => {
  describe('Step 1: Informazioni Generali (TC_GDE_1.1 – TC_GDE_1.5, CD1/CD2)', () => {
    it('TC_GDE_1.1 (CT1): restituisce errore se il titolo è vuoto', () => {
      const errors = validateStep(
        1,
        buildValidFormData({ titolo: '   ' }),
        'aula-2b-id',
      );
      expect(Object.keys(errors).length).toBeGreaterThan(0);
    });

    it('TC_GDE_1.2 (CT2-CO1): restituisce errore se gli obiettivi didattici sono vuoti', () => {
      const errors = validateStep(
        1,
        buildValidFormData({ obiettivi: '' }),
        'aula-2b-id',
      );
      expect(Object.keys(errors).length).toBeGreaterThan(0);
    });

    it('TC_GDE_1.3 / TC_GDE_1.4 (TL1/TL2): restituisce errore se tempoLimite è NaN / non numerico', () => {
      const errors = validateStep(
        1,
        buildValidFormData({ tempoLimite: Number.NaN }),
        'aula-2b-id',
      );
      expect(Object.keys(errors).length).toBeGreaterThan(0);
    });

    it('TC_GDE_1.5 (TL3): restituisce errore se tempoLimite <= 0', () => {
      const errorsZero = validateStep(
        1,
        buildValidFormData({ tempoLimite: 0 }),
        'aula-2b-id',
      );
      const errorsNeg = validateStep(
        1,
        buildValidFormData({ tempoLimite: -10 }),
        'aula-2b-id',
      );
      expect(Object.keys(errorsZero).length).toBeGreaterThan(0);
      expect(Object.keys(errorsNeg).length).toBeGreaterThan(0);
    });

    it('CD1 & CD2: accetta sia descrizione vuota che descrizione compilata quando i campi obbligatori sono validi', () => {
      const senzaDesc = validateStep(
        1,
        buildValidFormData({ descrizione: '' }),
        'aula-2b-id',
      );
      const conDesc = validateStep(
        1,
        buildValidFormData({ descrizione: 'Descrizione opzionale presente' }),
        'aula-2b-id',
      );
      expect(senzaDesc).toEqual({});
      expect(conDesc).toEqual({});
    });
  });

  describe('Step 2: Quesiti e Risposte (TC_GDE_1.6 – TC_GDE_1.9, TQ1/TQ2)', () => {
    it('TC_GDE_1.6 (NQ1): restituisce errore se non è presente alcun quesito', () => {
      const errors = validateStep(
        2,
        buildValidFormData({ quesiti: [] }),
        'aula-2b-id',
      );
      expect(Object.keys(errors).length).toBeGreaterThan(0);
    });

    it('TC_GDE_1.7 (CTQ1): restituisce errore se la traccia di un quesito è vuota', () => {
      const errors = validateStep(
        2,
        buildValidFormData({
          quesiti: [{ id: 'q-1', tipo: 'APERTA', traccia: '  ', ordine: 1 }],
        }),
        'aula-2b-id',
      );
      expect(Object.keys(errors).length).toBeGreaterThan(0);
    });

    it('TC_GDE_1.8 (TQ2-NRQ1): restituisce errore se un quesito MULTIPLA ha <= 1 opzione', () => {
      const errors = validateStep(
        2,
        buildValidFormData({
          quesiti: [
            {
              id: 'q-1',
              tipo: 'MULTIPLA',
              traccia: 'Domanda multipla',
              opzioni: ['Unica opzione'],
              ordine: 1,
            },
          ],
        }),
        'aula-2b-id',
      );
      expect(Object.keys(errors).length).toBeGreaterThan(0);
    });

    it('TC_GDE_1.9 (TQ2-NRQ2-CRQ1): restituisce errore se un quesito MULTIPLA ha >= 2 opzioni di cui almeno una vuota', () => {
      const errors = validateStep(
        2,
        buildValidFormData({
          quesiti: [
            {
              id: 'q-1',
              tipo: 'MULTIPLA',
              traccia: 'Domanda multipla',
              opzioni: ['Opzione 1', ''],
              ordine: 1,
            },
          ],
        }),
        'aula-2b-id',
      );
      expect(Object.keys(errors).length).toBeGreaterThan(0);
    });

    it('TQ1 & TQ2-NRQ2-CRQ2: accetta quesiti APERTA e MULTIPLA con >= 2 opzioni non vuote', () => {
      const errors = validateStep(
        2,
        buildValidFormData({
          quesiti: [
            {
              id: 'q-1',
              tipo: 'APERTA',
              traccia: 'Domanda aperta valida',
              ordine: 1,
            },
            {
              id: 'q-2',
              tipo: 'MULTIPLA',
              traccia: 'Domanda multipla valida',
              opzioni: ['Risposta A', 'Risposta B'],
              ordine: 2,
            },
          ],
        }),
        'aula-2b-id',
      );
      expect(errors).toEqual({});
    });
  });

  describe('Step 3: Policy Educative (NP1 / NP2)', () => {
    it('NP1 & NP2: accetta sia 0 policy selezionate che >= 1 policy selezionate', () => {
      const zeroPolicy = validateStep(
        3,
        buildValidFormData({ policyCodici: [] }),
        'aula-2b-id',
      );
      const multiPolicy = validateStep(
        3,
        buildValidFormData({ policyCodici: ['P01', 'P04'] }),
        'aula-2b-id',
      );
      expect(zeroPolicy).toEqual({});
      expect(multiPolicy).toEqual({});
    });
  });
});
