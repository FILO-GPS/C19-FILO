import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockRichiediRuolo = vi.hoisted(() => vi.fn());
const mockCreaAttivita = vi.hoisted(() => vi.fn());
const mockGetAttivitaDocente = vi.hoisted(() => vi.fn());

vi.mock('../../backend/src/control/authGuard', () => {
  class MockAuthError extends Error {
    readonly status: number;
    constructor(message: string, status = 401) {
      super(message);
      this.status = status;
    }
  }
  return {
    richiediRuolo: mockRichiediRuolo,
    AuthError: MockAuthError,
  };
});

vi.mock('../../backend/src/control/AttivitaControl', () => {
  class MockNotFoundError extends Error {
    readonly status = 404;
  }
  class MockStateConflictError extends Error {
    readonly status = 409;
  }
  class MockValidationError extends Error {
    readonly status = 400;
  }
  return {
    creaAttivita: mockCreaAttivita,
    getAttivitaDocente: mockGetAttivitaDocente,
    NotFoundError: MockNotFoundError,
    StateConflictError: MockStateConflictError,
    ValidationError: MockValidationError,
  };
});

import { POST } from '../../backend/app/api/gde/attivita/route';
import { AuthError } from '../../backend/src/control/authGuard';
import {
  NotFoundError,
  StateConflictError,
  ValidationError,
} from '../../backend/src/control/AttivitaControl';

function buildJsonRequest(body: unknown): Request {
  return new Request('http://localhost:3001/api/gde/attivita', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer token-docente-valido',
    },
    body: JSON.stringify(body),
  });
}

describe('TST-GDE-01: Unit Testing - POST /api/gde/attivita (HTTP Boundary)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRichiediRuolo.mockResolvedValue({
      id: 'docente-1-id',
      ruolo: 'DOCENTE',
    });
  });

  it('TC_GDE_1.10–1.17 (Boundary HTTP): restituisce 201 Created con attività non pubblicata quando creaAttivita ha successo', async () => {
    mockCreaAttivita.mockResolvedValueOnce({
      id: 'att-101',
      pubblicata: false,
      titolo: 'Verifica di Storia',
    });

    const req = buildJsonRequest({
      aulaId: 'aula-3a-id',
      titolo: 'Verifica di Storia',
      obiettiviDidattici: 'Analisi delle fonti storiche',
      tempoLimite: 60,
      quesiti: [{ ordine: 1, tipo: 'APERTA', traccia: 'Domanda 1' }],
      policyIds: ['P01'],
    });

    const res = await POST(req);
    const payload = await res.json();

    expect(res.status).toBe(201);
    expect(mockCreaAttivita).toHaveBeenCalledTimes(1);
    expect(payload.id).toBe('att-101');
    expect(payload.pubblicata).toBe(false);
  });

  it('TC_GDE_1.1–1.9 (Boundary HTTP): mappa ValidationError in 400 Bad Request', async () => {
    mockCreaAttivita.mockRejectedValueOnce(
      new ValidationError('Titolo obbligatorio'),
    );

    const res = await POST(buildJsonRequest({ titolo: '' }));

    expect(res.status).toBe(400);
  });

  it('RBAC (RNF_005): mappa AuthError (ruolo non DOCENTE) in 403 Forbidden senza invocare il control', async () => {
    mockRichiediRuolo.mockRejectedValueOnce(
      new AuthError('Ruolo non autorizzato', 403),
    );

    const res = await POST(buildJsonRequest({ titolo: 'Test' }));

    expect(res.status).toBe(403);
    expect(mockCreaAttivita).not.toHaveBeenCalled();
  });

  it('Boundary HTTP: mappa NotFoundError in 404 Not Found', async () => {
    mockCreaAttivita.mockRejectedValueOnce(
      new NotFoundError('Aula virtuale non trovata'),
    );

    const res = await POST(buildJsonRequest({ aulaId: 'inesistente' }));

    expect(res.status).toBe(404);
  });

  it('Boundary HTTP: mappa StateConflictError in 409 Conflict', async () => {
    mockCreaAttivita.mockRejectedValueOnce(
      new StateConflictError('Conflitto di stato'),
    );

    const res = await POST(buildJsonRequest({ titolo: 'Test' }));

    expect(res.status).toBe(409);
  });
});
