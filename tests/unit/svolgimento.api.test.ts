import { describe, expect, it, vi, beforeEach } from 'vitest';

vi.hoisted(() => {
  process.env.DATABASE_URL ??=
    'postgresql://postgres:postgres@localhost:5432/filo_test';
});

import { NextRequest } from 'next/server';
import { GET as getAttivita } from '../../backend/app/api/attivita/route';
import { POST as accediAttivita } from '../../backend/app/api/attivita/[attivitaId]/accedi/route';
import { GET as getElaborato } from '../../backend/app/api/elaborati/[elaboratoId]/route';
import { PATCH as salvaProgresso } from '../../backend/app/api/elaborati/[elaboratoId]/salva/route';
import { POST as consegnaElaborato } from '../../backend/app/api/elaborati/[elaboratoId]/consegna/route';
import { POST as abbandonaAttivita } from '../../backend/app/api/elaborati/[elaboratoId]/abbandona/route';
import { svolgimentoControl } from '../../backend/src/control';
import { richiediRuolo } from '../../backend/src/control/authGuard';
import { GDEContextError, StatoElaborato } from '../../backend/src/model';

vi.mock('../../backend/src/control', () => ({
  svolgimentoControl: {
    listaAttivitaStudente: vi.fn(),
    accediAttivitaConPin: vi.fn(),
    recuperaSessioneElaborato: vi.fn(),
    salvaProgresso: vi.fn(),
    consegnaElaborato: vi.fn(),
    abbandonaAttivita: vi.fn(),
  },
}));

vi.mock('../../backend/src/control/authGuard', () => ({
  richiediRuolo: vi.fn(),
  AuthError: class AuthError extends Error {
    public status: number;
    constructor(msg: string, status: number = 401) {
      super(msg);
      this.status = status;
    }
  },
}));

describe('Svolgimento API Route Handlers Unit Tests', () => {
  const mockStud = {
    id: 'stud-1',
    email: 's@s.it',
    nome: 'M',
    cognome: 'R',
    ruolo: 'STUDENTE' as const,
    istitutoId: 'ist-1',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn({ richiediRuolo }, 'richiediRuolo').mockResolvedValue(mockStud);
  });

  describe('GET /api/attivita', () => {
    it('restituisce 200 e la lista attività', async () => {
      vi.spyOn(
        svolgimentoControl,
        'listaAttivitaStudente',
      ).mockResolvedValueOnce([]);
      const req = new NextRequest('http://localhost/api/attivita');
      const res = await getAttivita(req);
      expect(res.status).toBe(200);
      expect(res.headers.get('Cache-Control')).toBe('no-store');
    });

    it('gestisce AuthError 401 restituendo 401', async () => {
      const { AuthError } = await import('../../backend/src/control/authGuard');
      vi.spyOn({ richiediRuolo }, 'richiediRuolo').mockRejectedValueOnce(
        new AuthError('Unauthorized', 401),
      );
      const req = new NextRequest('http://localhost/api/attivita');
      const res = await getAttivita(req);
      expect(res.status).toBe(401);
    });

    it('gestisce AuthError 403 restituendo 403', async () => {
      const { AuthError } = await import('../../backend/src/control/authGuard');
      vi.spyOn({ richiediRuolo }, 'richiediRuolo').mockRejectedValueOnce(
        new AuthError('Forbidden', 403),
      );
      const req = new NextRequest('http://localhost/api/attivita');
      const res = await getAttivita(req);
      expect(res.status).toBe(403);
    });
  });

  describe('POST /api/attivita/[attivitaId]/accedi', () => {
    it('restituisce 200 con sessione se PIN valido', async () => {
      vi.spyOn(
        svolgimentoControl,
        'accediAttivitaConPin',
      ).mockResolvedValueOnce({
        elaboratoId: 'elab-1',
        stato: StatoElaborato.IN_COMPILAZIONE,
      } as unknown as never);
      const req = new NextRequest(
        'http://localhost/api/attivita/att-1/accedi',
        {
          method: 'POST',
          body: JSON.stringify({ pin: '482910' }),
        },
      );
      const res = await accediAttivita(req, {
        params: Promise.resolve({ attivitaId: 'att-1' }),
      });
      expect(res.status).toBe(200);
    });
  });

  describe('GET /api/elaborati/[elaboratoId]', () => {
    it('restituisce 200 con dettagli sessione', async () => {
      vi.spyOn(
        svolgimentoControl,
        'recuperaSessioneElaborato',
      ).mockResolvedValueOnce({
        elaboratoId: 'elab-1',
        stato: StatoElaborato.IN_COMPILAZIONE,
      } as unknown as never);
      const req = new NextRequest('http://localhost/api/elaborati/elab-1');
      const res = await getElaborato(req, {
        params: Promise.resolve({ elaboratoId: 'elab-1' }),
      });
      expect(res.status).toBe(200);
    });

    it('restituisce 404 se elaborato non trovato', async () => {
      vi.spyOn(
        svolgimentoControl,
        'recuperaSessioneElaborato',
      ).mockRejectedValueOnce(new GDEContextError('Not found'));
      const req = new NextRequest('http://localhost/api/elaborati/elab-999');
      const res = await getElaborato(req, {
        params: Promise.resolve({ elaboratoId: 'elab-999' }),
      });
      expect(res.status).toBe(404);
    });
  });

  describe('PATCH /api/elaborati/[elaboratoId]/salva e POST consegna/abbandona', () => {
    it('salva progresso con successo (200)', async () => {
      vi.spyOn(svolgimentoControl, 'salvaProgresso').mockResolvedValueOnce({
        elaboratoId: 'elab-1',
        stato: StatoElaborato.IN_COMPILAZIONE,
        risposte: [],
      } as unknown as never);
      const req = new NextRequest(
        'http://localhost/api/elaborati/elab-1/salva',
        {
          method: 'PATCH',
          body: JSON.stringify({ risposte: [] }),
        },
      );
      const res = await salvaProgresso(req, {
        params: Promise.resolve({ elaboratoId: 'elab-1' }),
      });
      expect(res.status).toBe(200);
    });

    it('consegna elaborato con successo (200)', async () => {
      vi.spyOn(svolgimentoControl, 'consegnaElaborato').mockResolvedValueOnce({
        elaboratoId: 'elab-1',
        stato: StatoElaborato.CONSEGNATO,
      } as unknown as never);
      const req = new NextRequest(
        'http://localhost/api/elaborati/elab-1/consegna',
        { method: 'POST' },
      );
      const res = await consegnaElaborato(req, {
        params: Promise.resolve({ elaboratoId: 'elab-1' }),
      });
      expect(res.status).toBe(200);
    });

    it('abbandona attività con successo (200)', async () => {
      vi.spyOn(svolgimentoControl, 'abbandonaAttivita').mockResolvedValueOnce({
        elaboratoId: 'elab-1',
        stato: StatoElaborato.ABBANDONATO,
        abbandonatoAt: new Date().toISOString(),
      });
      const req = new NextRequest(
        'http://localhost/api/elaborati/elab-1/abbandona',
        { method: 'POST' },
      );
      const res = await abbandonaAttivita(req, {
        params: Promise.resolve({ elaboratoId: 'elab-1' }),
      });
      expect(res.status).toBe(200);
    });
  });
});
