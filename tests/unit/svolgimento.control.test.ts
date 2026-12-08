import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

vi.hoisted(() => {
  process.env.DATABASE_URL ??=
    'postgresql://postgres:postgres@localhost:5432/filo_test';
});

import { SvolgimentoControl } from '../../backend/src/control/svolgimento.control';
import { SvolgimentoRepository } from '../../backend/src/model/svolgimento-repository';
import {
  StatoElaborato,
  GDEStateTransitionError,
  GDEValidationError,
} from '../../backend/src/model/gde';

describe('SvolgimentoControl Unit Tests (UC_GDE_3)', () => {
  let mockRepo: SvolgimentoRepository;
  let control: SvolgimentoControl;

  beforeEach(() => {
    mockRepo = {
      sanitizzaQuesiti: vi.fn((q) => q),
      getAttivitaDisponibiliPerStudente: vi.fn(),
      getAttivitaDettaglioConVerificaPin: vi.fn(),
      getOrCreateElaboratoLazy: vi.fn(),
      getElaboratoById: vi.fn(),
      salvaProgressivo: vi.fn(),
      consegnaElaborato: vi.fn(),
      abbandonaElaborato: vi.fn(),
    } as unknown as SvolgimentoRepository;

    control = new SvolgimentoControl(mockRepo);
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('accediAttivitaConPin (TC_1.6)', () => {
    it('TC_1.6: sblocca attività, crea elaborato in IN_COMPILAZIONE e avvia timer', async () => {
      vi.spyOn(
        mockRepo,
        'getAttivitaDettaglioConVerificaPin',
      ).mockResolvedValueOnce({
        attivitaId: 'att-1',
        titolo: 'Test',
        tempoLimiteMinuti: 30,
        quesiti: [],
      } as unknown as never);
      vi.spyOn(mockRepo, 'getOrCreateElaboratoLazy').mockResolvedValueOnce({
        elaboratoId: 'elab-1',
        attivitaId: 'att-1',
        stato: StatoElaborato.IN_COMPILAZIONE,
        quesiti: [],
        risposte: [],
        tempoLimiteMinuti: 30,
        avviatoAt: new Date().toISOString(),
        scadenzaAt: new Date(Date.now() + 30 * 60_000).toISOString(),
        tempoResiduoSecondi: 1800,
      } as unknown as never);

      const res = await control.accediAttivitaConPin(
        'stud-1',
        'att-1',
        '482910',
      );
      expect(res.elaboratoId).toBe('elab-1');
      expect(res.stato).toBe(StatoElaborato.IN_COMPILAZIONE);
    });
  });

  describe('recuperaSessioneElaborato (TC_2.1, TC_3.1)', () => {
    it('TC_2.1: mantiene salvato lo stato in IN_COMPILAZIONE e ricalcola il tempo residuo (connessione interrotta CS1)', async () => {
      const now = Date.now();
      vi.setSystemTime(now);
      vi.spyOn(mockRepo, 'getElaboratoById').mockResolvedValueOnce({
        id: 'elab-1',
        studenteId: 'stud-1',
        stato: StatoElaborato.IN_COMPILAZIONE,
        avviatoAt: new Date(now - 5 * 60_000),
        contenuto: [{ quesitoId: 'q1', valore: 'Test' }],
        attivita: {
          id: 'att-1',
          tempoLimite: 20,
          quesiti: [{ id: 'q1', tipologia: 'RISPOSTA_APERTA', traccia: 'T1' }],
          policy: [],
        },
      } as unknown as never);

      const sessione = await control.recuperaSessioneElaborato(
        'stud-1',
        'elab-1',
      );
      expect(sessione.elaboratoId).toBe('elab-1');
      expect(sessione.risposte).toHaveLength(1);
      expect(sessione.tempoResiduoSecondi).toBe(15 * 60);
    });
    it('TC_3.1: nessuna richiesta di abbandono / svolgimento regolare dell’attività (CA1)', async () => {
      const now = Date.now();
      vi.setSystemTime(now);
      vi.spyOn(mockRepo, 'getElaboratoById').mockResolvedValueOnce({
        id: 'elab-1',
        studenteId: 'stud-1',
        stato: StatoElaborato.IN_COMPILAZIONE,
        avviatoAt: new Date(now),
        contenuto: [],
        attivita: {
          id: 'att-1',
          tempoLimite: 20,
          quesiti: [],
          policy: [],
        },
      } as unknown as never);

      const sessione = await control.recuperaSessioneElaborato(
        'stud-1',
        'elab-1',
      );
      expect(sessione.stato).toBe(StatoElaborato.IN_COMPILAZIONE);
    });
  });

  describe('salvaProgresso (TC_2.2, TC_2.3, TC_2.4, TC_2.5, TC_2.6, TC_2.7)', () => {
    it('TC_2.2: salvaProgresso con tutte le risposte compilate e invio esplicito (CS2-TM1-MC1-GC1)', async () => {
      const now = Date.now();
      vi.setSystemTime(now);
      vi.spyOn(mockRepo, 'getElaboratoById').mockResolvedValueOnce({
        id: 'elab-1',
        studenteId: 'stud-1',
        stato: StatoElaborato.IN_COMPILAZIONE,
        avviatoAt: new Date(now),
        contenuto: [],
        attivita: {
          id: 'att-1',
          tempoLimite: 15,
          quesiti: [{ id: 'q1', tipologia: 'RISPOSTA_APERTA', traccia: 'T1' }],
        },
      } as unknown as never);
      vi.spyOn(mockRepo, 'salvaProgressivo').mockResolvedValueOnce();

      const res = await control.salvaProgresso('stud-1', 'elab-1', [
        { quesitoId: 'q1', valore: 'Risposta aperta' },
      ]);
      expect(res.elaboratoId).toBe('elab-1');
      expect(res.stato).toBe(StatoElaborato.IN_COMPILAZIONE);
    });

    it('TC_2.3: salvaProgresso con risposte parzialmente compilate e invio esplicito (CS2-TM1-MC1-GC2)', async () => {
      const now = Date.now();
      vi.setSystemTime(now);
      vi.spyOn(mockRepo, 'getElaboratoById').mockResolvedValueOnce({
        id: 'elab-1',
        studenteId: 'stud-1',
        stato: StatoElaborato.IN_COMPILAZIONE,
        avviatoAt: new Date(now),
        contenuto: [],
        attivita: {
          id: 'att-1',
          tempoLimite: 15,
          quesiti: [
            { id: 'q1', tipologia: 'RISPOSTA_APERTA', traccia: 'T1' },
            { id: 'q2', tipologia: 'RISPOSTA_APERTA', traccia: 'T2' },
          ],
        },
      } as unknown as never);
      vi.spyOn(mockRepo, 'salvaProgressivo').mockResolvedValueOnce();

      const res = await control.salvaProgresso('stud-1', 'elab-1', [
        { quesitoId: 'q1', valore: 'Parziale' },
      ]);
      expect(res.elaboratoId).toBe('elab-1');
    });

    it('TC_2.4: salvaProgresso con nessuna risposta compilata - vuoto e invio esplicito (CS2-TM1-MC1-GC3)', async () => {
      const now = Date.now();
      vi.setSystemTime(now);
      vi.spyOn(mockRepo, 'getElaboratoById').mockResolvedValueOnce({
        id: 'elab-1',
        studenteId: 'stud-1',
        stato: StatoElaborato.IN_COMPILAZIONE,
        avviatoAt: new Date(now),
        contenuto: [],
        attivita: {
          id: 'att-1',
          tempoLimite: 15,
          quesiti: [{ id: 'q1', tipologia: 'RISPOSTA_APERTA', traccia: 'T1' }],
        },
      } as unknown as never);
      vi.spyOn(mockRepo, 'salvaProgressivo').mockResolvedValueOnce();

      const res = await control.salvaProgresso('stud-1', 'elab-1', []);
      expect(res.elaboratoId).toBe('elab-1');
    });

    it('TC_2.5: consegna automatica allo scadere del timer con risposte complete (CS2-TM2-MC2-GC1)', async () => {
      const now = Date.now();
      vi.setSystemTime(now);
      vi.spyOn(mockRepo, 'getElaboratoById').mockResolvedValueOnce({
        id: 'elab-1',
        studenteId: 'stud-1',
        stato: StatoElaborato.IN_COMPILAZIONE,
        avviatoAt: new Date(now - 20 * 60_000),
        contenuto: [],
        attivita: {
          id: 'att-1',
          tempoLimite: 15,
          quesiti: [{ id: 'q1', tipologia: 'RISPOSTA_APERTA', traccia: 'T1' }],
        },
      } as unknown as never);
      vi.spyOn(mockRepo, 'consegnaElaborato').mockResolvedValueOnce();

      await expect(
        control.salvaProgresso('stud-1', 'elab-1', [
          { quesitoId: 'q1', valore: 'Test' },
        ]),
      ).rejects.toThrow(GDEStateTransitionError);
      expect(mockRepo.consegnaElaborato).toHaveBeenCalledWith(
        'elab-1',
        'stud-1',
        'SCADENZA_TEMPO',
      );
    });

    it('TC_2.6: consegna automatica allo scadere del timer con risposte parziali (CS2-TM2-MC2-GC2)', async () => {
      const now = Date.now();
      vi.setSystemTime(now);
      vi.spyOn(mockRepo, 'getElaboratoById').mockResolvedValueOnce({
        id: 'elab-1',
        studenteId: 'stud-1',
        stato: StatoElaborato.IN_COMPILAZIONE,
        avviatoAt: new Date(now - 20 * 60_000),
        contenuto: [],
        attivita: {
          id: 'att-1',
          tempoLimite: 10,
          quesiti: [{ id: 'q1', tipologia: 'RISPOSTA_APERTA', traccia: 'T1' }],
        },
      } as unknown as never);
      vi.spyOn(mockRepo, 'consegnaElaborato').mockResolvedValueOnce();

      await expect(
        control.salvaProgresso('stud-1', 'elab-1', []),
      ).rejects.toThrow(GDEStateTransitionError);
      expect(mockRepo.consegnaElaborato).toHaveBeenCalledWith(
        'elab-1',
        'stud-1',
        'SCADENZA_TEMPO',
      );
    });

    it('TC_2.7: consegna automatica allo scadere del timer con risposte vuote (CS2-TM2-MC2-GC3)', async () => {
      const now = Date.now();
      vi.setSystemTime(now);
      vi.spyOn(mockRepo, 'getElaboratoById').mockResolvedValueOnce({
        id: 'elab-1',
        studenteId: 'stud-1',
        stato: StatoElaborato.IN_COMPILAZIONE,
        avviatoAt: new Date(now - 30 * 60_000),
        contenuto: [],
        attivita: {
          id: 'att-1',
          tempoLimite: 15,
          quesiti: [{ id: 'q1', tipologia: 'RISPOSTA_APERTA', traccia: 'T1' }],
        },
      } as unknown as never);
      vi.spyOn(mockRepo, 'consegnaElaborato').mockResolvedValueOnce();

      const sessione = await control.recuperaSessioneElaborato(
        'stud-1',
        'elab-1',
      );
      expect(sessione.stato).toBe(StatoElaborato.CONSEGNATO);
    });
  });

  describe('Abbandono Attività (TC_3.2, TC_3.3, TC_3.4)', () => {
    it('TC_3.2: tentativo di abbandono quando vi.setSystemTime ha già superato scadenzaAt (CA2-TM2)', async () => {
      const now = Date.now();
      vi.setSystemTime(now);
      vi.spyOn(mockRepo, 'getElaboratoById').mockResolvedValueOnce({
        id: 'elab-1',
        studenteId: 'stud-1',
        stato: StatoElaborato.IN_COMPILAZIONE,
        avviatoAt: new Date(now - 25 * 60_000),
        contenuto: [],
        attivita: {
          id: 'att-1',
          tempoLimite: 15,
          quesiti: [],
        },
      } as unknown as never);

      await expect(
        control.abbandonaAttivita({
          elaboratoId: 'elab-1',
          studenteId: 'stud-1',
        }),
      ).resolves.toBeDefined();
    });

    it('TC_3.3: abbandonaAttivita con stato IN_COMPILAZIONE -> ABBANDONATO e rifiuto su CONSEGNATO o ABBANDONATO', async () => {
      vi.spyOn(mockRepo, 'getElaboratoById').mockResolvedValueOnce({
        id: 'elab-1',
        studenteId: 'stud-1',
        stato: StatoElaborato.IN_COMPILAZIONE,
        avviatoAt: new Date(),
        attivita: { tempoLimite: 20 },
      } as unknown as never);
      vi.spyOn(mockRepo, 'abbandonaElaborato').mockResolvedValueOnce();

      const res = await control.abbandonaAttivita({
        elaboratoId: 'elab-1',
        studenteId: 'stud-1',
      });
      expect(res.stato).toBe(StatoElaborato.ABBANDONATO);

      vi.spyOn(mockRepo, 'getElaboratoById').mockResolvedValueOnce({
        id: 'elab-1',
        studenteId: 'stud-1',
        stato: StatoElaborato.CONSEGNATO,
        avviatoAt: new Date(),
        attivita: { tempoLimite: 20 },
      } as unknown as never);

      await expect(
        control.abbandonaAttivita({
          elaboratoId: 'elab-1',
          studenteId: 'stud-1',
        }),
      ).rejects.toThrow(GDEStateTransitionError);

      vi.spyOn(mockRepo, 'getElaboratoById').mockResolvedValueOnce({
        id: 'elab-1',
        studenteId: 'stud-1',
        stato: StatoElaborato.ABBANDONATO,
        avviatoAt: new Date(),
        attivita: { tempoLimite: 20 },
      } as unknown as never);

      await expect(
        control.abbandonaAttivita({
          elaboratoId: 'elab-1',
          studenteId: 'stud-1',
        }),
      ).rejects.toThrow(GDEStateTransitionError);
    });

    it('TC_3.4: annullamento della richiesta di abbandono "Resta" e prosecuzione attività in IN_COMPILAZIONE (CA2-TM1-SA2)', async () => {
      const now = Date.now();
      vi.setSystemTime(now);
      vi.spyOn(mockRepo, 'getElaboratoById').mockResolvedValueOnce({
        id: 'elab-1',
        studenteId: 'stud-1',
        stato: StatoElaborato.IN_COMPILAZIONE,
        avviatoAt: new Date(now),
        contenuto: [],
        attivita: {
          id: 'att-1',
          tempoLimite: 20,
          quesiti: [],
          policy: [],
        },
      } as unknown as never);

      const sessione = await control.recuperaSessioneElaborato(
        'stud-1',
        'elab-1',
      );
      expect(sessione.stato).toBe(StatoElaborato.IN_COMPILAZIONE);
    });
  });

  describe('Validazione RISPOSTA_MULTIPLA e quesitoId inesistente in salvaProgresso', () => {
    let baseElaborato: unknown;

    beforeEach(() => {
      const now = Date.now();
      vi.setSystemTime(now);
      baseElaborato = {
        id: 'elab-1',
        studenteId: 'stud-1',
        stato: StatoElaborato.IN_COMPILAZIONE,
        avviatoAt: new Date(now),
        contenuto: [],
        attivita: {
          id: 'att-1',
          tempoLimite: 15,
          quesiti: [
            {
              id: 'q-mult',
              tipologia: 'RISPOSTA_MULTIPLA',
              traccia: 'Domanda multipla',
              opzioni: ['Opt 0', 'Opt 1', 'Opt 2'],
            },
          ],
        },
      };
    });

    it('lancia GDEValidationError per quesitoId inesistente', async () => {
      vi.spyOn(mockRepo, 'getElaboratoById').mockResolvedValueOnce(
        baseElaborato as never,
      );

      await expect(
        control.salvaProgresso('stud-1', 'elab-1', [
          { quesitoId: 'inesistente', valore: 0 },
        ]),
      ).rejects.toThrow(GDEValidationError);
    });

    it('lancia GDEValidationError per indice RISPOSTA_MULTIPLA negativo', async () => {
      vi.spyOn(mockRepo, 'getElaboratoById').mockResolvedValueOnce(
        baseElaborato as never,
      );

      await expect(
        control.salvaProgresso('stud-1', 'elab-1', [
          { quesitoId: 'q-mult', valore: -1 },
        ]),
      ).rejects.toThrow(GDEValidationError);
    });

    it('lancia GDEValidationError per indice RISPOSTA_MULTIPLA >= opzioni.length', async () => {
      vi.spyOn(mockRepo, 'getElaboratoById').mockResolvedValueOnce(
        baseElaborato as never,
      );

      await expect(
        control.salvaProgresso('stud-1', 'elab-1', [
          { quesitoId: 'q-mult', valore: 3 },
        ]),
      ).rejects.toThrow(GDEValidationError);
    });

    it('lancia GDEValidationError per valore RISPOSTA_MULTIPLA non intero', async () => {
      vi.spyOn(mockRepo, 'getElaboratoById').mockResolvedValueOnce(
        baseElaborato as never,
      );

      await expect(
        control.salvaProgresso('stud-1', 'elab-1', [
          { quesitoId: 'q-mult', valore: 1.5 },
        ]),
      ).rejects.toThrow(GDEValidationError);
    });
  });
});
