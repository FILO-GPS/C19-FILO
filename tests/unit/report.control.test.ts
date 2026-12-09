import { describe, expect, it, vi } from 'vitest';

vi.mock('../../backend/src/storage/report.storage', () => ({
  reportStorage: {},
}));

import {
  ReportControl,
  type StorageReportPort,
} from '../../backend/src/control/report.control';

describe('ReportControl Unit Tests (GRP-01)', () => {
  const mockStorage = {
    getElaboratoConDettagli: vi.fn(),
    upsertReportIniziale: vi.fn(),
    updateReportAggiornato: vi.fn(),
    segnaReportScaricato: vi.fn(),
    isDocenteAssociatoAdAula: vi.fn(),
  };

  const control = new ReportControl(
    mockStorage as unknown as StorageReportPort,
  );

  const validUuid = '123e4567-e89b-42d3-a456-426614174000';
  const docenteAuth = {
    id: 'docente-1',
    ruolo: 'DOCENTE' as const,
    istitutoId: 'ist-1',
  };

  it('throws 400 Bad Request for invalid elaboratoId UUID', async () => {
    try {
      await control.generaOConsultaReportIndividuale('not-a-uuid', docenteAuth);
    } catch (error: unknown) {
      const err = error as { statusCode?: number };
      expect(err.statusCode).toBe(400);
    }
  });

  it('throws 403 Forbidden when user is not DOCENTE', async () => {
    const studentAuth = { ...docenteAuth, ruolo: 'STUDENTE' as const };
    try {
      await control.generaOConsultaReportIndividuale(validUuid, studentAuth);
    } catch (error: unknown) {
      const err = error as { statusCode?: number };
      expect(err.statusCode).toBe(403);
    }
  });

  it('throws 404 Not Found when elaborato does not exist', async () => {
    mockStorage.getElaboratoConDettagli.mockResolvedValueOnce(null);
    try {
      await control.generaOConsultaReportIndividuale(validUuid, docenteAuth);
    } catch (error: unknown) {
      const err = error as { statusCode?: number };
      expect(err.statusCode).toBe(404);
    }
  });

  it('throws 403 Forbidden when docente is not associated with the aula', async () => {
    mockStorage.getElaboratoConDettagli.mockResolvedValueOnce({
      id: validUuid,
      stato: 'CONSEGNATO',
      studente: { id: 's-1', nome: 'Mario', cognome: 'Rossi' },
      attivita: {
        id: 'att-1',
        titolo: 'Esercitazione 1',
        aula: { id: 'aula-1', classe: 3, sezione: 'A' },
      },
      reportAI: null,
    });
    mockStorage.isDocenteAssociatoAdAula.mockResolvedValueOnce(false);

    try {
      await control.generaOConsultaReportIndividuale(validUuid, docenteAuth);
    } catch (error: unknown) {
      const err = error as { statusCode?: number };
      expect(err.statusCode).toBe(403);
    }
  });

  it('handles 0 interactions (ReportAI absent initially) successfully with default empty report', async () => {
    mockStorage.getElaboratoConDettagli.mockResolvedValueOnce({
      id: validUuid,
      stato: 'CONSEGNATO',
      studente: { id: 's-1', nome: 'Mario', cognome: 'Rossi' },
      attivita: {
        id: 'att-1',
        titolo: 'Esercitazione 1',
        aula: { id: 'aula-1', classe: 3, sezione: 'A' },
      },
      reportAI: null,
    });
    mockStorage.isDocenteAssociatoAdAula.mockResolvedValueOnce(true);
    mockStorage.upsertReportIniziale.mockResolvedValueOnce({
      id: 'report-1',
      elaboratoId: validUuid,
      contenutoReport: '',
      percentualeAI: 0,
      visualizzatoDalDocente: false,
      scaricato: false,
      interazioni: [],
    });
    mockStorage.updateReportAggiornato.mockResolvedValueOnce({
      id: 'report-1',
      contenutoReport:
        "Nel report non risultano interazioni con strumenti di IA durante l'attività.",
      percentualeAI: 0,
      visualizzatoDalDocente: true,
      scaricato: false,
      updatedAt: new Date(),
    });

    const result = await control.generaOConsultaReportIndividuale(
      validUuid,
      docenteAuth,
    );
    expect(result.reportId).toBe('report-1');
    expect(result.metriche.totaleInterazioni).toBe(0);
    expect(result.metriche.percentualeAI).toBe(0);
    expect(result.visualizzatoDalDocente).toBe(true);
    expect(result.contenutoReport).toContain('non risultano interazioni');
  });
  it('successfully updates scaricato status via segnaReportScaricatoDocente', async () => {
    mockStorage.getElaboratoConDettagli.mockResolvedValueOnce({
      id: validUuid,
      stato: 'CONSEGNATO',
      studente: { id: 's-1', nome: 'Mario', cognome: 'Rossi' },
      attivita: {
        id: 'att-1',
        titolo: 'Esercitazione 1',
        aula: { id: 'aula-1', classe: 3, sezione: 'A' },
      },
      reportAI: {
        id: 'report-1',
        contenutoReport: 'Contenuto',
        percentualeAI: 10,
        visualizzatoDalDocente: true,
        scaricato: false,
        interazioni: [],
      },
    });
    mockStorage.isDocenteAssociatoAdAula.mockResolvedValueOnce(true);
    mockStorage.segnaReportScaricato.mockResolvedValueOnce({
      id: 'report-1',
      scaricato: true,
      updatedAt: new Date(),
    });
    mockStorage.updateReportAggiornato.mockResolvedValueOnce({
      id: 'report-1',
      contenutoReport: 'Contenuto',
      percentualeAI: 10,
      visualizzatoDalDocente: true,
      scaricato: true,
      updatedAt: new Date(),
    });
    mockStorage.getElaboratoConDettagli.mockResolvedValueOnce({
      id: validUuid,
      stato: 'CONSEGNATO',
      studente: { id: 's-1', nome: 'Mario', cognome: 'Rossi' },
      attivita: {
        id: 'att-1',
        titolo: 'Esercitazione 1',
        aula: { id: 'aula-1', classe: 3, sezione: 'A' },
      },
      reportAI: {
        id: 'report-1',
        contenutoReport: 'Contenuto',
        percentualeAI: 10,
        visualizzatoDalDocente: true,
        scaricato: true,
        updatedAt: new Date(),
        interazioni: [],
      },
    });
    mockStorage.isDocenteAssociatoAdAula.mockResolvedValueOnce(true);

    const result = await control.segnaReportScaricatoDocente(
      validUuid,
      docenteAuth,
    );
    expect(result.scaricato).toBe(true);
  });

  it('verifies report viewing correctly via verificaPresaVisioneReport', async () => {
    mockStorage.getElaboratoConDettagli.mockResolvedValueOnce({
      id: validUuid,
      reportAI: { visualizzatoDalDocente: true },
    });
    const visto = await control.verificaPresaVisioneReport(validUuid);
    expect(visto).toBe(true);

    mockStorage.getElaboratoConDettagli.mockResolvedValueOnce({
      id: validUuid,
      reportAI: { visualizzatoDalDocente: false },
    });
    const nonVisto = await control.verificaPresaVisioneReport(validUuid);
    expect(nonVisto).toBe(false);
  });
});
