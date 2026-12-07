import { describe, expect, it, vi, beforeEach } from 'vitest';

vi.hoisted(() => {
  process.env.DATABASE_URL ??=
    'postgresql://postgres:postgres@localhost:5432/filo_test';
});

import { SvolgimentoRepository } from '../../backend/src/model/svolgimento-repository';
import {
  GDEValidationError,
  GDEContextError,
  StatoAttivita,
} from '../../backend/src/model/gde';

vi.mock('../../backend/src/storage/prisma', () => ({
  prisma: {
    aulaStudente: { findMany: vi.fn() },
    attivitaDidattica: { findMany: vi.fn(), findUnique: vi.fn() },
    elaborato: { findUnique: vi.fn(), create: vi.fn(), update: vi.fn() },
  },
}));

vi.mock('../../backend/src/storage/transaction', () => ({
  withTransaction: vi.fn(async (callback) => {
    const txMock = {
      attivitaDidattica: { findUnique: vi.fn() },
      elaborato: { findUnique: vi.fn(), create: vi.fn(), update: vi.fn() },
    };
    return callback(txMock);
  }),
}));

import { prisma } from '../../backend/src/storage/prisma';

describe('SvolgimentoRepository Unit Tests', () => {
  let repo: SvolgimentoRepository;

  beforeEach(() => {
    repo = new SvolgimentoRepository();
    vi.clearAllMocks();
  });

  describe('sanitizzaQuesiti', () => {
    it('rimuove indiceRispostaCorretta e preserva i campi essenziali', () => {
      const raw = [
        {
          id: 'q1',
          tipologia: 'RISPOSTA_MULTIPLA',
          traccia: 'T1',
          opzioni: ['A'],
          indiceRispostaCorretta: 0,
        },
        { id: 'q2', tipologia: 'RISPOSTA_APERTA', traccia: 'T2' },
      ];
      const sanitized = repo.sanitizzaQuesiti(raw);
      expect(sanitized).toHaveLength(2);
      expect(sanitized[0]).not.toHaveProperty('indiceRispostaCorretta');
      expect(sanitized[1]).toEqual({
        id: 'q2',
        tipologia: 'RISPOSTA_APERTA',
        traccia: 'T2',
      });
    });
    it('restituisce array vuoto se non è un array', () => {
      expect(repo.sanitizzaQuesiti(null)).toEqual([]);
    });
  });

  describe('getAttivitaDisponibiliPerStudente', () => {
    it('restituisce array vuoto se lo studente non ha aule', async () => {
      vi.spyOn(prisma.aulaStudente, 'findMany').mockResolvedValueOnce([]);
      expect(await repo.getAttivitaDisponibiliPerStudente('s-1')).toEqual([]);
    });
  });

  describe('getAttivitaDettaglioConVerificaPin (TC_1.1 – TC_1.6)', () => {
    it('lancia GDEValidationError per PIN vuoto (TC_1.1)', async () => {
      await expect(
        repo.getAttivitaDettaglioConVerificaPin('s-1', 'a-1', ''),
      ).rejects.toThrow(GDEValidationError);
    });
    it('lancia GDEValidationError per PIN < 6 cifre (TC_1.2)', async () => {
      await expect(
        repo.getAttivitaDettaglioConVerificaPin('s-1', 'a-1', '48291'),
      ).rejects.toThrow(GDEValidationError);
    });
    it('lancia GDEValidationError per PIN > 6 cifre (TC_1.3)', async () => {
      await expect(
        repo.getAttivitaDettaglioConVerificaPin('s-1', 'a-1', '4829105'),
      ).rejects.toThrow(GDEValidationError);
    });
    it('lancia GDEValidationError per PIN non numerico (TC_1.4)', async () => {
      await expect(
        repo.getAttivitaDettaglioConVerificaPin('s-1', 'a-1', '48A91B'),
      ).rejects.toThrow(GDEValidationError);
    });
    it('lancia GDEContextError se attività non trovata', async () => {
      vi.spyOn(prisma.attivitaDidattica, 'findUnique').mockResolvedValueOnce(
        null,
      );
      await expect(
        repo.getAttivitaDettaglioConVerificaPin('s-1', 'a-1', '482910'),
      ).rejects.toThrow(GDEContextError);
    });
    it('lancia GDEValidationError se PIN errato (TC_1.5)', async () => {
      vi.spyOn(prisma.attivitaDidattica, 'findUnique').mockResolvedValueOnce({
        id: 'a-1',
        stato: StatoAttivita.RILASCIATA,
        pinAttivita: { codice: '482910' },
        aula: { studenti: [{ studenteId: 's-1' }] },
      } as unknown as never);
      await expect(
        repo.getAttivitaDettaglioConVerificaPin('s-1', 'a-1', '193847'),
      ).rejects.toThrow(GDEValidationError);
    });
    it('restituisce dettagli attività se PIN corretto (TC_1.6)', async () => {
      vi.spyOn(prisma.attivitaDidattica, 'findUnique').mockResolvedValueOnce({
        id: 'a-1',
        titolo: 'Test',
        tempoLimite: 15,
        stato: StatoAttivita.RILASCIATA,
        pinAttivita: { codice: '482910' },
        quesiti: [],
        aula: { studenti: [{ studenteId: 's-1' }] },
      } as unknown as never);
      const res = await repo.getAttivitaDettaglioConVerificaPin(
        's-1',
        'a-1',
        '482910',
      );
      expect(res.attivitaId).toBe('a-1');
    });
  });

  describe('getElaboratoById e operazioni', () => {
    it('lancia GDEContextError se elaborato non trovato', async () => {
      vi.spyOn(prisma.elaborato, 'findUnique').mockResolvedValueOnce(null);
      await expect(repo.getElaboratoById('e-1', 's-1')).rejects.toThrow(
        GDEContextError,
      );
    });
    it('lancia GDEContextError se elaborato di altro studente', async () => {
      vi.spyOn(prisma.elaborato, 'findUnique').mockResolvedValueOnce({
        id: 'e-1',
        studenteId: 's-2',
      } as unknown as never);
      await expect(repo.getElaboratoById('e-1', 's-1')).rejects.toThrow(
        GDEContextError,
      );
    });
  });
});
