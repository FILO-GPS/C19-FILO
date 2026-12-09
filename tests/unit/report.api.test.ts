import { describe, expect, it, vi } from 'vitest';

vi.mock('../../backend/src/storage/prisma', () => ({
  prisma: {},
}));

vi.mock('../../backend/src/control/authGuard', async () => {
  const actual = await vi.importActual<
    typeof import('../../backend/src/control/authGuard')
  >('../../backend/src/control/authGuard');
  return {
    ...actual,
    richiediAutenticazione: vi.fn(async (req: Request) => {
      if (
        !req.headers.get('authorization') &&
        !req.headers.get('cookie') &&
        !req.headers.get('x-user-id')
      ) {
        throw new actual.AuthError('Token di sessione mancante', 401);
      }
      return {
        id: req.headers.get('x-user-id') || 'docente-1',
        ruolo: (req.headers.get('x-user-role') || 'DOCENTE') as
          'DOCENTE' | 'STUDENTE' | 'REFERENTE',
        istitutoId: req.headers.get('x-istituto-id') || 'istituto-1',
      };
    }),
    richiediRuolo: vi.fn(async (req: Request) => {
      if (
        !req.headers.get('authorization') &&
        !req.headers.get('cookie') &&
        !req.headers.get('x-user-id')
      ) {
        throw new actual.AuthError('Token di sessione mancante', 401);
      }
      return {
        id: req.headers.get('x-user-id') || 'docente-1',
        ruolo: (req.headers.get('x-user-role') || 'DOCENTE') as
          'DOCENTE' | 'STUDENTE' | 'REFERENTE',
        istitutoId: req.headers.get('x-istituto-id') || 'istituto-1',
      };
    }),
  };
});

import {
  GET,
  POST,
} from '../../backend/app/api/elaborati/[elaboratoId]/report/route';
import { reportControl } from '../../backend/src/control/report.control';
import type { ReportIndividualeDTO } from '../../backend/src/control/report.control';

vi.mock('../../backend/src/control/report.control', () => ({
  reportControl: {
    generaOConsultaReportIndividuale: vi.fn(),
    segnaReportScaricatoDocente: vi.fn(),
  },
}));

