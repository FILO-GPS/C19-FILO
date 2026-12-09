import { describe, expect, it, vi, beforeEach } from 'vitest';

vi.mock('../../backend/src/storage/valutazione.storage', () => ({
  valutazioneStorage: {},
}));

import {
  ValutazioneControl,
  type StorageValutazionePort,
  type InputSalvataggioValutazioneDTO,
  type ContestoUtenteAutenticato,
  type ElaboratoValutazioneRecord,
  type RisultatoValutazioneDTO,
} from '../../backend/src/control/valutazione.control';

describe('ValutazioneControl Unit Tests (UC_GDE_2 / TST-GDE-02)', () => {
  const mockStorage = {
    getElaboratoPerValutazione: vi.fn(),
    getDettaglioElaboratoCompleto: vi.fn(),
    upsertValutazione: vi.fn(),
    getValutazione: vi.fn(),
    isDocenteAssociatoAdAula: vi.fn(),
  };

  const control = new ValutazioneControl(
    mockStorage as unknown as StorageValutazionePort,
  );

  const validElaboratoId = '123e4567-e89b-42d3-a456-426614174000';
  const validDocenteId = 'a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d';
  const validStudenteId = 'b2c3d4e5-f6a1-4b5c-9d0e-1f2a3b4c5d6e';
  const validAulaId = 'c3d4e5f6-a1b2-4c5d-0e1f-2a3b4c5d6e7f';
  const validValutazioneId = 'd4e5f6a1-b2c3-4d5e-1f2a-3b4c5d6e7f8a';

  const docenteUtente: ContestoUtenteAutenticato = {
    id: validDocenteId,
    ruolo: 'DOCENTE',
    istitutoId: 'ist-1',
  };

  const studenteUtente: ContestoUtenteAutenticato = {
    id: validStudenteId,
    ruolo: 'STUDENTE',
    istitutoId: 'ist-1',
  };

  const elaboratoConsegnatoBase: ElaboratoValutazioneRecord = {
    id: validElaboratoId,
    stato: 'CONSEGNATO',
    studenteId: validStudenteId,
    aulaId: validAulaId,
    reportAI: {
      visualizzatoDalDocente: true,
    },
  };

  const defaultValidInput: InputSalvataggioValutazioneDTO = {
    votoFinale: 8,
    commentoEsplicativo: 'Elaborato chiaro e ben organizzato.',
    analisiAI: "Uso dell'AI conforme alle indicazioni del docente.",
    correzioni: 'Approfondire il collegamento tra introduzione e conclusioni.',
    isBozza: false,
  };

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('Controlli di Sicurezza e Contratto Backend', () => {
    it('salvaOAggiornaValutazione: lancia 400 se elaboratoId non è un UUID v4 valido', async () => {
      await expect(
        control.salvaOAggiornaValutazione(
          'not-a-uuid',
          defaultValidInput,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('salvaOAggiornaValutazione: lancia 403 se il ruolo utente non è DOCENTE', async () => {
      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          defaultValidInput,
          studenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 403 });
    });

    it("salvaOAggiornaValutazione: lancia 403 se il docente non è associato all'aula dell'elaborato", async () => {
      mockStorage.getElaboratoPerValutazione.mockResolvedValueOnce(
        elaboratoConsegnatoBase,
      );
      mockStorage.isDocenteAssociatoAdAula.mockResolvedValueOnce(false);

      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          defaultValidInput,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 403 });
    });

    it("salvaOAggiornaValutazione: lancia 409 se lo stato dell'elaborato non è CONSEGNATO né VALUTATO", async () => {
      mockStorage.getElaboratoPerValutazione.mockResolvedValueOnce({
        ...elaboratoConsegnatoBase,
        stato: 'IN_SVOLGIMENTO',
      });
      mockStorage.isDocenteAssociatoAdAula.mockResolvedValueOnce(true);

      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          defaultValidInput,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 409 });
    });

    it('consultaValutazione: lancia 400 se elaboratoId non è un UUID v4 valido', async () => {
      await expect(
        control.consultaValutazione('invalid-id', studenteUtente),
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it("consultaValutazione: lancia 403 se uno studente richiede l'elaborato di un altro studente", async () => {
      mockStorage.getElaboratoPerValutazione.mockResolvedValueOnce(
        elaboratoConsegnatoBase,
      );
      const altroStudente: ContestoUtenteAutenticato = {
        id: 'e5f6a1b2-c3d4-4e5f-8a9b-0c1d2e3f4a5b',
        ruolo: 'STUDENTE',
        istitutoId: 'ist-1',
      };

      await expect(
        control.consultaValutazione(validElaboratoId, altroStudente),
      ).rejects.toMatchObject({ statusCode: 403 });
    });
  });

  describe('TC_2.1 (Frame EE2) - Errore o assenza elaborato in recupero', () => {
    it("TC_2.1: lancia errore 404 quando l'elaborato non viene trovato nel database", async () => {
      mockStorage.getElaboratoPerValutazione.mockResolvedValueOnce(null);

      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          defaultValidInput,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('TC_2.2 (Frame EE1-PR2) - Blocco per report AI non visualizzato', () => {
    it('TC_2.2 (report assente): lancia errore 403 se reportAI è null', async () => {
      mockStorage.getElaboratoPerValutazione.mockResolvedValueOnce({
        ...elaboratoConsegnatoBase,
        reportAI: null,
      });
      mockStorage.isDocenteAssociatoAdAula.mockResolvedValueOnce(true);

      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          defaultValidInput,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 403 });
    });

    it('TC_2.2 (non visualizzato): lancia errore 403 se reportAI.visualizzatoDalDocente === false', async () => {
      mockStorage.getElaboratoPerValutazione.mockResolvedValueOnce({
        ...elaboratoConsegnatoBase,
        reportAI: { visualizzatoDalDocente: false },
      });
      mockStorage.isDocenteAssociatoAdAula.mockResolvedValueOnce(true);

      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          defaultValidInput,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 403 });
    });
  });

  describe('TC_2.3 (Frame EE1-CR2) - Errore di rete/persistenza durante upsertValutazione', () => {
    it("TC_2.3: propaga l'errore di storage/rete e non conferma la registrazione", async () => {
      mockStorage.getElaboratoPerValutazione.mockResolvedValueOnce(
        elaboratoConsegnatoBase,
      );
      mockStorage.isDocenteAssociatoAdAula.mockResolvedValueOnce(true);
      mockStorage.upsertValutazione.mockRejectedValueOnce(
        new Error('Errore di rete / persistenza DB'),
      );

      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          defaultValidInput,
          docenteUtente,
        ),
      ).rejects.toThrow('Errore di rete / persistenza DB');

      expect(mockStorage.upsertValutazione).toHaveBeenCalledTimes(1);
    });
  });

  describe('Scenari Client / DOM (Fuori livello unitario Node)', () => {
    it.skip('TC_2.4 (Frame EE1-SB2): chiusura accidentale del browser - fuori livello unitario backend', () => {});
    it.skip('TC_2.5 (Frame EE1-PR1-CR1-SB1-CG3): alert UI annullamento valutazione confermato - fuori livello unitario backend', () => {});
    it.skip('TC_2.6 (Frame EE1-PR1-CR1-SB1-CG4): alert UI annullamento valutazione poi proseguito - fuori livello unitario backend', () => {});
  });

  describe('TC_2.7..TC_2.10 (Frame EE1-PR1-CR1-SB1-CG2-CB1..CB4) - Salvataggio in Bozza', () => {
    it('TC_2.7 (CB1): salva in bozza con tutti i campi compilati e dati conformi', async () => {
      mockStorage.getElaboratoPerValutazione.mockResolvedValueOnce(
        elaboratoConsegnatoBase,
      );
      mockStorage.isDocenteAssociatoAdAula.mockResolvedValueOnce(true);

      const inputBozza: InputSalvataggioValutazioneDTO = {
        votoFinale: 8.5,
        commentoEsplicativo:
          'Elaborato ben strutturato e argomentato in modo chiaro.',
        analisiAI:
          'Il report evidenzia un utilizzo minimale e coerente con le linee guida del corso.',
        correzioni:
          'Rivedere la conclusione del secondo paragrafo per maggiore chiarezza.',
        isBozza: true,
      };

      const mockRes: RisultatoValutazioneDTO = {
        id: validValutazioneId,
        votoFinale: 8.5,
        commentoEsplicativo: inputBozza.commentoEsplicativo ?? null,
        correzioni: inputBozza.correzioni ?? null,
        analisiAI: inputBozza.analisiAI ?? null,
        bozza: true,
        elaboratoId: validElaboratoId,
        statoElaborato: 'CONSEGNATO',
        updatedAt: new Date().toISOString(),
      };

      mockStorage.upsertValutazione.mockResolvedValueOnce(mockRes);

      const res = await control.salvaOAggiornaValutazione(
        validElaboratoId,
        inputBozza,
        docenteUtente,
      );

      expect(mockStorage.upsertValutazione).toHaveBeenCalledWith(
        validElaboratoId,
        inputBozza,
        'CONSEGNATO',
      );
      expect(res.bozza).toBe(true);
      expect(res.statoElaborato).toBe('CONSEGNATO');

      mockStorage.getElaboratoPerValutazione.mockResolvedValueOnce(
        elaboratoConsegnatoBase,
      );
      mockStorage.getValutazione.mockResolvedValueOnce(mockRes);

      await expect(
        control.consultaValutazione(validElaboratoId, studenteUtente),
      ).rejects.toMatchObject({ statusCode: 403 });
    });

    it('TC_2.8 (CB2): salva in bozza con compilazione parziale e dati conformi', async () => {
      mockStorage.getElaboratoPerValutazione.mockResolvedValueOnce(
        elaboratoConsegnatoBase,
      );
      mockStorage.isDocenteAssociatoAdAula.mockResolvedValueOnce(true);

      const inputBozza: InputSalvataggioValutazioneDTO = {
        votoFinale: 8,
        commentoEsplicativo: "Buona impostazione generale dell'elaborato.",
        analisiAI: null,
        correzioni: null,
        isBozza: true,
      };

      const mockRes: RisultatoValutazioneDTO = {
        id: validValutazioneId,
        votoFinale: 8,
        commentoEsplicativo: inputBozza.commentoEsplicativo ?? null,
        correzioni: null,
        analisiAI: null,
        bozza: true,
        elaboratoId: validElaboratoId,
        statoElaborato: 'CONSEGNATO',
        updatedAt: new Date().toISOString(),
      };

      mockStorage.upsertValutazione.mockResolvedValueOnce(mockRes);

      const res = await control.salvaOAggiornaValutazione(
        validElaboratoId,
        inputBozza,
        docenteUtente,
      );

      expect(mockStorage.upsertValutazione).toHaveBeenCalledWith(
        validElaboratoId,
        inputBozza,
        'CONSEGNATO',
      );
      expect(res.bozza).toBe(true);
    });

    it('TC_2.9 (CB3): salva in bozza con dati non conformi (voto 12) senza validazioni bloccanti', async () => {
      mockStorage.getElaboratoPerValutazione.mockResolvedValueOnce(
        elaboratoConsegnatoBase,
      );
      mockStorage.isDocenteAssociatoAdAula.mockResolvedValueOnce(true);

      const inputBozza: InputSalvataggioValutazioneDTO = {
        votoFinale: 12,
        commentoEsplicativo: 'Bozza iniziale da rivedere.',
        analisiAI: null,
        correzioni: null,
        isBozza: true,
      };

      const mockRes: RisultatoValutazioneDTO = {
        id: validValutazioneId,
        votoFinale: 12,
        commentoEsplicativo: inputBozza.commentoEsplicativo ?? null,
        correzioni: null,
        analisiAI: null,
        bozza: true,
        elaboratoId: validElaboratoId,
        statoElaborato: 'CONSEGNATO',
        updatedAt: new Date().toISOString(),
      };

      mockStorage.upsertValutazione.mockResolvedValueOnce(mockRes);

      const res = await control.salvaOAggiornaValutazione(
        validElaboratoId,
        inputBozza,
        docenteUtente,
      );

      expect(mockStorage.upsertValutazione).toHaveBeenCalledWith(
        validElaboratoId,
        inputBozza,
        'CONSEGNATO',
      );
      expect(res.votoFinale).toBe(12);
    });

    it('TC_2.10 (CB4): salva in bozza senza alcun dato compilato', async () => {
      mockStorage.getElaboratoPerValutazione.mockResolvedValueOnce(
        elaboratoConsegnatoBase,
      );
      mockStorage.isDocenteAssociatoAdAula.mockResolvedValueOnce(true);

      const inputBozza: InputSalvataggioValutazioneDTO = {
        votoFinale: null,
        commentoEsplicativo: null,
        analisiAI: null,
        correzioni: null,
        isBozza: true,
      };

      const mockRes: RisultatoValutazioneDTO = {
        id: validValutazioneId,
        votoFinale: null,
        commentoEsplicativo: null,
        correzioni: null,
        analisiAI: null,
        bozza: true,
        elaboratoId: validElaboratoId,
        statoElaborato: 'CONSEGNATO',
        updatedAt: new Date().toISOString(),
      };

      mockStorage.upsertValutazione.mockResolvedValueOnce(mockRes);

      const res = await control.salvaOAggiornaValutazione(
        validElaboratoId,
        inputBozza,
        docenteUtente,
      );

      expect(mockStorage.upsertValutazione).toHaveBeenCalledWith(
        validElaboratoId,
        inputBozza,
        'CONSEGNATO',
      );
      expect(res.bozza).toBe(true);
      expect(res.statoElaborato).toBe('CONSEGNATO');
    });
  });

  describe('TC_2.11..TC_2.23 (Errori invio definitivo - isBozza: false)', () => {
    beforeEach(() => {
      mockStorage.getElaboratoPerValutazione.mockResolvedValue(
        elaboratoConsegnatoBase,
      );
      mockStorage.isDocenteAssociatoAdAula.mockResolvedValue(true);
    });

    it('TC_2.11 (CV1): rifiuto 400 se votoFinale è vuoto / null', async () => {
      const input = { ...defaultValidInput, votoFinale: null, isBozza: false };
      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          input,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('TC_2.12 (CV2): rifiuto 400 se votoFinale è NaN / solo spazi', async () => {
      const input = {
        ...defaultValidInput,
        votoFinale: Number.NaN,
        isBozza: false,
      };
      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          input,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('TC_2.13 (CC1): rifiuto 400 se commentoEsplicativo è vuoto', async () => {
      const input = {
        ...defaultValidInput,
        commentoEsplicativo: '',
        isBozza: false,
      };
      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          input,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('TC_2.14 (CC2): rifiuto 400 se commentoEsplicativo contiene solo spazi', async () => {
      const input = {
        ...defaultValidInput,
        commentoEsplicativo: '    ',
        isBozza: false,
      };
      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          input,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('TC_2.15 (CA1): rifiuto 400 se analisiAI è vuoto', async () => {
      const input = { ...defaultValidInput, analisiAI: '', isBozza: false };
      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          input,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('TC_2.16 (CA2): rifiuto 400 se analisiAI contiene solo spazi', async () => {
      const input = { ...defaultValidInput, analisiAI: '    ', isBozza: false };
      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          input,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('TC_2.17 (FV1): rifiuto 400 se votoFinale ha formato non numerico ("otto")', async () => {
      const input = {
        ...defaultValidInput,
        votoFinale: 'otto' as unknown as number,
        isBozza: false,
      };
      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          input,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('TC_2.18 (IV1): rifiuto 400 se votoFinale < 0 (-1)', async () => {
      const input = { ...defaultValidInput, votoFinale: -1, isBozza: false };
      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          input,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('TC_2.19 (IV5): rifiuto 400 se votoFinale > 10 (11)', async () => {
      const input = { ...defaultValidInput, votoFinale: 11, isBozza: false };
      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          input,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('TC_2.20 (DV4): rifiuto 400 se votoFinale ha più di 2 cifre decimali (8.755)', async () => {
      const input = { ...defaultValidInput, votoFinale: 8.755, isBozza: false };
      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          input,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('TC_2.21 (LC3): rifiuto 400 se commentoEsplicativo supera 500 caratteri (501)', async () => {
      const input = {
        ...defaultValidInput,
        commentoEsplicativo: 'a'.repeat(501),
        isBozza: false,
      };
      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          input,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('TC_2.22 (LA3): rifiuto 400 se analisiAI supera 1000 caratteri (1001)', async () => {
      const input = {
        ...defaultValidInput,
        analisiAI: 'a'.repeat(1001),
        isBozza: false,
      };
      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          input,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('TC_2.23 (CO4): rifiuto 400 se correzioni supera 2000 caratteri (2001)', async () => {
      const input = {
        ...defaultValidInput,
        correzioni: 'a'.repeat(2001),
        isBozza: false,
      };
      await expect(
        control.salvaOAggiornaValutazione(
          validElaboratoId,
          input,
          docenteUtente,
        ),
      ).rejects.toMatchObject({ statusCode: 400 });
    });
  });

  describe('TC_2.24..TC_2.32 (Invio definitivo valido e consultazione studente)', () => {
    beforeEach(() => {
      mockStorage.getElaboratoPerValutazione.mockResolvedValue(
        elaboratoConsegnatoBase,
      );
      mockStorage.isDocenteAssociatoAdAula.mockResolvedValue(true);
    });

    it('TC_2.24 (IV2): salvataggio valido con voto intero al limite minimo 0 e stato VALUTATO', async () => {
      const input = { ...defaultValidInput, votoFinale: 0, isBozza: false };
      const mockRes: RisultatoValutazioneDTO = {
        id: validValutazioneId,
        votoFinale: 0,
        commentoEsplicativo: input.commentoEsplicativo ?? null,
        correzioni: input.correzioni ?? null,
        analisiAI: input.analisiAI ?? null,
        bozza: false,
        elaboratoId: validElaboratoId,
        statoElaborato: 'VALUTATO',
        updatedAt: new Date().toISOString(),
      };
      mockStorage.upsertValutazione.mockResolvedValueOnce(mockRes);

      const res = await control.salvaOAggiornaValutazione(
        validElaboratoId,
        input,
        docenteUtente,
      );
      expect(mockStorage.upsertValutazione).toHaveBeenCalledWith(
        validElaboratoId,
        input,
        'VALUTATO',
      );
      expect(res.votoFinale).toBe(0);
      expect(res.statoElaborato).toBe('VALUTATO');

      // Verifica consultabilità in lettura dallo studente
      mockStorage.getValutazione.mockResolvedValueOnce(mockRes);
      const letta = await control.consultaValutazione(
        validElaboratoId,
        studenteUtente,
      );
      expect(letta.votoFinale).toBe(0);
    });

    it('TC_2.25 (IV4): salvataggio valido con voto intero al limite massimo 10', async () => {
      const input = { ...defaultValidInput, votoFinale: 10, isBozza: false };
      const mockRes: RisultatoValutazioneDTO = {
        id: validValutazioneId,
        votoFinale: 10,
        commentoEsplicativo: input.commentoEsplicativo ?? null,
        correzioni: input.correzioni ?? null,
        analisiAI: input.analisiAI ?? null,
        bozza: false,
        elaboratoId: validElaboratoId,
        statoElaborato: 'VALUTATO',
        updatedAt: new Date().toISOString(),
      };
      mockStorage.upsertValutazione.mockResolvedValueOnce(mockRes);

      const res = await control.salvaOAggiornaValutazione(
        validElaboratoId,
        input,
        docenteUtente,
      );
      expect(res.votoFinale).toBe(10);
      expect(res.statoElaborato).toBe('VALUTATO');
    });

    it('TC_2.26 (DV2): salvataggio valido con voto decimale a 1 cifra (7.5)', async () => {
      const input = { ...defaultValidInput, votoFinale: 7.5, isBozza: false };
      const mockRes: RisultatoValutazioneDTO = {
        id: validValutazioneId,
        votoFinale: 7.5,
        commentoEsplicativo: input.commentoEsplicativo ?? null,
        correzioni: input.correzioni ?? null,
        analisiAI: input.analisiAI ?? null,
        bozza: false,
        elaboratoId: validElaboratoId,
        statoElaborato: 'VALUTATO',
        updatedAt: new Date().toISOString(),
      };
      mockStorage.upsertValutazione.mockResolvedValueOnce(mockRes);

      const res = await control.salvaOAggiornaValutazione(
        validElaboratoId,
        input,
        docenteUtente,
      );
      expect(res.votoFinale).toBe(7.5);
    });

    it('TC_2.27 (DV3): salvataggio valido con voto decimale al limite massimo di 2 cifre (8.25)', async () => {
      const input = { ...defaultValidInput, votoFinale: 8.25, isBozza: false };
      const mockRes: RisultatoValutazioneDTO = {
        id: validValutazioneId,
        votoFinale: 8.25,
        commentoEsplicativo: input.commentoEsplicativo ?? null,
        correzioni: input.correzioni ?? null,
        analisiAI: input.analisiAI ?? null,
        bozza: false,
        elaboratoId: validElaboratoId,
        statoElaborato: 'VALUTATO',
        updatedAt: new Date().toISOString(),
      };
      mockStorage.upsertValutazione.mockResolvedValueOnce(mockRes);

      const res = await control.salvaOAggiornaValutazione(
        validElaboratoId,
        input,
        docenteUtente,
      );
      expect(res.votoFinale).toBe(8.25);
    });

    it('TC_2.28 (LC2): salvataggio valido con commentoEsplicativo a limite massimo di 500 caratteri', async () => {
      const input = {
        ...defaultValidInput,
        commentoEsplicativo: 'c'.repeat(500),
        isBozza: false,
      };
      const mockRes: RisultatoValutazioneDTO = {
        id: validValutazioneId,
        votoFinale: 8,
        commentoEsplicativo: input.commentoEsplicativo,
        correzioni: input.correzioni ?? null,
        analisiAI: input.analisiAI ?? null,
        bozza: false,
        elaboratoId: validElaboratoId,
        statoElaborato: 'VALUTATO',
        updatedAt: new Date().toISOString(),
      };
      mockStorage.upsertValutazione.mockResolvedValueOnce(mockRes);

      const res = await control.salvaOAggiornaValutazione(
        validElaboratoId,
        input,
        docenteUtente,
      );
      expect(res.commentoEsplicativo?.length).toBe(500);
    });

    it('TC_2.29 (LA2): salvataggio valido con analisiAI a limite massimo di 1000 caratteri', async () => {
      const input = {
        ...defaultValidInput,
        analisiAI: 'a'.repeat(1000),
        isBozza: false,
      };
      const mockRes: RisultatoValutazioneDTO = {
        id: validValutazioneId,
        votoFinale: 8,
        commentoEsplicativo: input.commentoEsplicativo ?? null,
        correzioni: input.correzioni ?? null,
        analisiAI: input.analisiAI,
        bozza: false,
        elaboratoId: validElaboratoId,
        statoElaborato: 'VALUTATO',
        updatedAt: new Date().toISOString(),
      };
      mockStorage.upsertValutazione.mockResolvedValueOnce(mockRes);

      const res = await control.salvaOAggiornaValutazione(
        validElaboratoId,
        input,
        docenteUtente,
      );
      expect(res.analisiAI?.length).toBe(1000);
    });

    it('TC_2.30 (CO3): salvataggio valido con correzioni a limite massimo di 2000 caratteri', async () => {
      const input = {
        ...defaultValidInput,
        correzioni: 'x'.repeat(2000),
        isBozza: false,
      };
      const mockRes: RisultatoValutazioneDTO = {
        id: validValutazioneId,
        votoFinale: 8,
        commentoEsplicativo: input.commentoEsplicativo ?? null,
        correzioni: input.correzioni,
        analisiAI: input.analisiAI ?? null,
        bozza: false,
        elaboratoId: validElaboratoId,
        statoElaborato: 'VALUTATO',
        updatedAt: new Date().toISOString(),
      };
      mockStorage.upsertValutazione.mockResolvedValueOnce(mockRes);

      const res = await control.salvaOAggiornaValutazione(
        validElaboratoId,
        input,
        docenteUtente,
      );
      expect(res.correzioni?.length).toBe(2000);
    });

    it('TC_2.31 (CO1): salvataggio valido con correzioni facoltative omesse (undefined)', async () => {
      const input = {
        ...defaultValidInput,
        correzioni: undefined,
        isBozza: false,
      };
      const mockRes: RisultatoValutazioneDTO = {
        id: validValutazioneId,
        votoFinale: 8,
        commentoEsplicativo: input.commentoEsplicativo ?? null,
        correzioni: null,
        analisiAI: input.analisiAI ?? null,
        bozza: false,
        elaboratoId: validElaboratoId,
        statoElaborato: 'VALUTATO',
        updatedAt: new Date().toISOString(),
      };
      mockStorage.upsertValutazione.mockResolvedValueOnce(mockRes);

      const res = await control.salvaOAggiornaValutazione(
        validElaboratoId,
        input,
        docenteUtente,
      );
      expect(res.correzioni).toBeNull();
    });

    it('TC_2.32 (CO2): salvataggio valido con correzioni facoltative compilate e consultazione studente', async () => {
      const input = {
        ...defaultValidInput,
        correzioni: 'Revisione capitolo 2.',
        isBozza: false,
      };
      const mockRes: RisultatoValutazioneDTO = {
        id: validValutazioneId,
        votoFinale: 8,
        commentoEsplicativo: input.commentoEsplicativo ?? null,
        correzioni: input.correzioni,
        analisiAI: input.analisiAI ?? null,
        bozza: false,
        elaboratoId: validElaboratoId,
        statoElaborato: 'VALUTATO',
        updatedAt: new Date().toISOString(),
      };
      mockStorage.upsertValutazione.mockResolvedValueOnce(mockRes);

      const res = await control.salvaOAggiornaValutazione(
        validElaboratoId,
        input,
        docenteUtente,
      );
      expect(res.correzioni).toBe('Revisione capitolo 2.');
      expect(res.statoElaborato).toBe('VALUTATO');

      mockStorage.getValutazione.mockResolvedValueOnce(mockRes);
      const consultazione = await control.consultaValutazione(
        validElaboratoId,
        studenteUtente,
      );
      expect(consultazione.id).toBe(validValutazioneId);
      expect(consultazione.bozza).toBe(false);
    });
  });

  describe('Test Unitari Dettaglio Elaborato Completo (getDettaglioElaborato)', () => {
    const dettaglioCompletoMock = {
      id: validElaboratoId,
      stato: 'CONSEGNATO',
      avviatoAt: '2026-06-01T10:00:00.000Z',
      consegnatoAt: '2026-06-01T11:30:00.000Z',
      studente: {
        id: validStudenteId,
        nome: 'Mario',
        cognome: 'Rossi',
      },
      aula: {
        id: validAulaId,
        classe: 4,
        sezione: 'A',
      },
      attivita: {
        id: 'att-1',
        titolo: 'Test Attività',
        quesiti: [],
      },
      contenuto: [],
    };

    it('getDettaglioElaborato: restituisce il dettaglio completo con successo per il docente autorizzato', async () => {
      mockStorage.getDettaglioElaboratoCompleto.mockResolvedValueOnce(
        dettaglioCompletoMock,
      );
      mockStorage.isDocenteAssociatoAdAula.mockResolvedValueOnce(true);

      const res = await control.getDettaglioElaborato(
        validElaboratoId,
        docenteUtente,
      );
      expect(res).toEqual(dettaglioCompletoMock);
      expect(mockStorage.getDettaglioElaboratoCompleto).toHaveBeenCalledWith(
        validElaboratoId,
      );
      expect(mockStorage.isDocenteAssociatoAdAula).toHaveBeenCalledWith(
        validDocenteId,
        validAulaId,
      );
    });

    it('getDettaglioElaborato: lancia 400 se elaboratoId non è un UUID v4 valido', async () => {
      await expect(
        control.getDettaglioElaborato('invalid-id', docenteUtente),
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it("getDettaglioElaborato: lancia 403 se l'utente non è docente", async () => {
      await expect(
        control.getDettaglioElaborato(validElaboratoId, studenteUtente),
      ).rejects.toMatchObject({ statusCode: 403 });
    });

    it("getDettaglioElaborato: lancia 404 se l'elaborato non esiste nello storage", async () => {
      mockStorage.getDettaglioElaboratoCompleto.mockResolvedValueOnce(null);

      await expect(
        control.getDettaglioElaborato(validElaboratoId, docenteUtente),
      ).rejects.toMatchObject({ statusCode: 404 });
    });

    it("getDettaglioElaborato: lancia 403 se il docente non è associato all'aula dell'elaborato", async () => {
      mockStorage.getDettaglioElaboratoCompleto.mockResolvedValueOnce(
        dettaglioCompletoMock,
      );
      mockStorage.isDocenteAssociatoAdAula.mockResolvedValueOnce(false);

      await expect(
        control.getDettaglioElaborato(validElaboratoId, docenteUtente),
      ).rejects.toMatchObject({ statusCode: 403 });
    });
  });
});