describe('Report API Route Unit Tests (GRP-01)', () => {
  const validUuid = '123e4567-e89b-12d3-a456-426614174000';

  it('returns HTTP 200 with ReportIndividualeDTO when request is valid', async () => {
    const mockReport = {
      reportId: 'r-1',
      elaboratoId: validUuid,
      statoElaborato: 'CONSEGNATO',
      visualizzatoDalDocente: true,
      scaricato: false,
      studente: { id: 's-1', nome: 'Mario', cognome: 'Rossi' },
      attivita: { id: 'att-1', titolo: 'Test' },
      aula: { id: 'au-1', classe: 3, sezione: 'A' },
      contenutoReport: 'Contenuto report',
      metriche: {
        totaleInterazioni: 0,
        interazioniConformi: 0,
        interazioniNonConformi: 0,
        suggerimentiAccettati: 0,
        suggerimentiIgnorati: 0,
        promptRiformulati: 0,
        sbloccatiPerAnomalia: 0,
        percentualeAI: 0,
      },
      interazioni: [],
      aggiornatoAt: new Date().toISOString(),
    };

    vi.mocked(
      reportControl.generaOConsultaReportIndividuale,
    ).mockResolvedValueOnce(mockReport as unknown as ReportIndividualeDTO);

    const req = new Request(
      `http://localhost:3001/api/elaborati/${validUuid}/report`,
      {
        method: 'GET',
        headers: {
          'x-user-id': 'docente-1',
          'x-user-role': 'DOCENTE',
          authorization: 'Bearer token-valido',
        },
      },
    );

    const response = await GET(req, {
      params: Promise.resolve({ elaboratoId: validUuid }),
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    const data = await response.json();
    expect(data.reportId).toBe('r-1');
  });

  it('returns HTTP 401 Unauthorized when session credentials are missing', async () => {
    const req = new Request(
      `http://localhost:3001/api/elaborati/${validUuid}/report`,
      {
        method: 'GET',
      },
    );

    const response = await GET(req, {
      params: Promise.resolve({ elaboratoId: validUuid }),
    });
    expect(response.status).toBe(401);
  });

  it('returns HTTP 400 Bad Request when control throws 400 error', async () => {
    const err = new Error('ID elaborato non valido.');
    (err as unknown as { statusCode: number }).statusCode = 400;
    vi.mocked(
      reportControl.generaOConsultaReportIndividuale,
    ).mockRejectedValueOnce(err);

    const req = new Request(
      `http://localhost:3001/api/elaborati/invalid/report`,
      {
        method: 'GET',
        headers: { 'x-user-id': 'docente-1', authorization: 'Bearer token' },
      },
    );

    const response = await GET(req, {
      params: Promise.resolve({ elaboratoId: 'invalid' }),
    });
    expect(response.status).toBe(400);
  });

  it('returns HTTP 403 Forbidden when control throws 403 error', async () => {
    const err = new Error('Accesso negato.');
    (err as unknown as { statusCode: number }).statusCode = 403;
    vi.mocked(
      reportControl.generaOConsultaReportIndividuale,
    ).mockRejectedValueOnce(err);

    const req = new Request(
      `http://localhost:3001/api/elaborati/${validUuid}/report`,
      {
        method: 'GET',
        headers: {
          'x-user-id': 'studente-1',
          'x-user-role': 'STUDENTE',
          authorization: 'Bearer token',
        },
      },
    );

    const response = await GET(req, {
      params: Promise.resolve({ elaboratoId: validUuid }),
    });
    expect(response.status).toBe(403);
  });

  it('returns HTTP 404 Not Found when control throws 404 error', async () => {
    const err = new Error('Elaborato non trovato.');
    (err as unknown as { statusCode: number }).statusCode = 404;
    vi.mocked(
      reportControl.generaOConsultaReportIndividuale,
    ).mockRejectedValueOnce(err);

    const req = new Request(
      `http://localhost:3001/api/elaborati/${validUuid}/report`,
      {
        method: 'GET',
        headers: { 'x-user-id': 'docente-1', authorization: 'Bearer token' },
      },
    );

    const response = await GET(req, {
      params: Promise.resolve({ elaboratoId: validUuid }),
    });
    expect(response.status).toBe(404);
  });

  it('returns HTTP 200 via POST when report is marked as downloaded successfully', async () => {
    const mockReport = {
      reportId: 'r-1',
      elaboratoId: validUuid,
      statoElaborato: 'CONSEGNATO',
      visualizzatoDalDocente: true,
      scaricato: true,
      studente: { id: 's-1', nome: 'Mario', cognome: 'Rossi' },
      attivita: { id: 'att-1', titolo: 'Test' },
      aula: { id: 'au-1', classe: 3, sezione: 'A' },
      contenutoReport: 'Contenuto report',
      metriche: {
        totaleInterazioni: 0,
        interazioniConformi: 0,
        interazioniNonConformi: 0,
        suggerimentiAccettati: 0,
        suggerimentiIgnorati: 0,
        promptRiformulati: 0,
        sbloccatiPerAnomalia: 0,
        percentualeAI: 0,
      },
      interazioni: [],
      aggiornatoAt: new Date().toISOString(),
    };

    vi.mocked(reportControl.segnaReportScaricatoDocente).mockResolvedValueOnce(
      mockReport as unknown as ReportIndividualeDTO,
    );

    const req = new Request(
      `http://localhost:3001/api/elaborati/${validUuid}/report`,
      {
        method: 'POST',
        headers: {
          'x-user-id': 'docente-1',
          'x-user-role': 'DOCENTE',
          authorization: 'Bearer token-valido',
        },
      },
    );

    const response = await POST(req, {
      params: Promise.resolve({ elaboratoId: validUuid }),
    });
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.scaricato).toBe(true);
  });
});
